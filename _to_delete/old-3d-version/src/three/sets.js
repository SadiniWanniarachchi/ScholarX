import {
  CatmullRomCurve3, CircleGeometry, Color, DoubleSide, Euler, Group, InstancedMesh, MathUtils, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial,
  Object3D, PlaneGeometry, Quaternion, ShaderMaterial, SphereGeometry, TubeGeometry, Vector3, BackSide, AdditiveBlending, NormalBlending,
} from 'three';
import { LAND } from '../data/landPoints';
import { COUNTRIES, HOME } from '../data/countries';
import { cap, closedBook, openBook, paperPlane, paperSheets, pencil, serviceProps, shadow, turningPage } from './props';
import { ATLAS, bookPageTexture, pageTexture, tagTexture } from './textures';
import { stage } from './state';

const { clamp, lerp, smoothstep } = MathUtils;
const TAU = Math.PI * 2;
const o = new Object3D();
const c = new Color();
const rnd = (i, k = 1) => { const x = Math.sin(i * 127.1 * k + k * 311.7) * 43758.5453; return x - Math.floor(x); };
// Moves towards a target. With motion off it arrives at once.
const ease = (a, b, speed, dt) => (stage.still ? b : lerp(a, b, 1 - Math.exp(-speed * dt)));
const outBack = (x) => 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2;

/* Every set is built around 0,0 with a size of about 1.
   `update` gets: t (seconds), dt, p (scroll progress through the section, 0–1), pointer {x,y}, wide (desktop layout),
   edge (half the height of the set's box: loose paper stays inside it, so it never passes behind text) */

