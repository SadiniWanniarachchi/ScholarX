import {
  AdditiveBlending, BufferAttribute, BufferGeometry, CustomBlending, DepthTexture, DoubleSide, GLSL3, Group, LinearFilter, Matrix3, Matrix4, Mesh, MeshBasicMaterial, NearestFilter,
  OneFactor, OrthographicCamera, PerspectiveCamera, PlaneGeometry, Points, Scene, ShaderMaterial, Shape, ShapeGeometry, Texture, UnsignedByteType, Vector2, Vector3, Vector4, WebGLRenderer, WebGLRenderTarget,
} from 'three';
import { KEYS, locate, measure } from './route';
import { scene as state, setScene } from './store';
import * as S from './shaders';

const V = (a) => new Vector3(...a);
const url = (k, kind) => `/scene/${k.id}${kind}.webp`;
const LAST = KEYS.length - 1;
const at = (name) => KEYS.findIndex((k) => k.name === name);
const HERO = at('hero');
const GLOBE = at('globe');
const DAWN = at('dawn');
const CUP = V([1.31, 0.72, 0.95]);
const CLOCK = V([1.2452, 0.9485, 0.874]);
const RATIO = 9 / 16;
const PLATE = 1.07; // the photo is slightly larger than the screen, so there is room to lean

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const cat = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);

