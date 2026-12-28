import {
  BoxGeometry, BufferGeometry, CatmullRomCurve3, CircleGeometry, Color, ConeGeometry, CylinderGeometry, DoubleSide, ExtrudeGeometry, Float32BufferAttribute,
  Group, InstancedBufferAttribute, InstancedMesh, LatheGeometry, Mesh, MeshBasicMaterial, MeshDepthMaterial, MeshPhysicalMaterial, RGBADepthPacking, MeshStandardMaterial,
  PlaneGeometry, Shape, SphereGeometry, TubeGeometry, Vector2, Vector3,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { ATLAS, bookPageTexture, coverTexture, shadowTexture, slideTexture } from './textures';

export const PAGE = 1.38; // height of a page for a width of 1

const std = (color, o) => new MeshStandardMaterial({ color, roughness: 0.55, ...o });
const mesh = (g, m, x = 0, y = 0, z = 0) => {
  const o = new Mesh(g, m);
  o.position.set(x, y, z);
  return o;
};
export const gold = () => std('#FFBE45', { metalness: 0.85, roughness: 0.28 });

let shadowMap;
export function shadow(w, h, opacity = 1) {
  shadowMap ||= shadowTexture();
  const s = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ map: shadowMap, transparent: true, opacity, depthWrite: false }));
  s.rotation.x = -Math.PI / 2;
  s.renderOrder = -1;
  return s;
}

// Many sheets of paper in one draw call. Each has its own curl and its own page of the atlas.
export function paperSheets(count, map, cols = ATLAS.cols, rows = ATLAS.rows) {
  const geo = new PlaneGeometry(1, PAGE, 12, 14);
  const cell = new InstancedBufferAttribute(new Float32Array(count * 2), 2);
  const curl = new InstancedBufferAttribute(new Float32Array(count * 2), 2); // amount, phase
  geo.setAttribute('aCell', cell);
  geo.setAttribute('aCurl', curl);
  const mat = new MeshStandardMaterial({ map, side: DoubleSide, roughness: 0.8, envMapIntensity: 0.8 });
  mat.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec2 aCell;\nattribute vec2 aCurl;')
      .replace('#include <uv_vertex>', `#include <uv_vertex>\nvMapUv = uv * vec2(${(1 / cols).toFixed(4)}, ${(1 / rows).toFixed(4)}) + aCell;`)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
        float cA = position.x * 0.8 + position.y * 0.6;
        float cS = aCurl.x * (2.0 * cA + 0.45 * cos(cA * 3.2 + aCurl.y) * 1.6);
        objectNormal = normalize(vec3(-cS * 0.8, -cS * 0.6, 1.0));`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        float cB = position.x * 0.8 + position.y * 0.6;
        transformed.z += aCurl.x * (cB * cB + 0.225 * sin(cB * 3.2 + aCurl.y));`);
    s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
        if (!gl_FrontFacing) diffuseColor.rgb = vec3(0.93, 0.95, 1.0) * ${cols === 1 ? '1.0' : 'vColor.rgb'};`);
  };
  mat.customProgramCacheKey = () => `paper${cols}${rows}`;
  // The shadow has to bend with the paper
  const depth = new MeshDepthMaterial({ depthPacking: RGBADepthPacking, side: DoubleSide });
  depth.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec2 aCurl;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        float cB = position.x * 0.8 + position.y * 0.6;
        transformed.z += aCurl.x * (cB * cB + 0.225 * sin(cB * 3.2 + aCurl.y));`);
  };
  const sheets = new InstancedMesh(geo, mat, count);
  sheets.frustumCulled = false;
  sheets.customDepthMaterial = depth;
  sheets.setCell = (i, c) => { cell.setXY(i, (c % cols) / cols, 1 - (Math.floor(c / cols) + 1) / rows); cell.needsUpdate = true; };
  sheets.setCurl = (i, a, p) => { curl.setXY(i, a, p); curl.needsUpdate = true; };
  const white = new Color('#fff');
  for (let i = 0; i < count; i++) { sheets.setCell(i, i % 6 % (cols * rows)); sheets.setColorAt(i, white); }
  return sheets;
}