// ── Hero: loose pages stream into an open book ─────────────────────
export function heroSet({ atlas, few }) {
  const root = new Group();
  const tilt = new Group();
  root.add(tilt);

  const book = openBook();
  const pageMap = bookPageTexture();
  const leaves = [0, 1, 2].map(() => { const l = turningPage(pageMap); book.add(l); return l; });
  book.scale.setScalar(0.42);
  book.position.set(0, -0.36, 0);
  book.rotation.set(0.62, -0.32, 0.05);
  tilt.add(book);
  const floor = shadow(1.5, 1.1, 0.8);
  floor.position.set(0, -0.48, -0.05);
  tilt.add(floor);

  // The readable page floating above the book
  const maps = [];
  const lead = paperSheets(1, null, 1, 1);
  o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.scale.setScalar(1); o.updateMatrix();
  lead.setMatrixAt(0, o.matrix);
  lead.scale.setScalar(0.4);
  tilt.add(lead);
  const show = (i) => { maps[i] ||= pageTexture(i); lead.material.map = maps[i]; lead.material.needsUpdate = true; };
  show(stage.sample);
  let shown = stage.sample;
  let flip = 0;

  const n = few ? 46 : 110;
  const sheets = paperSheets(n, atlas);
  tilt.add(sheets);
  for (let i = 0; i < n; i++) { sheets.setCell(i, i % 6); sheets.setCurl(i, 0.25 + rnd(i, 3) * 0.5, rnd(i, 4) * 6); }
  const back = new Color('#3B57FF');

  return {
    root,
    update({ t, dt, p, pointer, dark, wide, edge }) {
      tilt.rotation.y = ease(tilt.rotation.y, pointer.x * 0.22, 4, dt);
      tilt.rotation.x = ease(tilt.rotation.x, pointer.y * 0.12, 4, dt);
      book.rotation.z = 0.05 + Math.sin(t * 0.7) * 0.015;
      book.position.y = -0.36 + Math.sin(t * 0.9) * 0.012;
      leaves.forEach((l, i) => l.turn(smoothstep(((t * 0.16 + i / 3) % 1), 0.05, 0.75)));

      // A quarter turn away, swap the page while it is edge-on, and a quarter turn back
      if (stage.sample !== shown) { flip = 1; shown = stage.sample; }
      const before = flip;
      flip = stage.still ? 0 : Math.max(0, flip - dt * 1.7);
      if (before > 0.5 && flip <= 0.5) show(shown);
      const spin = flip > 0.5 ? smoothstep(1 - flip, 0, 0.5) * 0.5 : -smoothstep(flip, 0, 0.5) * 0.5;
      lead.rotation.set(-0.06 + Math.sin(t * 0.8) * 0.03, -0.2 * (1 - Math.abs(spin) * 2) + Math.sin(t * 0.55) * 0.07 + spin * Math.PI, 0.045 + Math.sin(t * 0.6) * 0.015);
      lead.position.set(0.02, 0.17 + Math.sin(t * 0.9) * 0.018 - p * 0.25, 0.2 + Math.abs(spin) * 0.2);
      lead.setCurl(0, 0.05 + Math.sin(t * 0.8) * 0.02, 1);

      back.set(dark ? '#2A2F86' : '#4763FF');
      for (let i = 0; i < n; i++) {
        const k = (rnd(i) + t * 0.022 + p * 0.5) % 1; // 0 = far out, 1 = landing in the book
        const a = rnd(i, 2) * TAU + k * 7.5;
        const r = lerp(1.25, 0.04, smoothstep(k, 0, 1) ** 0.8) * (0.75 + rnd(i, 5) * 0.5);
        const x = Math.cos(a) * r * (wide ? 0.8 : 0.62) + (1 - k) * 0.12;
        const z = Math.sin(a) * r * 0.75 - 0.1 - (1 - k) * 0.15;
        o.position.set(x, lerp(edge - 0.1, -0.3, k ** 1.15) + Math.sin(a * 2 + i) * 0.05, z);
        o.rotation.set(k * 5 + i + t * 0.25, a + i, Math.sin(t * 0.5 + i) * 0.6);
        const size = (0.105 + rnd(i, 6) * 0.095) * smoothstep(k, 0, 0.1) * (1 - smoothstep(k, 0.93, 1));
        const over = 1 - smoothstep(Math.abs(x), 0.32, 0.46);
        if (z > 0) o.position.z = lerp(z, 0, over); // never in front of the readable page
        const room = 1 - smoothstep(o.position.y * (1 + Math.max(0, z) * 0.5) + size * 0.8, edge - 0.1, edge);
        const clear = wide ? smoothstep(x - size * 0.5, -0.66, -0.54) : 1; // keeps off the headline
        o.scale.setScalar(size * room * clear + 0.0001);
        o.updateMatrix();
        sheets.setMatrixAt(i, o.matrix);
        // Pages far behind sink into the background colour, which keeps the scene deep and the text clear
        sheets.setColorAt(i, c.set('#FFFFFF').lerp(back, smoothstep(-z, 0.1, 1.3) * 0.8));
      }
      sheets.instanceMatrix.needsUpdate = true;
      sheets.instanceColor.needsUpdate = true;
    },
  };
}

// ── Services: six objects on a turning ring ────────────────────────
export function servicesSet({ atlas }) {
  const root = new Group();
  const items = serviceProps(atlas).map((prop, i) => {
    const g = new Group();
    const s = shadow(1.5, 0.8, 0.7);
    s.position.y = -0.74;
    g.add(prop, s);
    root.add(g);
    return { g, prop, s, i };
  });
  let at = null;
  return {
    root,
    update({ t, dt, pointer, wide }) {
      const want = stage.service || 0;
      at = at === null ? want : ease(at, want, 5, dt);
      items.forEach(({ g, prop, s, i }) => {
        const d = i - at;
        const near = Math.max(0, 1 - Math.abs(d));
        g.visible = Math.abs(d) < (wide ? 1 : 1.9);
        if (!g.visible) return;
        const a = d * 0.95;
        if (wide) g.position.set(Math.abs(d) * 0.12, -Math.sin(a) * 1.15, (Math.cos(a) - 1) * 1.5);
        else g.position.set(Math.sin(a) * 1.35, 0, (Math.cos(a) - 1) * 1.5);
        g.scale.setScalar(lerp(0.3, wide ? 0.56 : 0.6, near) * (1 - smoothstep(Math.abs(d), wide ? 0.6 : 1.1, wide ? 1 : 1.9)));
        prop.rotation.set(0.14 + pointer.y * 0.15 * near, -0.42 + d * -1.6 + Math.sin(t * 0.5 + i) * 0.16 + pointer.x * 0.4 * near, 0.03);
        prop.position.y = Math.sin(t * 1.1 + i) * 0.03;
        s.material.opacity = 0.7 * near;
        prop.tickle?.(t);
      });
    },
  };
}

