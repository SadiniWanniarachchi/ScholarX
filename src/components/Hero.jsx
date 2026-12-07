import { useEffect, useState } from 'react';
import { Box, Container, Typography, Button, Stack, Grid } from '@mui/material';
import { motion, AnimatePresence, useMotionValue, useTransform, useSpring } from 'framer-motion';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import SchoolRoundedIcon from '@mui/icons-material/SchoolRounded';
import VerifiedRoundedIcon from '@mui/icons-material/VerifiedRounded';
import ScheduleRoundedIcon from '@mui/icons-material/ScheduleRounded';
import PublicRoundedIcon from '@mui/icons-material/PublicRounded';
import DescriptionRoundedIcon from '@mui/icons-material/DescriptionRounded';
import { alpha, gradient, gradientText, palette } from '../theme';
import { glass } from './common';
import { CONTACT } from '../config';

const words = ['Assignments', 'Research Papers', 'Dissertations', 'Theses', 'Case Studies', 'Lab Reports'];

// ✏️ Edit these highlights to match your business
const highlights = [
  { value: '24/7', label: 'Support' },
  { value: 'All', label: 'Academic levels' },
  { value: 'Any', label: 'Country & timezone' },
  { value: '100%', label: 'Original work' },
];

function RotatingWord() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((p) => (p + 1) % words.length), 2400);
    return () => clearInterval(t);
  }, []);
  return (
    <Box component="span" sx={{ display: 'inline-block', position: 'relative', minHeight: '1.1em' }}>
      <AnimatePresence mode="wait">
        <Box
          component={motion.span}
          key={words[i]}
          initial={{ y: 40, opacity: 0, filter: 'blur(8px)' }}
          animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
          exit={{ y: -40, opacity: 0, filter: 'blur(8px)' }}
          transition={{ duration: 0.5 }}
          sx={{ display: 'inline-block', ...gradientText }}
        >
          {words[i]}
        </Box>
      </AnimatePresence>
    </Box>
  );
}

function FloatCard({ icon, title, sub, color, sx, delay = 0 }) {
  return (
    <Box
      component={motion.div}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1, y: [0, -12, 0] }}
      transition={{ opacity: { delay, duration: 0.6 }, scale: { delay, duration: 0.6 }, y: { duration: 5, repeat: Infinity, ease: 'easeInOut', delay } }}
      sx={{ ...glass, position: 'absolute', p: 1.6, pr: 2.4, display: 'flex', alignItems: 'center', gap: 1.5, boxShadow: `0 20px 50px -20px ${palette.floatShadow}`, ...sx }}
    >
      <Box sx={{ width: 40, height: 40, borderRadius: 2.5, display: 'grid', placeItems: 'center', background: alpha(color, 14), color }}>{icon}</Box>
      <Box>
        <Typography sx={{ fontWeight: 700, fontSize: 14 }}>{title}</Typography>
        <Typography sx={{ color: 'text.secondary', fontSize: 12 }}>{sub}</Typography>
      </Box>
    </Box>
  );
}

