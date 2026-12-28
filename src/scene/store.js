import { useSyncExternalStore } from 'react';

// Shared between the page and the moving scene. Plain values, read every frame by engine.js.
export const scene = {
  status: 'loading', // 'loading' | 'on' (live 3D) | 'off' (still pictures)
  still: false, // movement switched off
  lamp: 0, // 0 the desk lamp is off, 1 on
  clock: 23 * 60 + 47, // minutes since midnight, moves with the scroll
  country: '', // the country chosen beside the globe
  asked: false, // a quote request has been handed over in this visit
  place: null, // [latitude, longitude] the globe should show
  spin: { x: 0, v: 0, active: false }, // dragging the globe
  progress: 0,
  wake: () => {},
};

const listeners = new Set();
export function setScene(change) {
  if (Object.keys(change).every((k) => scene[k] === change[k])) return;
  Object.assign(scene, change);
  listeners.forEach((f) => f());
  scene.wake();
}
const subscribe = (f) => { listeners.add(f); return () => listeners.delete(f); };
export const useScene = (key) => useSyncExternalStore(subscribe, () => scene[key]);

export const timeLabel = (minutes) => {
  const t = ((Math.round(minutes) % 1440) + 1440) % 1440;
  const h = Math.floor(t / 60);
  return `${h % 12 || 12}:${String(t % 60).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`;
};