// Open book lying in the XZ plane, spine along Z. One page is 1 wide and PAGE deep.
const rise = (u) => 0.03 + 0.13 * Math.sin(Math.PI * Math.min(1, u ** 0.62)) ** 0.8 * (1 - 0.35 * u) + 0.05 * (1 - u);
export function openBook() {
  const book = new Group();
  const paper = std('#F4F1E6', { roughness: 0.9 });
  const text = new MeshStandardMaterial({ map: bookPageTexture(), roughness: 0.85 });
  const cover = std('#FF5C4D', { roughness: 0.42 });
  const shape = new Shape();
  shape.moveTo(0, 0);
  for (let i = 0; i <= 24; i++) shape.lineTo(i / 24, rise(i / 24));
  shape.lineTo(1, 0);
  const block = new ExtrudeGeometry(shape, { depth: PAGE, bevelEnabled: false, curveSegments: 1 });
  block.translate(0, 0, -PAGE / 2);
  [1, -1].forEach((side) => {
    const half = new Group();
    const body = new Mesh(block, paper);
    const top = new PlaneGeometry(1, PAGE, 24, 1);
    top.rotateX(-Math.PI / 2);
    const p = top.attributes.position;
    for (let i = 0; i < p.count; i++) { const u = p.getX(i) + 0.5; p.setXY(i, u, rise(u) + 0.004); }
    if (side < 0) { const uv = top.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i)); }
    top.computeVertexNormals();
    half.add(body, new Mesh(top, text), mesh(new RoundedBoxGeometry(1.06, 0.045, PAGE + 0.1, 3, 0.02), cover, 0.53, -0.025));
    if (side < 0) {
      // Mirror by scale, and flip the faces back so the light still falls the right way
      half.scale.x = -1;
    }
    half.rotation.z = side * 0.06;
    book.add(half);
  });
  return book;
}

// A page that turns over the open book: a strip whose shape is recomputed for each angle
export function turningPage(map) {
  const n = 18;
  const g = new PlaneGeometry(1, PAGE, n, 1);
  g.rotateX(-Math.PI / 2);
  const m = new Mesh(g, new MeshStandardMaterial({ map, side: DoubleSide, roughness: 0.85 }));
  m.frustumCulled = false;
  m.turn = (k) => { // 0 = lying right, 1 = lying left
    const p = g.attributes.position;
    const lift = Math.sin(Math.PI * k);
    let x = 0;
    let y = 0.06;
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      const a = Math.PI * k + lift * (0.9 * (u - 0.35)) * (k < 0.5 ? 1 : -1) * -1;
      if (i) { x += Math.cos(a) / n; y += Math.sin(a) / n; }
      const floor = rise(Math.min(1, Math.abs(x))) + 0.012;
      p.setXY(i, x, Math.max(y, floor));
      p.setXY(i + n + 1, x, Math.max(y, floor));
    }
    p.needsUpdate = true;
    g.computeVertexNormals();
  };
  return m;
}