export async function start(canvas, { onReady, onLost }) {
  const small = Math.min(window.innerWidth, window.innerHeight) < 700;
  const renderer = new WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance', stencil: false });
  if (!renderer.capabilities.isWebGL2) throw new Error('WebGL 2 is missing');
  renderer.autoClear = false;
  const maxDpr = small ? 1.6 : 1.5;
  let scale = 1;
  let dirty = true; // the size changed: apply it at the start of the next frame, so the canvas is never shown empty
  let dead = false;

  /* ---------- photos: fetched one by one, kept on the graphics card only near the camera ---------- */
  const files = KEYS.map(() => null); // bitmaps in memory
  const gpu = new Map(); // index -> { photo, depth }
  const grab = async (src, size) => {
    const r = await fetch(src);
    if (!r.ok) throw new Error(`${src}: ${r.status}`);
    const options = { colorSpaceConversion: 'none', premultiplyAlpha: 'none', imageOrientation: 'flipY' };
    if (size) Object.assign(options, { resizeWidth: size[0], resizeHeight: size[1], resizeQuality: 'high' });
    return createImageBitmap(await r.blob(), options);
  };
  const limit = small ? [1100, 619] : null;
  const wanted = new Map();
  const load = (i) => {
    if (files[i]) return Promise.resolve();
    if (!wanted.has(i)) {
      wanted.set(i, Promise.all([grab(url(KEYS[i], ''), KEYS[i].name ? limit : null), grab(url(KEYS[i], '_d'))])
        .then((pair) => { files[i] = pair; wanted.delete(i); wake(); })
        .catch((e) => { wanted.delete(i); throw e; }));
    }
    return wanted.get(i);
  };
  const texture = (image, filter) => {
    const x = new Texture(image);
    x.generateMipmaps = false; x.minFilter = filter; x.magFilter = filter; x.flipY = false; x.needsUpdate = true;
    return x;
  };
  let uploads = 0;
  const hold = (i, now) => {
    const have = gpu.get(i);
    if (have) { have.used = clockNow; return have; }
    if (!files[i] || (uploads > 0 && !now)) return null;
    uploads += 1;
    const pair = { photo: texture(files[i][0], LinearFilter), depth: texture(files[i][1], LinearFilter), used: clockNow };
    renderer.initTexture(pair.photo);
    renderer.initTexture(pair.depth);
    gpu.set(i, pair);
    return pair;
  };
  const tidy = (i) => {
    const keep = small ? 3 : 5;
    gpu.forEach((v, k) => { if (Math.abs(k - i) > keep) { v.photo.dispose(); v.depth.dispose(); gpu.delete(k); } });
  };

  /* ---------- warp two photos, then join them ---------- */
  const modest = small && ((navigator.deviceMemory || 8) <= 3 || (navigator.hardwareConcurrency || 8) <= 4);
  const [NX, NY] = modest ? [353, 199] : [706, 398]; // one point per depth pixel, plus a skirt
  const grid = new BufferGeometry();
  {
    const p = new Float32Array(NX * NY * 3);
    const edge = (i, n) => (i === 0 ? -0.12 : i === n - 1 ? 1.12 : (i - 1) / (n - 3));
    for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) p.set([edge(x, NX), edge(y, NY), 0], (y * NX + x) * 3);
    const index = new Uint32Array((NX - 1) * (NY - 1) * 6);
    let n = 0;
    for (let y = 0; y < NY - 1; y++) for (let x = 0; x < NX - 1; x++) { const q = y * NX + x; index.set([q, q + 1, q + NX, q + 1, q + NX + 1, q + NX], n); n += 6; }
    grid.setAttribute('position', new BufferAttribute(p, 3));
    grid.setIndex(new BufferAttribute(index, 1));
  }
  const basisOf = (p, q, out) => {
    const f = new Vector3().subVectors(q, p).normalize();
    const r = new Vector3().crossVectors(f, new Vector3(0, 0, 1)).normalize();
    const u = new Vector3().crossVectors(r, f);
    return out.set(r.x, u.x, -f.x, r.y, u.y, -f.y, r.z, u.z, -f.z);
  };
  KEYS.forEach((k) => { k.basis = basisOf(V(k.p), V(k.q), new Matrix3()); });
  const warp = () => new ShaderMaterial({
    glslVersion: GLSL3, vertexShader: S.warpVertex, fragmentShader: S.warpFragment, side: DoubleSide, blending: CustomBlending, blendSrc: OneFactor, blendDst: 200, depthTest: true, depthWrite: true,
    uniforms: { photo: { value: null }, depthMap: { value: null }, eye: { value: new Vector3() }, basis: { value: new Matrix3() }, lens: { value: new Vector2() }, range: { value: new Vector2() }, unit: { value: 1 }, exact: { value: 0 }, toView: { value: new Matrix4() } },
  });
  const views = [warp(), warp()].map((material) => {
    const mesh = new Mesh(grid, material); mesh.frustumCulled = false;
    const world = new Scene(); world.add(mesh);
    const target = new WebGLRenderTarget(4, 4, { minFilter: LinearFilter, magFilter: LinearFilter, type: UnsignedByteType, depthTexture: new DepthTexture(4, 4) });
    target.depthTexture.minFilter = NearestFilter; target.depthTexture.magFilter = NearestFilter;
    return { material, world, target };
  });
  const join = new ShaderMaterial({
    glslVersion: GLSL3, vertexShader: S.joinVertex, fragmentShader: S.joinFragment, depthTest: true, depthWrite: true, depthFunc: 1 /* always */,
    uniforms: Object.fromEntries(Object.entries({
      a: views[0].target.texture, b: views[1].target.texture, za: views[0].target.depthTexture, zb: views[1].target.depthTexture,
      t: 0, roam: 0, foot: 0, time: 0, lamp: 0, torchOn: 0, rain: 1, sun: 0, dim: 0, side: -1, tall: 0, live: 1, aspect: 1.7, lampSize: 0,
      torch: new Vector2(0.6, 0.4), nf: new Vector2(0.05, 120), lampAt: new Vector2(), eye: new Vector3(), ax: new Vector3(), ay: new Vector3(), az: new Vector3(),
    }).map(([k, value]) => [k, { value }])),
  });
  const J = join.uniforms;
  const flat = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const screen = new Scene();
  const sheet = new Mesh(new PlaneGeometry(2, 2), join); sheet.frustumCulled = false; screen.add(sheet);

  /* ---------- the globe turns inside its photo ---------- */
  const globe = { target: null, ready: false, angle: 0, tilt: 0, goal: null, on: 0, pin: 0 };
  const turn = new Matrix4();
  const globeMaterial = new ShaderMaterial({
    glslVersion: GLSL3, vertexShader: S.joinVertex, fragmentShader: S.globeFragment, depthTest: false, depthWrite: false,
    uniforms: { photo: { value: null }, clay: { value: null }, map: { value: null }, basis: { value: new Matrix3() }, turn: { value: new Matrix3() }, eye: { value: new Vector3() }, centre: { value: new Vector3(2.67, 0.27, 0.98) }, lens: { value: new Vector2() }, radius: { value: 0.235 }, amount: { value: 0 }, pin: { value: new Vector4() }, time: { value: 0 } },
  });
  const globeScene = new Scene();
  { const q = new Mesh(new PlaneGeometry(2, 2), globeMaterial); q.frustumCulled = false; globeScene.add(q); }
  const loadGlobe = async () => {
    const [clay, map] = await Promise.all([grab('/scene/globe_clay.webp', limit), grab('/scene/map.webp', small ? [2048, 1024] : null)]);
    if (dead) return;
    globeMaterial.uniforms.clay.value = texture(clay, LinearFilter);
    globeMaterial.uniforms.map.value = texture(map, LinearFilter);
    const [w, h] = limit || [1760, 990];
    globe.target = new WebGLRenderTarget(w, h, { depthBuffer: false });
    globe.ready = true;
    wake();
  };
  // Rest position of the globe in the photos
  const REST = 1.15;
  const setTurn = (spin, lean) => {
    turn.makeRotationZ(REST).multiply(new Matrix4().makeRotationY(0.41)).multiply(new Matrix4().makeRotationZ(spin));
    if (lean) turn.premultiply(new Matrix4().makeRotationAxis(new Vector3(0.93, -0.36, 0), lean));
    globeMaterial.uniforms.turn.value.setFromMatrix4(turn);
  };

  /* ---------- things that really move ---------- */
  const camera = new PerspectiveCamera(50, 1, 0.05, 120);
  camera.up.set(0, 0, 1);
  const world = new Scene();
  const hands = new Group();
  const hand = (length, width, colour, alpha) => {
    const s = new Shape();
    s.moveTo(-width * 0.5, -length * 0.16); s.lineTo(width * 0.5, -length * 0.16); s.lineTo(width * 0.5, length * 0.45);
    s.quadraticCurveTo(width * 2, length * 0.6, width * 0.45, length * 0.74); s.lineTo(0, length); s.lineTo(-width * 0.45, length * 0.74); s.quadraticCurveTo(-width * 2, length * 0.6, -width * 0.5, length * 0.45);
    const g = new ShapeGeometry(s, 10); g.rotateX(Math.PI / 2);
    return new Mesh(g, new MeshBasicMaterial({ color: colour, transparent: true, opacity: alpha, depthTest: false, side: DoubleSide, toneMapped: false }));
  };
  const minute = hand(0.041, 0.0021, 0x120c08, 1);
  const hour = hand(0.0275, 0.0028, 0x120c08, 1);
  const shade = [hand(0.041, 0.0032, 0x1a1008, 0.34), hand(0.0275, 0.004, 0x1a1008, 0.34)];
  shade.forEach((m) => m.position.set(0.0017, 0, -0.0021));
  hands.add(...shade, hour, minute);
  hands.children.forEach((m, i) => { m.renderOrder = i; });
  hands.position.copy(CLOCK); hands.rotation.z = -0.1;
  world.add(hands);

  const motes = (() => {
    const n = small ? 260 : 620;
    const p = new Float32Array(n * 3); const seed = new Float32Array(n * 4);
    let r = 7; const rnd = () => { r = (r * 16807) % 2147483647; return r / 2147483647; };
    for (let i = 0; i < n; i++) {
      const close = i % 2;
      p.set(close ? [mix(-0.4, 2.1, rnd()), mix(-0.3, 1.3, rnd()), mix(0.82, 1.6, rnd())] : [mix(-2.8, 3.4, rnd()), mix(-2.8, 1.9, rnd()), mix(0.1, 3.2, rnd())], i * 3);
      seed.set([rnd(), rnd(), rnd(), rnd()], i * 4);
    }
    const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(p, 3)); g.setAttribute('seed', new BufferAttribute(seed, 4));
    const m = new Points(g, new ShaderMaterial({ vertexShader: S.moteVertex, fragmentShader: S.moteFragment, transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { time: { value: 0 }, px: { value: 1000 }, sun: { value: 0 }, on: { value: 1 } } }));
    m.frustumCulled = false; world.add(m); return m;
  })();
  const steam = new Mesh(new PlaneGeometry(1, 1), new ShaderMaterial({ vertexShader: S.steamVertex, fragmentShader: S.steamFragment, transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { time: { value: 0 }, on: { value: 1 }, right: { value: new Vector3(1, 0, 0) } } }));
  steam.frustumCulled = false; world.add(steam);

  /* ---------- page and pointer ---------- */
  let route = measure();
  let W = 0; let H = 0;
  const applySize = () => {
    dirty = false;
    W = window.innerWidth; H = canvas.parentElement?.clientHeight || window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr) * scale;
    renderer.setPixelRatio(1);
    const w = Math.round(W * dpr); const h = Math.round(H * dpr);
    renderer.setSize(w, h, false);
    views.forEach((v) => v.target.setSize(w, h));
    motes.material.uniforms.px.value = h * 1.6;
  };
  const resize = () => { dirty = true; route = measure(); wake(); };
  const pointer = { x: 0, y: 0, tx: 0, ty: 0, seen: 0 };
  const onPointer = (e) => {
    if (e.pointerType === 'touch') return;
    pointer.tx = (e.clientX / W) * 2 - 1; pointer.ty = -((e.clientY / H) * 2 - 1); pointer.seen = 1;
    wake();
  };

  /* ---------- the loop ---------- */
  let frame = 0; let last = 0; let clockNow = 0; let s = null; let stuck = 0; let lastGoal = 0; let shown = false; let slow = 0; let fast = 0; let idle = 0;
  const lamp = { v: 0 };
  const pose = { p: new Vector3(), q: new Vector3(), f: new Vector3(), l: 30 };
  const read = (x) => {
    const i = clamp(Math.floor(x), 0, LAST - 1); const t = x - i;
    const n = [i - 1, i, i + 1, i + 2].map((j) => KEYS[clamp(j, 0, LAST)]);
    const go = (f, out) => out.set(...[0, 1, 2].map((c) => cat(n[0][f][c], n[1][f][c], n[2][f][c], n[3][f][c], t)));
    go('p', pose.p); go('q', pose.q); go('f', pose.f); pose.l = mix(n[1].l, n[2].l, t);
    return [i, t];
  };
  const basis = new Matrix3(); const right = new Vector3(); const up = new Vector3(); const forward = new Vector3(); const lampAt = V([0.61, 0.76, 1.11]); const tmp = new Vector3();

  function draw(now) {
    frame = 0;
    if (dead) return;
    if (!canvas.isConnected) { stop(); return; }
    const real = Math.min(1, (now - last) / 1000 || 0.016); const dt = Math.min(0.1, real);
    last = now; clockNow = now; uploads = 0;
    if (dirty) applySize();
    const time = state.still ? 0 : (now / 1000) % 3600;

    const place = locate(route, window.scrollY);
    const goal = place.s;
    if (s === null) s = goal;
    const g = clamp(Math.floor(goal), 0, LAST - 1);
    const jump = Math.abs(goal - s) > 4; // a menu link: dip to black and cut, instead of racing through the whole room
    const next = Math.abs(goal - s) < 0.0006 ? goal : mix(s, goal, 1 - Math.exp(-dt * 9));
    // Never step onto a photo that has not arrived yet
    const i0 = clamp(Math.floor(next), 0, LAST - 1);
    if (jump || (next !== s && !(hold(i0, true) && hold(i0 + 1, true)))) {
      stuck += real; ask(goal);
      const calm = Math.abs(goal - lastGoal) < 0.05;
      if (stuck > 0.24 && calm && files[g] && files[g + 1]) { s = goal; stuck = 0; }
    } else { s = next; stuck = 0; }
    lastGoal = goal;
    canvas.parentElement?.style.setProperty('--veil', jump || stuck > 0.3 ? 1 : 0);
    if (jump && s !== goal && shown) { loop(); return; }
    // At the first stop there are two photos from the same spot, lamp off and lamp on
    const dusk = Math.abs(s - HERO) < 0.02 && (state.lamp === 0 || lamp.v < 0.995) && !state.still;
    let [i, t] = read(s);
    if (dusk) { i = HERO - 1; t = 1; }
    const A = hold(i, true); const B = hold(i + 1, true);
    if (!A || !B) { ask(s); loop(); return; }

    // pointer and breathing
    pointer.x += (pointer.tx - pointer.x) * (1 - Math.exp(-dt * 4)); pointer.y += (pointer.ty - pointer.y) * (1 - Math.exp(-dt * 4));
    const reach = pose.p.distanceTo(pose.f);
    basisOf(pose.p, pose.q, basis);
    right.setFromMatrix3Column(basis, 0); up.setFromMatrix3Column(basis, 1); forward.setFromMatrix3Column(basis, 2).negate();
    const lean = Math.min(reach, 2.6) * 0.040;
    const live = state.still ? 0 : 1;
    const dx = (pointer.x + Math.sin(time * 0.31) * 0.35) * lean * live; const dy = (pointer.y * 0.6 + Math.sin(time * 0.23 + 1) * 0.25) * lean * live;
    const lookAt = tmp.copy(pose.p).addScaledVector(forward, reach);
    camera.position.copy(pose.p).addScaledVector(right, dx).addScaledVector(up, dy);
    camera.lookAt(lookAt);
    camera.updateMatrixWorld();

    // framing: fill the window, and on tall screens keep the subject in the upper part
    const aspect = W / H; const tall = aspect < 0.95;
    const th = 18 / pose.l / PLATE;
    const roam = tall ? place.roam : 0;
    let hx; let hy; let sx = 0; let sy = 0;
    if (tall) {
      const part = mix(0.66, 0.94, roam); // between stops, with no words to make room for, the picture grows
      hy = (th * RATIO) / part; hx = hy * aspect; sy = -(1 - part);
      const f = tmp.copy(pose.f).applyMatrix4(camera.matrixWorldInverse);
      const room = th / hx - 1;
      sx = clamp(f.x / -f.z / hx, -room, room);
    } else if (aspect > 16 / 9) { hx = th; hy = th / aspect; } else { hy = th * RATIO; hx = hy * aspect; const f = tmp.copy(pose.f).applyMatrix4(camera.matrixWorldInverse); const room = th / hx - 1; sx = clamp((f.x / -f.z / hx) * 0.55, -room, room); }
    const n = 0.05; const far = 120;
    camera.projectionMatrix.set(1 / hx, 0, sx, 0, 0, 1 / hy, sy, 0, 0, 0, -(far + n) / (far - n), (-2 * far * n) / (far - n), 0, 0, -1, 0);
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    const toView = new Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);

    // globe
    const nearGlobe = clamp(1 - Math.abs(s - GLOBE) * 1.15, 0, 1);
    if (nearGlobe > 0 && !globe.ready && !globe.asked) { globe.asked = true; loadGlobe().catch(() => {}); }
    let globePhoto = null;
    if (globe.ready && nearGlobe > 0 && (i === GLOBE || i + 1 === GLOBE)) {
      const { spin } = state;
      if (!spin.active) {
        if (state.place) {
          // turn until the place faces the camera
          const lon = (state.place[1] * Math.PI) / 180;
          const want = 2.85 - lon; const diff = Math.atan2(Math.sin(want - globe.angle), Math.cos(want - globe.angle));
          globe.angle += diff * (state.still ? 1 : 1 - Math.exp(-dt * 3.2));
          globe.tilt += ((state.place[0] * Math.PI) / 180 * 0.8 - globe.tilt) * (state.still ? 1 : 1 - Math.exp(-dt * 3.2));
          spin.x = 0; spin.v = 0;
        } else { spin.v *= Math.exp(-dt * 1.6); globe.angle += (spin.v + 0.10 * live) * dt; globe.tilt *= Math.exp(-dt * 2); }
      } else { globe.angle += spin.x; spin.v = clamp(spin.x / dt, -5, 5); spin.x = 0; }
      const U = globeMaterial.uniforms; const k = KEYS[GLOBE];
      setTurn(globe.angle, globe.tilt);
      const src = i === GLOBE ? A : B;
      U.photo.value = src.photo; U.basis.value = k.basis; U.eye.value.set(...k.p); U.lens.value.set(18 / k.l, (18 / k.l) * RATIO); U.time.value = time;
      U.amount.value = clamp((nearGlobe - 0.35) * 3, 0, 1);
      globe.pin += ((state.place ? 1 : 0) - globe.pin) * (1 - Math.exp(-dt * 6));
      if (state.place) { const [la, lo] = state.place.map((d) => (d * Math.PI) / 180); U.pin.value.set(Math.cos(la) * Math.cos(lo), Math.cos(la) * Math.sin(lo), Math.sin(la), globe.pin); } else U.pin.value.w = globe.pin;
      renderer.setRenderTarget(globe.target); renderer.render(globeScene, flat);
      globePhoto = globe.target.texture;
    }

    [[A, i], [B, i + 1]].forEach(([tex, j], v) => {
      const k = KEYS[j]; const U = views[v].material.uniforms;
      U.photo.value = j === GLOBE && globePhoto ? globePhoto : tex.photo;
      U.depthMap.value = tex.depth; U.eye.value.set(...k.p); U.basis.value = k.basis; U.lens.value.set(18 / k.l, (18 / k.l) * RATIO); U.range.value.set(k.near, k.far); U.toView.value.copy(toView);
      U.exact.value = 1 - clamp((camera.position.distanceTo(U.eye.value) / reach - 0.03) / 0.05, 0, 1);
      U.unit.value = (hx * hy) / (U.lens.value.x * U.lens.value.y * canvas.width * canvas.height);
      renderer.setRenderTarget(views[v].target); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(views[v].world, camera);
    });

    // lamp: off when the visitor arrives, then it is lit
    const away = Math.abs(s - HERO) >= 0.02;
    const lit = away ? 1 : state.lamp;
    lamp.v = away ? 1 : lamp.v + (lit - lamp.v) * (1 - Math.exp(-dt * (lit ? 5 : 9)));
    const flick = lit && lamp.v < 0.96 && live ? lamp.v * (0.62 + 0.38 * Math.sin(now * 0.09) * Math.sin(now * 0.041)) : lamp.v;
    J.torchOn.value = dusk ? 1 : 0;
    J.t.value = J.torchOn.value ? 0 : t;
    J.lamp.value = dusk ? Math.max(flick, 0) : 1;
    J.torch.value.set(pointer.seen && live ? pointer.x * 0.5 + 0.5 : 0.62 + Math.sin(time * 0.5) * 0.05, pointer.seen && live ? pointer.y * 0.5 + 0.5 : 0.42);
    const sun = clamp((s - (DAWN - 1)) / 1, 0, 1);
    J.sun.value = sun; J.rain.value = 1 - clamp((s - (DAWN - 1.7)) / 1.2, 0, 1);
    J.time.value = time; J.live.value = live; J.aspect.value = aspect; J.tall.value = tall ? 1 : 0; J.dim.value = place.dim; J.roam.value = roam; J.foot.value = tall ? 1 - mix(0.66, 0.94, roam) : -1; J.side.value = place.side;
    J.eye.value.copy(camera.position);
    const e = camera.matrixWorld.elements;
    J.ax.value.set(e[0], e[1], e[2]).multiplyScalar(hx); J.ay.value.set(e[4], e[5], e[6]).multiplyScalar(hy);
    J.az.value.set(-e[8], -e[9], -e[10]).addScaledVector(J.ax.value, sx).addScaledVector(J.ay.value, sy);
    const lp = tmp.copy(lampAt).applyMatrix4(camera.matrixWorldInverse); const ld = -lp.z;
    if (ld > 0.1) { const x = (lp.x / ld / hx - sx) * 0.5 + 0.5; const y = (lp.y / ld / hy - sy) * 0.5 + 0.5; J.lampAt.value.set(x, y); J.lampSize.value = (0.17 / ld / hy) * 0.8; } else J.lampSize.value = 0;

    renderer.setRenderTarget(null);
    renderer.render(screen, flat);

    // clock hands, dust, steam
    const m = ((place.time % 1440) + 1440) % 1440;
    const a = (m / 60) * Math.PI * 2; const b = (m / 720) * Math.PI * 2;
    minute.rotation.y = a; shade[0].rotation.y = a; hour.rotation.y = b; shade[1].rotation.y = b;
    const facing = tmp.copy(CLOCK).applyMatrix4(camera.matrixWorldInverse);
    hands.visible = facing.z < -0.1 && camera.position.y < 0.94 && (s < at('shelfA') - 0.5 || s > GLOBE + 0.5);
    // the shade behind the words covers these too
    const cover = (v) => { if (tall) return 1; const q = tmp.copy(v).project(camera).x * 0.5 + 0.5; const w = place.side < 0 ? clamp((0.78 - q) / 0.5, 0, 1) : place.side > 0 ? clamp((q - 0.22) / 0.5, 0, 1) : 0; return 1 - w * 0.9 * Math.abs(place.side); };
    const lightHere = dusk ? Math.max(0.1, lamp.v) : 1;
    const onClock = cover(CLOCK);
    hands.children.forEach((h) => { h.material.opacity = (h === hour || h === minute ? 1 : 0.34) * lightHere * (1 - place.dim) * (tall ? 1 : onClock); });
    motes.visible = live === 1; steam.visible = live === 1 && s < at('shelfA') && ld > 0.1;
    motes.material.uniforms.time.value = time; motes.material.uniforms.sun.value = sun; motes.material.uniforms.on.value = lightHere * (1 - place.dim * 0.7);
    steam.material.uniforms.time.value = time; steam.material.uniforms.right.value.copy(right); steam.material.uniforms.on.value = lightHere * (1 - place.dim) * cover(CUP);
    renderer.render(world, camera);

    const minutes = Math.round(place.time);
    if (Math.abs(minutes - state.clock) >= 1) setScene({ clock: minutes });
    if (!shown) { shown = true; onReady(); }
    tidy(i); ask(s, goal);

    // Keep it smooth on slower machines. Very long gaps mean the browser is resting a covered window, not a slow machine.
    if (live && real < 0.2) {
      if (dt > 0.030) { slow += 1; fast = 0; } else if (dt < 0.021) { fast += 1; slow = Math.max(0, slow - 0.5); }
      if (slow > 40 && scale > 0.6) { scale = Math.max(0.6, scale * 0.88); slow = 0; dirty = true; }
      if (fast > 240 && scale < 1) { scale = Math.min(1, scale * 1.12); fast = -600; dirty = true; }
    }
    if (live || s !== goal || lamp.v < 0.995 || idle > 0) { idle = Math.max(0, idle - 1); loop(); }
  }
  function loop() { if (!frame && !dead && !document.hidden) frame = requestAnimationFrame(draw); }
  function wake() { idle = 6; loop(); }

  // What to fetch next: around the camera first, then where the visitor is heading, then the rest in order
  let busy = 0; let quiet = false;
  function ask(...around) {
    if (busy >= 3) return;
    const order = [];
    around.forEach((x) => { const i = Math.floor(x ?? 0); [0, 1, 2, -1, 3, -2].forEach((d) => order.push(i + d)); });
    if (quiet) KEYS.forEach((_, i) => order.push(i));
    for (const i of order) {
      if (busy >= 3) break;
      if (i < 0 || i > LAST || files[i] || wanted.has(i)) continue;
      busy += 1;
      load(i).catch(() => {}).finally(() => { busy -= 1; if (!dead) ask(s ?? 0); });
    }
  }

  const visible = () => { last = performance.now(); if (!document.hidden) wake(); };
  const lost = (e) => { e.preventDefault(); stop(); onLost(); };
  window.addEventListener('resize', resize);
  window.addEventListener('scroll', wake, { passive: true });
  window.addEventListener('pointermove', onPointer, { passive: true });
  document.addEventListener('visibilitychange', visible);
  canvas.addEventListener('webglcontextlost', lost);
  const watch = new ResizeObserver(() => { route = measure(); wake(); });
  watch.observe(document.body);
  state.wake = wake;

  function stop() {
    if (dead) return;
    dead = true;
    cancelAnimationFrame(frame);
    window.removeEventListener('resize', resize); window.removeEventListener('scroll', wake); window.removeEventListener('pointermove', onPointer);
    document.removeEventListener('visibilitychange', visible); canvas.removeEventListener('webglcontextlost', lost);
    watch.disconnect();
    gpu.forEach((v) => { v.photo.dispose(); v.depth.dispose(); });
    files.forEach((f) => f?.forEach((x) => x.close()));
    renderer.dispose();
  }

  applySize();
  const first = clamp(Math.floor(locate(route, window.scrollY).s), 0, LAST - 1);
  await Promise.all([load(first), load(first + 1)]);
  if (!canvas.isConnected) stop();
  if (dead) return stop;
  last = performance.now();
  wake();
  window.setTimeout(() => { quiet = true; wake(); }, 1500);
  return stop;
}
