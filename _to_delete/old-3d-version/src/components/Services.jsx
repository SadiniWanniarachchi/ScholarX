import { useEffect, useRef, useState } from 'react';
import { Box, Button, Container, Typography, useMediaQuery } from '@mui/material';
import AssignmentRoundedIcon from '@mui/icons-material/AssignmentRounded';
import ScienceRoundedIcon from '@mui/icons-material/ScienceRounded';
import MenuBookRoundedIcon from '@mui/icons-material/MenuBookRounded';
import InsightsRoundedIcon from '@mui/icons-material/InsightsRounded';
import EditNoteRoundedIcon from '@mui/icons-material/EditNoteRounded';
import SlideshowRoundedIcon from '@mui/icons-material/SlideshowRounded';
import { Section, SectionHeader, bigTitle, front } from './common';
import { palette } from '../theme';
import { SERVICES } from '../data/services';
import { setStage, useStageStatus } from '../three/state';

const icons = [AssignmentRoundedIcon, ScienceRoundedIcon, MenuBookRoundedIcon, InsightsRoundedIcon, EditNoteRoundedIcon, SlideshowRoundedIcon];
const last = SERVICES.length - 1;

/* Desktop: the section stays in place while scrolling turns the ring of objects.
   Phones: nothing is pinned. Tap a service, or swipe the object. */
export default function Services({ onPick }) {
  const pinned = useMediaQuery('(min-width:900px) and (min-height:600px)', { noSsr: true });
  const status = useStageStatus();
  const [active, setActive] = useState(0);
  const section = useRef(null);
  const swipe = useRef(null);

  useEffect(() => {
    if (!pinned) { setStage({ service: active }); return undefined; }
    const f = () => {
      const r = section.current.getBoundingClientRect();
      const at = Math.min(last, Math.max(0, (-r.top / (r.height - window.innerHeight)) * last));
      const step = Math.round(at);
      // Rest on each object, then swing quickly to the next
      const d = at - step;
      setStage({ service: step + Math.sign(d) * (Math.abs(d) * 2) ** 3 / 2 });
      setActive(step);
    };
    f();
    window.addEventListener('scroll', f, { passive: true });
    window.addEventListener('resize', f, { passive: true });
    return () => { window.removeEventListener('scroll', f); window.removeEventListener('resize', f); };
  }, [pinned, active]);

  const choose = (i) => {
    if (!pinned) { setActive(i); return; }
    const top = section.current.offsetTop + (section.current.offsetHeight - window.innerHeight) * (i / last);
    if (window.__lenis) window.__lenis.scrollTo(top, { duration: 0.9 }); else window.scrollTo({ top });
  };
  const Icon = icons[active];

  return (
    <Section tone="tint" id="services" ref={section} sx={{ height: pinned ? `calc(100vh + ${last * 44}vh)` : 'auto' }}>
      <Box sx={{ position: pinned ? 'sticky' : 'relative', top: 0, height: pinned ? '100vh' : 'auto', zIndex: 2, pt: { xs: 10.5, md: pinned ? 10 : 14 }, pb: { xs: 6, md: pinned ? 3 : 8 }, display: 'flex', alignItems: 'center' }}>
        <Container maxWidth="xl" sx={{ maxWidth: { xl: 1440 } }}>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0,1fr)', md: 'minmax(0,1.05fr) minmax(0,1fr)' }, columnGap: 4, alignItems: 'center' }}>
            <SectionHeader title="Academic support for every stage" sx={{ mb: { xs: 1, md: 'min(4vh, 40px)' }, gridColumn: 1, '& h2': { ...bigTitle, fontSize: 'clamp(36px, min(4.4vw, 7.4vh), 64px)' } }} />
            <Box
              data-stage="services"
              onTouchStart={(e) => { swipe.current = e.touches[0].clientX; }}
              onTouchEnd={(e) => {
                const d = e.changedTouches[0].clientX - (swipe.current ?? 0);
                if (!pinned && Math.abs(d) > 40) setActive((a) => Math.min(last, Math.max(0, a + (d < 0 ? 1 : -1))));
              }}
              sx={{ gridColumn: { md: 2 }, gridRow: { md: '1 / 3' }, height: { xs: 'min(66vw, 31svh, 360px)', md: 'min(82vh, 760px)' }, display: 'grid', placeItems: 'center', touchAction: 'pan-y' }}
            >
              {status === 'off' && <Icon sx={{ fontSize: { xs: 150, md: 260 }, color: palette.violet }} />}
            </Box>
            <Box component="ul" sx={{ ...front, listStyle: 'none', p: 0, m: 0, gridColumn: 1 }}>
              {SERVICES.map((s, i) => {
                const on = i === active;
                return (
                  <Box component="li" key={s.title} sx={{ borderTop: `1px solid ${palette.border}`, '&:last-of-type': { borderBottom: `1px solid ${palette.border}` } }}>
                    <Box
                      component="button"
                      type="button"
                      aria-expanded={on}
                      onClick={() => choose(i)}
                      sx={{
                        font: 'inherit', fontFamily: '"Bricolage Grotesque"', fontWeight: 700, letterSpacing: '-0.025em', fontSize: { xs: 21, md: 'clamp(22px, min(2.5vw, 4.1vh), 36px)' }, lineHeight: 1.15, textAlign: 'left', width: '100%',
                        background: 'none', border: 0, p: 0, py: { xs: 1.1, md: 'min(1.35vh, 14px)' }, cursor: 'pointer', color: on ? 'text.primary' : 'text.secondary', transition: 'color .25s', '&:hover': { color: palette.link },
                      }}
                    >
                      {s.title}
                    </Box>
                    <Box sx={{ display: 'grid', gridTemplateRows: on ? '1fr' : '0fr', visibility: on ? 'visible' : 'hidden', transition: 'grid-template-rows .4s cubic-bezier(.2,.8,.2,1)' }}>
                      <Box sx={{ overflow: 'hidden' }}>
                        <Typography sx={{ color: 'text.secondary', fontSize: { xs: 16.5, md: 17.5 }, lineHeight: 1.55, maxWidth: 520 }}>{s.desc}</Typography>
                        <Button variant="contained" href="#contact" onClick={() => onPick(s.form)} sx={{ mt: 1.6, mb: 2.2, mx: 0.4 }}>Ask for a quote</Button>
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