// Hardback, standing in the XY plane and facing +Z. The front cover can open around the spine.
export function closedBook({ title, color, thickness = 0.24 }) {
  const book = new Group();
  const cloth = std(color, { roughness: 0.5 });
  const T = thickness;
  const front = new Group();
  front.position.set(-0.5, 0, T / 2);
  front.add(mesh(new RoundedBoxGeometry(1.05, PAGE + 0.08, 0.04, 3, 0.018), cloth, 0.5, 0, 0.02));
  front.add(mesh(new PlaneGeometry(1.0, PAGE + 0.03), new MeshStandardMaterial({ map: coverTexture(title, color), roughness: 0.45, metalness: 0.1 }), 0.505, 0, 0.0415));
  const back = mesh(new RoundedBoxGeometry(1.05, PAGE + 0.08, 0.04, 3, 0.018), cloth, 0, 0, -T / 2 - 0.02);
  const pages = mesh(new BoxGeometry(0.97, PAGE, T), std('#F4F1E6', { roughness: 0.95 }), 0, 0, 0);
  const spineGeo = new CylinderGeometry(T / 2 + 0.04, T / 2 + 0.04, PAGE + 0.08, 24, 1, false, Math.PI, Math.PI);
  const spine = mesh(spineGeo, cloth, -0.5, 0, 0);
  spine.scale.x = 0.5;
  book.add(front, back, pages, spine);
  Object.assign(book, { front, back, pages, spine });
  return book;
}

export function cap(top = '#2B3BD8', under = '#1B2696') {
  const g = new Group();
  const cloth = std(top, { roughness: 0.6 });
  const dark = std(under, { roughness: 0.7 });
  const metal = gold();
  g.add(mesh(new RoundedBoxGeometry(1, 0.045, 1, 3, 0.02), cloth, 0, 0.14));
  g.add(mesh(new CylinderGeometry(0.33, 0.37, 0.26, 36, 1, true), new MeshStandardMaterial({ color: under, roughness: 0.7, side: DoubleSide }), 0, 0));
  g.add(mesh(new CircleGeometry(0.33, 36).rotateX(Math.PI / 2), dark, 0, 0.11));
  g.add(mesh(new SphereGeometry(0.042, 16, 12), metal, 0, 0.175));
  const cord = new CatmullRomCurve3([new Vector3(0, 0.18, 0), new Vector3(0.25, 0.18, 0.2), new Vector3(0.49, 0.17, 0.42), new Vector3(0.53, 0.05, 0.46), new Vector3(0.535, -0.12, 0.465)]);
  g.add(new Mesh(new TubeGeometry(cord, 24, 0.013, 8), metal));
  const tassel = mesh(new CylinderGeometry(0.022, 0.05, 0.2, 12), metal, 0.535, -0.22, 0.465);
  g.add(tassel, mesh(new SphereGeometry(0.034, 12, 10), metal, 0.535, -0.12, 0.465));
  return g;
}

export function pencil() {
  const g = new Group(); // tip at the origin, body along +Y
  g.add(mesh(new CylinderGeometry(0.05, 0.05, 1.05, 6), std('#FF5C4D', { roughness: 0.35, flatShading: true }), 0, 0.72));
  g.add(mesh(new ConeGeometry(0.05, 0.17, 6).rotateX(Math.PI), std('#F3D9B1', { roughness: 0.8 }), 0, 0.11));
  g.add(mesh(new ConeGeometry(0.017, 0.055, 6).rotateX(Math.PI), std('#0B1437'), 0, 0.027));
  g.add(mesh(new CylinderGeometry(0.052, 0.052, 0.1, 20), std('#C9D2EE', { metalness: 0.9, roughness: 0.25 }), 0, 1.29));
  g.add(mesh(new CylinderGeometry(0.048, 0.048, 0.1, 20), std('#FF7FA5', { roughness: 0.7 }), 0, 1.38));
  return g;
}

function tick(color = '#10B981') {
  const g = new Group();
  const disc = mesh(new CylinderGeometry(0.27, 0.27, 0.07, 48).rotateX(Math.PI / 2), std(color, { roughness: 0.3 }));
  const s = new Shape([[-0.13, 0.0], [-0.09, 0.045], [-0.035, -0.012], [0.095, 0.125], [0.138, 0.082], [-0.035, -0.1]].map((p) => new Vector2(...p)));
  const mark = mesh(new ExtrudeGeometry(s, { depth: 0.03, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2 }), std('#fff', { roughness: 0.4 }), 0, 0, 0.035);
  g.add(disc, mark);
  return g;
}

