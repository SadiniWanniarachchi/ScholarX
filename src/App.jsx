import { useCallback, useEffect, useState } from 'react';
import { Box } from '@mui/material';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Services from './components/Services';
import Process from './components/Process';
import WhyUs from './components/WhyUs';
import Global from './components/Global';
import Reviews from './components/Reviews';
import Faq from './components/Faq';
import Contact from './components/Contact';
import Footer, { BackToTop } from './components/Footer';
import { Shot, Title, Walk } from './components/common';
import Scene from './scene/Scene';
import { useMotionSwitch } from './motion';
import { palette } from './theme';

// Buttery smooth scrolling (mouse wheel / trackpad). Touch devices keep their native scrolling.
function useSmoothScroll(motion) {
  useEffect(() => {
    if (!motion) return undefined;
    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      anchors: true, // the offset comes from scroll-margin-top in index.css
      prevent: (node) => !!node.closest?.('.MuiModal-root'), // keep the page still behind menus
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
  }, [motion]);
}

// The browser looks for #contact before React has drawn it, so open shared section links here
function useOpenAtSection() {
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!id || id === 'top') return undefined;
    let live = true;
    const jump = () => { if (live && window.scrollY < 5) document.getElementById(id)?.scrollIntoView({ behavior: 'instant' }); };
    // Wait for the fonts, which change the page height, but not for long
    Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1200))]).then(jump);
    return () => { live = false; };
  }, []);
}

// One continuous camera move through a library, from 11:47 pm to sunrise. Each <Shot> is a stop, each <Walk> the way to the next.
export default function App() {
  const { motion } = useMotionSwitch();
  useSmoothScroll(motion);
  useOpenAtSection();
  // Picking a service or a country pre-fills the quote form
  const [picked, setPicked] = useState(null);
  const pickService = useCallback((service) => setPicked({ service }), []);
  const pickCountry = useCallback((country) => setPicked({ country }), []);

  return (
    <>
      <Box component="a" href="#main" sx={{ position: 'fixed', top: 12, left: 12, zIndex: 2000, px: 2.5, py: 1.5, borderRadius: '3px', background: palette.lamp, color: palette.lampInk, fontWeight: 700, textDecoration: 'none', transform: 'translateY(-200%)', '&:focus': { transform: 'none' } }}>
        Skip to content
      </Box>
      <Scene />
      <Navbar />
      <Box sx={{ position: 'relative', zIndex: 1, overflowX: 'clip' }}>
        <Box component="main" id="main" tabIndex={-1}>
          <Hero />
          <Walk h={90} />
          <Services onPick={pickService} />
          <Walk h={45} />
          <Process />
          <Walk h={110} />
          <WhyUs />
          <Walk h={120} />
          <Global onPick={pickCountry} />
          <Walk h={90} />
          <Reviews />
          <Faq />
          <Walk h={35} />
          <Shot shot="dawn" time={1824} dim={0.1} id="contact" sx={{ pt: { xs: 12, md: 15 } }}>
            <Title sub="No obligation. We usually reply within minutes." sx={{ mb: { xs: 3, md: 4.5 }, textShadow: '0 1px 30px rgba(20,8,0,.6)', '& p': { color: palette.text } }}>Get your free quote</Title>
            <Contact picked={picked} />
          </Shot>
          <Walk h={60} />
        </Box>
        <Footer />
      </Box>
      <BackToTop />
    </>
  );
}
