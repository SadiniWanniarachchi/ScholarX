import { useEffect, useRef, useState } from 'react';
import { Box, Typography } from '@mui/material';
import { BAR, PORTRAIT, SHORT, SIDEWAYS, bigTitle, tall, wide } from './common';
import { PhonePicture } from '../scene/Scene';
import { Words } from './Words';
import { display, palette } from '../theme';

const steps = [
  ['Share your brief', 'Fill in the form or message us on WhatsApp. Send your rubric and files in the chat or by email.'],
  ['Get a quote', 'We review it and send a clear, fair price and timeline with no hidden costs.'],
  ['An expert gets to work', 'A subject specialist researches and writes, with updates whenever you need them.'],
  ['Review and receive', 'Get your work before the deadline, with free revisions until it fits your brief.'],
];

// Stays on screen beside the clock while its hands move through the four steps
export default function Process() {
  const box = useRef(null);
  const [active, setActive] = useState(0);
  useEffect(() => {
    const f = () => {
      const r = box.current.getBoundingClientRect();
      const p = -r.top / Math.max(1, r.height - window.innerHeight);
      setActive(Math.min(3, Math.max(0, Math.floor(p * 4))));
    };
    f();
    window.addEventListener('scroll', f, { passive: true });
    return () => window.removeEventListener('scroll', f);
  }, []);
  const go = (i) => {
    const top = box.current.getBoundingClientRect().top + window.scrollY + (box.current.offsetHeight - window.innerHeight) * ((i + 0.5) / 4);
    if (window.__lenis) window.__lenis.scrollTo(top, { duration: 1 }); else window.scrollTo({ top });
  };
  return (
    <Box component="section" id="process" data-cue="" ref={box} data-shot="clock" data-pin="" data-time={1665} data-time-end={1702} sx={{ position: 'relative', height: { xs: '210svh', md: '270vh' }, [PORTRAIT]: { height: tall(180), isolation: 'isolate' } }}>
      <PhonePicture shot="clock" />
      <Box data-page sx={{ position: 'sticky', top: 0, height: '100svh', display: 'flex', alignItems: { xs: 'flex-end', md: 'center' }, pt: 10, pb: { xs: 4, md: 5 }, [PORTRAIT]: { pb: BAR, height: tall(100) } }}>
        <Box sx={wide}>
          <Box sx={{ maxWidth: { md: '46%' }, [SIDEWAYS]: { maxWidth: '58%' } }}>
            <Typography variant="h2" sx={{ ...bigTitle, fontSize: 'clamp(38px, min(5.4vw, 10vh), 88px)', mb: { xs: 2, md: '4.5vh' }, [PORTRAIT]: { fontSize: 'clamp(32px, 9.4vw, 56px)' }, [SHORT]: { fontSize: 'min(25px, 7.3vw)', mb: 1 }, [SIDEWAYS]: { fontSize: 28, mb: 1 } }}><Words>Four steps from brief to done</Words></Typography>
            <Box component="ol" sx={{ listStyle: 'none', p: 0, m: 0 }}>
              {steps.map(([title, text], i) => {
                const on = i === active;
                return (
                  <Box component="li" className="f rule" style={{ '--i': i + 1 }} key={title} sx={{ display: 'grid', gridTemplateColumns: { xs: '32px 1fr', md: '52px 1fr' }, borderTop: `1px solid ${palette.border}`, py: { xs: 1, md: '1.5vh' } }}>
                    <Typography aria-hidden sx={{ fontFamily: display, fontSize: { xs: 21, md: 28 }, lineHeight: 1.3, color: i <= active ? palette.lamp : palette.muted }}>{i + 1}</Typography>
                    <Box>
                      <Typography component="h3" sx={{ m: 0 }}>
                        <Box component="button" type="button" onClick={() => go(i)} sx={{ all: 'unset', cursor: 'pointer', py: { xs: '8px', md: 0 }, my: { xs: '-8px', md: 0 }, minHeight: { xs: 28, md: 0 }, display: 'inline-block', width: { xs: '100%', md: 'auto' }, fontFamily: display, fontSize: { xs: 21, md: 28 }, lineHeight: 1.3, color: on ? palette.text : palette.muted, transition: 'color .3s', '&:hover': { color: palette.lamp }, '&:focus-visible': { outline: '3px solid #FFC65C', outlineOffset: '3px' } }}>{title}</Box>
                      </Typography>
                      <Box sx={{ display: 'grid', gridTemplateRows: on ? '1fr' : '0fr', transition: 'grid-template-rows .5s cubic-bezier(.2,.9,.2,1)' }}>
                        <Typography sx={{ overflow: 'hidden', color: palette.text, fontSize: { xs: 16, md: 18 }, lineHeight: 1.5, maxWidth: 460, [PORTRAIT]: { minHeight: on ? '4.5em' : 0 } /* the heading above must not jump between steps */, opacity: on ? 1 : 0, transition: 'opacity .4s' }}>{text}</Typography>
                      </Box>
                    </Box>
                  </Box>
                );
              })}
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
