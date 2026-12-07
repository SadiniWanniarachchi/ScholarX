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
      col = { violet: v('violet'), cyan: v('cyan'), dot: v('violetLight'), purple: v('pink') };
    };
    readColors();
    const pings = Array.from({ length: 10 }, () => Math.floor(Math.random() * N));
    // Connection arcs: each glowing point links to its nearest neighbour ("students around the world")
    const dot3 = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
    const arcs = [];
    pings.forEach((a, i) => {
      let best = -1;
      let bestD = -2;
      pings.forEach((b, j) => {
        if (i === j) return;
        const d = dot3(pts[a], pts[b]);
        if (d > bestD) { bestD = d; best = j; }
      });
      const key = [Math.min(i, best), Math.max(i, best)];
      if (!arcs.some(([x, y]) => x === key[0] && y === key[1])) arcs.push(key);
    });
    let rot = 0;
    let raf = 0;
    let visible = false;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const tilt = 0.35;
    const ct = Math.cos(tilt);
    const st = Math.sin(tilt);
    // rotate + tilt a 3D point and project it to the canvas
    const project = ([x, y, z], cos, sin, R, cx, cy) => {
      const x1 = x * cos - z * sin;
      const z1 = x * sin + z * cos;
      const y1 = y * ct - z1 * st;
      const z2 = y * st + z1 * ct;
      return [cx + x1 * R, cy + y1 * R, z2];
    };
    const slerp = (p, q, s) => {
      const d = Math.min(1, Math.max(-1, p[0] * q[0] + p[1] * q[1] + p[2] * q[2]));
      const om = Math.acos(d) || 1e-6;
      const k1 = Math.sin((1 - s) * om) / Math.sin(om);
      const k2 = Math.sin(s * om) / Math.sin(om);
      const lift = 1 + Math.min(0.18, om * 0.12) * Math.sin(Math.PI * s); // arcs rise gently above the surface
      return [(p[0] * k1 + q[0] * k2) * lift, (p[1] * k1 + q[1] * k2) * lift, (p[2] * k1 + q[2] * k2) * lift];
    };

    const draw = (t) => {
      if (++frame % 30 === 0) readColors();
      const light = !document.documentElement.classList.contains('dark');
      ctx.clearRect(0, 0, size, size);
      const R = size * 0.4;
      const cx = size / 2;
      const cy = size / 2;
      const cos = Math.cos(rot);
      const sin = Math.sin(rot);

      // soft halo
      const glow = ctx.createRadialGradient(cx, cy, R * 0.6, cx, cy, R * 1.25);
      glow.addColorStop(0, `rgba(${col.violet},${light ? 0.14 : 0.16})`);
      glow.addColorStop(1, `rgba(${col.violet},0)`);
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, size, size);

      // sphere body
      const body = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R);
      if (light) {
        body.addColorStop(0, 'rgba(255,255,255,0.95)');
        body.addColorStop(0.55, `rgba(${col.cyan},0.10)`);
        body.addColorStop(1, `rgba(${col.violet},0.16)`);
      } else {
        body.addColorStop(0, `rgba(${col.violet},0.10)`);
        body.addColorStop(1, `rgba(${col.violet},0.02)`);
      }
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.fillStyle = body;
      ctx.fill();
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = `rgba(${col.violet},${light ? 0.35 : 0.25})`;
      ctx.stroke();

      // orbit ring
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.35);
      ctx.beginPath();
      ctx.ellipse(0, 0, R * 1.22, R * 0.32, 0, 0, Math.PI * 2);
      ctx.setLineDash([3, 6]);
      ctx.strokeStyle = `rgba(${col.violet},${light ? 0.35 : 0.25})`;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.setLineDash([]);
      const oa = t / 2600;
      ctx.beginPath();
      ctx.arc(Math.cos(oa) * R * 1.22, Math.sin(oa) * R * 0.32, 4, 0, Math.PI * 2);
      ctx.fillStyle = `rgb(${light ? col.purple : col.cyan})`;
      ctx.shadowColor = `rgb(${light ? col.purple : col.cyan})`;
      ctx.shadowBlur = 12;
      ctx.fill();
      ctx.restore();

      // dots
      const dotR = light ? 1.7 : 1.3;
      for (let i = 0; i < N; i++) {
        const [px, py, z] = project(pts[i], cos, sin, R, cx, cy);
        if (z < -0.05) continue;
        const a = 0.2 + 0.8 * ((z + 1) / 2);
        ctx.beginPath();
        ctx.arc(px, py, dotR * (0.7 + 0.3 * a), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${col.dot},${light ? a * 0.85 : a * 0.8})`;
        ctx.fill();
      }

      // arcs + travelling sparks
      ctx.lineWidth = light ? 1.6 : 1.3;
      arcs.forEach(([i, j], k) => {
        const p = pts[pings[i]];
        const q = pts[pings[j]];
        const steps = 32;
        ctx.beginPath();
        let started = false;
        for (let s = 0; s <= steps; s++) {
          const [px, py, z] = project(slerp(p, q, s / steps), cos, sin, R, cx, cy);
          if (z < 0) { started = false; continue; }
          if (!started) { ctx.moveTo(px, py); started = true; } else ctx.lineTo(px, py);
        }
        ctx.strokeStyle = `rgba(${col.cyan},${light ? 0.7 : 0.55})`;
        ctx.stroke();
        const sp = ((t / 2200) + k * 0.13) % 1;
        const [sx, sy, sz] = project(slerp(p, q, sp), cos, sin, R, cx, cy);
        if (sz >= 0) {
          ctx.beginPath();
          ctx.arc(sx, sy, 2.4, 0, Math.PI * 2);
          ctx.fillStyle = light ? `rgb(${col.violet})` : '#ffffff';
          ctx.fill();
        }
      });

      // glowing city points
      pings.forEach((idx, k) => {
        const [px, py, z] = project(pts[idx], cos, sin, R, cx, cy);
        if (z < 0) return;
        const pulse = ((t / 1600) + k * 0.17) % 1;
        ctx.beginPath();
        ctx.arc(px, py, 4 + pulse * 12, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${col.cyan},${0.35 * (1 - pulse)})`;
        ctx.fill();
        ctx.beginPath();
        ctx.arc(px, py, 4, 0, Math.PI * 2);
        ctx.fillStyle = `rgb(${col.cyan})`;
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = light ? '#ffffff' : `rgba(${col.cyan},0.4)`;
        ctx.stroke();
      });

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
