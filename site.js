/* site.js: content, scroll camera, sound, post viewer and brief builder. */
'use strict';
const $ = s => document.querySelector(s);
const root = document.documentElement;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
const ease = t => t * t * (3 - 2 * t);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Content: edit here ---------- */
const TELEGRAM = 'haseebkhan99';
const GIGS = [
  { id: 'post', name: 'Posts on X', text: 'Your launch, product or thesis, written for my feed. My Nodiens post got 5,808 views.', look: 'say' },
  { id: 'quote', name: 'Quote posts and replies', text: 'Quote posts and comments on your announcement while it’s still hot.', look: 'face' },
  { id: 'space', name: 'X Spaces and AMAs', text: 'I host or co-host your live session. Recent ones: Royale, Mittaria and DFAM.', look: 'gigs' },
  { id: 'night', name: 'Discord game nights', text: 'Live community nights with partner servers, from Rumbleclub to Wilder World.', look: 'side' }
];
const KOL = { id: 'kol', name: 'KOL campaign' };
const WORK = [
  {"kind": "Post", "views": "5,808", "date": "Mar 2026", "img": "assets/kol-management/post-2.webp", "w": 620, "h": 349, "url": "https://x.com/0xhaseebkhan/status/2031316553396814285", "title": "Nodiens: 1K to 16K followers in 30 days"},
  {"kind": "Space", "title": "Royaleweb3", "date": "Jan 2026", "img": "assets/kol-management/space-6.webp", "w": 720, "h": 405, "url": "https://x.com/RoyaleWeb3/status/2017199980117692471"},
  {"kind": "Game night", "title": "Rumbleclub <> Olympuspr1me", "date": "Jun 2026", "img": "assets/kol-management/night-3.webp", "w": 720, "h": 405, "url": "https://x.com/OlympusPr1me/status/2067926526428139761"},
  {"kind": "Post", "views": "3,452", "date": "Aug 2025", "img": "assets/kol-management/post-3.webp", "w": 620, "h": 349, "url": "https://x.com/0xhaseebkhan/status/1956403727310455070", "title": "Bloom: 70,000+ entries before the mint"},
  {"kind": "Space", "title": "Mittaria", "date": "Dec 2025", "img": "assets/kol-management/space-3.webp", "w": 720, "h": 405, "url": "https://x.com/Mittaria_Origin/status/1996219582869369298"},
  {"kind": "Game night", "title": "BeaconGG <> HexagonFi", "date": "May 2026", "img": "assets/kol-management/night-7.webp", "w": 720, "h": 720, "url": "https://x.com/Hexagonfi/status/2059371139193876589"},
  {"kind": "Post", "views": "3,128", "date": "Apr 2026", "img": "assets/kol-management/post-1.webp", "w": 460, "h": 307, "url": "https://x.com/0xhaseebkhan/status/2045179672955371640", "title": "Everything I built in Web3"},
  {"kind": "Space", "title": "DFAM", "date": "Sep 2025", "img": "assets/kol-management/space-7.webp", "w": 720, "h": 480, "url": "https://x.com/DFAM_Alpha/status/1971233873200861190"},
  {"kind": "Game night", "title": "WilderWorld <> TempestGamingGuild", "date": "Jan 2026", "img": "assets/kol-management/night-8.webp", "w": 720, "h": 405, "url": "https://x.com/TempestGuild/status/2011436177363005522"},
  {"kind": "Post", "views": "2,354", "date": "Jul 2025", "img": "assets/kol-management/post-4.webp", "w": 620, "h": 349, "url": "https://x.com/0xhaseebkhan/status/1948113788047098335", "title": "Six months of collabs with Modjo"},
  {"kind": "Space", "title": "ZAXWeb3", "date": "Sep 2025", "img": "assets/kol-management/space-8.webp", "w": 720, "h": 405, "url": "https://x.com/ZaxWeb3/status/1965156095925879233"},
  {"kind": "Game night", "title": "ReaperActual <> APHWeb3", "date": "Sep 2025", "img": "assets/kol-management/night-1.webp", "w": 720, "h": 471, "url": "https://x.com/aphweb3/status/1963214833991741600"},
  {"kind": "Space", "title": "Lumex", "date": "Sep 2025", "img": "assets/kol-management/space-5.webp", "w": 720, "h": 405, "url": "https://x.com/web3lumex/status/1963403419776963045"},
  {"kind": "Game night", "title": "Pixel Heroes <> Ancient8Gaming", "date": "Aug 2025", "img": "assets/kol-management/night-2.webp", "w": 720, "h": 405, "url": "https://x.com/Ancient8Gaming/status/1958167162042085453"},
  {"kind": "Space", "title": "LegacyWeb3", "date": "Jul 2025", "img": "assets/kol-management/space-4.webp", "w": 720, "h": 405, "url": "https://x.com/LegacyWeb3io/status/1939976328385609784"},
  {"kind": "Game night", "title": "SoulBoundTV <> LegacyWeb3", "date": "Jul 2025", "img": "assets/kol-management/night-6.webp", "w": 720, "h": 405, "url": "https://x.com/LegacyWeb3io/status/1949546575761461291"},
  {"kind": "Space", "title": "SkyCastle", "date": "Dec 2024", "img": "assets/kol-management/space-2.webp", "w": 720, "h": 720, "url": "https://x.com/SkyCastleAI/status/1865909099822715035"},
  {"kind": "Game night", "title": "Auroryproject <> WardensGC", "date": "Jul 2025", "img": "assets/kol-management/night-9.webp", "w": 720, "h": 405, "url": "https://x.com/TheWardensGC/status/1945511198872494559"},
  {"kind": "Space", "title": "Chookyrecords", "date": "Jul 2024", "img": "assets/kol-management/space-9.webp", "w": 720, "h": 720, "url": "https://x.com/Chooky_Records/status/1807853596316139694"},
  {"kind": "Game night", "title": "ChronoForge <> APCollectiveHUB", "date": "Feb 2025", "img": "assets/kol-management/night-4.webp", "w": 720, "h": 405, "url": "https://x.com/APCollectiveHub/status/1895150044153581812"},
  {"kind": "Space", "title": "Poglin", "date": "Nov 2023", "img": "assets/kol-management/space-1.webp", "w": 720, "h": 405, "url": "https://x.com/POG_Arcade/status/1725912239566442579"},
  {"kind": "Game night", "title": "Lastmemoriesen <> DFAM", "date": "Feb 2025", "img": "assets/kol-management/night-5.webp", "w": 720, "h": 458, "url": "https://x.com/DFAM_Alpha/status/1891533493886230808"}
];

