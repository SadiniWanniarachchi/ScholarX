import { useEffect, useRef } from 'react';
import { Box } from '@mui/material';
import { setStatus, useStageStatus } from './state';

// Loads the 3D engine after the page is up. If anything goes wrong the page simply stays flat.
export default function Stage({ onSlow }) {
  const host = useRef(null);
  const slow = useRef(onSlow);
  const status = useStageStatus();
  useEffect(() => { slow.current = onSlow; }, [onSlow]);

  useEffect(() => {
    let stop;
    let gone = false;
    const off = () => { if (!gone) setStatus('off'); };
    if (navigator.connection?.saveData) { off(); return undefined; }
    const begin = () => import('./engine')
      .then(({ startEngine }) => (gone ? undefined : startEngine(host.current, { onSlow: (broken) => (broken ? off() : slow.current()) })))
      .then((end) => {
        if (gone) { end?.(); return; }
        stop = end;
        setStatus('ready');
      })
      .catch(off);
    // Text and buttons first
    const timer = setTimeout(begin, 60);
    return () => { gone = true; clearTimeout(timer); stop?.(); };
  }, []);

  return (
    <Box ref={host} aria-hidden sx={{ position: 'fixed', top: 0, left: 0, right: 0, height: '100lvh', '@supports not (height: 1lvh)': { height: '100vh' }, zIndex: 1, pointerEvents: 'none', opacity: status === 'ready' ? 1 : 0, visibility: status === 'off' ? 'hidden' : 'visible', transition: 'opacity .9s ease' }} />
  );
}