// ── Process: a messy brief becomes a bound book ────────────────────
export function processSet({ atlas }) {
  const root = new Group();
  const tilt = new Group();
  root.add(tilt);
  const n = 26;
  const sheets = paperSheets(n, atlas);
  const T = 0.24;
  const loose = Array.from({ length: n }, (_, i) => {
    const a = rnd(i, 7) * TAU;
    const r = 0.4 + rnd(i, 8) * 0.55;
    return { p: new Vector3(Math.min(0.62, Math.cos(a) * r), Math.sin(a) * r * 1.05, (rnd(i, 9) - 0.75) * 0.9), q: new Quaternion().setFromEuler(new Euler(rnd(i, 10) * 2 - 1, rnd(i, 11) * 2.4 - 1.2, rnd(i, 12) * 3 - 1.5)) };
  });
  loose[n - 1] = { p: new Vector3(0, 0, 0.55), q: new Quaternion().setFromEuler(new Euler(-0.1, 0.12, -0.08)) };
  const tint = ['#FFFFFF', '#E9E6DA', '#F7F4EA', '#DCD9CD'];
  for (let i = 0; i < n; i++) { sheets.setCell(i, i === n - 1 ? ATLAS.brief : i === n - 2 ? ATLAS.blank : i % 6); sheets.setColorAt(i, c.set(i >= n - 2 ? '#FFFFFF' : tint[i % 4])); }
  tilt.add(sheets);

  // The lines the pencil writes
  const ink = new MeshBasicMaterial({ color: '#0B1437' });
  const lines = Array.from({ length: 10 }, (_, i) => {
    const w = i === 0 ? 0.5 : i % 4 === 3 ? 0.46 : 0.76;
    const g = new PlaneGeometry(w, i === 0 ? 0.05 : 0.022);
    g.translate(w / 2, 0, 0);
    const l = new Mesh(g, ink);
    l.position.set(-0.38, 0.52 - i * 0.105 - (i ? 0.03 : 0), T / 2 + 0.012);
    l.userData.w = w;
    tilt.add(l);
    return l;
  });
  const pen = pencil();
  pen.scale.setScalar(0.85);
  tilt.add(pen);

  const tag = new Group();
  const plate = new Mesh(new PlaneGeometry(0.92, 0.46), new MeshStandardMaterial({ map: tagTexture(), roughness: 0.5, side: DoubleSide }));
  tag.add(plate);
  tilt.add(tag);

  const book = closedBook({ title: 'Finished\nwork', color: '#1D3FE0', thickness: T });
  book.pages.visible = false;
  tilt.add(book);
  const hat = cap('#FF5C4D', '#C93A2E');
  hat.scale.setScalar(0.66);
  tilt.add(hat);
  const floor = shadow(1.2, 0.6, 0.9);
  floor.position.y = -0.5;
  root.add(floor);
  root.scale.setScalar(1);

  let q = null;
  const A = new Vector3();
  const B = new Vector3();
  const Q = new Quaternion();
  const I = new Quaternion();
  return {
    root,
    update({ t, dt, p, pointer, wide, edge }) {
      q = q === null ? p : ease(q, p, 7, dt);
      const gather = smoothstep(q, 0.05, 0.25);
      const write = clamp((q - 0.5) / 0.22, 0, 1);
      const bind = smoothstep(q, 0.76, 0.9);
      const crown = smoothstep(q, 0.88, 0.99);

      const scale = wide ? 0.52 : 0.64;
      tilt.scale.setScalar(scale);
      const reach = Math.max(0.2, edge / scale - 0.5);
      tilt.rotation.set(-0.42 * gather * (1 - bind) + pointer.y * 0.1 - 0.05, lerp(0.25, -0.5, gather) + lerp(0, -0.12, bind) + pointer.x * 0.25 + Math.sin(t * 0.5) * 0.05, lerp(0, 0.05, gather));
      tilt.position.y = Math.sin(t * 0.9) * 0.015 - crown * 0.09;

      for (let i = 0; i < n; i++) {
        const own = smoothstep(gather, (i / n) * 0.45, 0.55 + (i / n) * 0.45);
        A.copy(loose[i].p);
        A.y = clamp(A.y, -reach, reach) + Math.sin(t * 0.8 + i) * 0.04;
        // The brief ends up inside the pile, so the page being written is clean
        const slot = i === n - 1 ? 0 : i + 1;
        // Slightly uneven until the cover squares it up
        const messy = (1 - bind) * (slot === n - 1 ? 0 : 1);
        B.set(Math.sin(i * 2.7) * 0.014 * messy, Math.cos(i * 3.9) * 0.014 * messy, (slot / n - 0.5) * T);
        o.position.lerpVectors(A, B, own);
        if (i === n - 1) o.position.x += Math.sin(own * Math.PI) * -0.3;
        Q.copy(loose[i].q).slerp(I, own);
        o.quaternion.copy(Q);
        o.scale.setScalar(lerp(i === n - 1 ? 0.95 : 0.5, 0.97, own));
        o.updateMatrix();
        sheets.setMatrixAt(i, o.matrix);
        sheets.setCurl(i, (1 - own) * (i === n - 1 ? 0.12 : 0.4), i + t * 0.6 * (1 - own));
      }
      sheets.instanceMatrix.needsUpdate = true;

      const total = write * lines.length;
      lines.forEach((l, i) => { const k = clamp(total - i, 0, 1); l.visible = k > 0 && bind < 0.98; l.scale.x = Math.max(k, 0.001); });
      const row = Math.min(lines.length - 1, Math.floor(total));
      const l = lines[row];
      const along = clamp(total - row, 0, 1);
      pen.scale.setScalar(wide ? 0.7 : 0.46);
      const penIn = smoothstep(q, 0.42, 0.5) * (1 - smoothstep(q, 0.73, 0.8));
      pen.visible = penIn > 0.01;
      pen.position.set(lerp(1.4, l.position.x + l.userData.w * along, penIn), lerp(-0.1, l.position.y, penIn), lerp(1.1, T / 2 + 0.03, penIn));
      pen.rotation.set(0.7, 0, -0.55 + Math.sin(total * 40) * 0.05 * (write > 0 && write < 1 ? 1 : 0));

      const tagIn = smoothstep(q, 0.21, 0.3) * (1 - smoothstep(q, 0.48, 0.54));
      tag.visible = tagIn > 0.01;
      tag.scale.setScalar(outBack(tagIn) + 0.001);
      tag.position.set(0.14, -0.2, T / 2 + 0.2);
      tag.rotation.set(0, 0, -0.14 + (1 - tagIn) * 1.4 + Math.sin(t * 1.6) * 0.03);

      book.visible = bind > 0.001;
      book.front.rotation.y = lerp(-2.7, 0, bind);
      book.front.scale.setScalar(smoothstep(bind, 0, 0.25) + 0.001);
      book.back.position.x = lerp(-1.6, 0, smoothstep(bind, 0, 0.6));
      book.back.scale.setScalar(smoothstep(bind, 0, 0.3) + 0.001);
      book.spine.scale.set(0.5 * bind + 0.001, bind + 0.001, bind + 0.001);

      hat.visible = crown > 0.001;
      hat.position.set(0.05, lerp(2.3, 0.93, outBack(crown)), 0);
      hat.rotation.set(0.1 + (1 - crown) * 2, 0.7 + (1 - crown) * 4, -0.12);
      floor.material.opacity = lerp(0.25, 0.9, gather);
    },
  };
}

