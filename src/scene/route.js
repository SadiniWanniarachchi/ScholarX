import KEYS from './keys.json';

// Elements with data-shot="name" say where the camera should be while they are on screen.
// Between two of them the camera travels through every key frame in the middle.
export { KEYS };
const at = (name) => KEYS.findIndex((k) => k.name === name);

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
    const words = el.querySelector('h2') || el;
    const start = words.getBoundingClientRect().top + window.scrollY;
    const { shot, until, dim, side, time, timeEnd } = el.dataset;
    const key = at(shot);
    // Small phones: words that already start high up on the picture need it a little darker
    const phone = window.innerWidth < vh * 0.95;
    const high = phone && !tall && shot !== 'hero' ? Math.min(0.5, Math.max(0, (0.5 - (start - middle) / vh) * 1.9)) : 0;
    return { el, start, long: tall && !('pin' in el.dataset) && phone, from, to: Math.max(from, to), key, end: until ? at(until) : key, dim: Math.max(high, +(dim || 0)), side: side === 'right' ? 1 : side === 'none' ? 0 : -1, time: +time, timeEnd: +(timeEnd || time) };
  }).sort((a, b) => a.from - b.from);
  if (list.length) {
    list[0].from = -1;
    list.at(-1).to = max + 1;
    list.at(-1).from = Math.min(list.at(-1).from, max - 4);
  }
  return list;
}

const mix = (a, b, t) => a + (b - a) * t;
// Leaves and arrives gently, steady in the middle
const travel = (t) => mix(t, t * t * (3 - 2 * t), 0.75);

// On phones the picture sits above the words. When a long section scrolls up over it, the picture steps back.
const cover = (a, y) => (a.long ? Math.max(a.dim, 0.80 * Math.min(1, Math.max(0, (y - a.start + window.innerHeight * 0.52) / (window.innerHeight * 0.26)))) : a.dim);

export function locate(list, y) {
  let i = list.findLastIndex((a) => y >= a.from);
  if (i < 0) i = 0;
  const a = list[i];
  const b = list[i + 1];
  if (!b || y <= a.to) {
    const t = a.to > a.from ? Math.min(1, Math.max(0, (y - a.from) / (a.to - a.from))) : 0;
    return { s: mix(a.key, a.end, t), roam: 0, dim: cover(a, y), side: a.side, time: mix(a.time, a.timeEnd, t), near: a };
  }
  const t = Math.min(1, Math.max(0, (y - a.to) / (b.from - a.to)));
  const e = travel(t);
  return { s: mix(a.end, b.key, e), roam: Math.sin(Math.PI * t), dim: mix(cover(a, a.to), cover(b, b.from), e), side: mix(a.side, b.side, e), time: mix(a.timeEnd, b.time, e), near: t < 0.5 ? a : b };
}
