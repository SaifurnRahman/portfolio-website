// "Your brand on a hoodie" renderer. Loaded on demand after the hero headline
// has painted, so it never blocks it. Plain WebGL2 with one hoodie image; a
// 2D still is drawn instead with reduced motion or without WebGL.

export const STYLES = [
  { k: 'Arched', f: 'Alfa Slab One', file: 'alfa-slab-one', up: 1, arch: 0.34 },
  { k: 'Blackletter', f: 'Pirata One', file: 'pirata-one', up: 0, arch: 0.12, s: 1.25 },
  { k: 'Script', f: 'Yellowtail', file: 'yellowtail', up: 0, arch: 0, rot: -0.105, tail: 1, s: 1.12 },
  { k: 'Tall', f: 'Anton', file: 'anton', up: 1, arch: 0, tall: 1.42, s: 0.95 },
];

export const COLOURS = [
  { k: 'Bone', g: [0.905, 0.835, 0.725], i: [0.655, 0.235, 0.115], gm: 1, l: 0 },
  { k: 'Black', g: [0.15, 0.142, 0.138], i: [0.955, 0.915, 0.86], gm: 1.35, l: 0.016 },
  { k: 'Moss', g: [0.315, 0.345, 0.225], i: [0.95, 0.87, 0.7], gm: 1.15, l: 0.012 },
  { k: 'Orange', g: [0.93, 0.385, 0.09], i: [0.11, 0.075, 0.055], gm: 1.05, l: 0 },
];

export const swatch = (c) => `rgb(${c.g.map((x) => Math.round(x * 255)).join(',')})`;

const IMG_W = 1090;
const IMG_H = 1190;
const BOX = { x: 0.5046, y: 0.462, w: 0.56, h: 0.2185 }; // chest print area, in image units

let fontsLoading;
export function loadPrintFonts() {
  if (!fontsLoading) {
    fontsLoading = Promise.all(
      STYLES.map((s) => {
        const face = new FontFace(s.f, `url(/fonts/${s.file}.woff2) format("woff2")`, { display: 'swap' });
        document.fonts.add(face);
        return face.load().catch(() => null);
      })
    );
  }
  return fontsLoading;
}