// ── Globe: paper planes leave Colombo ──────────────────────────────
const RAD = Math.PI / 180;
const toVec = (lat, lng, r = 1) => { const k = Math.cos(lat * RAD) * r; return new Vector3(k * Math.sin(lng * RAD), Math.sin(lat * RAD) * r, k * Math.cos(lng * RAD)); };

export function globeSet({ few }) {
  const root = new Group();
  const ball = new Group();
  ball.scale.setScalar(0.5);
  root.add(ball);
  const sea = new MeshStandardMaterial({ color: '#1D3FE0', roughness: 0.55, metalness: 0.1 });
  ball.add(new Mesh(new SphereGeometry(0.985, 72, 48), sea));

  const land = LAND.filter((_, i) => !few || i % 2 === 0);
  const landMat = new MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.8 });
  const dots = new InstancedMesh(new CircleGeometry(few ? 0.0145 : 0.0115, 6), landMat, land.length);
  const Z = new Vector3(0, 0, 1);
  const v = new Vector3();
  land.forEach((pt, i) => {
    v.set(...pt);
    o.position.copy(v).multiplyScalar(0.993);
    o.quaternion.setFromUnitVectors(Z, v);
    o.scale.setScalar(1);
    o.updateMatrix();
    dots.setMatrixAt(i, o.matrix);
  });
  ball.add(dots);

  const halo = new ShaderMaterial({
    transparent: true, side: BackSide, depthWrite: false, blending: AdditiveBlending,
    uniforms: { uColor: { value: new Color('#7FA2FF') }, uPower: { value: 1 } },
    vertexShader: 'varying vec3 vN; varying vec3 vP; void main(){ vN = normalize(normalMatrix * normal); vec4 m = modelViewMatrix * vec4(position,1.); vP = normalize(-m.xyz); gl_Position = projectionMatrix * m; }',
    fragmentShader: 'uniform vec3 uColor; uniform float uPower; varying vec3 vN; varying vec3 vP; void main(){ float f = pow(clamp(-dot(vN, vP) * 1.35, 0., 1.), 2.6); gl_FragColor = vec4(uColor, f * uPower); }',
  });
  const glow = new Mesh(new SphereGeometry(1.22, 48, 32), halo);
  ball.add(glow);

  const home = toVec(...HOME);
  const planeGeo = paperPlane();
  const paper = new MeshStandardMaterial({ color: '#FFFFFF', side: DoubleSide, roughness: 0.6, emissive: '#8FA6FF', emissiveIntensity: 0.18 });
  const pin = new SphereGeometry(0.017, 16, 12);
  const places = COUNTRIES.map(([code, , lat, lng], i) => {
    const end = toVec(lat, lng);
    const isHome = code === 'lk';
    const dot = new Mesh(pin, new MeshStandardMaterial({ color: '#FF5C4D', emissive: '#FF5C4D', emissiveIntensity: 0.6 }));
    dot.position.copy(end);
    if (isHome) dot.scale.setScalar(1.7);
    ball.add(dot);
    if (isHome) return { code, dot, end, view: { lat, lng } };
    const angle = home.angleTo(end);
    const pts = Array.from({ length: 33 }, (_, k) => {
      const s = k / 32;
      return new Vector3().copy(home).multiplyScalar(Math.sin((1 - s) * angle)).addScaledVector(end, Math.sin(s * angle)).divideScalar(Math.sin(angle)).multiplyScalar(1 + Math.min(0.42, angle * 0.24) * Math.sin(Math.PI * s));
    });
    const curve = new CatmullRomCurve3(pts);
    const mat = new MeshBasicMaterial({ color: '#BFD0FF', transparent: true, opacity: 0.6 });
    const route = new Mesh(new TubeGeometry(curve, 48, 0.0042, 6), mat);
    const plane = new Mesh(planeGeo, paper);
    ball.add(route, plane);
    const mid = pts[19].clone().normalize();
    return { code, dot, end, place: { lat, lng }, curve, route, mat, plane, i, view: { lat: Math.asin(mid.y) / RAD, lng: Math.atan2(mid.x, mid.z) / RAD } };
  });

  let lng = 60;
  let lat = 14;
  const m = new Matrix4();
  const ahead = new Vector3();
  const up = new Vector3();
  const world = new Vector3();
  return {
    root,
    label: { x: 0, y: 0, show: false },
    update({ t, dt, p, dark, camera, wide }) {
      const target = places.find((x) => x.code === stage.country);
      const { drag } = stage;
      if (drag.active || drag.x || drag.y) {
        lng -= drag.x * 0.28;
        lat = clamp(lat + drag.y * 0.22, -60, 70);
        drag.x = 0;
        drag.y = 0;
      } else if (target) {
        // Phones show the whole route. On desktop the globe runs off the left edge, so bring the destination into the visible part.
        const view = wide && target.code !== 'lk' ? target.place : target.view;
        const turn = view.lng - (wide ? 16 : 0);
        lng = ease(lng, lng + ((((turn - lng) % 360) + 540) % 360) - 180, 3.2, dt);
        lat = ease(lat, clamp(view.lat * 0.7, -30, 45), 3.2, dt);
      } else if (!stage.still) {
        lng += dt * 5;
        lat = lerp(lat, 14, dt * 0.4);
      }
      ball.rotation.set(lat * RAD, -lng * RAD, 0, 'XYZ');
      ball.scale.setScalar(0.5 * lerp(0.86, 1, smoothstep(p, 0, 0.35)));
      sea.color.set(dark ? '#141C5E' : '#1D3FE0');
      halo.uniforms.uPower.value = dark ? 0.9 : 0.75;
      halo.uniforms.uColor.value.set(dark ? '#6E7DFF' : '#5E86FF');
      halo.blending = dark ? AdditiveBlending : NormalBlending;
      places.forEach((x) => {
        const on = target === x;
        const s = on ? 2 + Math.sin(t * 4) * 0.25 : x.code === 'lk' ? 1.7 : 1;
        x.dot.scale.setScalar(s);
        if (!x.curve) return;
        x.mat.opacity = target ? (on ? 1 : 0.14) : 0.55;
        x.mat.color.set(on ? '#FF8A7E' : '#BFD0FF');
        const k = (t * 0.075 * (on ? 2 : 1) + x.i * 0.137) % 1;
        x.curve.getPointAt(k, x.plane.position);
        x.curve.getPointAt(Math.min(1, k + 0.02), ahead);
        up.copy(x.plane.position).normalize();
        m.lookAt(ahead, x.plane.position, up);
        x.plane.quaternion.setFromRotationMatrix(m);
        x.plane.scale.setScalar((on ? 0.095 : 0.066) * smoothstep(k, 0, 0.08) * (1 - smoothstep(k, 0.92, 1)) * (target && !on ? 0.5 : 1) + 0.0001);
        x.plane.position.addScaledVector(up, 0.02);
      });
      this.label.show = false;
      if (target) {
        root.updateWorldMatrix(true, true);
        world.copy(target.end);
        ball.localToWorld(world);
        const facing = world.z - root.position.z;
        world.project(camera);
        Object.assign(this.label, { x: world.x, y: world.y, show: facing > 0 });
      }
    },
  };
}

