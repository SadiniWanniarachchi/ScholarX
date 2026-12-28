import { useEffect, useRef, useState } from 'react';
import { Box } from '@mui/material';
import { useMotionSwitch } from '../motion';
import { KEYS, locate, measure } from './route';
import { setScene, useScene } from './store';

const saveData = navigator.connection?.saveData;
const picture = (name, still) => still && name === 'clock' ? '/scene/clock_still.webp' : `/scene/${KEYS.find((k) => k.name === name).id}.webp`;

// The room behind the page. Live 3D when movement is on, still pictures of the same places when it is off or can't run.
export default function Scene() {
  const { motion } = useMotionSwitch();
  const status = useScene('status');
  const [failed, setFailed] = useState(!!saveData);
  const canvas = useRef(null);
  const live = motion && !failed;

  useEffect(() => {
    if (!live) { setScene({ status: 'off' }); return undefined; }
    setScene({ status: 'loading' });
    let stop; let gone = false; let lamp;
    const off = (e) => { if (!gone) { if (e) console.warn('ScholarX: showing still pictures.', e); setFailed(true); } };
    import('./engine')
      .then(({ start }) => start(canvas.current, {
        onReady: () => { setScene({ status: 'on' }); lamp = setTimeout(() => setScene({ lamp: 1 }), 900); },
        onLost: () => off(),
      }))
      .then((f) => { if (gone) f(); else stop = f; })
      .catch(off);
    return () => { gone = true; clearTimeout(lamp); stop?.(); };
  }, [live]);

  return (
    <Box aria-hidden sx={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100lvh', zIndex: 0, background: '#0C0806', overflow: 'hidden', pointerEvents: 'none' }}>
      {live ? (
        <>
          <Box component="img" src={picture('dark')} alt="" fetchPriority="high" sx={{ position: 'absolute', width: '100%', height: { xs: '66%', md: '100%' }, objectFit: 'cover', objectPosition: { xs: '62% 50%', md: '50% 50%' }, transform: 'scale(1.07)', opacity: status === 'on' ? 0 : 1, transition: 'opacity .6s' }} />
          <Box component="canvas" key="live" ref={canvas} sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: status === 'on' ? 1 : 0, transition: 'opacity .6s' }} />
          <Box sx={{ position: 'absolute', inset: 0, background: '#0C0806', opacity: 'var(--veil, 0)', transition: 'opacity .22s' }} />
        </>
      ) : <Stills />}
    </Box>
  );
}

function Stills() {
  const [now, setNow] = useState({ name: 'hero', dim: 0, side: -1 });
  useEffect(() => {
    let route = measure();
    const f = () => {
      const { near, s, time } = locate(route, window.scrollY);
      if (!near) return;
      const name = KEYS.reduce((best, k, i) => (k.name && k.name !== 'dark' && Math.abs(i - s) < Math.abs(best[1] - s) ? [k.name, i] : best), ['hero', 1])[0];
      setNow((o) => (o.name === name && o.dim === near.dim && o.side === near.side ? o : { name, dim: near.dim, side: near.side }));
      setScene({ clock: Math.round(time) });
    };
    const again = () => { route = measure(); f(); };
    const watch = new ResizeObserver(again);
    watch.observe(document.body);
    f();
    window.addEventListener('scroll', f, { passive: true });
    window.addEventListener('resize', again);
    return () => { watch.disconnect(); window.removeEventListener('scroll', f); window.removeEventListener('resize', again); };
  }, []);
  const f = KEYS.find((k) => k.name === now.name).at;
  return (
    <>
      <Box component="img" key={now.name} src={picture(now.name, true)} alt="" sx={{ position: 'absolute', width: '100%', height: { xs: '66%', md: '100%' }, objectFit: 'cover', objectPosition: `${f * 100}% 50%` }} />
      <Box sx={{ position: 'absolute', inset: 0, background: { xs: 'linear-gradient(transparent 30%, #0C0806 62%)', md: now.side < 0 ? 'linear-gradient(90deg, rgba(8,5,4,.84) 14%, transparent 64%)' : now.side > 0 ? 'linear-gradient(270deg, rgba(8,5,4,.84) 14%, transparent 64%)' : 'none' } }} />
      <Box sx={{ position: 'absolute', inset: 0, background: '#0A0705', opacity: now.dim }} />
      <Box sx={{ position: 'absolute', inset: '0 0 auto', height: 140, background: 'linear-gradient(rgba(8,5,4,.7), transparent)' }} />
    </>
  );
}
