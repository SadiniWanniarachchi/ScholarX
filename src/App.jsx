import { useCallback, useEffect, useLayoutEffect, useState } from 'react';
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
import QuickBar from './components/QuickBar';
import Footer, { BackToTop } from './components/Footer';
import { PORTRAIT, Shot, Title, Walk } from './components/common';
import Scene from './scene/Scene';
import { PHONE } from './scene/route';
import { useMotionSwitch } from './motion';
import { palette } from './theme';

// Buttery smooth scrolling (mouse wheel / trackpad). Touch devices keep their native scrolling.
function useSmoothScroll(motion) {
  useEffect(() => {
    if (!motion) return undefined;
    const touch = window.matchMedia('(pointer: coarse)').matches; // phones keep their own scrolling, which nothing can improve on
    if (touch) return undefined;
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

// Phones: measures the screen once and again when it is turned, so neither the address bar nor the keyboard can move the page.
// Also marks phones with little height, which get smaller headings.
function useSteadyHeight() {
  useLayoutEffect(() => {
    let width = 0;
    const look = () => {
      if (window.innerWidth === width) return;
      width = window.innerWidth;
      const probe = document.createElement('div');
      const measure = (unit) => { probe.style.cssText = `position:fixed;top:0;visibility:hidden;height:100vh;height:100${unit}`; return probe.offsetHeight || window.innerHeight; };
      document.body.append(probe);
      const small = measure('svh'); const large = measure('lvh');
      probe.remove();
      const phone = window.matchMedia(PHONE).matches;
      const root = document.documentElement;
      root.classList.toggle('short', phone && small <= 660);
      if (phone) { root.style.setProperty('--svh', `${small / 100}px`); root.style.setProperty('--lvh', `${large}px`); } else { root.style.removeProperty('--svh'); root.style.removeProperty('--lvh'); }
    };
    look();
    window.addEventListener('resize', look);
    return () => window.removeEventListener('resize', look);
  }, []);
}

// Marks a section with data-in when its heading comes on screen, once. The movements that hang on it are in index.css.
function useCues() {
  useEffect(() => {
    const watch = new IntersectionObserver((list) => list.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.closest('[data-cue]')?.setAttribute('data-in', '');
      watch.unobserve(e.target);
    }), { rootMargin: '99999px 0px -112px 0px' }); // everything above the action bar, also what a jump has passed
    document.querySelectorAll('[data-cue]').forEach((s) => { const h = s.querySelector('h1, h2, h3'); if (h) watch.observe(h); });
    return () => watch.disconnect();
  }, []);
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
  useSteadyHeight();
  useCues();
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
          <Shot shot="dawn" time={1824} dim={0.1} id="contact" link="travel" sx={{ pt: { xs: 12, md: 15 } }}>
            <Title sub="No obligation. We usually reply within minutes." sx={{ mb: { xs: 3, md: 4.5 }, [PORTRAIT]: { mb: 2.2, '& h2': { fontSize: 'clamp(32px, 9.4vw, 54px)' }, '& h2 br': { display: 'none' } }, textShadow: '0 1px 30px rgba(20,8,0,.6)', '& p': { color: palette.text } }}>Get your free quote</Title>
            <Contact picked={picked} />
          </Shot>
          <Walk h={60} />
        </Box>
        <Footer />
      </Box>
      <QuickBar onPick={setPicked} />
      <BackToTop />
    </>
  );
}
