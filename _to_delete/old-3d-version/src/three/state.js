import { useSyncExternalStore } from 'react';

// Small shared state between the React page and the 3D engine.
// The page writes what the visitor does; the engine reads it every frame.
export const stage = {
  sample: 0, // hero: which sample page is showing
  service: 0, // services: which object is in front (can be between two)
  country: null, // globe: country code to turn towards
  drag: { x: 0, y: 0, active: false }, // globe: pixels dragged since the last frame
  burst: 0, // goes up by one each time caps should be thrown
  still: false, // no automatic movement
  dark: false,
  wake: () => {}, // ask for a new frame when nothing is moving
};

export const setStage = (change) => {
  Object.assign(stage, change);
  stage.wake();
};

// 'loading' → 'ready', or 'off' when 3D can't run here (the page then shows its flat versions)
let status = 'loading';
const listeners = new Set();
export const setStatus = (s) => {
  status = s;
  listeners.forEach((f) => f());
};
const subscribe = (f) => {
  listeners.add(f);
  return () => listeners.delete(f);
};
export const useStageStatus = () => useSyncExternalStore(subscribe, () => status);
