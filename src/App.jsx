import { useEffect, useState } from 'react';
import { Box } from '@mui/material';
import { motion } from 'framer-motion';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Marquee from './components/Marquee';
import Services from './components/Services';
import Process from './components/Process';
import WhyUs from './components/WhyUs';
import Global from './components/Global';
import Faq from './components/Faq';
import Contact from './components/Contact';
import Footer, { CtaBanner, FloatingButtons } from './components/Footer';
import { alpha, palette } from './theme';

// Buttery smooth scrolling (mouse wheel / trackpad). Touch devices keep their native scrolling.
function useSmoothScroll() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      anchors: { offset: -76 },
    });
    let raf;
    const loop = (time) => {
      lenis.raf(time);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    window.__lenis = lenis;
    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
      delete window.__lenis;
    };
  }, []);
}

function useIsDesktop() {
  const query = '(min-width: 900px) and (pointer: fine)';
  const [desk, setDesk] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches);
  useEffect(() => {
    const m = window.matchMedia(query);
    const f = () => setDesk(m.matches);
    m.addEventListener('change', f);
    return () => m.removeEventListener('change', f);
  }, []);
  return desk;
}

function Aurora({ animate }) {
  const blobs = [
    { c: palette.violet, s: 600, t: '-10%', l: '-10%', d: 22 },
    { c: palette.cyan, s: 480, t: '20%', l: '70%', d: 26 },
    { c: palette.pink, s: 380, t: '60%', l: '10%', d: 30 },
  ];
  return (
    <Box aria-hidden sx={{ position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none', overflow: 'hidden', transform: 'translateZ(0)' }}>
      {blobs.map((b, i) => (
        <Box
          key={i}
          component={motion.div}
          animate={animate ? { x: [0, 80, -60, 0], y: [0, -60, 40, 0], scale: [1, 1.15, 0.95, 1] } : undefined}
          transition={{ duration: b.d, repeat: Infinity, ease: 'easeInOut' }}
          sx={{
            position: 'absolute', top: b.t, left: b.l, borderRadius: '50%', background: b.c, willChange: animate ? 'transform' : 'auto',
            width: { xs: b.s * 0.6, md: b.s }, height: { xs: b.s * 0.6, md: b.s },
            filter: { xs: 'blur(80px)', md: 'blur(140px)' }, opacity: { xs: `calc(${palette.blobOpacity} * 1.25)`, md: palette.blobOpacity },
          }}
        />
      ))}
    </Box>
  );
}

function CursorGlow() {
  useEffect(() => {
    const el = document.getElementById('cursor-glow');
    let x = 0; let y = 0; let raf = 0;
    const paint = () => { raf = 0; if (el) el.style.transform = `translate3d(${x - 200}px, ${y - 200}px, 0)`; };
    const move = (e) => { x = e.clientX; y = e.clientY; if (!raf) raf = requestAnimationFrame(paint); };
    window.addEventListener('pointermove', move, { passive: true });
    return () => { window.removeEventListener('pointermove', move); cancelAnimationFrame(raf); };
  }, []);
  return (
    <Box id="cursor-glow" aria-hidden sx={{ position: 'fixed', top: 0, left: 0, width: 400, height: 400, borderRadius: '50%', pointerEvents: 'none', zIndex: 1, willChange: 'transform', background: `radial-gradient(circle, ${alpha(palette.violet, 10)}, transparent 60%)` }} />
  );
}

export default function App() {
  useSmoothScroll();
  const desktop = useIsDesktop();
  return (
    <>
      <Aurora animate={desktop} />
      {desktop && <CursorGlow />}
      <Navbar />
      <Box component="main" sx={{ position: 'relative', zIndex: 2, overflowX: 'clip' }}>
        <Hero />
        <Marquee />
        <Services />
        <Process />
        <WhyUs />
        <Global />
        <Faq />
        <CtaBanner />
        <Contact />
      </Box>
      <Box sx={{ position: 'relative', zIndex: 2 }}><Footer /></Box>
      <FloatingButtons />
    </>
  );
}
