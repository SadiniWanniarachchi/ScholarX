import { useEffect, useRef, useState } from 'react';
import { Box, Container, Typography } from '@mui/material';
import { Section, bigTitle } from './common';
import { palette } from '../theme';
import { useStageStatus } from '../three/state';

// [title, text, scroll position where the 3D scene shows this step]
const steps = [
  ['Share your brief', 'Fill in the form or message us on WhatsApp. Send your rubric and files in the chat or by email.', 0],
  ['Get a quote', 'We review it and send a clear, fair price and timeline with no hidden costs.', 0.38],
  ['An expert gets to work', 'A subject specialist researches and writes, with updates whenever you need them.', 0.66],
  ['Review and receive', 'Get your work before the deadline, with free revisions until it fits your brief.', 1],
];
const starts = [0, 0.2, 0.5, 0.75];

// Pinned: scrolling turns a messy brief into a bound book, and back again
export default function Process() {
  const section = useRef(null);
  const [active, setActive] = useState(0);
  const status = useStageStatus();
  const flat = status === 'off';

  useEffect(() => {
    const f = () => {
      const r = section.current.getBoundingClientRect();
      const p = -r.top / Math.max(1, r.height - window.innerHeight);
      setActive(starts.findLastIndex((s, i) => i === 0 || p >= s));
    };
    f();
    window.addEventListener('scroll', f, { passive: true });
    return () => window.removeEventListener('scroll', f);
  }, []);

  const go = (p) => {
    const top = section.current.offsetTop + (section.current.offsetHeight - window.innerHeight) * p;
    if (window.__lenis) window.__lenis.scrollTo(top, { duration: 1.1 }); else window.scrollTo({ top });
  };

  return (
    <Section tone="ink" id="process" ref={section} sx={{ height: flat ? 'auto' : { xs: '300vh', md: '330vh' } }}>
      <Box sx={{ position: flat ? 'relative' : 'sticky', top: 0, height: flat ? 'auto' : '100svh', minHeight: flat ? 0 : 480, zIndex: 2, pt: { xs: 9.5, md: 11 }, pb: { xs: 2.5, md: 5 } }}>
        <Container maxWidth="xl" sx={{ height: '100%', maxWidth: { xl: 1440 } }}>
          <Box sx={{ height: '100%', display: 'grid', gridTemplateColumns: { xs: 'minmax(0,1fr)', md: flat ? 'minmax(0,1fr) minmax(0,1.15fr)' : 'minmax(0,1.15fr) minmax(0,1fr)' }, gridTemplateRows: { xs: 'auto minmax(0,1fr) auto', md: 'auto 1fr' }, columnGap: 5 }}>
            <Typography variant="h2" sx={{ ...bigTitle, fontSize: 'clamp(34px, min(5vw, 9vh), 72px)', gridColumn: { md: flat ? 1 : 2 }, mb: { md: 4 } }}>From messy brief to finished work</Typography>
            <Box data-stage="process" data-scrub="pin" data-fit="0.98" sx={{ gridColumn: { md: 1 }, gridRow: { xs: 2, md: '1 / 3' }, minHeight: 0, display: flat ? 'none' : 'block' }} />
            <Box component="ol" sx={{ listStyle: 'none', p: 0, m: 0, gridColumn: { md: 2 }, gridRow: { xs: 3, md: flat ? 1 : 2 }, alignSelf: 'center', display: 'grid', gap: { xs: 0, md: 'min(3vh, 26px)' } }}>
              {steps.map(([title, desc, at], i) => {
                const on = flat || i === active;
                return (
                  <Box component="li" key={title} sx={{ display: 'grid', gridTemplateColumns: { xs: '34px 1fr', md: '56px 1fr' }, opacity: on ? 1 : 0.86, transition: 'opacity .3s', py: { xs: 0.7, md: 0 } }}>
                    <Typography aria-hidden sx={{ fontFamily: '"Bricolage Grotesque"', fontWeight: 800, fontSize: { xs: 21, md: 34 }, lineHeight: 1.15, color: on ? '#FF8A7E' : palette.bandMuted }}>{i + 1}</Typography>
                    <Box>
                      <Typography component="h3" sx={{ m: 0 }}>
                        <Box component="button" type="button" onClick={() => go(at)} sx={{ font: 'inherit', fontFamily: '"Bricolage Grotesque"', fontWeight: 700, letterSpacing: '-0.02em', fontSize: { xs: 21, md: 30 }, lineHeight: 1.2, color: 'inherit', background: 'none', border: 0, p: 0, textAlign: 'left', cursor: flat ? 'default' : 'pointer' }}>{title}</Box>
                      </Typography>
                      <Box sx={{ display: 'grid', gridTemplateRows: { xs: on ? '1fr' : '0fr', md: '1fr' }, transition: 'grid-template-rows .35s ease' }}>
                        <Typography sx={{ overflow: 'hidden', color: palette.bandMuted, fontSize: { xs: 16, md: 17.5 }, lineHeight: 1.55, maxWidth: 440 }}>{desc}</Typography>
                      </Box>
                    </Box>
                  </Box>
                );
              })}
            </Box>
          </Box>
        </Container>
      </Box>
    </Section>
  );
}
