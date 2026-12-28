import { useEffect, useState } from 'react';
import { Box, Button, Typography } from '@mui/material';
import { Shot, Title } from './common';
import { scene, setScene } from '../scene/store';
import { palette } from '../theme';
import { COUNTRIES } from '../data/countries';

export default function Global({ onPick }) {
  const [hover, setHover] = useState(null);
  const [chosen, setChosen] = useState(null);
  const focus = COUNTRIES.find(([code]) => code === (hover || chosen));
  useEffect(() => { setScene({ place: focus ? [focus[2], focus[3]] : null }); }, [focus]);

  // Drag anywhere on the globe to spin it. The canvas is behind the page, so this box receives the pointer.
  const down = (e) => { scene.spin.active = true; scene.spin.from = e.clientX; e.currentTarget.setPointerCapture(e.pointerId); setChosen(null); setHover(null); };
  const move = (e) => {
    if (!scene.spin.active) return;
    scene.spin.x += (e.clientX - scene.spin.from) * 0.0065;
    scene.spin.from = e.clientX;
    scene.wake();
  };
  const up = () => { scene.spin.active = false; };
  const name = COUNTRIES.find(([code]) => code === chosen)?.[1];

  return (
    <Shot shot="globe" time={1745} id="global" sx={{ pt: { xs: '48svh', md: 12 } }}>
      <Box onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} sx={{ position: 'absolute', right: 0, top: 0, width: { xs: '100%', md: '46%' }, height: { xs: '48svh', md: '100%' }, cursor: 'grab', touchAction: 'pan-y', '&:active': { cursor: 'grabbing' } }} />
      <Box sx={{ position: 'relative', maxWidth: { md: '48%' } }}>
        <Title sub="We work with students in UK, US, Australian, European, Asian and Middle Eastern universities. Choose a country, or spin the globe." sx={{ mb: { xs: 2.5, md: 'min(32px, 3.4vh)' }, '& h2': { fontSize: 'clamp(40px, min(5.2vw, 9.4vh), 88px)' } }}>Wherever you study, we’ve got you</Title>
        <Box role="group" aria-label="Show a country on the globe" onPointerLeave={() => setHover(null)} sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
          {COUNTRIES.map(([code, label]) => {
            const on = chosen === code;
            return (
              <Box key={code} component="button" type="button" aria-pressed={on} onClick={() => setChosen(on ? null : code)} onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(code)} sx={{ font: 'inherit', fontSize: 15.5, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 1.1, px: 1.5, minHeight: 44, borderRadius: '3px', cursor: 'pointer', color: on ? palette.lampInk : palette.text, background: on ? palette.lamp : palette.panel, border: `1px solid ${on ? palette.lamp : palette.border}`, transition: 'border-color .2s, background-color .2s', '&:hover': { borderColor: palette.lamp } }}>
                <Box component="img" src={`/flags/${code}.svg`} alt="" width={24} height={16} loading="lazy" />
                {label}
              </Box>
            );
          })}
        </Box>
        <Box sx={{ mt: 2.5, minHeight: 52 }}>
          {name ? <Button variant="contained" href="#contact" onClick={() => onPick(name)}>Get a quote: {name}</Button> : <Typography sx={{ color: palette.muted, fontSize: 16.5 }}>And many more. Don’t see your country? Just ask.</Typography>}
        </Box>
      </Box>
    </Shot>
  );
}