function HeroVisual() {
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [10, -10]), { stiffness: 100, damping: 20 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-12, 12]), { stiffness: 100, damping: 20 });

  return (
    <Box
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        mx.set((e.clientX - r.left) / r.width - 0.5);
        my.set((e.clientY - r.top) / r.height - 0.5);
      }}
      onMouseLeave={() => { mx.set(0); my.set(0); }}
      sx={{ position: 'relative', height: { xs: 420, md: 520 }, perspective: 1200 }}
    >
      {/* orbit rings */}
      {[340, 440].map((s, idx) => (
        <Box
          key={s}
          component={motion.div}
          animate={{ rotate: idx ? -360 : 360 }}
          transition={{ duration: idx ? 60 : 40, repeat: Infinity, ease: 'linear' }}
          sx={{ position: 'absolute', top: '50%', left: '50%', width: { xs: s * 0.8, md: s }, height: { xs: s * 0.8, md: s }, ml: { xs: `-${s * 0.4}px`, md: `-${s / 2}px` }, mt: { xs: `-${s * 0.4}px`, md: `-${s / 2}px` }, borderRadius: '50%', border: `1px dashed ${palette.border}` }}
        >
          <Box sx={{ position: 'absolute', top: -5, left: '50%', width: 10, height: 10, borderRadius: '50%', background: idx ? palette.amber : palette.cyan, boxShadow: `0 0 20px ${idx ? palette.amber : palette.cyan}` }} />
        </Box>
      ))}

      {/* main document card */}
      <Box
        component={motion.div}
        style={{ rotateX: rx, rotateY: ry }}
        initial={{ opacity: 0, y: 60 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, delay: 0.3 }}
        sx={{ position: 'absolute', top: '50%', left: '50%', width: { xs: 250, md: 300 }, ml: { xs: '-125px', md: '-150px' }, mt: { xs: '-165px', md: '-190px' }, transformStyle: 'preserve-3d' }}
      >
        <Box sx={{ ...glass, p: 3, background: `linear-gradient(160deg, ${alpha(palette.violet, 16)}, ${alpha(palette.bgSoft, 92)})`, boxShadow: `0 40px 80px -30px ${alpha(palette.violet, 55)}` }}>
          <Stack direction="row" spacing={1.2} sx={{ alignItems: 'center', mb: 2.5 }}>
            <Box sx={{ width: 36, height: 36, borderRadius: 2, background: gradient, display: 'grid', placeItems: 'center' }}>
              <DescriptionRoundedIcon sx={{ fontSize: 20, color: '#fff' }} />
            </Box>
            <Box>
              <Typography sx={{ fontWeight: 700, fontSize: 14 }}>Research_Paper.docx</Typography>
              <Typography sx={{ fontSize: 11, color: 'text.secondary' }}>Postgraduate · APA 7th</Typography>
            </Box>
          </Stack>
          {[92, 78, 85, 60, 88, 70].map((w, i) => (
            <Box
              key={i}
              component={motion.div}
              initial={{ width: 0 }}
              animate={{ width: `${w}%` }}
              transition={{ delay: 0.8 + i * 0.15, duration: 0.8 }}
              sx={{ height: 8, borderRadius: 4, mb: 1.3, background: i === 0 ? gradient : alpha(palette.text, 10) }}
            />
          ))}
          <Box sx={{ mt: 2.5, p: 1.5, borderRadius: 3, background: alpha(palette.cyan, 8), border: `1px solid ${alpha(palette.cyan, 28)}` }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography sx={{ fontSize: 12, fontWeight: 600 }}>Progress</Typography>
              <Typography sx={{ fontSize: 12, color: palette.cyan, fontWeight: 700 }}>Ready</Typography>
            </Box>
            <Box sx={{ height: 6, borderRadius: 3, background: alpha(palette.text, 8), overflow: 'hidden' }}>
              <Box component={motion.div} initial={{ width: 0 }} animate={{ width: '100%' }} transition={{ delay: 1.2, duration: 2, ease: 'easeInOut' }} sx={{ height: '100%', background: gradient }} />
            </Box>
          </Box>
        </Box>
      </Box>

      <FloatCard icon={<VerifiedRoundedIcon />} title="Plagiarism Checked" sub="Original & referenced" color={palette.cyan} delay={0.6} sx={{ top: { xs: 0, md: 0 }, left: { xs: 0, md: -10 } }} />
      <FloatCard icon={<ScheduleRoundedIcon />} title="On-time Delivery" sub="Your deadline, respected" color={palette.amber} delay={0.9} sx={{ bottom: { xs: 20, md: 60 }, right: { xs: 0, md: -10 } }} />
      <FloatCard icon={<SchoolRoundedIcon />} title="Expert Writers" sub="Subject specialists" color={palette.pink} delay={1.2} sx={{ bottom: { xs: 90, md: 140 }, left: { xs: -6, md: -30 }, display: { xs: 'none', sm: 'flex' } }} />
      <FloatCard icon={<PublicRoundedIcon />} title="Worldwide" sub="Any country, any timezone" color={palette.violetLight} delay={1.5} sx={{ top: { xs: 0, md: 0 }, right: { xs: -6, md: -30 }, display: { xs: 'none', lg: 'flex' } }} />
    </Box>
  );
}

