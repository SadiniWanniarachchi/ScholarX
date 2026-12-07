import { useRef } from 'react';
import { Box, Container, Grid, Typography } from '@mui/material';
import { motion, useScroll, useTransform } from 'framer-motion';
import UploadFileRoundedIcon from '@mui/icons-material/UploadFileRounded';
import RequestQuoteRoundedIcon from '@mui/icons-material/RequestQuoteRounded';
import PsychologyRoundedIcon from '@mui/icons-material/PsychologyRounded';
import TaskAltRoundedIcon from '@mui/icons-material/TaskAltRounded';
import { SectionHeader, Reveal, glass } from './common';
import { palette, gradient } from '../theme';

const steps = [
  { icon: <UploadFileRoundedIcon />, title: 'Share your brief', desc: 'Send your requirements, rubric, deadline and any files via the form or WhatsApp.' },
  { icon: <RequestQuoteRoundedIcon />, title: 'Get a quote', desc: 'We review it and send a clear, fair price and timeline — no hidden costs.' },
  { icon: <PsychologyRoundedIcon />, title: 'Expert at work', desc: 'A subject specialist researches and writes, with updates whenever you need them.' },
  { icon: <TaskAltRoundedIcon />, title: 'Review & receive', desc: 'Get your work before the deadline, with free revisions until it fits your brief.' },
];

export default function Process() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 80%', 'end 60%'] });
  const width = useTransform(scrollYProgress, [0, 1], ['0%', '100%']);

  return (
    <Box id="process" sx={{ py: { xs: 8, md: 14 } }}>
      <Container maxWidth="lg">
        <SectionHeader eyebrow="How it works" title="Four simple steps to" highlight="peace of mind" subtitle="A transparent process designed around busy students and professionals." />
        <Box ref={ref} sx={{ position: 'relative' }}>
          <Box sx={{ display: { xs: 'none', md: 'block' }, position: 'absolute', top: 36, left: '12.5%', right: '12.5%', height: 2, background: palette.border }}>
            <Box component={motion.div} style={{ width }} sx={{ height: '100%', background: gradient, boxShadow: `0 0 16px ${palette.violet}` }} />
          </Box>
          <Grid container spacing={3}>
            {steps.map((s, i) => (
              <Grid key={s.title} size={{ xs: 12, sm: 6, md: 3 }}>
                <Reveal i={i} sx={{ textAlign: 'center', position: 'relative' }}>
                  <Box
                    component={motion.div}
                    whileHover={{ rotate: 8, scale: 1.08 }}
                    sx={{ width: 72, height: 72, mx: 'auto', mb: 3, borderRadius: '50%', display: 'grid', placeItems: 'center', background: `linear-gradient(135deg, color-mix(in srgb, ${palette.violet} ${palette.iconBgMix}, ${palette.bg}), color-mix(in srgb, ${palette.pink} ${palette.iconBgMix}, ${palette.bg}))`, border: `2px solid ${palette.violet}`, position: 'relative', boxShadow: `0 0 0 8px ${palette.bg}, 0 12px 30px -10px ${palette.violet}`, '& svg': { fontSize: 30, color: `color-mix(in srgb, ${palette.violetLight} ${palette.iconFgMix}, #ffffff)` } }}
                  >
                    {s.icon}
                    <Box sx={{ position: 'absolute', top: -6, right: -6, width: 26, height: 26, borderRadius: '50%', background: gradient, color: '#fff', border: `2px solid ${palette.bg}`, display: 'grid', placeItems: 'center', fontSize: 12, fontWeight: 800 }}>{i + 1}</Box>
                  </Box>
                  <Box sx={{ ...glass, p: 3, minHeight: 150 }}>
                    <Typography variant="h6" sx={{ mb: 1 }}>{s.title}</Typography>
                    <Typography color="text.secondary" sx={{ fontSize: 15, lineHeight: 1.7 }}>{s.desc}</Typography>
                  </Box>
                </Reveal>
              </Grid>
            ))}
          </Grid>
        </Box>
      </Container>
    </Box>
  );
}
