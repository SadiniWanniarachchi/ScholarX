import { useEffect } from 'react';
import { Box } from '@mui/material';
import { motion } from 'framer-motion';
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
import { palette } from './theme';

function Aurora() {
  const blobs = [
    { c: palette.violet, s: 600, t: '-10%', l: '-10%', d: 22 },
    { c: palette.cyan, s: 480, t: '20%', l: '70%', d: 26 },
    { c: palette.pink, s: 380, t: '60%', l: '10%', d: 30 },
  ];
  return (
    <Box aria-hidden sx={{ position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none', overflow: 'hidden' }}>
      {blobs.map((b, i) => (
        <Box
          key={i}
          component={motion.div}
          animate={{ x: [0, 80, -60, 0], y: [0, -60, 40, 0], scale: [1, 1.15, 0.95, 1] }}
          transition={{ duration: b.d, repeat: Infinity, ease: 'easeInOut' }}
          sx={{ position: 'absolute', top: b.t, left: b.l, width: b.s, height: b.s, borderRadius: '50%', background: b.c, filter: 'blur(140px)', opacity: 0.16 }}
        />
      ))}
      <Box sx={{ position: 'absolute', inset: 0, opacity: 0.035, backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%27160%27 height=%27160%27%3E%3Cfilter id=%27n%27%3E%3CfeTurbulence baseFrequency=%270.9%27/%3E%3C/filter%3E%3Crect width=%27100%25%27 height=%27100%25%27 filter=%27url(%23n)%27/%3E%3C/svg%3E")' }} />
    </Box>
  );
}

function CursorGlow() {
  useEffect(() => {
    const el = document.getElementById('cursor-glow');
    const move = (e) => { if (el) el.style.transform = `translate(${e.clientX - 200}px, ${e.clientY - 200}px)`; };
    window.addEventListener('pointermove', move);
    return () => window.removeEventListener('pointermove', move);
  }, []);
  return (
    <Box id="cursor-glow" aria-hidden sx={{ display: { xs: 'none', md: 'block' }, position: 'fixed', top: 0, left: 0, width: 400, height: 400, borderRadius: '50%', pointerEvents: 'none', zIndex: 1, background: 'radial-gradient(circle, rgba(124,92,255,0.10), transparent 60%)', transition: 'transform .15s ease-out' }} />
  );
}

export default function App() {
  return (
    <>
      <Aurora />
      <CursorGlow />
      <Navbar />
      <Box component="main" sx={{ position: 'relative', zIndex: 2 }}>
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
