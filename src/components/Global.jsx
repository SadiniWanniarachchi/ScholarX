import { useEffect, useState } from 'react';
import { Box, Button, Typography } from '@mui/material';
import { PORTRAIT, SHORT, SIDEWAYS, Shot, Title, tall, useSwipeRow } from './common';
import { scene, setScene } from '../scene/store';
import { palette } from '../theme';
import { usePhone } from '../scene/Scene';
import { COUNTRIES } from '../data/countries';

export default function Global({ onPick }) {
  const [hover, setHover] = useState(null);
  const [chosen, setChosen] = useState(null);
  const focus = COUNTRIES.find(([code]) => code === (hover || chosen));
  useEffect(() => { setScene({ place: focus ? [focus[2], focus[3]] : null }); }, [focus]);

  // Drag anywhere on the globe to spin it. The canvas is behind the page, so this box receives the pointer.
  // It starts after a few pixels sideways, so scrolling past the globe with a thumb changes nothing.
  const down = (e) => { scene.spin.start = e.clientX; };
  const move = (e) => {
    if (!scene.spin.active) {
      if (scene.spin.start == null || Math.abs(e.clientX - scene.spin.start) < 6) return;
      scene.spin.active = true; scene.spin.from = e.clientX;
      e.currentTarget.setPointerCapture(e.pointerId);
      setChosen(null); setHover(null);
    }
    scene.spin.x += (e.clientX - scene.spin.from) * 0.0065;
    scene.spin.from = e.clientX;
    scene.wake();
  };
  const up = () => { scene.spin.active = false; scene.spin.start = null; };
  const { row, mask, reveal } = useSwipeRow();
  // Phones show two or three at a time, so home comes first there
  const list = usePhone() ? [...COUNTRIES].sort((a, b) => (b[0] === 'lk') - (a[0] === 'lk')) : COUNTRIES;
  const name = COUNTRIES.find(([code]) => code === chosen)?.[1];
  useEffect(() => { setScene({ country: name || '' }); }, [name]); // the action bar on phones asks for it

  return (
    <Shot shot="globe" time={1745} id="global">
      <Box onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} sx={{ position: 'absolute', right: 0, top: 0, width: { xs: '100%', md: '46%' }, height: '100%', [PORTRAIT]: { width: '100%', height: tall(46) }, cursor: 'grab', touchAction: 'pan-y', '&:active': { cursor: 'grabbing' } }} />
      <Box sx={{ position: 'relative', maxWidth: { md: '48%' } }}>
        <Title sub="We work with students in UK, US, Australian, European, Asian and Middle Eastern universities. Choose a country, or spin the globe." sx={{ mb: { xs: 2.5, md: 'min(32px, 3.4vh)' }, '& h2': { fontSize: { xs: 'clamp(33px, 9.6vw, 56px)', md: 'clamp(40px, min(5.2vw, 9.4vh), 88px)' }, [SIDEWAYS]: { fontSize: 28 } } }}>Wherever you study, we’ve got you</Title>
        <Box role="group" {...row} aria-label="Show a country on the globe" onPointerLeave={() => setHover(null)} sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, [PORTRAIT]: { display: 'grid', gridTemplateRows: 'auto auto', gridAutoFlow: 'column', gridAutoColumns: 'max-content', justifyContent: 'start', mx: -2.5, px: 2.5, py: '4px', overflowX: 'auto', overscrollBehaviorX: 'contain', scrollSnapType: 'x proximity', scrollPaddingInline: 20, scrollbarWidth: 'none', '&::-webkit-scrollbar': { display: 'none' }, maskImage: mask, position: 'relative' } }}>
          {list.map(([code, label]) => {
            const on = chosen === code;
            return (
              <Box key={code} component="button" type="button" aria-pressed={on} onClick={(e) => { setChosen(on ? null : code); reveal(e.currentTarget); }} onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(code)} sx={{ font: 'inherit', fontSize: 15.5, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 1.1, px: 1.5, minHeight: 44, whiteSpace: 'nowrap', scrollSnapAlign: 'start', borderRadius: '3px', cursor: 'pointer', color: on ? palette.lampInk : palette.text, background: on ? palette.lamp : palette.panel, border: `1px solid ${on ? palette.lamp : palette.border}`, transition: 'border-color .2s, background-color .2s', '&:hover': { borderColor: palette.lamp } }}>
                <Box component="img" src={`/flags/${code}.svg`} alt="" width={24} height={16} loading="lazy" />
                {label}
              </Box>
            );
          })}
        </Box>
        <Box sx={{ mt: { xs: 1.6, md: 2.5 }, minHeight: 52, [SHORT]: { display: 'none' } }}>
          {name ? <Button variant="contained" href="#contact" sx={{ [PORTRAIT]: { display: 'none' } }} onClick={() => onPick(name)}>Get a quote: {name}</Button> : <Typography sx={{ color: palette.muted, fontSize: 16.5 }}>And many more. Don’t see your country? Just ask.</Typography>}
        </Box>
      </Box>
    </Shot>
  );
}
