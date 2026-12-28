import { useCallback, useEffect, useState } from 'react';
import { Box, Container } from '@mui/material';
import { useColorScheme } from '@mui/material/styles';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Marquee from './components/Marquee';
import Services from './components/Services';
import Process from './components/Process';
import WhyUs from './components/WhyUs';
import Global from './components/Global';
import Reviews from './components/Reviews';
import Faq from './components/Faq';
import Contact from './components/Contact';
import Footer, { CtaBanner, FloatingButtons } from './components/Footer';
import { Section, SectionHeader, front } from './components/common';
import Stage from './three/Stage';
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

// Keep the phone's browser bar the same colour as the page
function useBrowserBarColour() {
  const { mode, systemMode } = useColorScheme();
  const current = mode === 'system' ? systemMode : mode;
  useEffect(() => {
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', current === 'dark' ? '#070B1E' : '#F5F7FF');
  }, [current]);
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

export default function App() {
  const { motion, pause3D } = useMotionSwitch();
  useSmoothScroll(motion);
  useOpenAtSection();
  useBrowserBarColour();
  // Picking a service or a country pre-fills the quote form
  const [picked, setPicked] = useState(null);
  const pickService = useCallback((service) => setPicked({ service }), []);
  const pickCountry = useCallback((country) => setPicked({ country }), []);

  return (
    <>
      <Box
        component="a"
        href="#main"
        sx={{ position: 'fixed', top: 12, left: 12, zIndex: 2000, px: 2.5, py: 1.5, borderRadius: 999, background: palette.btn, color: palette.btnText, fontWeight: 700, textDecoration: 'none', transform: 'translateY(-200%)', '&:focus': { transform: 'none' } }}
      >
        Skip to content
      </Box>
      <Stage onSlow={pause3D} />
      <Navbar />
      <Box component="main" id="main" tabIndex={-1} sx={{ overflowX: 'clip' }}>
        <Hero />
        <Marquee />
        <Services onPick={pickService} />
        <Process />
        <WhyUs />
        <Global onPick={pickCountry} />
        <Reviews />
        <Faq />
        <CtaBanner />
        <Section id="contact" sx={{ pt: { xs: 9, md: 13 }, pb: { xs: 9, md: 13 } }}>
          <Container maxWidth="xl" sx={{ ...front, maxWidth: { xl: 1320 } }}>
            <SectionHeader title="Get your free quote" subtitle="No obligation. We usually reply within minutes." sx={{ mb: { xs: 3, md: 5 } }} />
            <Contact picked={picked} />
          </Container>
        </Section>
      </Box>
      <Box sx={{ position: 'relative', zIndex: 2 }}><Footer /></Box>
      <FloatingButtons />
    </>
  );
}
