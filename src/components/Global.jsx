import { useEffect, useRef } from 'react';
import { Box, Container, Grid, Typography, Stack } from '@mui/material';
import { SectionHeader, Reveal, glass } from './common';
import { palette } from '../theme';

const countries = [
  ['gb', 'United Kingdom'], ['us', 'United States'], ['au', 'Australia'], ['ca', 'Canada'],
  ['lk', 'Sri Lanka'], ['ae', 'UAE'], ['nz', 'New Zealand'], ['sg', 'Singapore'],
  ['my', 'Malaysia'], ['ie', 'Ireland'], ['de', 'Germany'], ['qa', 'Qatar'],
];

// Lightweight rotating dotted globe (canvas, no dependencies)
function Globe() {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let size = 0;
    const resize = () => {
      size = canvas.clientWidth;
      canvas.width = size * dpr;
      canvas.height = size * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const N = window.innerWidth < 600 ? 600 : 900;
    const pts = [];
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const th = golden * i;
      pts.push([Math.cos(th) * r, y, Math.sin(th) * r]);
    }
    // Read the current theme colours (light / dark) from CSS variables
    const toRgb = (hex) => {
      const h = hex.trim().replace('#', '');
      const n = parseInt(h.length === 3 ? h.split('').map((x) => x + x).join('') : h, 16);
      return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`;
    };
    let col = {};
    let frame = 0;
    const readColors = () => {
      const cs = getComputedStyle(document.documentElement);
      const v = (k) => toRgb(cs.getPropertyValue(`--mui-palette-brand-${k}`) || '#7C5CFF');
      col = { violet: v('violet'), cyan: v('cyan'), dot: v('violetLight') };
    };
    readColors();
    const pings = Array.from({ length: 10 }, () => Math.floor(Math.random() * N));
    let rot = 0;
    let raf = 0;
    let visible = false;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const draw = (t) => {
      if (++frame % 30 === 0) readColors();
      ctx.clearRect(0, 0, size, size);
      const R = size * 0.42;
      const cx = size / 2;
      const cy = size / 2;
      const glow = ctx.createRadialGradient(cx, cy, R * 0.2, cx, cy, R * 1.2);
      glow.addColorStop(0, `rgba(${col.violet},0.16)`);
      glow.addColorStop(1, `rgba(${col.violet},0)`);
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, size, size);

      const cos = Math.cos(rot);
      const sin = Math.sin(rot);
      const tilt = 0.35;
      for (let i = 0; i < N; i++) {
        const [x, y, z] = pts[i];
        const x1 = x * cos - z * sin;
        const z1 = x * sin + z * cos;
        const y1 = y * Math.cos(tilt) - z1 * Math.sin(tilt);
        const z2 = y * Math.sin(tilt) + z1 * Math.cos(tilt);
        if (z2 < -0.1) continue;
        const a = 0.15 + 0.85 * ((z2 + 1) / 2);
        const px = cx + x1 * R;
        const py = cy + y1 * R;
        const isPing = pings.includes(i);
        if (isPing) {
          const pulse = (Math.sin(t / 400 + i) + 1) / 2;
          ctx.beginPath();
          ctx.arc(px, py, 4 + pulse * 8, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${col.cyan},${0.25 * (1 - pulse) * a})`;
          ctx.fill();
          ctx.beginPath();
          ctx.arc(px, py, 3, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${col.cyan},${a})`;
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(px, py, 1.3, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${col.dot},${a * 0.8})`;
          ctx.fill();
        }
      }
      if (!reduce) rot += 0.003;
      raf = visible ? requestAnimationFrame(draw) : 0;
    };
    // Only animate while the globe is on screen
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(draw);
    });
    io.observe(canvas);
    const onResize = () => { resize(); if (!raf) raf = requestAnimationFrame(draw); };
    window.addEventListener('resize', onResize, { passive: true });
    return () => { io.disconnect(); cancelAnimationFrame(raf); window.removeEventListener('resize', onResize); };
  }, []);
  return <Box component="canvas" ref={ref} sx={{ width: '100%', maxWidth: 480, aspectRatio: '1', display: 'block', mx: 'auto' }} />;
}

export default function Global() {
  return (
    <Box id="global" sx={{ py: { xs: 8, md: 14 }, position: 'relative', overflow: 'hidden' }}>
      <Container maxWidth="lg">
        <Grid container spacing={6} sx={{ alignItems: "center" }}>
          <Grid size={{ xs: 12, md: 6 }}>
            <Reveal><Globe /></Reveal>
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <SectionHeader align="left" eyebrow="Worldwide service" title="Wherever you study," highlight="we’ve got you" subtitle="We work with students across every continent and every academic system — UK, US, Australian, European, Asian and Middle Eastern universities. Your timezone, your rules." />
            <Grid container spacing={1.5}>
              {countries.map(([flag, name], i) => (
                <Grid key={name} size={{ xs: 6, sm: 4 }}>
                  <Reveal i={i * 0.3}>
                    <Stack direction="row" spacing={1.2} sx={{ alignItems: 'center', ...glass, borderRadius: 3, px: 1.6, py: 1.2, transition: 'all .25s', '&:hover': { borderColor: palette.cyan, transform: 'translateY(-3px)' } }}>
                      <Box component="img" src={`https://flagcdn.com/w40/${flag}.png`} alt="" loading="lazy" sx={{ width: 24, height: 16, objectFit: 'cover', borderRadius: 0.5 }} />
                      <Typography sx={{ fontSize: 14, fontWeight: 600 }}>{name}</Typography>
                    </Stack>
                  </Reveal>
                </Grid>
              ))}
            </Grid>
            <Typography color="text.secondary" sx={{ mt: 2.5, fontSize: 14 }}>+ many more countries. Don’t see yours? Just ask.</Typography>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
}