// ---- the print: drawn flat, then bent (arch / tall / script tail)
function makePrinter() {
  const W = 1080;
  const H = 460;
  const P = document.createElement('canvas');
  const T = document.createElement('canvas');
  P.width = T.width = W;
  P.height = T.height = H;
  const draw = (text, styleIndex) => {
    const s = STYLES[styleIndex];
    const x = T.getContext('2d');
    const p = P.getContext('2d');
    x.clearRect(0, 0, W, H);
    p.clearRect(0, 0, W, H);
    const w = s.up ? text.toUpperCase() : text;
    let fs = 230 * (s.s || 1);
    x.textAlign = 'center';
    x.textBaseline = 'alphabetic';
    x.fillStyle = '#fff';
    x.font = `${fs}px "${s.f}"`;
    let m = x.measureText(w);
    let a = m.actualBoundingBoxAscent;
    let d = m.actualBoundingBoxDescent;
    const mw = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
    const maxW = s.arch > 0.2 ? 1000 : 960;
    const maxH = (s.arch > 0.2 ? 232 : 300) / (s.tall || 1);
    fs *= Math.min(maxW / Math.max(mw, 1), maxH / Math.max(a + d, 1));
    x.font = `${fs}px "${s.f}"`;
    m = x.measureText(w);
    a = m.actualBoundingBoxAscent;
    d = m.actualBoundingBoxDescent;
    const h = a + d;
    const y0 = (H - h) / 2;
    const cx = W / 2 + (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2;
    x.fillText(w, cx, y0 + a);
    const hw = (m.actualBoundingBoxLeft + m.actualBoundingBoxRight) / 2;
    p.save();
    p.translate(W / 2, H / 2);
    if (s.rot) p.rotate(s.rot);
    p.translate(-W / 2, -H / 2);
    if (s.arch || s.tall) {
      const ta = s.tall || 1;
      for (let i = 0; i < W; i += 1) {
        const u = (i - W / 2) / Math.max(hw, 1);
        if (Math.abs(u) > 1.05) continue;
        const g = ta * (1 + s.arch * u * u * 1.05);
        const top = H / 2 - (h * ta) / 2 + (s.arch > 0.2 ? -h * 0.02 : 0);
        p.drawImage(T, i, y0 - 3, 1.6, h + 6, i, top - 3 * g, 1.6, h * g + 6 * g);
      }
    } else p.drawImage(T, 0, 0);
    if (s.tail) {
      const l = W / 2 - hw * 0.72;
      const r = W / 2 + hw * 0.98;
      const b = H / 2 + h * 0.54;
      p.beginPath();
      p.moveTo(r, b - h * 0.12);
      p.quadraticCurveTo(W / 2 + hw * 0.1, b - h * 0.02, l, b + h * 0.13);
      p.quadraticCurveTo(W / 2 + hw * 0.2, b + h * 0.1, r, b - h * 0.12);
      p.closePath();
      p.fillStyle = '#fff';
      p.fill();
    }
    p.restore();
    return P;
  };
  return { canvas: P, draw };
}

const VS = '#version 300 es\nin vec2 p;out vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0,1);}';
const FS = `#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D h,t0,t1;uniform vec2 lp;uniform vec3 g0,g1,i0,i1;uniform vec2 m0,m1;uniform float w,cw,le;
const vec2 A=vec2(1090.,1190.);
float L(vec2 q,float l){return textureLod(h,q,l).r;}
void main(){vec4 s=texture(h,v);if(s.a<.004){o=vec4(0);return;}
 vec2 e=7./A;float a=L(v+vec2(e.x,0),2.6),b=L(v-vec2(e.x,0),2.6),c=L(v+vec2(0,e.y),2.6),d=L(v-vec2(0,e.y),2.6);
 vec2 e2=26./A;vec2 n=vec2(a-b,c-d)*2.2+vec2(L(v+vec2(e2.x,0),4.6)-L(v-vec2(e2.x,0),4.6),L(v+vec2(0,e2.y),4.6)-L(v-vec2(0,e2.y),4.6))*2.6;
 vec2 dl=(lp-v)*vec2(A.x/A.y,1.);float r=length(dl);float f=exp(-r*r*3.2)*le;float k=dot(n,dl/(r+.12));k=.42*k/(1.+1.1*abs(k));vec2 nl=vec2(L(v+vec2(e2.x,0),5.4)-L(v-vec2(e2.x,0),5.4),L(v+vec2(0,e2.y),5.4)-L(v-vec2(0,e2.y),5.4));
 float grain=s.r-L(v,3.);
 float wv=smoothstep(cw-.09,cw,1.-distance(v,vec2(.5,.46))*1.15);
 vec3 G=mix(g0,g1,wv);vec2 M=mix(m0,m1,wv);
 float sh=pow(s.r/.735,M.x);vec3 col=G*sh+M.y*(.4+sh);
 col*=1.+k*2.1*(.3+f)-.10+.16*f;col+=grain*G*.55;col+=vec3(1.,.72,.45)*f*(.035+.07*G)*sh;
 vec2 q=(v+nl*vec2(.03,.05)-vec2(.5046,.462))/vec2(.56,.2185)+.5;
 if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){float x0=texture(t0,q).a,x1=texture(t1,q).a;float wy=w*1.25-.12+sin(q.x*9.)*.012;float on=smoothstep(wy+.012,wy-.012,q.y);
  float ink=mix(x0,x1,on);float wear=smoothstep(-.085,-.01,grain+.035);ink*=mix(.62,1.,wear)*.965;vec3 I=mix(i0,i1,wv);
  float wet=x1*exp(-pow((q.y-wy)*17.,2.))*step(.001,w)*step(w,.999);
  vec3 P=I*pow(s.r/.735,.72)*(.93+k*1.7*(.3+f)+grain*1.1+.1*f)+vec3(1.,.8,.6)*f*.03;P+=wet*.45;col=mix(col,P,ink);}
 o=vec4(clamp(col,0.,1.)*s.a,s.a);}`;

export function canUseWebGL() {
  try {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    return !!document.createElement('canvas').getContext('webgl2');
  } catch {
    return false;
  }
}

/**
 * Mounts the hoodie on `canvas` (inside `rig`, which tilts). `stage` receives
 * touch input on phones. Returns { set({text, style, colour}), destroy() }.
 */
export async function createHoodie({ canvas, rig, stage, text, style, colour }) {
  const live = canUseWebGL();
  const img = new Image();
  img.src = '/hero/hoodie.webp';
  await Promise.all([img.decode(), loadPrintFonts()]);

  const printer = makePrinter();
  const state = { text, style, colour };
  let destroyed = false;
  const cleanups = [];

  const size = () => {
    const k = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(rig.clientWidth * k);
    if (w && canvas.width !== w) {
      canvas.width = w;
      canvas.height = Math.round((w * IMG_H) / IMG_W);
      return true;
    }
    return false;
  };

  // ---------- 2D still (reduced motion, no WebGL)
  if (!live) {
    const ctx = canvas.getContext('2d');
    const ink = document.createElement('canvas');
    const paint = () => {
      size();
      const W = canvas.width;
      const H = canvas.height;
      const c = COLOURS[state.colour];
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'source-over';
      ctx.filter = `brightness(${1 / 0.735})`;
      ctx.drawImage(img, 0, 0, W, H);
      ctx.filter = 'none';
      ctx.globalCompositeOperation = 'multiply';
      ctx.fillStyle = swatch(c);
      ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'destination-in';
      ctx.drawImage(img, 0, 0, W, H);
      // print
      const P = printer.draw(state.text, state.style);
      const bw = BOX.w * W;
      const bh = BOX.h * H;
      ink.width = Math.round(bw);
      ink.height = Math.round(bh);
      const ic = ink.getContext('2d');
      ic.clearRect(0, 0, ink.width, ink.height);
      ic.drawImage(P, 0, 0, ink.width, ink.height);
      ic.globalCompositeOperation = 'source-in';
      ic.fillStyle = `rgb(${c.i.map((x) => Math.round(x * 255)).join(',')})`;
      ic.fillRect(0, 0, ink.width, ink.height);
      ic.globalCompositeOperation = 'source-over';
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 0.93;
      ctx.drawImage(ink, BOX.x * W - bw / 2, BOX.y * H - bh / 2);
      ctx.globalAlpha = 1;
    };
    paint();
    const ro = new ResizeObserver(() => size() && paint());
    ro.observe(rig);
    return {
      live: false,
      set(next) {
        Object.assign(state, next);
        paint();
      },
      destroy() {
        ro.disconnect();
      },
    };
  }

  // ---------- live WebGL
  const gl = canvas.getContext('webgl2', { premultipliedAlpha: true, antialias: false, alpha: true });
  const compile = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  };
  const pr = gl.createProgram();
  gl.attachShader(pr, compile(gl.VERTEX_SHADER, VS));
  gl.attachShader(pr, compile(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(pr);
  gl.useProgram(pr);
  const bf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, bf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = {};
  for (const n of ['h', 't0', 't1', 'lp', 'g0', 'g1', 'i0', 'i1', 'm0', 'm1', 'w', 'cw', 'le']) U[n] = gl.getUniformLocation(pr, n);
  gl.uniform1i(U.h, 0);
  gl.uniform1i(U.t0, 1);
  gl.uniform1i(U.t1, 2);

  const makeTex = (unit) => {
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    return t;
  };
  const upload = (unit, tex, src) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    gl.generateMipmap(gl.TEXTURE_2D);
  };
  const texH = makeTex(0);
  upload(0, texH, img);
  let tex = [makeTex(1), makeTex(2)];
  const blank = document.createElement('canvas');
  blank.width = blank.height = 4;
  upload(1, tex[0], blank);
  upload(2, tex[1], printer.draw(state.text, state.style));

  // S: light position (lx,ly → tx,ty), tilt, print wipe (w), colour wipe (cw)
  const S = { lx: 0.2, ly: 0.05, tx: 0.62, ty: 0.3, rx: 0, ry: 0, w: 0, cw: 1.02, c0: state.colour, c1: state.colour, le: 0 };
  let raf = 0;
  let last = 0;
  let visible = true;

  const paint = () => {
    const e = (x) => x * x * (3 - 2 * x);
    const A = COLOURS[S.c0];
    const B = COLOURS[S.c1];
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(U.lp, S.lx, S.ly);
    gl.uniform3fv(U.g0, A.g);
    gl.uniform3fv(U.g1, B.g);
    gl.uniform3fv(U.i0, A.i);
    gl.uniform3fv(U.i1, B.i);
    gl.uniform2f(U.m0, A.gm, A.l);
    gl.uniform2f(U.m1, B.gm, B.l);
    gl.uniform1f(U.w, S.w >= 1 ? 1 : e(S.w));
    gl.uniform1f(U.cw, 1.02 - Math.min(S.cw, 1.02) * 1.25);
    gl.uniform1f(U.le, S.le);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const tick = (t) => {
    raf = 0;
    if (destroyed) return;
    const d = Math.min((t - last) / 1000, 0.05);
    last = t;
    const q = 1 - Math.exp(-d * 5.5);
    S.lx += (S.tx - S.lx) * q;
    S.ly += (S.ty - S.ly) * q;
    S.le += (1 - S.le) * (1 - Math.exp(-d * 2.2));
    S.w = Math.min(1, S.w + d / 0.75);
    S.cw = Math.min(1.02, S.cw + d / 0.8);
    const gy = (S.tx - 0.5) * 15;
    const gx = -(S.ty - 0.45) * 9;
    S.ry += (gy - S.ry) * q;
    S.rx += (gx - S.rx) * q;
    rig.style.transform = `rotateX(${S.rx.toFixed(2)}deg) rotateY(${S.ry.toFixed(2)}deg)`;
    paint();
    // Keep going only while something is still moving and the hero is on screen.
    const moving = Math.abs(S.tx - S.lx) + Math.abs(S.ty - S.ly) > 0.0015 || S.w < 1 || S.cw < 1.02 || S.le < 0.995;
    if (moving && visible) raf = requestAnimationFrame(tick);
  };
  const kick = () => {
    if (!raf && visible && !destroyed) {
      last = performance.now();
      raf = requestAnimationFrame(tick);
    }
  };

  size();
  const ro = new ResizeObserver(() => {
    if (size()) paint();
  });
  ro.observe(rig);
  cleanups.push(() => ro.disconnect());

  const io = new IntersectionObserver(([en]) => {
    visible = en.isIntersecting;
    if (visible) kick();
  });
  io.observe(stage);
  cleanups.push(() => io.disconnect());

  // Light follows the mouse (desktop), or the finger and the scroll (touch).
  const aim = (e) => {
    const r = stage.getBoundingClientRect();
    S.tx = Math.min(1.1, Math.max(-0.1, (e.clientX - r.left) / r.width));
    S.ty = Math.min(1.05, Math.max(-0.1, (e.clientY - r.top) / r.height));
    kick();
  };
  const on = (t, ev, fn) => {
    t.addEventListener(ev, fn, { passive: true });
    cleanups.push(() => t.removeEventListener(ev, fn));
  };
  if (window.matchMedia('(hover: hover)').matches) on(window, 'pointermove', aim);
  else {
    on(stage, 'pointermove', aim);
    on(stage, 'pointerdown', aim);
    on(window, 'scroll', () => {
      S.ty = 0.3 + Math.min(0.5, window.scrollY / 900);
      S.tx = 0.62 - Math.min(0.45, window.scrollY / 900);
      kick();
    });
  }

  kick();

  return {
    live: true,
    set(next) {
      const prev = { ...state };
      Object.assign(state, next);
      if (next.colour !== undefined && next.colour !== prev.colour) {
        S.c0 = S.c1;
        S.c1 = state.colour;
        S.cw = 0;
      }
      if ((next.text !== undefined && next.text !== prev.text) || (next.style !== undefined && next.style !== prev.style)) {
        tex = [tex[1], tex[0]];
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, tex[0]);
        upload(2, tex[1], printer.draw(state.text, state.style));
        S.w = 0;
      }
      kick();
    },
    destroy() {
      destroyed = true;
      cancelAnimationFrame(raf);
      cleanups.forEach((f) => f());
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