/* ---------- Brief builder ---------- */
const picked = new Set();
const SERVICES = [...GIGS, KOL];
const fields = { project: $('#fProject'), when: $('#fWhen'), more: $('#fMore') };

$('#gigList').innerHTML = GIGS.map(g => `<button class="gig" type="button" data-pick="${g.id}" data-look="${g.look}" aria-pressed="false"><b>${g.name}</b><small>${g.text}</small><em>Add</em></button>`).join('');
$('#picks').innerHTML = SERVICES.map(g => `<button class="btn" type="button" data-pick="${g.id}" aria-pressed="false">${g.name}</button>`).join('');
$('#addKol').dataset.pick = 'kol';

function message() {
  const list = SERVICES.filter(s => picked.has(s.id)).map(s => '• ' + s.name).join('\n');
  const v = k => fields[k].value.trim();
  return `Hey Haseeb! ${v('project') ? `I’m from ${v('project')}. ` : ''}${list ? 'We need:\n' + list : 'I’d like to work with you on content.'}` +
    (v('when') ? `\nLaunch: ${v('when')}` : '') + (v('more') ? `\n${v('more')}` : '');
}
function refresh() {
  document.querySelectorAll('[data-pick]').forEach(b => {
    const on = picked.has(b.dataset.pick);
    b.setAttribute('aria-pressed', on);
    if (b.matches('.gig')) b.querySelector('em').textContent = on ? 'Added' : 'Add';
    if (b.id === 'addKol') b.textContent = on ? 'KOLs added to my brief' : 'Add KOLs to my brief';
  });
  $('#count').hidden = !picked.size; $('#count').textContent = picked.size;
  const m = message(); $('#msg').textContent = m;
  $('#send').href = `https://t.me/${TELEGRAM}?text=${encodeURIComponent(m)}`;
  try { localStorage.setItem('hk-brief', JSON.stringify({ p: [...picked], f: Object.values(fields).map(f => f.value) })); } catch (e) { /* private mode */ }
}
try {
  const old = JSON.parse(localStorage.getItem('hk-brief') || 'null');
  if (old) { old.p.forEach(p => SERVICES.some(s => s.id === p) && picked.add(p)); Object.values(fields).forEach((f, i) => f.value = old.f[i] || ''); }
} catch (e) { /* nothing saved */ }
document.addEventListener('click', e => {
  const b = e.target.closest('[data-pick]'); if (!b) return;
  picked.has(b.dataset.pick) ? picked.delete(b.dataset.pick) : picked.add(b.dataset.pick);
  splash = 1; refresh();
});
$('#form').addEventListener('input', refresh);
$('#form').addEventListener('submit', e => e.preventDefault());
$('#copy').addEventListener('click', async e => {
  const b = e.currentTarget;
  try { await navigator.clipboard.writeText(message()); b.textContent = 'Copied'; }
  catch (err) { getSelection().selectAllChildren($('#msg')); b.textContent = 'Selected, press copy'; }
  setTimeout(() => b.textContent = 'Copy message', 1800);
});
$('#sticker').addEventListener('click', e => e.currentTarget.classList.toggle('flip'));

