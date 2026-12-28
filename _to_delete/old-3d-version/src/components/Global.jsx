import { useEffect, useState } from 'react';
import { Box, Button, Container, Typography } from '@mui/material';
import { Section, SectionHeader, front } from './common';
import { setStage, stage, useStageStatus } from '../three/state';
import Globe from './Globe';
import { palette, radius } from '../theme';
import { COUNTRIES } from '../data/countries';

export default function Global({ onPick }) {
  const [hover, setHover] = useState(null);
  const [chosen, setChosen] = useState(null);
  const status = useStageStatus();
  const focus = hover || chosen;
  useEffect(() => setStage({ country: focus }), [focus]);

  // Drag to spin. The canvas can't receive the pointer, so this box does.
  const down = (e) => { stage.drag.active = true; stage.drag.from = [e.clientX, e.clientY]; e.currentTarget.setPointerCapture(e.pointerId); };
  const move = (e) => {
    const { drag } = stage;
    if (!drag.active) return;
    drag.x += e.clientX - drag.from[0];
    drag.y += e.pointerType === 'mouse' ? e.clientY - drag.from[1] : 0;
    drag.from = [e.clientX, e.clientY];
    stage.wake();
  };
  const up = () => { stage.drag.active = false; };

  return (
    <Section tone="ink" id="global" sx={{ overflow: 'clip' }}>
      <Container maxWidth="xl" sx={{ position: 'static', maxWidth: { xl: 1440 } }}>
        <Box sx={{ minHeight: { md: 'max(100vh, 720px)' }, display: 'grid', gridTemplateColumns: { xs: 'minmax(0,1fr)', md: '1fr 1fr' }, alignItems: 'center', py: { xs: 9, md: 10 }, rowGap: 2 }}>
          <SectionHeader muted={palette.bandMuted} title="Wherever you study, we’ve got you" subtitle="We work with students across every continent and every academic system: UK, US, Australian, European, Asian and Middle Eastern universities." sx={{ ...front, gridColumn: { md: 2 }, alignSelf: { md: 'end' }, mb: { xs: 0, md: 4 } }} />
          <Box
            data-stage="globe"
            data-fit="1.16"
            onPointerDown={down}
            onPointerMove={move}
            onPointerUp={up}
            onPointerCancel={up}
            sx={{ position: { xs: 'relative', md: 'absolute' }, zIndex: 2, left: { md: '-9vw' }, top: 0, bottom: 0, width: { xs: 'auto', md: '58vw' }, height: { xs: 'min(92vw, 460px)', md: 'auto' }, mt: { xs: 4, md: 0 }, cursor: 'grab', touchAction: 'pan-y', '&:active': { cursor: 'grabbing' } }}
          >
            {status === 'off' && <Box sx={{ position: { md: 'absolute' }, top: '50%', right: '6%', transform: { md: 'translateY(-50%)' }, width: { xs: 'min(100%, 340px)', md: 480 }, mx: 'auto' }}><Globe focus={focus} /></Box>}
            <Box data-globe-label aria-hidden sx={{ position: 'absolute', top: 0, left: 0, opacity: 0, transition: 'opacity .25s', px: 1.6, py: 0.7, borderRadius: radius.small, background: '#fff', color: '#0B1437', fontWeight: 700, fontSize: 15, whiteSpace: 'nowrap', pointerEvents: 'none' }}>
              {COUNTRIES.find(([code]) => code === focus)?.[1]}
            </Box>
          </Box>
          <Box sx={{ ...front, gridColumn: { md: 2 }, alignSelf: 'start' }}><CountryList {...{ chosen, setChosen, setHover, onPick }} /></Box>
        </Box>
      </Container>
    </Section>
  );
}

function CountryList({ chosen, setChosen, setHover, onPick }) {
  const country = COUNTRIES.find(([code]) => code === chosen)?.[1];
  return (
    <>
      <Box role="group" aria-label="Show a country on the globe" onPointerLeave={() => setHover(null)} sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
        {COUNTRIES.map(([code, name]) => {
          const on = chosen === code;
          return (
            <Box
              key={code}
              component="button"
              type="button"
              aria-pressed={on}
              onClick={() => setChosen(on ? null : code)}
              onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(code)}
              sx={{ font: 'inherit', fontSize: 15, fontWeight: 600, color: 'inherit', display: 'flex', alignItems: 'center', gap: 1.1, px: 1.6, minHeight: 44, borderRadius: radius.small, cursor: 'pointer', background: on ? 'rgba(255,255,255,.2)' : 'rgba(255,255,255,.07)', border: `1px solid ${on ? '#fff' : palette.bandBorder}`, transition: 'border-color .2s', '&:hover': { borderColor: '#fff' } }}
            >
              <Box component="img" src={`/flags/${code}.svg`} alt="" width={24} height={16} loading="lazy" sx={{ borderRadius: '3px', boxShadow: `0 0 0 1px ${palette.border}` }} />
              {name}
            </Box>
          );
        })}
      </Box>
      <Typography component="div" sx={{ mt: 2.5, fontSize: 16, minHeight: 52, color: palette.bandMuted }}>
        {country
          ? <Button variant="contained" href="#contact" onClick={() => onPick(country)}>Get a quote: {country}</Button>
          : 'And many more. Don’t see your country? Just ask.'}
      </Typography>
    </>
  );
}