// ── Closing: a storm of pages snaps into one finished book ─────────
export function closingSet({ atlas, few }) {
  const root = new Group();
  const n = few ? 60 : 150;
  const sheets = paperSheets(n, atlas);
  for (let i = 0; i < n; i++) { sheets.setCell(i, i % 6); sheets.setCurl(i, 0.3 + rnd(i, 3) * 0.6, rnd(i, 4) * 6); }
  const book = closedBook({ title: 'Done.\nOn time.', color: '#FF5C4D', thickness: 0.3 });
  const hat = cap();
  hat.scale.setScalar(0.62);
  hat.position.set(0.04, 0.93, 0);
  hat.rotation.set(0.1, 0.7, -0.12);
  const whole = new Group();
  whole.add(book, hat);
  root.add(sheets, whole);
  const back = new Color();
  let q = null;
  return {
    root,
    update({ t, dt, p, pointer, dark, wide }) {
      q = q === null ? p : ease(q, p, 6, dt);
      const pull = smoothstep(q, 0.12, 0.62);
      const born = smoothstep(q, 0.42, 0.64);
      whole.scale.setScalar(0.46 * outBack(born) + 0.0001);
      whole.visible = born > 0.001;
      whole.position.y = -0.1 + Math.sin(t * 0.9) * 0.015;
      whole.rotation.set(0.08 + pointer.y * 0.12, -0.42 + (1 - born) * -5 + pointer.x * 0.35 + Math.sin(t * 0.5) * 0.06, 0.04);
      hat.position.y = 0.93 + (1 - smoothstep(q, 0.6, 0.72)) * 1.4;
      back.set(dark ? '#2A2F86' : '#4763FF');
      for (let i = 0; i < n; i++) {
        const own = smoothstep(pull, rnd(i, 13) * 0.45, 0.55 + rnd(i, 13) * 0.45);
        const a = rnd(i, 2) * TAU + t * (0.25 + rnd(i, 14) * 0.25) + own * 6;
        const r = lerp(0.35 + rnd(i, 5) * (wide ? 0.75 : 0.6), 0, own);
        const z = Math.sin(a) * r * 0.8;
        o.position.set(Math.cos(a) * r * (wide ? 0.72 : 0.5), (rnd(i, 15) - 0.5) * 1.25 * (1 - own) + Math.sin(t + i) * 0.04 - 0.1 * own, z);
        o.rotation.set(i + t * 0.6 * (1 - own), a, i * 0.7);
        o.scale.setScalar((0.12 + rnd(i, 6) * 0.13) * (1 - smoothstep(own, 0.85, 1)) + 0.0001);
        o.updateMatrix();
        sheets.setMatrixAt(i, o.matrix);
        sheets.setColorAt(i, c.set('#FFFFFF').lerp(back, smoothstep(-z, 0, 1.4) * 0.75));
      }
      sheets.instanceMatrix.needsUpdate = true;
      sheets.instanceColor.needsUpdate = true;
    },
  };
}

