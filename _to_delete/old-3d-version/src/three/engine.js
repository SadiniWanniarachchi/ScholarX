import { DirectionalLight, Group, HemisphereLight, NeutralToneMapping, PCFShadowMap, PMREMGenerator, PerspectiveCamera, Scene, WebGLRenderer } from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { capsSet, closingSet, globeSet, heroSet, processSet, servicesSet } from './sets';
import { atlasTexture } from './textures';
import { stage } from './state';

const FOV = 32;
const BUILD = { hero: heroSet, services: servicesSet, process: processSet, globe: globeSet, closing: closingSet };

/* One full-screen canvas sits between the section backgrounds and the text.
   One world unit is one CSS pixel, so each 3D set is placed on its [data-stage] box and follows the layout. */
export async function startEngine(host, { onSlow }) {
  await Promise.race([
    Promise.all(['700 40px "Bricolage Grotesque"', '500 20px "Plus Jakarta Sans"', '700 20px "Plus Jakarta Sans"'].map((f) => document.fonts.load(f))),
    new Promise((r) => setTimeout(r, 1500)),
  ]);
  const few = Math.min(window.innerWidth, window.innerHeight) < 600 || (navigator.hardwareConcurrency || 8) <= 2;
  const renderer = new WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 0.96;
  renderer.shadowMap.enabled = !few;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.setClearColor(0x000000, 0);
  const canvas = renderer.domElement;
  canvas.setAttribute('aria-hidden', 'true');
  Object.assign(canvas.style, { position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block' });

  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 10, 10000);
  const pmrem = new PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.38;
  pmrem.dispose();
  const sun = new DirectionalLight('#FFF4E2', 2.5);
  sun.castShadow = !few;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.radius = 5;
  sun.shadow.bias = -0.003; // paper is thin and curled: without this it shades itself
  const rim = new DirectionalLight('#8FA8FF', 1.5);
  rim.position.set(0.9, 0.25, -0.7);
  const sky = new HemisphereLight('#FFFFFF', '#4B5BD0', 0.5);
  scene.add(sun, sun.target, rim, sky);

  const shared = { atlas: atlasTexture(few ? 256 : 512), few };
  let restUntil = 0; // loading a new scene always costs a moment, so it doesn't count as slowness
  const sets = {};
  const boxes = {};
  const make = (name) => {
    const set = BUILD[name](shared);
    set.root.traverse((x) => { if (x.isMesh && !x.material.transparent && !x.material.isMeshBasicMaterial) { x.castShadow = true; x.receiveShadow = true; } });
    const holder = new Group();
    holder.add(set.root);
    scene.add(holder);
    sets[name] = { ...set, holder, set };
    restUntil = performance.now() + 2000;
  };
  const caps = capsSet(shared);
  caps.root.visible = false;
  scene.add(caps.root);

  let W = 0;
  let H = 0;
  let raf = 0;
  let last = 0;
  let time = 9; // a good-looking moment, which is also the still picture when motion is off
  let quality = Math.min(window.devicePixelRatio || 1, few ? 1.6 : 1.75);
  let dead = false;
  let settle = 0;
  const pointer = { x: 0, y: 0 };
  const label = document.querySelector('[data-globe-label]');

  const resize = () => {
    const w = host.clientWidth;
    const h = host.clientHeight;
    if (!w || !h || (w === W && h === H)) return;
    W = w;
    H = h;
    renderer.setPixelRatio(quality);
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.position.z = H / 2 / Math.tan((FOV * Math.PI) / 360);
    camera.far = camera.position.z * 5;
    camera.near = camera.position.z * 0.08;
    camera.updateProjectionMatrix();
    // The light and its shadow cover exactly the screen
    const far = Math.max(W, H);
    sun.position.set(-0.5 * far, 0.75 * far, 1.1 * far);
    Object.assign(sun.shadow.camera, { left: -W * 0.62, right: W * 0.62, top: H * 0.8, bottom: -H * 0.8, near: 10, far: far * 3.2 });
    sun.shadow.camera.updateProjectionMatrix();
    sun.shadow.normalBias = 1.2;
    wake();
  };

  // Sets are built the first time they come near the screen, so the hero appears sooner
  const place = (dt) => {
    let any = false;
    Object.keys(BUILD).forEach((name) => {
      if (!boxes[name]?.isConnected) boxes[name] = document.querySelector(`[data-stage="${name}"]`);
      const el = boxes[name];
      if (!el) return;
      const r = el.getBoundingClientRect();
      const near = r.width > 0 && r.bottom > -H * 0.35 && r.top < H * 1.35;
      if (near && !sets[name]) make(name);
      const s = sets[name];
      if (!s) return;
      s.holder.visible = near;
      if (!near) return;
      any = true;
      const fit = Number(el.dataset.fit || 1);
      const size = Math.min(r.width, r.height * fit, H * fit * 0.94);
      s.holder.position.set(r.left + r.width / 2 - W / 2, H / 2 - (r.top + r.height / 2), 0);
      s.holder.scale.setScalar(size);
      const section = el.closest('section').getBoundingClientRect();
      const run = section.height - H;
      const p = el.dataset.scrub === 'pin' && run > 80 ? -section.top / run : el.dataset.scrub === 'pass' ? (H - section.top) / (H + section.height * 0.2) : -section.top / section.height;
      s.set.update({ t: time, dt, p: Math.min(1, Math.max(0, p)), pointer, dark: stage.dark, camera, W, H, wide: W >= 900, edge: r.height / 2 / size });
      if (name === 'globe' && label) {
        const l = s.set.label;
        label.style.opacity = l.show ? 1 : 0;
        if (l.show) label.style.transform = `translate(${((l.x + 1) / 2) * W - r.left}px, ${((1 - l.y) / 2) * H - r.top}px) translate(-50%, -170%)`;
      }
    });
    return any;
  };

  // Slower devices lose shadows first, then sharpness, and as a last resort movement between scrolls.
  // After a while of smooth running the sharpness comes back; if that proves too much, it stays down.
  let ceiling = quality;
  let slow = 0;
  let smooth = 0;
  let count = 0;
  let sum = 0;
  const setQuality = (q) => { quality = q; renderer.setPixelRatio(q); };
  const measure = (ms, now) => {
    if (ms > 200 || now < restUntil) return;
    sum += ms;
    if (++count < 60) return;
    const avg = sum / count;
    sum = 0;
    count = 0;
    if (avg < 18.5) {
      if (++smooth >= 5 && quality < ceiling) { smooth = 0; setQuality(ceiling); }
      return;
    }
    smooth = 0;
    if (avg < 25) return;
    if (renderer.shadowMap.enabled) {
      renderer.shadowMap.enabled = false;
      sun.castShadow = false;
    } else if (quality > 1) {
      ceiling = quality * 0.85;
      setQuality(Math.max(1, quality * 0.8));
    } else if (quality > 0.8) setQuality(0.8);
    else if (avg > 55 && ++slow > 2) onSlow();
  };

  const frame = (now) => {
    raf = 0;
    if (dead) return;
    const ms = now - last;
    last = now;
    const dt = Math.min(0.05, ms / 1000);
    if (!stage.still) time += dt;
    const any = place(dt);
    caps.root.visible = caps.active && !stage.still;
    host.style.zIndex = caps.root.visible ? 5 : ''; // caps fly in front of the page; everything else stays behind the text
    if (caps.root.visible) {
      caps.update({ dt, W, H });
      if (!caps.active) settle = 1; // one more frame, to put the canvas back behind the text
    }
    renderer.render(scene, camera);
    if (!stage.still && !document.hidden && (any || caps.active)) { measure(ms, now); raf = requestAnimationFrame(frame); } else if (settle-- > 0) raf = requestAnimationFrame(frame);
  };
  const wake = () => {
    settle = 1;
    if (!raf && !dead) { last = performance.now() - 16; raf = requestAnimationFrame(frame); }
  };

  const onPointer = (e) => {
    if (e.pointerType !== 'mouse' || stage.still) return;
    pointer.x = (e.clientX / W) * 2 - 1;
    pointer.y = (e.clientY / H) * 2 - 1;
  };
  const lost = (e) => { e.preventDefault(); dead = true; onSlow(true); };
  const ro = new ResizeObserver(resize);
  const mo = new MutationObserver(() => { stage.dark = document.documentElement.classList.contains('dark'); wake(); });
  stage.dark = document.documentElement.classList.contains('dark');

  host.append(canvas);
  resize();
  if (!W) throw new Error('No space for the 3D canvas');
  place(0.016);
  await renderer.compileAsync(scene, camera);
  ro.observe(host);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  window.addEventListener('scroll', wake, { passive: true });
  window.addEventListener('pointermove', onPointer, { passive: true });
  document.addEventListener('visibilitychange', wake);
  canvas.addEventListener('webglcontextlost', lost);
  stage.wake = wake;
  wake();

  return () => {
    dead = true;
    cancelAnimationFrame(raf);
    stage.wake = () => {};
    ro.disconnect();
    mo.disconnect();
    window.removeEventListener('scroll', wake);
    window.removeEventListener('pointermove', onPointer);
    document.removeEventListener('visibilitychange', wake);
    canvas.removeEventListener('webglcontextlost', lost);
    scene.traverse((x) => {
      x.geometry?.dispose();
      [x.material].flat().filter(Boolean).forEach((mat) => { mat.map?.dispose(); mat.dispose(); });
    });
    scene.environment?.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
  };
}
