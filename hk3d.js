/*
 * hk3d.js: the 3D layer for Haseeb Khan's sites. Needs three.min.js, loaded before it.
 *
 * How it works
 *   - One transparent canvas sits behind the page. 1 unit in 3D = 1 CSS pixel, so 3D
 *     objects can be lined up with normal HTML elements.
 *   - 500 gold beads fly between shapes. A shape is placed with one line of HTML:
 *         <div class="hk-shape" data-shape="rocket" aria-hidden="true"></div>
 *     Names: globe bars wave gamepad network trophy quote megaphone rocket question orbit
 *   - .frame (photo), .badge (Yoots) and .coin3d are redrawn in 3D when present.
 *   - Without WebGL, on very slow devices, or with "reduce motion" switched on, the
 *     page removes this layer and shows the original flat design.
 */
(function () {
  'use strict';

  var root = document.documentElement;
  var T = window.THREE;
  if (!root.classList.contains('hk3d')) return;
  if (!T) { root.classList.remove('hk3d'); return; }

  /* ---------- Settings: safe to tweak ---------- */
  var BEADS = 500;             // one per KOL on the bench
  var POINTER_RADIUS = 110;    // px around the cursor that pushes beads away
  var GOLD = 0xd9a520;
  var TINTS = [0xf4c430, 0xdcb43c, 0xc9a227, 0xe8cf86, 0x9c7612];

  var manual = !!window.__HK3D_MANUAL__;   // tests step the clock themselves
  var TAU = Math.PI * 2;
  var sin = Math.sin, cos = Math.cos, abs = Math.abs, sqrt = Math.sqrt;

  function $all(sel, el) { return [].slice.call((el || document).querySelectorAll(sel)); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smooth(e0, e1, v) { v = clamp((v - e0) / (e1 - e0), 0, 1); return v * v * (3 - 2 * v); }

  // Seeded random, so every visit builds the same shapes
  var seed = 7;
  function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  function spread() { return rnd() * 2 - 1; }

  /* ---------- Shapes ----------
     Each returns {p: xyz per bead in a -1..1 box, r: bead radius, spin | swing, tilt,
     links: bead index pairs joined by lines, live(i, t, out): optional motion}. */
  function points(fill) {
    var p = new Float32Array(BEADS * 3);
    for (var i = 0; i < BEADS; i++) {
      var v = fill(i, i / BEADS);
      p[i * 3] = v[0]; p[i * 3 + 1] = v[1]; p[i * 3 + 2] = v[2];
    }
    return p;
  }
  function onSphere(i, n) {
    var y = 1 - 2 * (i + 0.5) / n, r = sqrt(1 - y * y), a = i * 2.399963;
    return [cos(a) * r, y, sin(a) * r];
  }
  function nearLinks(p, maxDist, perBead) {
    var out = [];
    for (var i = 0; i < BEADS; i++) {
      for (var j = i + 1, c = 0; j < BEADS && c < perBead; j++) {
        var x = p[i * 3] - p[j * 3], y = p[i * 3 + 1] - p[j * 3 + 1], z = p[i * 3 + 2] - p[j * 3 + 2];
        if (x * x + y * y + z * z < maxDist * maxDist) { out.push(i, j); c++; }
      }
    }
    return out;
  }
  // Even points on a solid of revolution. profile = [[radius, y], ...] from top to bottom
  function lathe(profile, n) {
    var seg = [], total = 0, i;
    for (i = 1; i < profile.length; i++) {
      var a = profile[i - 1], b = profile[i], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      total += len * (a[0] + b[0]) / 2 + 1e-5;
      seg.push([a, b, total]);
    }
    var out = [];
    for (i = 0; i < n; i++) {
      var t = (i + 0.5) / n * total, k = 0;
      while (seg[k][2] < t) k++;
      var start = k ? seg[k - 1][2] : 0, f = (t - start) / (seg[k][2] - start);
      var r = seg[k][0][0] + (seg[k][1][0] - seg[k][0][0]) * f;
      var y = seg[k][0][1] + (seg[k][1][1] - seg[k][0][1]) * f, ang = i * 2.399963;
      out.push([cos(ang) * r, y, sin(ang) * r]);
    }
    return out;
  }
  // Fill a flat drawing with an even bead pattern, two layers deep
  function drawn(draw, depth) {
    var S = 200, c = document.createElement('canvas'); c.width = c.height = S;
    var g = c.getContext('2d', { willReadFrequently: true });
    g.translate(S / 2, S / 2); g.scale(S / 2.4, S / 2.4); g.fillStyle = '#fff';
    draw(g);
    var data = g.getImageData(0, 0, S, S).data, need = Math.ceil(BEADS / 2), step, list;
    for (step = 24; step > 3; step -= 0.15) {
      list = [];
      for (var y = step / 2, row = 0; y < S; y += step * 0.866, row++) {
        for (var x = (row % 2) * step / 2 + step / 4; x < S; x += step) {
          if (data[((y | 0) * S + (x | 0)) * 4 + 3] > 128) list.push([x / S * 2.4 - 1.2, 1.2 - y / S * 2.4]);
        }
      }
      if (list.length >= need) break;
    }
    return {
      r: step / S * 1.15,
      p: points(function (i) {
        var q = list[(i >> 1) % list.length];
        return [q[0], q[1], (i % 2 ? 1 : -1) * depth];
      })
    };
  }
  function roundRect(g, x, y, w, h, r) {
    g.beginPath(); g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); g.fill();
  }

  var SHAPES = {
    // Two rings of beads around whatever sits in the middle (photo or coin)
    orbit: function () {
      var a = [], r = [], h = [], v = [];
      for (var i = 0; i < BEADS; i++) {
        var outer = i % 5 > 2;
        a.push(rnd() * TAU); h.push(spread() * (outer ? 0.09 : 0.05));
        r.push(outer ? 1.76 + spread() * 0.17 : 1.5 + spread() * 0.1);
        v.push(outer ? -(0.1 + rnd() * 0.06) : 0.2 + rnd() * 0.1);
      }
      return {
        p: points(function () { return [0, 0, 0]; }), r: 0.018, vary: 1.1,
        live: function (i, t, o) {
          var ang = a[i] + v[i] * t, x = cos(ang) * r[i], z = sin(ang) * r[i], y = h[i];
          var outer = i % 5 > 2, tx = outer ? 0.34 : 0.42, tz = outer ? 0.42 : -0.3;
          var y1 = y * cos(tx) - z * sin(tx), z1 = y * sin(tx) + z * cos(tx);
          o[0] = x * cos(tz) - y1 * sin(tz); o[1] = x * sin(tz) + y1 * cos(tz); o[2] = z1;
        }
      };
    },
    globe: function () {
      var p = points(function (i) { return onSphere(i, BEADS); });
      return { p: p, r: 0.026, vary: 0.5, spin: 0.28, tilt: 0.35, links: nearLinks(p, 0.17, 2) };
    },
    bars: function () {
      var tall = [3, 5, 7, 10, 13, 17], u = 0.088, list = [];
      tall.forEach(function (n, b) {
        for (var y = 0; y < n; y++) for (var k = 0; k < 9; k++) {
          list.push([(b * 4 - 10 + (k % 3) - 1) * u, (y - 8.5) * u, (((k / 3) | 0) - 1) * u]);
        }
      });
      while (list.length < BEADS) list.push(list[list.length - 9]);
      return { p: points(function (i) { return list[i]; }), r: 0.043, swing: 0.55, tilt: 0.22 };
    },
    // Ripples from a speaker
    wave: function () {
      var p = points(function (i) { return [((i % 25) / 12 - 1), 0, (((i / 25) | 0) / 9.5 - 1)]; });
      return {
        p: p, r: 0.03, swing: 0.35, tilt: 0.62,
        live: function (i, t, o) {
          var x = p[i * 3], z = p[i * 3 + 2], d = sqrt(x * x + z * z);
          o[0] = x; o[2] = z; o[1] = sin(d * 8.5 - t * 3.4) * 0.27 * (1.15 - d * 0.62);
        }
      };
    },
    gamepad: function () {
      var s = drawn(function (g) {
        roundRect(g, -0.98, -0.62, 1.96, 0.94, 0.42);
        [-1, 1].forEach(function (d) {
          g.beginPath(); g.ellipse(d * 0.8, 0.26, 0.33, 0.6, -d * 0.32, 0, TAU); g.fill();
        });
        g.globalCompositeOperation = 'destination-out';
        g.fillRect(-0.82, -0.3, 0.6, 0.2); g.fillRect(-0.62, -0.5, 0.2, 0.6);
        [[0.36, -0.08], [0.68, -0.34]].forEach(function (b) {
          g.beginPath(); g.arc(b[0], b[1], 0.15, 0, TAU); g.fill();
        });
      }, 0.075);
      s.swing = 0.6; s.tilt = 0.18; return s;
    },
    // One hub (you) wired to clusters of KOLs
    network: function () {
      var hubs = 11, each = 40, links = [], p;
      p = points(function (i) {
        if (i < BEADS - hubs * each) return onSphere(i, 60).map(function (v) { return v * 0.24; });
        var j = i - (BEADS - hubs * each), c = onSphere((j / each) | 0, hubs), q = onSphere(j % each, each);
        var s = 0.1 + 0.07 * (((j / each) | 0) % 3) / 2;
        return [0, 1, 2].map(function (k) { return c[k] * 0.84 + q[k] * s; });
      });
      for (var h = 0; h < hubs; h++) {
        var first = BEADS - hubs * each + h * each;
        for (var n = 0; n < 9; n++) links.push((h * 5 + n * 7) % 60, first + (n * 4) % each);
        for (n = 0; n < 3; n++) links.push(first + n * 9, BEADS - hubs * each + ((h + 1 + n) % hubs) * each + n * 5);
      }
      return { p: p, r: 0.026, vary: 0.5, spin: 0.24, tilt: 0.2, links: links };
    },
    trophy: function () {
      var body = lathe([[0.5, 0.95], [0.49, 0.65], [0.42, 0.36], [0.27, 0.12], [0.1, -0.02], [0.08, -0.38],
        [0.16, -0.5], [0.42, -0.56], [0.42, -0.86], [0, -0.86]], BEADS - 100);
      return {
        p: points(function (i) {
          if (i < BEADS - 100) return body[i];
          var j = i - (BEADS - 100), side = j % 2 ? 1 : -1, a = -1.35 + ((j / 6) | 0) / 16 * 2.85, k = (j / 2 | 0) % 3 * TAU / 3;
          return [side * (0.5 + cos(a) * 0.36 + cos(k) * 0.03), 0.56 + sin(a) * 0.29, sin(k) * 0.035];
        }), r: 0.041, spin: 0.55, tilt: 0.12
      };
    },
    quote: function () {
      var s = drawn(function (g) {
        [-0.46, 0.44].forEach(function (x) {
          g.beginPath(); g.arc(x, 0.24, 0.36, 0, TAU); g.fill();
          g.beginPath(); g.moveTo(x - 0.36, 0.26);
          g.quadraticCurveTo(x - 0.4, -0.5, x + 0.24, -0.72); g.lineTo(x + 0.32, -0.5);
          g.quadraticCurveTo(x - 0.02, -0.36, x + 0.02, -0.02); g.fill();
        });
      }, 0.08);
      s.swing = 0.6; s.tilt = 0.1; return s;
    },
    question: function () {
      var s = drawn(function (g) {
        g.lineWidth = 0.3; g.strokeStyle = '#fff'; g.lineCap = 'round';
        g.beginPath(); g.arc(0, -0.42, 0.38, Math.PI * 1.02, Math.PI * 2.3);
        g.quadraticCurveTo(0, 0.06, 0, 0.34); g.stroke();
        g.beginPath(); g.arc(0, 0.76, 0.18, 0, TAU); g.fill();
      }, 0.08);
      s.swing = 0.7; s.tilt = 0.08; return s;
    },
    megaphone: function () {
      var cone = lathe([[0.62, 0.42], [0.58, 0.4], [0.2, -0.42], [0.17, -0.74], [0, -0.74]], 330);
      var p = points(function (i) {
        if (i < 330) return [cone[i][1] - 0.2, cone[i][0], cone[i][2]];
        if (i < 370) { var j = i - 330; return [-0.62 - ((j / 8) | 0) * 0.03 + (j % 2) * 0.13, -0.2 - ((j / 8) | 0) * 0.1, ((j % 8 >> 1) - 1.5) * 0.06]; }
        return [0, 0, 0];
      });
      return {
        p: p, r: 0.038, swing: 0.5, tilt: 0.12, lean: 0.24,
        live: function (i, t, o) {
          o[0] = p[i * 3]; o[1] = p[i * 3 + 1]; o[2] = p[i * 3 + 2];
          if (i < 370) return;
          var j = i - 370, wave = j % 3, k = ((j / 3) | 0) / 42 * 2 - 1, f = (wave / 3 + t * 0.28) % 1;  // sound going out
          o[0] = 0.12 + cos(k * 0.62) * (0.42 + f * 0.75); o[1] = sin(k * 0.62) * (0.42 + f * 0.75); o[2] = 0;
        }
      };
    },
    rocket: function () {
      var body = lathe([[0, 1], [0.13, 0.86], [0.25, 0.62], [0.31, 0.34], [0.31, -0.1], [0.24, -0.4], [0.14, -0.46]], 300);
      var rand = []; for (var i = 0; i < BEADS * 2; i++) rand.push(rnd());
      var p = points(function (i) {
        if (i < 300) return body[i];
        if (i < 420) {
          var j = i - 300, a = (j % 3) * TAU / 3, k = (j / 3) | 0, u = (k % 8) / 7, v = ((k / 8) | 0) / 4;
          var out = 0.27 + v * 0.34, y = 0.02 - u * 0.5 - v * 0.24 + v * u * 0.08;
          return [cos(a) * out, y, sin(a) * out];
        }
        return [0, -0.6, 0];
      });
      return {
        p: p, r: 0.036, spin: 0.8, tilt: 0.1, lean: -0.34,
        live: function (i, t, o) {
          o[0] = p[i * 3]; o[1] = p[i * 3 + 1]; o[2] = p[i * 3 + 2];
          if (i < 420) return;
          var f = (rand[i] + t * (0.7 + rand[i + BEADS] * 0.5)) % 1, w = 0.17 * (1 - f * 0.75);  // exhaust
          o[0] = cos(i * 2.4) * w * rand[i]; o[2] = sin(i * 2.4) * w * rand[i]; o[1] = -0.5 - f * 0.55;
        }
      };
    }
  };

  /* ---------- Renderer, camera, light ---------- */
  var renderer;
  try {
    renderer = new T.WebGLRenderer({
      alpha: true, antialias: true, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: !manual
    });
  } catch (e) { root.classList.remove('hk3d'); return; }

  var canvas = renderer.domElement;
  canvas.className = 'hk-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.insertBefore(canvas, document.body.firstChild);
  renderer.toneMapping = T.ACESFilmicToneMapping;

  var scene = new T.Scene();
  var camera = new T.PerspectiveCamera(32, 1, 50, 6000);
  var W = 0, H = 0, ratio = 1, small = false;

  function resize() {
    W = root.clientWidth; H = window.innerHeight; small = W < 760;
    renderer.setPixelRatio(ratio * Math.min(window.devicePixelRatio || 1, small ? 1.75 : 2));
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.position.z = H / 2 / Math.tan(camera.fov * Math.PI / 360);  // makes 1 unit = 1px at z 0
    camera.updateProjectionMatrix();
  }

  // A small dark studio with warm softboxes: this is what the gold reflects
  (function () {
    var room = new T.Scene(), box = new T.BoxGeometry(1, 1, 1);
    function panel(color, power, x, y, z, w, h, d) {
      var m = new T.Mesh(box, new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(power), side: T.BackSide }));
      if (x !== null) { m.material.side = 0; m.position.set(x, y, z); }
      m.scale.set(w, h, d); room.add(m);
    }
    panel(0x3a2a10, 0.55, null, 0, 0, 20, 20, 20);
    panel(0xfff1cf, 9, 0, 9.5, 2, 9, 0.2, 5);
    panel(0xffe2a0, 7, -9.5, 2, 3, 0.2, 9, 3);
    panel(0xffd27a, 4, 9.5, 0, -2, 0.2, 10, 4);
    panel(0xfff6e0, 7, 4, 3, 9.6, 3, 5, 0.2);
    panel(0xc9831a, 1.6, 0, -9.5, 0, 12, 0.2, 12);
    var pmrem = new T.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(room, 0.03).texture;
    pmrem.dispose();
  })();
  var key = new T.DirectionalLight(0xfff0cc, 1.4); key.position.set(-400, 700, 900); scene.add(key);
  var follow = new T.PointLight(0xffd36b, 0, 0, 0); scene.add(follow);   // warm light on the cursor

  function goldMat(rough, color) {
    return new T.MeshStandardMaterial({ color: color || GOLD, metalness: 1, roughness: rough });
  }
  function isLight() { return root.classList.contains('light') || root.getAttribute('data-theme') === 'light'; }
  function applyTheme() { scene.environmentIntensity = isLight() ? 1.45 : 1; }
  applyTheme();
  new MutationObserver(applyTheme).observe(root, { attributes: true, attributeFilter: ['class', 'data-theme'] });

  /* ---------- Beads ---------- */
  var beadMat = goldMat(0.2, 0xffffff);
  var beads = new T.InstancedMesh(new T.SphereGeometry(1, 14, 10), beadMat, BEADS);
  beads.instanceMatrix.setUsage(T.DynamicDrawUsage);
  beads.frustumCulled = false;
  scene.add(beads);

  var pos = new Float32Array(BEADS * 3), vel = new Float32Array(BEADS * 3), size = new Float32Array(BEADS);
  var R = [];   // fixed random traits per bead
  (function () {
    var c = new T.Color(), m = beads.instanceMatrix.array;
    for (var i = 0; i < BEADS; i++) {
      R.push({ a: rnd(), b: rnd(), c: rnd(), d: rnd(), stiff: 26 + rnd() * 40, far: rnd() < 0.35 });
      beads.setColorAt(i, c.setHex(TINTS[(R[i].a * TINTS.length) | 0]));
      m[i * 16 + 15] = 1;
    }
  })();

  var anchors = [], built = {};
  function shapeOf(name) {
    if (built[name]) return built[name];
    var s = built[name] = SHAPES[name]();
    if (s.links) {
      var g = new T.BufferGeometry();
      s.linePos = new Float32Array(s.links.length * 3);
      g.setAttribute('position', new T.BufferAttribute(s.linePos, 3).setUsage(T.DynamicDrawUsage));
      s.lines = new T.LineSegments(g, new T.LineBasicMaterial({ color: 0xc9a227, transparent: true, opacity: 0, depthWrite: false }));
      s.lines.frustumCulled = false; scene.add(s.lines);
    }
    return s;
  }
  function addAnchor(el, name, scale) { anchors.push({ el: el, shape: shapeOf(name), k: scale || 1 }); }

  /* ---------- Photo card, coins, liquid ring ---------- */
  var card = null, coins = [], liquid = null;

  function pictureOf(img, posY, bg) {       // same crop as CSS object-fit: cover
    var S = 640, c = document.createElement('canvas'); c.width = c.height = S;
    var g = c.getContext('2d'), w = img.naturalWidth, h = img.naturalHeight, k = Math.max(S / w, S / h);
    if (bg) { g.fillStyle = bg; g.fillRect(0, 0, S, S); }
    g.drawImage(img, (S - w * k) / 2, (S - h * k) * posY, w * k, h * k);
    var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
  }
  function squircle(w, r) {
    var s = new T.Shape(), a = w / 2;
    s.moveTo(-a + r, -a); s.lineTo(a - r, -a); s.absarc(a - r, -a + r, r, -Math.PI / 2, 0);
    s.lineTo(a, a - r); s.absarc(a - r, a - r, r, 0, Math.PI / 2);
    s.lineTo(-a + r, a); s.absarc(-a + r, a - r, r, Math.PI / 2, Math.PI);
    s.lineTo(-a, -a + r); s.absarc(-a + r, -a + r, r, Math.PI, Math.PI * 1.5);
    return s;
  }
  function buildCard(el, img) {
    var g = new T.Group();
    var body = new T.Mesh(new T.ExtrudeGeometry(squircle(0.972, 0.078), {
      depth: 0.05, bevelEnabled: true, bevelSize: 0.014, bevelThickness: 0.014, bevelSegments: 5, curveSegments: 14
    }), goldMat(0.22));
    body.position.z = -0.064; g.add(body);
    var geo = new T.ShapeGeometry(squircle(0.974, 0.078), 14), uv = geo.attributes.uv, p = geo.attributes.position;
    for (var i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / 0.974 + 0.5, p.getY(i) / 0.974 + 0.5);
    var face = new T.Mesh(geo, new T.MeshBasicMaterial({ map: pictureOf(img, 0.32), toneMapped: false }));
    face.position.z = 0.0015; g.add(face);
    scene.add(g);
    card = { el: el, g: g, rx: 0, ry: 0 };
  }
  function glyphFace(ch) {                    // letter pressed into the metal
    var S = 512, c = document.createElement('canvas'); c.width = c.height = S;
    var g = c.getContext('2d');
    g.fillStyle = '#555'; g.fillRect(0, 0, S, S);
    g.strokeStyle = '#999'; g.lineWidth = 8;
    g.beginPath(); g.arc(S / 2, S / 2, S * 0.41, 0, TAU); g.stroke();
    g.filter = 'blur(3px)'; g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '700 ' + S * 0.6 + 'px "Space Grotesk","Segoe UI",sans-serif';
    g.fillText(ch, S / 2, S * 0.53);
    var bump = new T.CanvasTexture(c), m = goldMat(0.36);
    m.bumpMap = bump; m.bumpScale = 7; m.metalness = 0.88; m.envMapIntensity = 1.9;
    var tint = document.createElement('canvas'); tint.width = tint.height = S;
    var q = tint.getContext('2d'); q.fillStyle = '#e6b032'; q.fillRect(0, 0, S, S);
    q.fillStyle = '#ffe68a'; q.textAlign = 'center'; q.textBaseline = 'middle';
    q.font = g.font; q.fillText(ch, S / 2, S * 0.53);
    m.map = new T.CanvasTexture(tint); m.map.colorSpace = T.SRGBColorSpace; m.color.set(0xffffff);
    return m;
  }
  function buildCoin(el, front, back, flip) {
    var g = new T.Group(), depth = 0.16;
    var side = new T.Mesh(new T.CylinderGeometry(0.97, 0.97, depth, 90, 1, true), goldMat(0.25));
    side.rotation.x = Math.PI / 2; g.add(side);
    [1, -1].forEach(function (d) {
      var f = new T.Mesh(new T.CircleGeometry(0.93, 72), d > 0 ? front : back);
      f.position.z = d * depth / 2; if (d < 0) f.rotation.y = Math.PI; g.add(f);
      var rim = new T.Mesh(new T.TorusGeometry(0.94, 0.062, 14, 90), goldMat(0.18));
      rim.position.z = d * depth / 2; g.add(rim);
    });
    scene.add(g);
    coins.push({ el: el, g: g, flip: flip });
  }
  function buildLiquid(el) {
    var mat = goldMat(0.1, 0xe3ab1c), time = { value: 0 };
    mat.onBeforeCompile = function (s) {
      s.uniforms.uT = time;
      s.vertexShader = 'uniform float uT;\n' +
        'vec3 flow(float u,float v){\n' +
        ' float r=.052+.03*sin(u*3.-uT*1.5)+.017*sin(u*7.+uT*2.1)+.01*sin(u*13.-uT*2.7);\n' +
        ' float R=1.+.028*sin(u*4.+uT*.9)+.014*sin(u*9.-uT*1.6);\n' +
        ' float y=.045*sin(u*2.+uT*.8)+.02*sin(u*5.-uT*1.3);\n' +
        ' r=max(r,.009); return vec3(cos(u)*(R+cos(v)*r),y+sin(v)*r,sin(u)*(R+cos(v)*r));}\n' +
        s.vertexShader
          .replace('#include <beginnormal_vertex>',
            'float U=uv.x*6.2831853,V=uv.y*6.2831853;vec3 fp=flow(U,V);\n' +
            'vec3 objectNormal=normalize(cross(flow(U,V+.02)-fp,flow(U+.004,V)-fp));')
          .replace('#include <begin_vertex>', 'vec3 transformed=fp;');
    };
    mat.defines = Object.assign(mat.defines || {}, { USE_UV: '' });
    var m = new T.Mesh(new T.TorusGeometry(1, 0.05, 18, 300), mat);
    m.frustumCulled = false; scene.add(m);
    liquid = { el: el, m: m, t: time };
  }

  function setup() {
    $all('.hk-shape').forEach(function (el) { if (SHAPES[el.dataset.shape]) addAnchor(el, el.dataset.shape); });
    var letter = glyphFace('H');
    var frame = document.querySelector('.frame'), jobs = [];
    if (frame) {
      addAnchor(frame, 'orbit', 0.94);
      var photo = frame.querySelector('.frame-in img'), badge = frame.querySelector('.badge'), pic = badge && badge.querySelector('img');
      jobs.push(photo.decode().then(function () { buildCard(frame, photo); buildLiquid(frame); }));
      if (pic) jobs.push(pic.decode().then(function () {
        buildCoin(badge, new T.MeshBasicMaterial({ map: pictureOf(pic, 0.26, '#f1e1cd'), toneMapped: false }), letter, true);
      }));
    }
    $all('.coin3d').forEach(function (el) {
      var f = glyphFace((el.textContent.trim() || 'H').charAt(0));
      buildCoin(el, f, f, false); addAnchor(el, 'orbit', 0.92);
    });
    return Promise.all(jobs);
  }

  /* ---------- Frame loop ---------- */
  var pointer = { x: 0, y: 0, on: false, nx: 0, ny: 0 };
  var now = 0, lastScroll = null, intro = 0, out = [0, 0, 0], owner = [], settled = new Uint8Array(BEADS);

  // Line an object up with an HTML box. z brings it forward without changing where it appears
  function place(obj, rect, scale, z) {
    var k = 1 - (z || 0) / camera.position.z;
    obj.position.set((rect.left + rect.width / 2 - W / 2) * k, (H / 2 - rect.top - rect.height / 2) * k, z || 0);
    obj.scale.setScalar(scale * k);
  }

  function updateBeads(dt, scrolled) {
    var i, k, a, live = [], half = H / 2;
    for (k = 0; k < anchors.length; k++) {
      a = anchors[k];
      var r = a.el.getBoundingClientRect();
      if (!r.width) continue;
      a.x = r.left + r.width / 2 - W / 2; a.y = half - r.top - r.height / 2;
      a.s = Math.min(r.width, r.height) / 2 * a.k;
      a.d = abs(a.y) / H;
      if (a.d > 0.9) continue;
      var s = a.shape, turn = s.spin ? now * s.spin : sin(now * 0.7) * (s.swing || 0);
      turn += pointer.nx * 0.35;
      a.cy = cos(turn); a.sy = sin(turn);
      var tilt = (s.tilt || 0) - pointer.ny * 0.2;
      a.cx = cos(tilt); a.sx = sin(tilt); a.cz = cos(s.lean || 0); a.sz = sin(s.lean || 0);
      live.push(a);
    }

    var gutter = Math.max((W - 1200) / 2, small ? 6 : 26), m = beads.instanceMatrix.array;
    for (i = 0; i < BEADS; i++) {
      var q = R[i], j = i * 3, tx, ty, tz, ts, near = 0.56;
      a = null;                                 // each bead joins the closest shape on screen
      for (k = 0; k < live.length; k++) {
        var score = live[k].d + (k % 2 ? 1 : -1) * (q.b - 0.5) * 0.14;
        if (score < near) { near = score; a = live[k]; }
      }
      owner[i] = a;
      if (a) {
        var s1 = a.shape, x, y, z;
        if (s1.live) s1.live(i, now, out); else { out[0] = s1.p[j]; out[1] = s1.p[j + 1]; out[2] = s1.p[j + 2]; }
        if (s1 === built.orbit) { x = out[0]; y = out[1]; z = out[2]; }
        else {
          var x1 = out[0] * a.cy + out[2] * a.sy, z1 = out[2] * a.cy - out[0] * a.sy;
          var y1 = out[1] * a.cx - z1 * a.sx;
          z = out[1] * a.sx + z1 * a.cx; x = x1 * a.cz - y1 * a.sz; y = x1 * a.sz + y1 * a.cz;
        }
        tx = a.x + x * a.s; ty = a.y + y * a.s; tz = z * a.s;
        ts = a.s * s1.r * (1 + (s1.vary || 0) * (q.c - 0.4));
        pos[j + 1] += scrolled;                 // stay glued to the page while it scrolls
      } else {                                  // between sections: drift along the page edges
        if (q.far) { tx = (q.c * 2 - 1) * W * 0.9; tz = -900 - q.d * 500; ts = 2.1; }
        else {
          tx = (q.a < 0.5 ? -1 : 1) * (W / 2 - gutter * (0.1 + q.c * 0.8)); tz = (q.d - 0.5) * 60;
          ts = small ? 1.3 : 1.6 + q.d * Math.min(gutter / 30, 3.4);
        }
        tx += sin(now * 0.3 + q.b * 9) * 12;
        ty = (q.b * 2 - 1) * half * (q.far ? 1.9 : 1.04) + sin(now * 0.24 + q.c * 9) * 30;
      }
      settled[i] = a && abs(tx - pos[j]) + abs(ty - pos[j + 1]) < a.s * 0.3 ? 1 : 0;

      var push = 0, px = 0, py = 0;
      if (pointer.on) {
        px = pos[j] - pointer.x; py = pos[j + 1] - pointer.y;
        var d2 = px * px + py * py;
        if (d2 < POINTER_RADIUS * POINTER_RADIUS) { d2 = sqrt(d2) || 1; push = 5200 * (1 - d2 / POINTER_RADIUS) / d2; }
      }
      var damp = 1.7 * sqrt(q.stiff);
      vel[j] += ((tx - pos[j]) * q.stiff - vel[j] * damp + px * push) * dt;
      vel[j + 1] += ((ty - pos[j + 1]) * q.stiff - vel[j + 1] * damp + py * push) * dt;
      vel[j + 2] += ((tz - pos[j + 2]) * q.stiff - vel[j + 2] * damp + push * 40) * dt;
      pos[j] += vel[j] * dt; pos[j + 1] += vel[j + 1] * dt; pos[j + 2] += vel[j + 2] * dt;
      size[i] += (ts - size[i]) * Math.min(1, dt * 7);

      var o = i * 16;
      m[o] = m[o + 5] = m[o + 10] = size[i];
      m[o + 12] = pos[j]; m[o + 13] = pos[j + 1]; m[o + 14] = pos[j + 2];
    }
    beads.instanceMatrix.needsUpdate = true;

    Object.keys(built).forEach(function (name) {   // lines only join beads that have landed
      var s = built[name], any = false;
      if (!s.lines) return;
      for (var n = 0; n < s.links.length; n += 2) {
        var a = s.links[n], b = s.links[n + 1];
        var on = settled[a] && settled[b] && owner[a] === owner[b] && owner[a].shape === s;
        any = any || on;
        if (!on) b = a;                              // zero length, so nothing is drawn
        for (var c = 0; c < 3; c++) { s.linePos[n * 3 + c] = pos[a * 3 + c]; s.linePos[n * 3 + 3 + c] = pos[b * 3 + c]; }
      }
      s.lines.visible = any;
      s.lines.material.opacity = isLight() ? 0.55 : 0.36;
      s.lines.geometry.attributes.position.needsUpdate = true;
    });
  }

  function updateObjects(dt) {
    var ease = Math.min(1, dt * 6), grow = 1 - Math.pow(1 - clamp(intro / 1.5, 0, 1), 3), r;
    if (card) {
      r = card.el.getBoundingClientRect();
      card.g.visible = r.bottom > -200 && r.top < H + 200;
      if (card.g.visible) {
        place(card.g, r, r.width * (0.7 + 0.3 * grow));
        card.rx += ((-pointer.ny * 0.26 + sin(now * 0.8) * 0.045) - card.rx) * ease;
        card.ry += ((pointer.nx * 0.42 + sin(now * 0.55) * 0.09) - card.ry) * ease;
        card.g.rotation.set(card.rx, card.ry + (1 - grow) * -1.6, 0);
      }
    }
    if (liquid) {
      liquid.m.visible = card.g.visible;
      if (liquid.m.visible) {
        place(liquid.m, r, r.width * 0.665 * (0.2 + 0.8 * grow)); liquid.t.value = now;
        liquid.m.position.y -= r.width * 0.12;
        liquid.m.rotation.set(0.42 + card.rx * 0.6, now * 0.12, -0.3 + card.ry * 0.25);
      }
    }
    coins.forEach(function (c) {
      var b = c.el.getBoundingClientRect();
      c.g.visible = b.width > 0 && b.bottom > -100 && b.top < H + 100;
      if (!c.g.visible) return;
      place(c.g, b, b.width / 2, c.flip ? b.width * 2.3 : 0);
      if (c.flip) {                            // rest on the picture, then flip to the H and back
        var cyc = now % 7;
        var turn = smooth(2.6, 3.7, cyc) + smooth(5.4, 6.5, cyc);
        c.g.rotation.set(card ? card.rx : 0, turn * Math.PI + (card ? card.ry * 0.8 : 0), 0);
        c.g.position.x += card ? card.ry * 40 : 0;
      } else c.g.rotation.set(0.24 - pointer.ny * 0.25, now * 1.05 + pointer.nx * 0.5, 0);
    });
    follow.position.set(pointer.x, pointer.y, 260);
    follow.intensity += ((pointer.on ? 1.6 : 0) - follow.intensity) * ease;
  }

  function step(dt) {
    now += dt; intro += dt;
    var y = window.pageYOffset, scrolled = lastScroll === null ? 0 : y - lastScroll;
    lastScroll = y;
    updateObjects(dt);
    updateBeads(dt / 2, scrolled); updateBeads(dt / 2, 0);   // two half steps keep the springs stable
  }

  /* ---------- Slow device protection ---------- */
  var running = false, seen = 0, slowSum = 0, slowN = 0;
  function guard(ms) {
    if (ms > 1500 || ++seen < 6) return;       // tab was in the background, or the page is still loading
    slowSum += ms; slowN++;
    if (slowSum < 1200 || slowN < 5) return;   // judge about one second at a time
    var avg = slowSum / slowN; slowSum = slowN = 0;
    if (avg > 160 || (avg > 80 && ratio < 0.6)) return stop();
    if (avg > 30 && ratio > 0.55) { ratio = ratio > 0.8 ? 0.75 : 0.55; resize(); }
  }
  function stop() {
    running = false;
    root.classList.remove('hk3d', 'hk3d-live');
    if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
    $all('.hk-tilt').forEach(function (el) { el.style.transform = ''; });
    renderer.dispose();
  }
  canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); stop(); });

  var last = 0;
  function loop(ts) {
    if (!running) return;
    requestAnimationFrame(loop);
    var ms = last ? ts - last : 16; last = ts;
    step(clamp(ms / 1000, 0.001, 0.034));
    renderer.render(scene, camera);
    guard(ms);
  }

  window.addEventListener('resize', function () { if (root.clientWidth !== W || abs(window.innerHeight - H) > 0) resize(); });
  window.addEventListener('pointermove', function (e) {
    pointer.x = e.clientX - W / 2; pointer.y = H / 2 - e.clientY; pointer.on = true;
    if (e.pointerType === 'mouse') { pointer.nx = pointer.x / W * 2; pointer.ny = pointer.y / H * 2; }
  }, { passive: true });
  function release() { pointer.on = false; pointer.nx = pointer.ny = 0; }
  root.addEventListener('pointerleave', release);
  ['pointerup', 'pointercancel'].forEach(function (n) {
    window.addEventListener(n, function (e) { if (e.pointerType !== 'mouse') release(); }, { passive: true });
  });

  resize();
  var fonts = document.fonts && document.fonts.load ? document.fonts.load('700 40px "Space Grotesk"') : null;
  var wait = new Promise(function (ok) { setTimeout(ok, 1500); });        // never wait long for a font
  Promise.race([Promise.resolve(fonts).catch(function () {}), wait]).then(setup).then(function () {
    for (var i = 0; i < BEADS; i++) {          // beads burst in from behind the photo
      var v = onSphere(i, BEADS), a = anchors[0], b = a ? a.el.getBoundingClientRect() : null;
      pos[i * 3] = (b ? b.left + b.width / 2 - W / 2 : 0) + v[0] * 20;
      pos[i * 3 + 1] = (b ? H / 2 - b.top - b.height / 2 : 0) + v[1] * 20; pos[i * 3 + 2] = -500;
    }
    step(0.001); renderer.render(scene, camera);
    root.classList.add('hk3d-live');
    if (manual) { window.HK3D = { run: function (sec) { for (; sec > 0; sec -= 1 / 30) step(1 / 30); renderer.render(scene, camera); } }; return; }
    running = true; requestAnimationFrame(loop);
  }).catch(stop);

  /* ---------- 3D for normal HTML cards ---------- */
  var base = new WeakMap(), tiltNow = null;
  function setTransform(el, rx, ry) {
    var b = base.get(el) || { ry: 0, z: 0 };
    el.style.transform = (rx || ry || b.ry || b.z) ?
      'perspective(1100px) translateZ(' + (b.z + (rx || ry ? 14 : 0)).toFixed(1) + 'px) rotateY(' + (b.ry + (ry || 0)).toFixed(2) + 'deg) rotateX(' + (rx || 0).toFixed(2) + 'deg)' : '';
  }
  var TILT = '.case,.banner,.kol-card,.tw-card,.tcard,.services li,.more a,.plan,.kol div';
  $all(TILT).forEach(function (el) { if (!el.matches('article.case')) el.classList.add('hk-tilt'); });
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.addEventListener('pointermove', function (e) {
      var el = root.classList.contains('hk3d') && e.target.closest ? e.target.closest('.hk-tilt') : null;
      if (tiltNow && tiltNow !== el) setTransform(tiltNow);
      tiltNow = el;
      if (!el) return;
      var r = el.getBoundingClientRect(), x = clamp((e.clientX - r.left) / r.width, 0, 1), y = clamp((e.clientY - r.top) / r.height, 0, 1);
      setTransform(el, (0.5 - y) * clamp(3200 / r.height, 2, 13), (x - 0.5) * clamp(4200 / r.width, 2, 13));
      el.style.setProperty('--mx', (x * 100).toFixed(1) + '%'); el.style.setProperty('--my', (y * 100).toFixed(1) + '%');
    }, { passive: true });
  }

  // Curved carousels: cards turn towards the middle
  $all('.cases, .tcar').forEach(function (track) {
    if (track.scrollWidth <= track.clientWidth + 4 || (small && track.matches('.cases'))) return;
    var cards = $all('.case, .tcard', track), queued = false;
    var shift = cards[0].offsetParent === track ? 0 : track.offsetLeft;
    function bend() {
      queued = false;
      if (!root.classList.contains('hk3d')) { cards.forEach(function (c) { c.style.transform = ''; }); return; }
      var mid = track.scrollLeft + track.clientWidth / 2;
      cards.forEach(function (c) {
        var d = clamp((c.offsetLeft - shift + c.offsetWidth / 2 - mid) / track.clientWidth, -1, 1);
        if (abs(d) < 0.04) d = 0;
        base.set(c, { ry: -d * 38, z: -abs(d) * 90 }); setTransform(c);
      });
    }
    function queue() { if (!queued) { queued = true; requestAnimationFrame(bend); } }
    track.addEventListener('scroll', queue, { passive: true }); window.addEventListener('resize', queue); bend();
  });

  /* ---------- Entrances and number count-up ---------- */
  var ENTER = '.banner,.kol-card,.tw-card,.stat,.svc-row,.cs-grid .case,.sec h2,.kol div,.plan,.services li';
  function countUp(el) {
    var full = el.textContent, m = /^(\D*)([\d.,]+)(.*)$/.exec(full);
    if (!m) return;
    var to = parseFloat(m[2].replace(/,/g, '')), dec = (m[2].split('.')[1] || '').length, t0 = 0;
    requestAnimationFrame(function tick(ts) {
      t0 = t0 || ts;
      var p = Math.min((ts - t0) / 1400, 1);
      el.textContent = p < 1 ? m[1] + (to * (1 - Math.pow(1 - p, 3))).toFixed(dec) + m[3] : full;
      if (p < 1) requestAnimationFrame(tick);
    });
  }
  if ('IntersectionObserver' in window && !manual) {
    var io = new IntersectionObserver(function (list) {
      var n = 0;
      list.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        if (!root.classList.contains('hk3d')) return;
        if (e.target.matches('.stat .n')) return countUp(e.target);
        e.target.animate([
          { opacity: 0, transform: 'perspective(1000px) translateY(70px) translateZ(-260px) rotateX(-38deg)' },
          { opacity: 1, transform: 'perspective(1000px) translateY(0) translateZ(0) rotateX(0)' }
        ], { duration: 850, delay: Math.min(n++, 6) * 75, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
      });
    }, { threshold: 0.05 });
    $all(ENTER + ',.stat .n').forEach(function (el) { io.observe(el); });
  }
})();
