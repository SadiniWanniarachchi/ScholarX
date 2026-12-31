import WIDE from './keys.json';
import TALL from './keys-phone.json';

// Phones held upright have their own pictures and their own way of moving (see locatePhone)
// Up to 540 px counts as upright whatever the height: with the keyboard open, the space left can be wider than it is high.
export const PHONE = '(max-width: 540px), (max-width: 899.95px) and (orientation: portrait)';
export const lastIndex = (list, test) => { for (let i = list.length - 1; i >= 0; i--) if (test(list[i])) return i; return -1; };

// Elements with data-shot="name" say where the camera should be while they are on screen.
// Between two of them the camera travels through every key frame in the middle.
export { WIDE, TALL };
const at = (name) => WIDE.findIndex((k) => k.name === name);

export function measure() {
  const vh = window.innerHeight;
  const max = document.documentElement.scrollHeight - vh;
  const list = [...document.querySelectorAll('[data-shot]')].map((el) => {
    const r = el.getBoundingClientRect();
    const top = r.top + window.scrollY;
    const tall = r.height > vh * 1.25;
    const middle = top + r.height / 2 - vh / 2;
    const from = tall ? top - vh * 0.1 : middle - vh * 0.13;
    const to = tall ? top + r.height - vh * 0.92 : middle + vh * 0.13;
    const { shot, until, dim, side, time, timeEnd } = el.dataset;
    const key = at(shot);
    return { el, from, to: Math.max(from, to), key, end: until ? at(until) : key, dim: +(dim || 0), side: side === 'right' ? 1 : side === 'none' ? 0 : -1, time: +time, timeEnd: +(timeEnd || time) };
  }).sort((a, b) => a.from - b.from);
  if (list.length) {
    list[0].from = -1;
    const end = list[list.length - 1];
    end.to = max + 1;
    end.from = Math.min(end.from, max - 4);
  }
  return list;
}

const mix = (a, b, t) => a + (b - a) * t;
// Leaves and arrives gently, steady in the middle
const travel = (t) => mix(t, t * t * (3 - 2 * t), 0.75);

export function locate(list, y) {
  let i = lastIndex(list, (a) => y >= a.from);
  if (i < 0) i = 0;
  const a = list[i];
  const b = list[i + 1];
  if (!b || y <= a.to) {
    const t = a.to > a.from ? Math.min(1, Math.max(0, (y - a.from) / (a.to - a.from))) : 0;
    return { s: mix(a.key, a.end, t), dim: a.dim, side: a.side, time: mix(a.time, a.timeEnd, t), near: a };
  }
  const t = Math.min(1, Math.max(0, (y - a.to) / (b.from - a.to)));
  const e = travel(t);
  return { s: mix(a.end, b.key, e), dim: mix(a.dim, b.dim, e), side: mix(a.side, b.side, e), time: mix(a.timeEnd, b.time, e), near: t < 0.5 ? a : b };
}

/* ---------- phones ---------- */
// Every section is a page with its own tall picture. The next page slides up over the last one, together with its words,
// so everything moves in the direction of the thumb and nothing moves sideways.
// Sections marked data-link="travel" are reached by a real camera move instead, straight ahead or straight back.
export function measurePhone(H) {
  const key = (name) => TALL.findIndex((k) => k.name === name);
  return [...document.querySelectorAll('[data-shot]')].map((el) => {
    const r = el.getBoundingClientRect();
    const page = el.querySelector('[data-page]') || el;
    const p = page.getBoundingClientRect();
    const before = el.previousElementSibling; // an empty stretch of page in front, in which the camera walks alone (the sunrise)
    const lead = before && 'lead' in before.dataset ? before.offsetHeight : 0;
    const words = (el.querySelector('h1, h2, h3') || el).getBoundingClientRect();
    const { shot, until, dim, time, timeEnd, link } = el.dataset;
    return { top: r.top + window.scrollY, h: r.height, page: p.height, words: (words.top - p.top) / H, key: key(shot), end: until ? key(until) : key(shot), dim: +(dim || 0), time: +time, timeEnd: +(timeEnd || time), travel: link === 'travel', lead, name: shot };
  });
}

const clamp = (v) => Math.min(1, Math.max(0, v));
// One picture: where the camera is (s), how far this page has been scrolled through (u), and where the words begin (line, 0 top to 1 bottom)
function page(a, y, H) {
  const inside = clamp((y - a.top) / Math.max(1, a.h - H * 0.9));
  const stuck = Math.max(a.top - y, Math.min(0, a.top + a.h - a.page - y));
  return { s: mix(a.key, a.end, inside), u: clamp((y + H - a.top) / (a.h + H)), rest: H / (a.h + H), line: Math.min(1, Math.max(0.02, stuck / H + a.words)), dim: a.dim, time: mix(a.time, a.timeEnd, inside) };
}

export function locatePhone(list, y, H) {
  let i = lastIndex(list, (a) => a.top - (a.lead || 0) - y < H - 0.5);
  if (i < 0) i = 0;
  const b = list[i];
  const a = list[i - 1];
  const seam = b.top - y; // where the newest page begins on screen
  if (!a || seam <= 0) return { a: page(b, y, H), near: b, done: true };
  const t = 1 - seam / (H + (b.lead || 0));
  const A = page(a, y, H);
  const B = page(b, y, H);
  if (b.travel && b.lead) { // sunrise: nothing on screen but the room, for as long as the thumb takes
    const e = t * t * (3 - 2 * t);
    const words = Math.min(1, seam / H + b.words);
    return { a: { s: mix(A.s, b.key, e), u: mix(A.u, B.u, e), line: words, dim: A.dim * Math.max(0, 1 - t * 3), open: 1 - Math.min(1, Math.max(0, (t - 0.8) / 0.2)), rise: t, sky: Math.min(1, t * 4), bare: Math.min(1, t * 4) * Math.min(1, (1 - t) * 5), time: mix(a.timeEnd, b.time, e) }, near: t < 0.5 ? a : b };
  }
  if (b.travel) {
    const e = t * t * (3 - 2 * t);
    return { a: { s: mix(A.s, b.key, e), u: mix(A.u, B.u, e), line: Math.min(A.line, 1) * (1 - e) + Math.min(1, seam / H + b.words) * e, dim: Math.max(mix(A.dim, B.dim, e), 0.46 * Math.sin(Math.PI * t)), open: Math.sin(Math.PI * t), time: mix(a.timeEnd, b.time, e) }, near: t < 0.5 ? a : b };
  }
  return { a: A, b: B, seam, t, time: mix(a.timeEnd, b.time, t), near: t < 0.5 ? a : b };
}