/* ---------- Reel and viewer ---------- */
const reel = $('#reel'), player = $('#player');
const KINDS = [['All', 'Everything'], ['Post', 'Posts'], ['Space', 'Spaces'], ['Game night', 'Game nights']];
let kind = 'All', shown = WORK, open = 0;
const meta = w => [w.kind, w.date, w.views && w.views + ' views'].filter(Boolean).join(', ');
function fill() {
  shown = WORK.filter(w => kind === 'All' || w.kind === kind);
  $('#filters').innerHTML = KINDS.map(([k, n]) => `<button class="btn" type="button" data-kind="${k}" aria-pressed="${k === kind}">${n}</button>`).join('');
  reel.replaceChildren(...shown.map((w, i) => {
    const b = document.createElement('button'), s = document.createElement('span'), im = new Image(), t = document.createElement('strong'), m = document.createElement('small');
    b.className = 'card'; b.type = 'button'; b.dataset.i = i;
    im.src = w.img; im.alt = ''; im.width = w.w; im.height = w.h; im.loading = 'lazy';
    t.textContent = w.title; m.textContent = meta(w); s.append(im, t, m); b.append(s); return b;
  }));
  reel.scrollLeft = 0; bend();
}
function bend() {                                       // cards curve around the viewer
  const mid = reel.scrollLeft + reel.clientWidth / 2;
  for (const c of reel.children) {
    const d = clamp((c.offsetLeft - reel.offsetLeft + c.offsetWidth / 2 - mid) / reel.clientWidth * 1.5, -1, 1);
    c.style.setProperty('--c', calm ? 0 : d.toFixed(3)); c.style.setProperty('--a', calm ? 0 : Math.abs(d).toFixed(3));
  }
}
$('#filters').addEventListener('click', e => { const b = e.target.closest('[data-kind]'); if (b) { kind = b.dataset.kind; fill(); $(`[data-kind="${kind}"]`).focus(); } });
reel.addEventListener('scroll', () => requestAnimationFrame(bend), { passive: true });
const slide = d => reel.scrollBy({ left: d * reel.firstElementChild.offsetWidth * 1.06, behavior: calm ? 'auto' : 'smooth' });
$('#reelPrev').onclick = () => slide(-1); $('#reelNext').onclick = () => slide(1);
reel.addEventListener('keydown', e => { if (e.target === reel && /Arrow(Left|Right)/.test(e.key)) { e.preventDefault(); slide(e.key === 'ArrowLeft' ? -1 : 1); } });

function show(i) {
  open = (i + shown.length) % shown.length; const w = shown[open], im = $('#pImg');
  im.src = w.img; im.alt = `${w.kind}: ${w.title}`;
  $('#pTitle').textContent = w.title; $('#pMeta').textContent = `${meta(w)}. ${open + 1} of ${shown.length}`; $('#pLink').href = w.url;
}
reel.addEventListener('click', e => { const c = e.target.closest('.card'); if (c) { show(+c.dataset.i); player.showModal(); } });
$('#pPrev').onclick = () => show(open - 1); $('#pNext').onclick = () => show(open + 1); $('#pClose').onclick = () => player.close();
player.addEventListener('click', e => { if (e.target === player) player.close(); });
player.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') show(open - 1); if (e.key === 'ArrowRight') show(open + 1); });