// ── The six services ──────────────────────────────────────────────
function essay(atlas) {
  const g = new Group();
  const n = 9;
  const sheets = paperSheets(n, atlas);
  const o = new Group();
  for (let i = 0; i < n; i++) {
    o.position.set(Math.sin(i * 2.3) * 0.03, Math.cos(i * 1.7) * 0.03, (i - n) * 0.028);
    o.rotation.z = i === n - 1 ? 0 : Math.sin(i * 5.1) * 0.13;
    o.updateMatrix();
    sheets.setMatrixAt(i, o.matrix);
    sheets.setCell(i, i === n - 1 ? 0 : i % 6);
    sheets.setCurl(i, 0.05, i);
  }
  const t = tick();
  t.position.set(0.47, -0.55, 0.12);
  g.add(sheets, t);
  g.scale.setScalar(0.86);
  g.tickle = (time) => { t.rotation.y = Math.sin(time * 1.3) * 0.35; };
  return g;
}

function flask() {
  const g = new Group();
  const outer = [[0, -0.62], [0.5, -0.62], [0.56, -0.56], [0.54, -0.48], [0.17, 0.2], [0.15, 0.28], [0.15, 0.6], [0.2, 0.63], [0.2, 0.67], [0.15, 0.67]].map((p) => new Vector2(...p));
  const glass = new Mesh(new LatheGeometry(outer, 56), new MeshPhysicalMaterial({ color: '#DDF3FF', transparent: true, opacity: 0.28, roughness: 0.04, metalness: 0, clearcoat: 1, side: DoubleSide, depthWrite: false, envMapIntensity: 2.2 }));
  const fill = [[0, -0.59], [0.47, -0.59], [0.52, -0.55], [0.5, -0.48], [0.3, -0.12], [0, -0.12]].map((p) => new Vector2(...p));
  const liquid = new Mesh(new LatheGeometry(fill, 48), std('#22C7F2', { emissive: '#0A7DB8', emissiveIntensity: 0.55, roughness: 0.2 }));
  glass.renderOrder = 3;
  const bubbles = Array.from({ length: 11 }, (_, i) => {
    const b = mesh(new SphereGeometry(0.028 + (i % 4) * 0.014, 16, 12), std(i % 3 ? '#8BE6FF' : '#FFC24A', { roughness: 0.15 }));
    g.add(b);
    return b;
  });
  g.add(liquid, glass);
  g.tickle = (time) => bubbles.forEach((b, i) => {
    const k = (time * 0.22 + i / bubbles.length) % 1;
    b.position.set(Math.sin(i * 2.4 + time) * 0.07 * (1 + k * 2.2), -0.1 + k * 1.25, Math.cos(i * 1.9 + time) * 0.07 * (1 + k * 2.2));
    b.scale.setScalar(Math.sin(Math.PI * k) ** 0.5 + 0.001);
  });
  return g;
}

function thesis() {
  const g = new Group();
  const a = closedBook({ title: 'Doctoral\nthesis', color: '#5B21B6', thickness: 0.34 });
  const b = closedBook({ title: 'Research', color: '#0F766E', thickness: 0.2 });
  b.position.set(0.34, -0.03, -0.42);
  b.rotation.y = -0.18;
  const ribbon = mesh(new PlaneGeometry(0.07, 0.4, 1, 6), new MeshStandardMaterial({ color: '#FF5C4D', side: DoubleSide, roughness: 0.5 }), 0.2, -0.86, 0.02);
  g.add(a, b, ribbon);
  g.scale.setScalar(0.76);
  g.position.x = -0.06;
  return g;
}