export default function Hero() {
  const wa = `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent('Hi ScholarX! I need help with an assignment.')}`;
  return (
    <Box id="top" sx={{ position: 'relative', pt: { xs: 16, md: 20 }, pb: { xs: 10, md: 14 }, overflow: 'hidden' }}>
      {/* grid background */}
      <Box sx={{ position: 'absolute', inset: 0, backgroundImage: `linear-gradient(${palette.border} 1px, transparent 1px), linear-gradient(90deg, ${palette.border} 1px, transparent 1px)`, backgroundSize: '64px 64px', maskImage: 'radial-gradient(ellipse at 50% 30%, #000 20%, transparent 70%)', opacity: 0.5 }} />
      <Container maxWidth="lg" sx={{ position: 'relative' }}>
        <Grid container spacing={6} sx={{ alignItems: "center" }}>
          <Grid size={{ xs: 12, md: 6.5 }}>
            <Box component={motion.div} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
              sx={{ display: 'inline-flex', alignItems: 'center', gap: 1, px: 1.6, py: 0.7, mb: 3, borderRadius: 999, ...glass }}>
              <Box component={motion.span} animate={{ scale: [1, 1.5, 1], opacity: [1, 0.5, 1] }} transition={{ duration: 1.6, repeat: Infinity }} sx={{ width: 8, height: 8, borderRadius: '50%', background: palette.green, boxShadow: `0 0 12px ${palette.green}` }} />
              <Typography sx={{ fontSize: 13, fontWeight: 600 }}>Online now — accepting new orders worldwide</Typography>
            </Box>

            <Typography
              variant="h1"
              component={motion.h1}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.1 }}
              sx={{ fontSize: { xs: 40, sm: 52, md: 58, lg: 62 }, lineHeight: 1.05, mb: 3 }}
            >
              Expert help with your
              <br />
              <RotatingWord />
            </Typography>

            <Typography component={motion.p} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.25 }}
              color="text.secondary" sx={{ fontSize: { xs: 17, md: 19 }, lineHeight: 1.7, mb: 4, maxWidth: 560 }}>
              ScholarX is your academic research partner. Undergraduate, postgraduate or professional — our subject specialists deliver well-researched, properly referenced work, on time, wherever you are in the world.
            </Typography>

            <Stack component={motion.div} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.4 }}
              direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mb: 6 }}>
              <Button variant="contained" size="large" href="#contact" endIcon={<ArrowForwardRoundedIcon />}>
                Get a Free Quote
              </Button>
              <Button size="large" href={wa} target="_blank" rel="noopener" startIcon={<WhatsAppIcon />}
                sx={{ ...glass, borderRadius: 999, color: 'text.primary', '&:hover': { background: 'rgba(37,211,102,.12)', borderColor: '#25D366' } }}>
                Chat on WhatsApp
              </Button>
            </Stack>

            <Grid container spacing={2}>
              {highlights.map((h, i) => (
                <Grid key={h.label} size={{ xs: 6, sm: 3 }}>
                  <Box component={motion.div} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 + i * 0.1 }}>
                    <Typography sx={{ fontFamily: '"Space Grotesk"', fontWeight: 700, fontSize: 28, ...gradientText }}>{h.value}</Typography>
                    <Typography sx={{ color: 'text.secondary', fontSize: 13 }}>{h.label}</Typography>
                  </Box>
                </Grid>
              ))}
            </Grid>
          </Grid>
          <Grid size={{ xs: 12, md: 5.5 }}>
            <HeroVisual />
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
}