/* ---------- Statement that lights up word by word ---------- */
const words = $('#words');
words.innerHTML = words.textContent.split(' ').map(w => `<span>${w}</span>`).join(' ');
const wordEls = [...words.children];

/* ---------- Sound: a small beat made in the browser, no audio files ---------- */
const bars = new Array(8).fill(0.2); let low = 0, audio = null;
function startAudio() {
  const ac = new (window.AudioContext || window.webkitAudioContext)(), out = ac.createGain(), an = ac.createAnalyser(), squash = ac.createDynamicsCompressor();
  an.fftSize = 256; an.smoothingTimeConstant = 0.72; out.gain.value = 0; out.connect(squash).connect(an).connect(ac.destination);
  const noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), nd = noise.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  const tone = (f, t, len, type, vol, cut) => {
    const o = ac.createOscillator(), g = ac.createGain(), l = ac.createBiquadFilter();
    o.type = type; o.frequency.value = f; l.type = 'lowpass'; l.frequency.setValueAtTime(cut, t); l.frequency.exponentialRampToValueAtTime(cut * 0.3, t + len);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(l).connect(g).connect(out); o.start(t); o.stop(t + len + 0.05); return o;
  };
  const hit = (t, len, vol, freq) => {
    const s = ac.createBufferSource(), g = ac.createGain(), h = ac.createBiquadFilter(); s.buffer = noise; h.type = 'highpass'; h.frequency.value = freq;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(h).connect(g).connect(out); s.start(t, Math.random() * 0.5); s.stop(t + len);
  };
  const chords = [[57, 60, 64, 67], [53, 57, 60, 64], [60, 64, 67, 71], [55, 59, 62, 65]], hz = n => 440 * 2 ** ((n - 69) / 12), S = 60 / 88 / 4;
  let n = 0, next = ac.currentTime + 0.1;
  const plan = () => {
    while (next < ac.currentTime + 0.35) {
      const b = n % 16, c = chords[(n >> 4) % 4], t = next + (n % 2 ? S * 0.16 : 0);
      if (b === 0 || b === 7 || b === 10) { const o = tone(120, t, 0.32, 'sine', 0.85, 900); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.12); }
      if (b === 4 || b === 12) hit(t, 0.17, 0.3, 1400);
      if (b % 2 === 0) hit(t, 0.045, 0.09, 7500);
      if (b === 0) c.forEach(m => tone(hz(m), t, S * 15, 'sawtooth', 0.045, 1300));
      if (b === 0 || b === 6 || b === 11) tone(hz(c[0] - 24), t, S * 4, 'triangle', 0.32, 420);
      if ([2, 5, 8, 13].includes(b)) tone(hz(c[(n * 3) % 4] + 12), t, 0.5, 'sine', 0.075, 4000);
      n++; next += S;
    }
  };
  return { ac, out, an, data: new Uint8Array(an.frequencyBinCount), timer: setInterval(plan, 90) };
}
const soundBtn = $('#sound'); let playing = false;
soundBtn.addEventListener('click', () => {
  try { audio = audio || startAudio(); } catch (e) { $('#soundLabel').textContent = 'Sound not available'; return; }
  playing = !playing; audio.ac.resume();
  audio.out.gain.setTargetAtTime(playing ? 0.55 : 0, audio.ac.currentTime, 0.12);
  soundBtn.setAttribute('aria-pressed', playing); $('#soundLabel').textContent = playing ? 'Sound on' : 'Play sound';
});
document.addEventListener('visibilitychange', () => { if (audio) document.hidden ? audio.ac.suspend() : playing && audio.ac.resume(); });
function listen(t) {
  if (audio && playing) {
    audio.an.getByteFrequencyData(audio.data); const edges = [0, 1, 2, 4, 7, 12, 20, 34, 60];
    for (let i = 0; i < 8; i++) { let m = 0; for (let k = edges[i]; k < edges[i + 1]; k++) m = Math.max(m, audio.data[k]); bars[i] = mix(bars[i], clamp(m / 235 + i * 0.03, 0.06, 1), 0.4); }
    low = mix(low, clamp((audio.data[0] + audio.data[1]) / 440, 0, 1) ** 3, 0.4);
  } else {
    for (let i = 0; i < 8; i++) bars[i] = mix(bars[i], 0.42 + 0.3 * Math.sin(t * 1.4 + i * 0.9) + 0.14 * Math.sin(t * 2.7 + i * 2.1), 0.1);
    low = mix(low, 0, 0.1);
  }
  soundBtn.style.setProperty('--beat', low.toFixed(2));
}

