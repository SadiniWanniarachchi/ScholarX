import { useEffect, useRef, useState } from 'react';
import { Box, useMediaQuery } from '@mui/material';
import { useMotionSwitch } from '../motion';
import { PHONE, TALL, WIDE, locate, locatePhone, measure, measurePhone } from './route';
import { setScene, useScene } from './store';

const saveData = navigator.connection?.saveData;
const picture = (keys, name) => `/scene/${keys.find((k) => k.name === name).id}.webp`;
const still = (name) => (name === 'clock' ? '/scene/clock_still.webp' : picture(WIDE, name));

export const usePhone = () => useMediaQuery(PHONE, { noSsr: true });

// The room behind the page. Live 3D when movement is on, still pictures of the same places when it is off or can't run.
export default function Scene() {
  const { motion } = useMotionSwitch();
  const phone = usePhone();
  const status = useScene('status');
  const [failed, setFailed] = useState(!!saveData);
  const [round, setRound] = useState(0); // goes up when the browser took the graphics away and we start again
  const canvas = useRef(null);
  const live = motion && !failed;

  useEffect(() => {
    if (!live) { setScene({ status: 'off' }); return undefined; }
    setScene({ status: 'loading' });
    let stop; let gone = false; let lamp;
    const off = (e) => { if (!gone) { if (e) console.warn('ScholarX: showing still pictures.', e); setFailed(true); } };
    import('./engine')
      .then(({ start }) => (gone ? null : start(canvas.current, {
        phone,
        onReady: () => { setScene({ status: 'on' }); lamp = setTimeout(() => setScene({ lamp: 1 }), 900); },
        // Phones may take the graphics away while another app, such as WhatsApp, is in front. Start again on return, twice at most.
        onLost: () => {
          if (round >= 2) { off(); return; }
          const again = () => { if (document.hidden) return; document.removeEventListener('visibilitychange', again); if (!gone) setRound(round + 1); };
          document.addEventListener('visibilitychange', again);
          setTimeout(again, 300);
        },
      })))
      .then((f) => { if (gone) f?.(); else stop = f; })
      .catch(off);
    return () => { gone = true; clearTimeout(lamp); stop?.(); };
  }, [live, phone, round]);

  return (
    <Box aria-hidden sx={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100vh', '@supports (height: 100lvh)': { height: 'var(--lvh, 100lvh)' }, zIndex: 0, background: '#0C0806', overflow: 'hidden', pointerEvents: 'none' }}>
      {live && (
        <>
          <Box component="img" src={picture(phone ? TALL : WIDE, 'dark')} alt="" fetchPriority="high" sx={{ position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', transform: 'scale(1.07)', opacity: status === 'on' ? 0 : 1, transition: 'opacity .6s' }} />
          <Box component="canvas" key={`${phone ? 'phone' : 'wide'}${round}`} ref={canvas} sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: status === 'on' ? 1 : 0, transition: 'opacity .6s' }} />
          <Box sx={{ position: 'absolute', inset: 0, background: '#0C0806', opacity: 'var(--veil, 0)', transition: 'opacity .22s' }} />
        </>
      )}
      {!live && (phone ? <PhoneClock /> : <Stills />)}
    </Box>
  );
}

// Without 3D, every page on a phone carries its own picture. It scrolls with the words, so no code runs while scrolling.
const veil = { dawn: 'linear-gradient(rgba(12,8,6,.62), rgba(12,8,6,.55) 55%, #0C0806 92%)' };
export function PhonePicture({ shot }) {
  const phone = usePhone();
  const status = useScene('status');
  if (!phone || status !== 'off') return null;
  return (
    <Box aria-hidden sx={{ position: 'absolute', inset: 0, zIndex: -1 }}>
      <Box sx={{ position: 'sticky', top: 0, height: 'min(100%, var(--lvh, 100lvh))', overflow: 'hidden', '&::after': { content: '""', position: 'absolute', inset: 0, background: veil[shot] || 'linear-gradient(rgba(12,8,6,.55), transparent 14%, transparent 34%, rgba(12,8,6,.88) 58%, #0C0806 92%)' }, 'html.short &': { '&::after': { background: 'linear-gradient(rgba(12,8,6,.5), rgba(12,8,6,.35) 20%, rgba(12,8,6,.82) 44%, #0C0806 80%)' } } }}>
        <Box component="img" src={shot === 'clock' ? '/scene/p_clock_still.webp' : picture(TALL, shot)} alt="" loading={shot === 'hero' ? 'eager' : 'lazy'} sx={{ display: 'block', width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 0' }} />
      </Box>
    </Box>
  );
}

// Keeps the time of night in the header right when the 3D is off
function PhoneClock() {
  useEffect(() => {
    let list = [];
    const again = () => { list = measurePhone(window.innerHeight); f(); };
    const f = () => { if (list.length) { const l = locatePhone(list, window.scrollY, window.innerHeight); setScene({ clock: Math.round(l.time ?? l.a.time) }); } };
    const watch = new ResizeObserver(again);
    watch.observe(document.body);
    window.addEventListener('scroll', f, { passive: true });
    return () => { watch.disconnect(); window.removeEventListener('scroll', f); };
  }, []);
  return null;
}

function Stills() {
  const [now, setNow] = useState({ name: 'hero', dim: 0, side: -1 });
  useEffect(() => {
    let route = measure();
    const f = () => {
      const { near, s, time } = locate(route, window.scrollY);
      if (!near) return;
      const name = WIDE.reduce((best, k, i) => (k.name && k.name !== 'dark' && Math.abs(i - s) < Math.abs(best[1] - s) ? [k.name, i] : best), ['hero', 1])[0];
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
  const f = WIDE.find((k) => k.name === now.name).at;
  return (
    <>
      <Box component="img" key={now.name} src={still(now.name)} alt="" sx={{ position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', objectPosition: `${f * 100}% 50%` }} />
      <Box sx={{ position: 'absolute', inset: 0, background: now.side < 0 ? 'linear-gradient(90deg, rgba(8,5,4,.84) 14%, transparent 64%)' : now.side > 0 ? 'linear-gradient(270deg, rgba(8,5,4,.84) 14%, transparent 64%)' : 'none' }} />
      <Box sx={{ position: 'absolute', inset: 0, background: '#0A0705', opacity: now.dim }} />
      <Box sx={{ position: 'absolute', inset: '0 0 auto', height: 140, background: 'linear-gradient(rgba(8,5,4,.7), transparent)' }} />
    </>
  );
}
