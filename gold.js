/*
 * gold.js: the liquid-gold character. Plain WebGL2, no libraries.
 *
 *   1. SCULPT describes the character with maths (a distance field).
 *   2. At load it is baked once into a small 3D texture, so drawing it later is cheap.
 *   3. VIEW ray-marches that texture every frame and melts moving gold drops into it.
 *
 * Use:  const g = await Gold.create(canvas, onProgress);  g.draw(state)
 * create() returns null when the device cannot run it; the page then shows poster.webp.
 */
window.Gold = (() => {
  'use strict';

  const BOX_MIN = [-1.3, -1.62, -0.95], BOX_MAX = [1.3, 1.3, 1.2];

  const VERT = `#version 300 es
  in vec2 a; out vec2 uv; void main(){ uv=a*.5+.5; gl_Position=vec4(a,0.,1.); }`;

  const SCULPT = `#version 300 es
  precision highp float;
  in vec2 uv; layout(location=0) out vec4 o;
  uniform float uZ; uniform int uPass; uniform vec3 uMin,uMax;
  float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
  float smax(float a,float b,float k){return -smin(-a,-b,k);}
  mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
  float ell(vec3 p,vec3 r){float k0=length(p/r),k1=length(p/(r*r));return k0*(k0-1.)/k1;}
  float cap(vec3 p,vec3 a,vec3 b,float r){vec3 pa=p-a,ba=b-a;return length(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.,1.))-r;}
  float rbox2(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
  float cyl(vec3 p,float r,float h,float e){vec2 d=vec2(length(p.xy)-r,abs(p.z)-h)+e;return min(max(d.x,d.y),0.)+length(max(d,0.))-e;}
  float hash(float n){return fract(sin(n*127.1)*43758.5453);}
  // distance to a bent strand, and how far along it we are
  vec2 strand(vec3 p,vec3 a,vec3 b,vec3 c){
    float best=1e9,at=0.; vec3 prev=a;
    for(int i=1;i<=9;i++){float t=float(i)/9.;vec3 q=mix(mix(a,b,t),mix(b,c,t),t);
      vec3 pa=p-prev,ba=q-prev;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);float d=length(pa-ba*h);
      if(d<best){best=d;at=(float(i-1)+h)/9.;} prev=q;}
    return vec2(best,at);
  }
  // materials: gold, lens, medal. Everything else is black lacquer
  void add(inout float d,inout vec4 m,float e,vec4 n){ if(e<d){d=e;m=n;} }
  const vec4 BLACK=vec4(0),SKIN=vec4(1,0,0,1),GOLD=vec4(1,0,0,0),LENS=vec4(0,1,0,0),MEDAL=vec4(1,0,1,0);
  float sculpt(vec3 p,out vec4 m){
    vec3 q=vec3(abs(p.x),p.yz);
    // head
    float head=ell(p-vec3(0,.33,-.03),vec3(.55,.62,.6));
    float f=smin(head,ell(p-vec3(0,-.03,.13),vec3(.42,.4,.45)),.22);
    f=smin(f,length(q-vec3(.27,.06,.4))-.17,.14);
    f=smin(f,ell(p-vec3(0,-.31,.36),vec3(.18,.12,.15)),.14);
    f=smin(f,ell(p-vec3(0,.17,.66),vec3(.1,.085,.1)),.09);
    f=smin(f,length(q-vec3(.085,.145,.62))-.055,.05);
    float neck=cap(p,vec3(0,-.35,-.06),vec3(0,-1.,-.1),.25);
    f=smin(f,neck,.12);
    // a calm smile: one soft crease with raised corners
    float g=p.y+.118-q.x*q.x*1.15;
    float line=length(vec2(max(q.x-.185,0.),g));
    float front=.2-p.z;
    f+=.034*smoothstep(.034,.0,line)*step(front,0.);
    f-=.016*smoothstep(.075,.0,length(vec2(q.x*.42,g+.062)))*step(front,0.);
    m=SKIN; float d=f;
    // goggles
    vec3 e=q-vec3(.262,.4,.565); e.xz=rot(-.42)*e.xz;
    float bend=e.z+e.x*e.x*.35;
    float w=rbox2(e.xy,vec2(.222,.17),.1);
    float ring=length(max(vec2(abs(w)-.022,abs(bend)-.055),0.))-.02;
    ring=min(ring,length(max(vec2(max(w,0.),abs(bend+.05)-.05),0.))-.012);
    add(d,m,ring,BLACK);
    add(d,m,max(w+.012,abs(bend-.012+dot(e.xy,e.xy)*.55)-.03),LENS);
    add(d,m,cap(q,vec3(0,.43,.66),vec3(.09,.41,.64),.03),BLACK);
    add(d,m,length(max(vec2(abs(w+.028)-.007,abs(bend-.066)-.012),0.))-.006,GOLD);
    add(d,m,smax(abs(head-.03)-.018,abs(p.y-.4)-.06,.02)+step(.5,p.z)*.2,BLACK);
    // headphones
    vec3 c=(q-vec3(.6,.27,-.04)).yzx;
    add(d,m,cyl(c,.225,.1,.05),BLACK);
    add(d,m,cyl(c-vec3(0,0,.075),.165,.045,.02),GOLD);
    add(d,m,cyl(c-vec3(0,0,.12),.085,.02,.012),BLACK);
    float bandR=length(vec2(length(p.xy-vec2(0,.36))-.8,(p.z+.05)*.55))-.045;
    add(d,m,smax(bandR,.36-p.y,.03),GOLD);
    // dreads: golden strands with black bands
    float hair=1e9,tag=0.;
    hair=smax(ell(p-vec3(0,.5,-.1),vec3(.6,.56,.62)),(p.z*.9-p.y+.36),.12);
    for(int i=0;i<30;i++){
      float n=float(i),s=mod(n,2.)*2.-1.,k=floor(n/2.)/14.,j=hash(n+3.),j2=hash(n+9.);
      float ang=mix(-.95,2.55,k)+(j-.5)*.2;            // front to back
      vec3 dir=vec3(s*sin(max(ang+.95,0.)*.86+.16),0,cos(max(ang+.95,0.)*.86+.16));
      vec3 a=vec3(dir.x*.26,.93+(j-.5)*.06,dir.z*.26-.06);
      float fr=smoothstep(.55,.95,dir.z);
      vec3 b=a+dir*(.62-.12*fr)+vec3(0,.14+.12*j2,0);
      vec3 z=vec3(dir.x*(.8+.16*j),mix(-.42-.34*j2,.66-.06*j,fr),dir.z*(.72+.1*j)-.02);
      vec2 h=strand(p,a,b,z);
      float r=.072*(1.-.28*h.y)+.006*sin(h.y*74.+n);
      hair=smin(hair,h.x-r,.045);
      float bt=.62+.2*j; if(fr<.4) tag=max(tag,step(h.x,.1)*smoothstep(.034,.03,abs(h.y-bt)));
      if(fr<.4) hair=smin(hair,max(h.x-r-.016,(abs(h.y-bt)-.03)*1.3),.01);
    }
    add(d,m,hair,mix(GOLD,BLACK,tag));
    // jacket, collar, chain and medal
    float body=ell(p-vec3(0,-1.38,-.12),vec3(1.12,.56,.5));
    body=smin(body,ell(q-vec3(.78,-1.3,-.12),vec3(.36,.4,.36)),.2);
    body=smax(body,-(p.y+1.5),.1);
    body=smax(body,-(neck-.05),.05);
    add(d,m,body,BLACK);
    float col=abs(length(vec3(p.x,(p.y+.9+p.z*.42)*1.15,p.z+.07))-.42)-.022;
    col=smax(col,abs(p.y+.8+p.z*.5-q.x*.18)-.13,.03);
    col=smax(col,.07-q.x+max(-p.z,0.)*9.,.03);
    add(d,m,col,GOLD);
    vec3 t=p-vec3(0,-.98,.06); t.yz=rot(-.62)*t.yz;
    float an=atan(t.x,t.z);
    float chain=length(vec2(length(t.xz)-.46,t.y))-.026-.009*sin(an*46.);
    add(d,m,chain,GOLD);
    vec3 md=p-vec3(0,-1.19,.43); md.yz=rot(.2)*md.yz;
    float disc=cyl(md,.2,.028,.014);
    disc=smin(disc,length(vec2(length(md.xy)-.19,md.z))-.024,.01);
    add(d,m,disc,MEDAL);
    // studio mic
    vec3 mp=p-vec3(.66,-.42,.86); mp.xy=rot(.62)*mp.xy; mp.yz=rot(-.35)*mp.yz;
    float mic=cap(mp,vec3(0,.13,0),vec3(0,-.02,0),.115);
    float mesh=sin(mp.y*95.)*sin(atan(mp.x,mp.z)*14.)*.0035;
    add(d,m,mic+mesh,GOLD);
    add(d,m,cyl(vec3(mp.xz,mp.y+.05),.128,.024,.012),BLACK);
    add(d,m,cap(mp,vec3(0,-.12,0),vec3(0,-.36,0),.085),BLACK);
    add(d,m,cyl(vec3(mp.xz,mp.y+.34),.092,.014,.008),GOLD);
    add(d,m,min(cap(p,vec3(.86,-.68,.74),vec3(1.02,-1.02,.5),.022),cap(p,vec3(1.02,-1.02,.5),vec3(.95,-1.6,.42),.022)),GOLD);
    return d;
  }
  void main(){
    vec3 p=mix(uMin,uMax,vec3(uv,uZ)); vec4 m; float d=sculpt(p,m);
    o=uPass==0?vec4(d,0,0,1):m;
  }`;

  const VIEW = `#version 300 es
  precision highp float; precision highp sampler3D;
  in vec2 uv; out vec4 o;
  uniform sampler3D uVol,uMat; uniform sampler2D uSeal;
  uniform vec3 uMin,uMax,uCell,uEye,uX,uY,uZz; uniform vec2 uRes,uShift;
  uniform float uFov,uT,uForm,uBeat,uLow,uPx; uniform vec4 uDrop[7]; uniform float uBars[8]; uniform vec2 uLook;
  float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
  vec3 turn(vec3 p){                                   // the head follows the cursor, shoulders stay
    float w=smoothstep(-.95,-.3,p.y); float a=uLook.x*w,b=uLook.y*w;
    float c=cos(a),s=sin(a); p.xz=mat2(c,s,-s,c)*p.xz;
    c=cos(b);s=sin(b); p.y+=.3; p.yz=mat2(c,s,-s,c)*p.yz; p.y-=.3; return p;
  }
  float solid(vec3 p){
    vec3 c=clamp(p,uMin+uCell,uMax-uCell);
    return textureLod(uVol,(c-uMin)/(uMax-uMin),0.).r+length(p-c);
  }
  float goo(vec3 p){
    float d=1e9; for(int i=0;i<7;i++) d=smin(d,length(p-uDrop[i].xyz)-uDrop[i].w,.3); return d;
  }
  float map(vec3 p){
    float g=goo(p);
    if(uForm<.999){
      float blob=length((p-vec3(0,-.1,0))/vec3(1.,1.1,1.))-.78;
      blob+=.07*sin(p.x*5.+uT*1.7)*sin(p.y*4.6-uT*1.3)*sin(p.z*5.2+uT*1.1);
      return smin(mix(blob,solid(turn(p)),uForm),g,.24);
    }
    return smin(solid(turn(p)),g,.09);
  }
  vec3 nrm(vec3 p,float h){
    const vec2 k=vec2(1,-1);
    return normalize(k.xyy*map(p+k.xyy*h)+k.yyx*map(p+k.yyx*h)+k.yxy*map(p+k.yxy*h)+k.xxx*map(p+k.xxx*h));
  }
  float soft(float x,float a,float b,float s){return smoothstep(a-s,a+s,x)*smoothstep(b+s,b-s,x);}
  vec3 studio(vec3 r,float s){                         // warm softboxes in a dark room
    vec3 c=vec3(.026,.02,.012)+vec3(.075,.048,.016)*smoothstep(-.5,1.,r.y);
    c+=vec3(1.,.9,.68)*4.6*soft(r.x,-.62,.28,s)*soft(r.y,.62,.9,s);
    c+=vec3(1.,.8,.45)*3.3*soft(atan(r.x,r.z),-1.75,-1.2,s)*soft(r.y,-.45,.72,s);
    c+=vec3(1.,.72,.32)*2.9*soft(atan(r.x,r.z),1.45,2.1,s)*soft(r.y,-.6,.6,s);
    c+=vec3(1.,.93,.78)*1.5*soft(atan(r.x,r.z),.42,.66,s*.6)*soft(r.y,-.1,.6,s);
    c+=vec3(.9,.45,.08)*.5*smoothstep(-.2,-1.,r.y);
    return c*(1.+uLow*.5);
  }
  vec3 shade(vec3 p,vec3 rd,float t){
    vec3 n=nrm(p,max(uCell.x*.95,.0012*t)),q=turn(p);
    vec4 m=textureLod(uMat,(q-uMin)/(uMax-uMin),0.);
    float g=max(goo(p),0.), wet=max(1.-smoothstep(.0,.07,g-max(solid(q),0.)+.02),smoothstep(1.,.86,uForm));
    m=mix(m,vec4(1,0,0,0),wet);
    vec3 r=reflect(rd,n); float nv=max(dot(n,-rd),0.),fr=pow(1.-nv,5.);
    float ao=clamp(.35+map(p+n*.05)*6.+map(p+n*.14)*3.,0.,1.);
    float hid=1.; for(float h=.07,i=0.;i<9.;i++){float d=map(p+r*h);hid=min(hid,6.*d/h);h+=max(d,.045);}
    hid=clamp(hid*.6+.4,.12,1.);
    vec3 F=mix(vec3(1.,.69,.2),vec3(1.,.9,.62),fr);
    float satin=m.w*(1.-wet);
    vec3 gold=(studio(r,mix(.14,.5,satin))*F*mix(1.1,.62,satin)+studio(n,.9)*vec3(.6,.35,.07)*mix(.35,.75,satin))*mix(.32,1.,ao)*hid;
    gold+=vec3(.12,.07,.012)*ao;
    if(m.z>.5){                                        // medal lettering
      vec2 s=(q.xy-vec2(0,-1.19))/.19*.5+.5; float e=.012;
      float a=texture(uSeal,vec2(s.x,1.-s.y)).r,b=texture(uSeal,vec2(s.x+e,1.-s.y-e)).r;
      gold=max(gold*(.5+.85*a)+vec3(1.,.74,.3)*(a-b)*.6,0.);
    }
    vec3 lac=vec3(.010,.008,.006)*(.5+ao)+studio(r,.1)*(.05+.6*fr)*vec3(1.,.93,.8)*hid*ao+studio(n,1.)*.016;
    vec3 col=mix(lac,gold,m.x);
    if(m.y>.02){                                       // lenses: a glowing level meter behind glass
      vec2 s=q.xy; s.x=abs(s.x)-.262; s-=vec2(0,.4); float bx=(s.x+.2)/.4*8.; int b=int(clamp(bx,0.,7.));
      if(q.x<0.) b=7-b;
      float lvl=uBars[b], on=smoothstep(.06,.14,fract(bx))*smoothstep(.94,.86,fract(bx));
      float y=(s.y+.15)/.3, seg=smoothstep(.1,.25,fract(y*9.))*step(y,lvl);
      vec3 ins=mix(vec3(.10,.055,.004),vec3(.018,.012,.004),smoothstep(-.16,.12,s.y));
      ins+=mix(vec3(1.5,.62,.05),vec3(2.,1.45,.45),y)*on*seg;
      col=mix(col,ins*.95+studio(r,.05)*(.07+.8*fr),m.y);
    }
    return col;
  }
  void main(){
    vec2 s=(gl_FragCoord.xy*2.-uRes)/uRes.y-uShift;
    vec3 rd=normalize(uX*s.x*uFov+uY*s.y*uFov-uZz), ro=uEye;
    vec3 lo=uMin-.25,hi=uMax+.25, a=(lo-ro)/rd,b=(hi-ro)/rd, mn=min(a,b),mx=max(a,b);
    float t=max(max(mn.x,mn.y),max(mn.z,0.)),end=min(mx.x,min(mx.y,mx.z));
    o=vec4(0); if(t>end) return;
    float near=1e9,nt=t; bool hit=false; float px=uPx*uFov*1.4;
    for(int i=0;i<84;i++){
      float d=map(ro+rd*t); float k=d/t;
      if(k<near){near=k;nt=t;}
      if(d<.0008*t){hit=true;break;}
      t+=d*.86; if(t>end) break;
    }
    float al=hit?1.:smoothstep(px,0.,near); if(al<.004) return;
    vec3 p=ro+rd*(hit?t:nt), c=shade(p,rd,t);
    c*=smoothstep(-1.62,-1.05,p.y);                    // shoulders fade into the dark
    al*=smoothstep(-1.56,-1.2,p.y);
    c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);           // filmic curve
    c=pow(clamp(c,0.,1.),vec3(1./2.2));
    o=vec4(c*al,al);
  }`;

  function seal() {                                    // the 523 score, stamped on the medal
    const c = document.createElement('canvas'); c.width = c.height = 512;
    const g = c.getContext('2d'); g.fillStyle = '#555'; g.fillRect(0, 0, 512, 512);
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '400 250px Anton, Impact, sans-serif'; g.fillText('523', 256, 268);
    g.strokeStyle = '#bbb'; g.lineWidth = 10; g.beginPath(); g.arc(256, 256, 205, 0, 7); g.stroke();
    return c;
  }

  async function create(canvas, progress, opt = {}) {
    const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: !opt.force });
    if (!gl || !(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'))) return null;
    const par = gl.getExtension('KHR_parallel_shader_compile');
    const pause = () => new Promise(r => opt.force ? setTimeout(r) : requestAnimationFrame(r));

    const quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    function start(frag) {
      const p = gl.createProgram();
      [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, frag]].forEach(([k, src]) => {
        const s = gl.createShader(k); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s);
        p.log = () => gl.getShaderInfoLog(s);
      });
      gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); return p;
    }
    async function finish(p) {                         // compile without freezing the page
      if (par) while (!gl.getProgramParameter(p, par.COMPLETION_STATUS_KHR)) await pause();
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(p.log() || gl.getProgramInfoLog(p));
      const cache = {}; p.u = n => cache[n] = cache[n] || gl.getUniformLocation(p, n); return p;
    }
    const bake = start(SCULPT), view = start(VIEW);
    await finish(bake); progress(0.15);

    const small = Math.min(screen.width, screen.height) < 700;
    const K = opt.detail || (small ? 0.62 : 1);
    const N = [Math.round(208 * K), Math.round(234 * K), Math.round(172 * K)];
    const fb = gl.createFramebuffer();
    async function volume(size, pass, internal, format, type, from, to) {
      const tex = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_3D, tex);
      gl.texStorage3D(gl.TEXTURE_3D, 1, internal, ...size);
      [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(f => gl.texParameteri(gl.TEXTURE_3D, f, gl.LINEAR));
      [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T, gl.TEXTURE_WRAP_R].forEach(f => gl.texParameteri(gl.TEXTURE_3D, f, gl.CLAMP_TO_EDGE));
      gl.useProgram(bake); gl.uniform3fv(bake.u('uMin'), BOX_MIN); gl.uniform3fv(bake.u('uMax'), BOX_MAX); gl.uniform1i(bake.u('uPass'), pass);
      for (let z = 0; z < size[2]; z++) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
        gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, tex, 0, z);
        if (!z && gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('float textures not available');
        gl.viewport(0, 0, size[0], size[1]); gl.uniform1f(bake.u('uZ'), (z + 0.5) / size[2]);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        if (z % 8 === 7) { progress(from + (to - from) * z / size[2]); await pause(); }
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); return tex;
    }
    const vol = await volume(N, 0, gl.R16F, gl.RED, gl.HALF_FLOAT, 0.15, 0.7);
    const mat = await volume(N.map(n => n), 1, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, 0.7, 0.92);
    await finish(view);

    const sealTex = gl.createTexture(); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, sealTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, seal()); gl.generateMipmap(gl.TEXTURE_2D);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_3D, vol);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_3D, mat);
    gl.useProgram(view);
    gl.uniform1i(view.u('uVol'), 0); gl.uniform1i(view.u('uMat'), 1); gl.uniform1i(view.u('uSeal'), 2);
    gl.uniform3fv(view.u('uMin'), BOX_MIN); gl.uniform3fv(view.u('uMax'), BOX_MAX);
    gl.uniform3fv(view.u('uCell'), N.map((n, i) => (BOX_MAX[i] - BOX_MIN[i]) / n));
    progress(1);

    const FOV = 0.36, sub = (a, b) => a.map((v, i) => v - b[i]);
    const norm = v => { const l = Math.hypot(...v); return v.map(x => x / l); };
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

    // s: {t, form, look[x,y], at[x,y,z], dist, yaw, pitch, shift[x,y], drops[28], bars[8], low, beat}
    function draw(s) {
      const cp = Math.cos(s.pitch), eye = [s.at[0] + Math.sin(s.yaw) * cp * s.dist, s.at[1] + Math.sin(s.pitch) * s.dist, s.at[2] + Math.cos(s.yaw) * cp * s.dist];
      const z = norm(sub(eye, s.at)), x = norm(cross([0, 1, 0], z)), y = cross(z, x);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform3fv(view.u('uEye'), eye); gl.uniform3fv(view.u('uX'), x); gl.uniform3fv(view.u('uY'), y); gl.uniform3fv(view.u('uZz'), z);
      gl.uniform2f(view.u('uRes'), canvas.width, canvas.height); gl.uniform2fv(view.u('uShift'), s.shift);
      gl.uniform1f(view.u('uFov'), FOV); gl.uniform1f(view.u('uPx'), 2 / canvas.height);
      gl.uniform1f(view.u('uT'), s.t); gl.uniform1f(view.u('uForm'), s.form); gl.uniform1f(view.u('uLow'), s.low);
      gl.uniform2fv(view.u('uLook'), s.look); gl.uniform4fv(view.u('uDrop[0]'), s.drops); gl.uniform1fv(view.u('uBars[0]'), s.bars);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    return { draw, gl };
  }
  return { create };
})();