/* ---------- Camera stops: one per section ----------
   at = point looked at, d = distance, yaw/pitch = angle, x/y = where he sits on screen
   (x in half screen widths, y in half screen heights) */
const CAM = {
  top:   { at: [0, -0.16, 0], d: 4.75, yaw: 0.16, pitch: 0.02, x: 0, y: -0.1 },
  say:   { at: [0.05, 0.33, 0.4], d: 2.55, yaw: -0.34, pitch: 0.03, x: 0.57, y: 0 },
  gigs:  { at: [0.36, -0.12, 0.5], d: 3.3, yaw: 0.62, pitch: 0.03, x: -0.52, y: 0 },
  face:  { at: [0, 0.12, 0.3], d: 3.1, yaw: 0.1, pitch: -0.05, x: -0.52, y: 0 },
  side:  { at: [0.2, 0.22, 0], d: 3.3, yaw: 1.2, pitch: 0.06, x: -0.52, y: 0 },
  work:  { at: [0, 0.1, 0], d: 6.4, yaw: -0.3, pitch: 0.12, x: 0.0, y: 0.42 },
  reach: { at: [0, -0.78, 0.35], d: 2.9, yaw: -0.32, pitch: 0.14, x: 0.54, y: 0 },
  kols:  { at: [0.1, 0.08, 0], d: 3.1, yaw: 1.12, pitch: 0.08, x: -0.56, y: 0 },
  brief: { at: [0, -0.2, 0], d: 4.9, yaw: -0.22, pitch: 0.0, x: 0.5, y: 0.02 }
};
const stops = [...document.querySelectorAll('[data-cam]')].map(el => ({ el, cam: CAM[el.dataset.cam], id: el.dataset.cam }));
const flat = c => [...c.at, c.d, c.yaw, c.pitch, c.x, c.y];
let gigLook = null, splash = 0;
$('#gigList').addEventListener('pointerover', e => { const b = e.target.closest('.gig'); if (b) gigLook = b.dataset.look; });
$('#gigList').addEventListener('focusin', e => { const b = e.target.closest('.gig'); if (b) gigLook = b.dataset.look; });
$('#gigList').addEventListener('pointerleave', () => gigLook = null);

function camera() {
  const H = innerHeight, narrow = innerWidth <= 860; let best = null;
  for (let i = 0; i < stops.length; i++) {             // each stop holds, then glides to the next
    const r = stops[i].el.getBoundingClientRect(); if (r.top > H * 0.98) break;
    const t = i ? ease(clamp((H * 0.98 - r.top) / (H * 0.66), 0, 1)) : 1;
    let c = stops[i].cam;
    if (stops[i].id === 'gigs' && gigLook) c = { ...CAM[gigLook], x: CAM.gigs.x };
    const f = flat(c); best = best ? best.map((v, k) => mix(v, f[k], t)) : f;
  }
  if (narrow) { best = best.slice(); best[3] *= clamp(0.62 / (innerWidth / H), 1, 1.5); best[6] = 0; best[7] = 0.29 + best[7] * 0.3; }
  else { best = best.slice(); best[3] *= clamp(1.72 * H / innerWidth, 1, 1.6); }   // squarer windows: step back
  return best;
}

/* ---------- Frame loop ---------- */
let stage = null, scale = 1, cam = null, look = [0, 0], aim = [0, 0], form = 0, clock = 0, last = 0, seen = 0, sum = 0, count = 0;
const canvas = $('#stage'), began = performance.now(), test = window.__TEST__;
function resize() {
  const dpr = Math.min(devicePixelRatio || 1, 1.5), cap = Math.sqrt(1500000 / (innerWidth * innerHeight * dpr * dpr));
  const k = dpr * Math.min(1, cap) * scale; canvas.width = Math.round(innerWidth * k); canvas.height = Math.round(innerHeight * k);
}
addEventListener('resize', () => { resize(); bend(); });
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') aim = [(e.clientX / innerWidth * 2 - 1) * 0.5, (e.clientY / innerHeight * 2 - 1) * 0.24]; }, { passive: true });
root.addEventListener('pointerleave', () => aim = [0, 0]);

