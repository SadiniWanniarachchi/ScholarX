import { useEffect, useRef, useState } from 'react';
import { Box, Button, Container, Stack, Typography } from '@mui/material';
import { AnimatePresence, useInView } from 'framer-motion';
import * as m from 'framer-motion/m';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import { Section, front, onDeep } from './common';
import MotionSwitch from './MotionSwitch';
import SamplePage from './SamplePage';
import { WA_GREETING, waLink } from '../config';
import { SAMPLES } from '../data/samples';
import { useMotionSwitch } from '../motion';
import { setStage, useStageStatus } from '../three/state';

// ✏️ Edit these highlights to match your business
const highlights = [
  ['24/7', 'support'],
  ['All', 'academic levels'],
  ['Any', 'country and timezone'],
  ['100%', 'original work'],
];

const hidden = { position: 'absolute', width: 1, height: 1, overflow: 'hidden', clipPath: 'inset(50%)' };

export default function Hero() {
  const { motion } = useMotionSwitch();
  const status = useStageStatus();
  const [i, setI] = useState(0);
  const section = useRef(null);
  const onScreen = useInView(section);

  useEffect(() => {
    if (!motion || !onScreen) return undefined;
    const t = setInterval(() => { if (!document.hidden) setI((p) => (p + 1) % SAMPLES.length); }, 5200);
    return () => clearInterval(t);
  }, [motion, onScreen]);
  useEffect(() => setStage({ sample: i }), [i]);

  const sample = SAMPLES[i];
  return (
    <Section tone="deep" id="top" ref={section} sx={{ overflow: 'clip', overflowClipMargin: '40px' }}>
      <Container maxWidth="xl" sx={{ position: 'static', maxWidth: { xl: 1440 } }}>
        <Box sx={{ minHeight: { md: 'max(100svh, 700px)' }, pt: { xs: 12.5, md: 14 }, pb: { xs: 4, md: 5 }, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: { xs: 3, md: 5 } }}>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0,1fr)', md: 'minmax(0,1.12fr) minmax(0,1fr)' }, flex: 1, alignItems: 'center' }}>
            <Box sx={front}>
              <Typography variant="h1" sx={{ fontSize: { xs: 'clamp(34px, 11.7vw, 84px)', md: 'clamp(52px, min(6.7vw, 12.6vh), 108px)' }, lineHeight: 0.93, mb: { xs: 2.5, md: 4 } }}>
                {/* Screen readers get one steady heading */}
                <Box component="span" sx={hidden}>Expert help with your assignments, research papers and dissertations</Box>
                <Box component="span" aria-hidden sx={{ display: 'block', perspective: '900px' }}>
                  <Box component="span" sx={{ display: 'block' }}>Expert help</Box>
                  <Box component="span" sx={{ display: 'block' }}>with your</Box>
                  <Box component="span" sx={{ display: 'grid', justifyItems: 'start', minHeight: '1.12em' }}>
                    {/* Old and new word turn together, like two faces of a block, so the line is never empty */}
                    <AnimatePresence initial={false}>
                      <Box
                        component={m.span}
                        key={sample.word}
                        initial={{ rotateX: -90 }}
                        animate={{ rotateX: 0 }}
                        exit={{ rotateX: 90 }}
                        transition={{ duration: 0.6, ease: [0.6, 0, 0.2, 1] }}
                        sx={{ gridArea: '1 / 1', whiteSpace: 'nowrap', backfaceVisibility: 'hidden', transformOrigin: '50% 50% -0.5em', color: '#FFC53D', pb: '0.08em' }}
                      >
                        {sample.word}
                      </Box>
                    </AnimatePresence>
                  </Box>
                </Box>
              </Typography>

              <Typography sx={{ fontSize: { xs: 17, md: 20 }, lineHeight: 1.55, mb: { xs: 3, md: 4 }, maxWidth: 500, color: onDeep }}>
                Subject specialists for undergraduate, postgraduate and professional work. Well researched, properly referenced and on time, wherever you are.
              </Typography>

              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                <Button variant="contained" size="large" href="#contact" endIcon={<ArrowForwardRoundedIcon />} sx={{ fontSize: 17, py: 1.8, px: 3.6, whiteSpace: 'nowrap' }}>
                  Get a free quote
                </Button>
                <Button size="large" href={waLink(WA_GREETING)} target="_blank" rel="noopener" startIcon={<WhatsAppIcon />}
                  sx={{ fontSize: 17, py: 1.8, px: 3.4, whiteSpace: 'nowrap', color: '#fff', border: '1.5px solid rgba(255,255,255,0.55)', '&:hover': { background: 'rgba(255,255,255,0.14)', borderColor: '#fff' } }}>
                  Chat on WhatsApp
                </Button>
              </Stack>
              {status !== 'off' && <MotionSwitch sx={{ mt: 2.5, ml: { md: -0.5 } }} />}
            </Box>

            {/* The 3D book is drawn over this box */}
            <Box
              data-stage="hero"
              data-fit="0.9"
              sx={{
                position: { xs: 'relative', md: 'absolute' }, right: { md: 0 }, top: { md: 72 }, bottom: { md: 40 }, width: { md: '50vw' },
                height: { xs: 'min(104vw, 520px)', md: 'auto' }, mt: { xs: 1, md: 0 }, display: 'grid', alignItems: 'center', justifyItems: 'center',
              }}
            >
              {status === 'off' && <Box sx={{ ...front, width: '100%', maxWidth: 430, color: 'text.primary' }}><SamplePage sample={sample} /></Box>}
            </Box>
          </Box>

          <Box sx={{ ...front, display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: { xs: 2, md: 5 }, alignItems: { md: 'center' }, justifyContent: 'space-between' }}>
            <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0, display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, auto)' }, columnGap: { xs: 2, md: 4 }, rowGap: 1 }}>
              {highlights.map(([value, label]) => (
                <Typography component="li" key={label} sx={{ fontSize: { xs: 15, sm: 16.5 }, color: onDeep }}>
                  <Box component="strong" sx={{ color: '#fff' }}>{value}</Box> {label}
                </Typography>
              ))}
            </Box>
          </Box>
        </Box>
      </Container>
    </Section>
  );
}
