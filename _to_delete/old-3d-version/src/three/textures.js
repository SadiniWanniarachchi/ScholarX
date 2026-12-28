import { CanvasTexture, SRGBColorSpace } from 'three';
import { SAMPLES } from '../data/samples';

const HEAD = '"Bricolage Grotesque", sans-serif';
const BODY = '"Plus Jakarta Sans", sans-serif';
const INK = '#0B1437';
const SOFT = '#4B5878';

const canvas = (w, h) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')];
};
// The smaller sizes of each picture are drawn here instead of by the graphics driver:
// some Intel chips return black for them, which turned distant pages black.
const finish = (c, anisotropy = 8) => {
  const t = new CanvasTexture(c);
  const sizes = [c];
  let from = c;
  while (from.width > 1 || from.height > 1) {
    const [half, ctx] = canvas(Math.max(1, from.width >> 1), Math.max(1, from.height >> 1));
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(from, 0, 0, half.width, half.height);
    sizes.push(half);
    from = half;
  }
  t.mipmaps = sizes;
  t.generateMipmaps = false;
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = anisotropy;
  return t;
};

// Draws wrapped text made of styled runs: [{ text, bold, italic, mark }]. Returns the next y.
function flow(ctx, runs, x, y, width, size, lead, hang = 0) {
  let cx = x;
  let first = true;
  runs.forEach((r) => {
    ctx.font = `${r.italic ? 'italic ' : ''}${r.bold ? 700 : 500} ${size}px ${BODY}`;
    r.text.split(/(?<= )/).forEach((word) => {
      const w = ctx.measureText(word).width;
      if (cx + ctx.measureText(word.trimEnd()).width > x + width && cx > x + (first ? 0 : hang)) {
        cx = x + hang;
        y += lead;
        first = false;
      }
      if (r.mark) { ctx.fillStyle = '#FFD88A'; ctx.fillRect(cx - 2, y - size * 0.92, w + 2, size * 1.28); }
      ctx.fillStyle = r.color || INK;
      ctx.fillText(word, cx, y);
      cx += w;
    });
  });
  return y + lead;
}

const bodyRuns = (s) => s.split(/([{}])/).reduce((o, p) => {
  if (p === '{') o.on = true; else if (p === '}') o.on = false; else if (p) o.runs.push({ text: p, bold: o.on, mark: o.on });
  return o;
}, { on: false, runs: [] }).runs;
const sourceRuns = (s) => s.split(/(\[[^\]\d][^\]]*\])/).filter(Boolean).map((p) => (/^\[\D/.test(p) ? { text: p.slice(1, -1), italic: true, color: SOFT } : { text: p, color: SOFT }));

// One sample page. w:h is 1:1.38, like the paper meshes.
function drawPage(ctx, s, w, h) {
  const u = w / 100;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, w, h);
  const x = 9 * u;
  const width = 82 * u;
  ctx.fillStyle = '#2563EB';
  ctx.fillRect(x, 9 * u, 9 * u, 1.6 * u);
  ctx.fillStyle = SOFT;
  ctx.font = `600 ${3.5 * u}px ${BODY}`;
  ctx.fillText(s.meta, x, 17.5 * u);
  ctx.fillStyle = INK;
  ctx.font = `700 ${8 * u}px ${HEAD}`;
  let y = 28.5 * u;
  let line = '';
  s.title.split(' ').forEach((word) => {
    if (ctx.measureText(`${line}${word}`).width > width) { ctx.fillText(line, x, y); y += 9 * u; line = ''; }
    line += `${word} `;
  });
  ctx.fillText(line, x, y);
  y = flow(ctx, bodyRuns(s.body), x, y + 10.5 * u, width, 4.9 * u, 7.8 * u);
  y += 4 * u;
  ctx.fillStyle = INK;
  ctx.font = `700 ${4.4 * u}px ${BODY}`;
  ctx.fillText(s.list, x, y);
  flow(ctx, sourceRuns(s.source), x, y + 6.6 * u, width, 4 * u, 6 * u, 4 * u);
}

export const pageTexture = (i) => {
  const [c, ctx] = canvas(1024, 1413);
  drawPage(ctx, SAMPLES[i], 1024, 1413);
  return finish(c, 16);
};