function drops(t) {                                    // loose gold orbiting him; a beat or a tap throws it outward
  const d = [], push = 1 + low * 0.35 + splash * 0.5;
  for (let i = 0; i < 7; i++) {
    const a = t * (0.32 + i * 0.045) * (i % 2 ? 1 : -1) + i * 0.9, R = (1.02 + 0.13 * Math.sin(t * 0.7 + i * 2)) * push * mix(0.62, 1, form);
    d.push(Math.sin(a) * R, 0.15 + Math.sin(t * 0.55 + i * 1.7) * 0.78 * mix(0.6, 1, form), Math.cos(a) * R * 0.72 - 0.12, (0.05 + 0.028 * (i % 3)) * (1 + low * 0.7) * mix(1.9, 1, form));
  }
  return d;
}
function paint(dt) {
  clock += dt; listen(clock); splash *= Math.exp(-dt * 3.2);
  const y = scrollY, H = innerHeight;
  root.style.setProperty('--off', ease(clamp(y / (H * 0.9), 0, 1)).toFixed(3));
  const s = $('#say').getBoundingClientRect(), p = clamp((-s.top + H * 0.35) / (s.height - H * 0.95), 0, 1) * (wordEls.length + 1);
  wordEls.forEach((w, i) => w.style.setProperty('--on', clamp(p - i, 0, 1).toFixed(2)));
  if (!stage) return;
  form = calm ? 1 : clamp(form + dt / 2.3, 0, 1);
  const goal = camera(), k = 1 - Math.exp(-dt * 6); cam = cam && !calm ? cam.map((v, i) => mix(v, goal[i], k)) : goal;
  look = look.map((v, i) => mix(v, aim[i], 1 - Math.exp(-dt * 4)));
  const c = calm ? 0 : clock, aspect = innerWidth / H;
  stage.draw({ t: c, form: ease(form), look: [look[0] + Math.sin(c * 0.5) * 0.05, look[1] + Math.sin(c * 0.8) * 0.02 + low * 0.05],
    at: cam.slice(0, 3), dist: cam[3], yaw: cam[4] + (1 - ease(form)) * 1.6, pitch: cam[5], shift: [cam[6] * aspect, cam[7]], drops: drops(c), bars, low });
}
function loop(now) {
  requestAnimationFrame(loop);
  const ms = last ? now - last : 16; last = now; paint(clamp(ms / 1000, 0.001, 0.05));
  const sec = (now - began) / 1000, two = n => String(Math.floor(n)).padStart(2, '0');
  $('#clock').textContent = `${two(sec / 60)}:${two(sec % 60)}:${two(sec % 1 * 24)}`;
  if (!stage || ms > 1500 || ++seen < 8) return;       // keep it smooth: lower the detail on slower devices
  sum += ms; count++; if (sum < 1100 || count < 5) return;
  const avg = sum / count; sum = count = 0;
  if (avg > 170 && scale <= 0.45) still();
  else if (avg > 27 && scale > 0.42) { scale *= avg > 60 ? 0.6 : 0.8; resize(); }
}
function still() { stage = null; root.classList.remove('live'); root.classList.add('still'); root.style.setProperty('--load', 1); }
canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); still(); });

fill(); refresh(); resize();
(async () => {
  try {
    if (document.fonts) await Promise.race([document.fonts.load('200px Anton', '523'), new Promise(r => setTimeout(r, 1500))]);
    stage = await Gold.create(canvas, p => root.style.setProperty('--load', p), test || {});
    if (!stage) return still();
    paint(0.001); root.classList.add('live');
    if (test) window.STEP = sec => { for (; sec > 0; sec -= 0.05) { const d = stage; stage = sec > 0.05 ? { draw() {} } : d; paint(0.05); stage = d; } };
  } catch (e) { console.warn('3D is off:', e.message); still(); }
})();
if (!test) requestAnimationFrame(loop);
