import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { setStage } from './three/state';

const KEY = 'scholarx-motion';
const Context = createContext({ motion: true, toggle: () => {} });
export const useMotionSwitch = () => useContext(Context);

const query = '(prefers-reduced-motion: reduce)';
const saved = () => {
  try { return localStorage.getItem(KEY); } catch { return null; }
};

// Movement follows the device's "reduce motion" setting until the visitor uses the switch on the page
export function MotionProvider({ children }) {
  const [choice, setChoice] = useState(saved);
  const [reduced, setReduced] = useState(() => window.matchMedia(query).matches);

  useEffect(() => {
    const mq = window.matchMedia(query);
    const f = () => setReduced(mq.matches);
    mq.addEventListener('change', f);
    return () => mq.removeEventListener('change', f);
  }, []);

  const motion = choice ? choice === 'on' : !reduced;
  useLayoutEffect(() => {
    document.documentElement.classList.toggle('still', !motion);
    setStage({ still: !motion });
  }, [motion]);

  const value = useMemo(() => ({
    motion,
    pause3D: () => setStage({ still: true }), // for devices that can't keep up: the scenes then move only while scrolling
    toggle: () => {
      const next = motion ? 'off' : 'on';
      setChoice(next);
      try { localStorage.setItem(KEY, next); } catch { /* storage is blocked */ }
    },
  }), [motion]);

  return (
    <Context.Provider value={value}>
      <MotionConfig reducedMotion={motion ? 'never' : 'always'}>{children}</MotionConfig>
    </Context.Provider>
  );
}