// ── Caps in the air, once, after a request is handed over ──────────
export function capsSet({ few }) {
  const root = new Group();
  const caps = Array.from({ length: few ? 9 : 16 }, (_, i) => {
    const g = cap();
    root.add(g);
    return { g, i };
  });
  let since = 99;
  let seen = stage.burst;
  return {
    root,
    get active() { return since < 3.6 || seen !== stage.burst; },
    // Here x and y run from -0.5 to 0.5 across the whole screen
    update({ dt, W, H }) {
      if (seen !== stage.burst) { seen = stage.burst; since = 0; }
      since += dt;
      const unit = Math.min(W, H);
      caps.forEach(({ g, i }) => {
        const s = Math.max(0, since - rnd(i, 21) * 0.35);
        const x = (rnd(i, 22) - 0.5) * W * 0.8 + (rnd(i, 23) - 0.5) * W * 0.3 * s;
        const y = -H * 0.62 + H * (1.25 + rnd(i, 24) * 0.5) * s - 0.5 * H * 0.86 * s * s;
        g.position.set(x, y, (rnd(i, 25) - 0.5) * unit * 0.6);
        g.rotation.set(s * (2 + rnd(i, 26) * 3) + i, s * 2.4 + i, s * (rnd(i, 27) - 0.5) * 4);
        g.scale.setScalar(unit * (0.13 + rnd(i, 28) * 0.08));
      });
    },
  };
}