function chart() {
  const g = new Group();
  g.add(mesh(new RoundedBoxGeometry(1.5, 0.07, 0.62, 4, 0.03), std('#FFFFFF', { roughness: 0.4 }), 0, -0.6));
  const heights = [0.34, 0.56, 0.44, 0.78, 1.04];
  const bars = heights.map((h, i) => {
    const b = mesh(new RoundedBoxGeometry(0.2, 1, 0.26, 4, 0.03), std(['#38BDF8', '#2563EB', '#8B5CF6', '#F472B6', '#FF5C4D'][i], { roughness: 0.3 }), -0.56 + i * 0.28, 0, 0);
    g.add(b);
    return b;
  });
  const pts = heights.map((h, i) => new Vector3(-0.56 + i * 0.28, -0.56 + h + 0.17, 0));
  const line = new Mesh(new TubeGeometry(new CatmullRomCurve3(pts), 60, 0.017, 8), gold());
  g.add(line, ...pts.map((p) => mesh(new SphereGeometry(0.042, 18, 14), gold(), p.x, p.y, p.z)));
  g.tickle = (time) => bars.forEach((b, i) => {
    const h = heights[i] * (0.93 + 0.07 * Math.sin(time * 1.6 + i));
    b.scale.y = h;
    b.position.y = -0.56 + h / 2;
  });
  return g;
}

function editing(atlas) {
  const g = new Group();
  const page = paperSheets(1, atlas);
  const o = new Group();
  o.updateMatrix();
  page.setMatrixAt(0, o.matrix);
  page.setCell(0, 3);
  page.setCurl(0, 0.07, 0);
  page.position.set(-0.1, 0, 0);
  const p = pencil();
  p.scale.setScalar(0.9);
  const swoosh = new CatmullRomCurve3([new Vector3(-0.52, -0.32, 0.06), new Vector3(-0.3, -0.38, 0.07), new Vector3(-0.1, -0.31, 0.06), new Vector3(0.12, -0.38, 0.07), new Vector3(0.3, -0.33, 0.08)]);
  g.add(page, p, new Mesh(new TubeGeometry(swoosh, 50, 0.013, 8), std('#E11D48', { roughness: 0.5 })));
  g.scale.setScalar(0.88);
  g.tickle = (time) => {
    const k = 0.5 + 0.5 * Math.sin(time * 0.9);
    swoosh.getPoint(k, p.position);
    p.position.z += 0.02;
    p.rotation.set(0.55, 0, -0.62 + Math.sin(time * 3) * 0.03);
  };
  return g;
}

function slides() {
  const g = new Group();
  g.scale.setScalar(0.84);
  const cards = [2, 1, 0].map((k, i) => {
    const c = new Group();
    c.add(mesh(new RoundedBoxGeometry(1.36, 0.88, 0.045, 4, 0.02), std('#FFFFFF', { roughness: 0.35 })));
    c.add(mesh(new PlaneGeometry(1.28, 0.8), new MeshStandardMaterial({ map: slideTexture(k), roughness: 0.4 }), 0, 0, 0.024));
    c.position.set(0.17 - i * 0.17, 0.3 - i * 0.27, -0.5 + i * 0.38);
    g.add(c);
    return c;
  });
  g.tickle = (time) => cards.forEach((c, i) => { c.position.y = 0.3 - i * 0.27 + Math.sin(time * 1.1 + i * 1.2) * 0.025; });
  return g;
}

export const serviceProps = (atlas) => [essay(atlas), flask(), thesis(), chart(), editing(atlas), slides()];

export function paperPlane() {
  const g = new BufferGeometry(); // nose along +Z
  const v = [0, 0, 1, -0.62, 0.26, -0.7, -0.08, 0, -0.7, 0, 0, 1, 0.08, 0, -0.7, 0.62, 0.26, -0.7, 0, 0, 1, -0.08, 0, -0.7, 0, -0.3, -0.6, 0, 0, 1, 0, -0.3, -0.6, 0.08, 0, -0.7];
  g.setAttribute('position', new Float32BufferAttribute(v, 3));
  g.computeVertexNormals();
  return g;
}