function drawBrief(ctx, w, h) {
  const u = w / 100;
  ctx.fillStyle = '#FFF6DC';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = INK;
  ctx.font = `700 ${11 * u}px ${HEAD}`;
  ctx.fillText('Your brief', 10 * u, 22 * u);
  ctx.font = `600 ${6 * u}px ${BODY}`;
  ['Topic', 'Word count', 'Deadline', 'Referencing style', 'Marking rubric'].forEach((t, i) => {
    const y = (42 + i * 17) * u;
    ctx.strokeStyle = '#2563EB';
    ctx.lineWidth = 1 * u;
    ctx.strokeRect(10 * u, y - 5.5 * u, 6 * u, 6 * u);
    ctx.fillText(t, 21 * u, y);
  });
}

// Atlas for the flying sheets, 4 × 2 cells: six sample pages, a brief, and a blank page
export const ATLAS = { cols: 4, rows: 2, brief: 6, blank: 7 };
export function atlasTexture(cell) {
  const h = Math.round(cell * 1.38);
  const [c, ctx] = canvas(cell * 4, h * 2);
  for (let i = 0; i < 8; i++) {
    ctx.save();
    ctx.translate((i % 4) * cell, Math.floor(i / 4) * h);
    ctx.beginPath();
    ctx.rect(0, 0, cell, h);
    ctx.clip();
    if (i < 6) drawPage(ctx, SAMPLES[i], cell, h);
    else if (i === ATLAS.brief) drawBrief(ctx, cell, h);
    else { ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, cell, h); }
    ctx.restore();
  }
  return finish(c);
}

// Text columns for the open book
export function bookPageTexture() {
  const [c, ctx] = canvas(512, 700);
  ctx.fillStyle = '#FFFDF6';
  ctx.fillRect(0, 0, 512, 700);
  ctx.fillStyle = 'rgba(11,20,55,0.8)';
  ctx.fillRect(56, 70, 230, 20);
  ctx.fillStyle = 'rgba(11,20,55,0.24)';
  for (let i = 0; i < 21; i++) ctx.fillRect(56, 124 + i * 25, i % 6 === 5 ? 230 : 380 + ((i * 37) % 22), 8);
  return finish(c);
}

export function coverTexture(title, bg, fg = '#FFD27A') {
  const [c, ctx] = canvas(512, 706);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 706);
  ctx.strokeStyle = fg;
  ctx.lineWidth = 5;
  ctx.strokeRect(38, 38, 436, 630);
  ctx.lineWidth = 2;
  ctx.strokeRect(50, 50, 412, 606);
  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.font = `700 60px ${HEAD}`;
  title.split('\n').forEach((t, i) => ctx.fillText(t, 256, 270 + i * 70));
  ctx.font = `600 27px ${BODY}`;
  ctx.fillText('ScholarX', 256, 606);
  return finish(c);
}

export function slideTexture(kind) {
  const [c, ctx] = canvas(800, 500);
  ctx.fillStyle = kind === 0 ? '#FFFFFF' : kind === 1 ? '#2563EB' : '#FF5C4D';
  ctx.fillRect(0, 0, 800, 500);
  ctx.fillStyle = kind ? '#FFFFFF' : INK;
  ctx.font = `700 58px ${HEAD}`;
  ctx.fillText(['Key findings', 'Your defence', 'Questions?'][kind], 56, 108);
  if (kind === 0) {
    [120, 190, 150, 260].forEach((h, i) => { ctx.fillStyle = ['#A5C8FF', '#7C9CF8', '#8B5CF6', '#2563EB'][i]; ctx.beginPath(); ctx.roundRect(60 + i * 100, 440 - h, 74, h, 10); ctx.fill(); });
    ctx.fillStyle = 'rgba(11,20,55,.2)';
    [250, 210, 230, 160].forEach((w, i) => ctx.fillRect(500, 200 + i * 52, w, 16));
  }
  return finish(c);
}

export function tagTexture() {
  const [c, ctx] = canvas(512, 256);
  ctx.fillStyle = '#FF5C4D';
  ctx.fillRect(0, 0, 512, 256);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `700 74px ${HEAD}`;
  ctx.textAlign = 'center';
  ctx.fillText('Your quote', 256, 118);
  ctx.font = `600 38px ${BODY}`;
  ctx.fillText('No hidden costs', 256, 186);
  return finish(c);
}

// Soft round shadow under an object
export function shadowTexture() {
  const [c, ctx] = canvas(128, 128);
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(0,0,30,0.62)');
  g.addColorStop(0.5, 'rgba(0,0,30,0.24)');
  g.addColorStop(1, 'rgba(0,0,30,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return finish(c, 1);
}
