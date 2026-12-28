import { useEffect, useState } from 'react';
import {
  AppBar, Toolbar, Box, Button, IconButton, Drawer, List, ListItemButton, ListItemText, Container, Typography,
} from '@mui/material';
import MenuRoundedIcon from '@mui/icons-material/MenuRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import AutoStoriesRoundedIcon from '@mui/icons-material/AutoStoriesRounded';
import LightModeRoundedIcon from '@mui/icons-material/LightModeRounded';
import DarkModeRoundedIcon from '@mui/icons-material/DarkModeRounded';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import { useColorScheme } from '@mui/material/styles';
import { useScroll } from 'framer-motion';
import * as m from 'framer-motion/m';
import { WA_GREETING, waLink } from '../config';
import MotionSwitch from './MotionSwitch';
import { alpha, gradient, palette, radius } from '../theme';

const links = [
  ['Services', '#services'],
  ['Process', '#process'],
  ['Why us', '#why'],
  ['Global', '#global'],
  ['FAQ', '#faq'],
  ['Contact', '#contact'],
];

export function Logo({ color = 'text.primary', compact }) {
  return (
    <Box component="a" href="#top" aria-label="ScholarX, back to top" sx={{ display: 'flex', alignItems: 'center', gap: 1.2, textDecoration: 'none', color: 'inherit', borderRadius: radius.small }}>
      <Box sx={{ width: 40, height: 40, borderRadius: '12px', background: gradient, display: 'grid', placeItems: 'center' }}>
        <AutoStoriesRoundedIcon sx={{ color: '#fff', fontSize: 22 }} />
      </Box>
      <Typography component="span" sx={{ fontFamily: '"Bricolage Grotesque"', fontWeight: 700, fontSize: 22, letterSpacing: '-0.02em', color, display: compact ? { xs: 'none', sm: 'inline' } : 'inline' }}>
        Scholar<Box component="span" sx={{ color: color === '#fff' ? '#9BE7FF' : palette.cyan }}>X</Box>
      </Typography>
    </Box>
  );
}

function useIsDark() {
  const { mode, systemMode, setMode } = useColorScheme();
  const isDark = (mode === 'system' ? systemMode : mode) === 'dark';
  return [isDark, () => setMode(isDark ? 'light' : 'dark')];
}

export function ThemeToggle({ sx }) {
  const [isDark, toggle] = useIsDark();
  return (
    <IconButton
      onClick={toggle}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Light mode' : 'Dark mode'}
      sx={{ width: 44, height: 44, border: `1px solid ${palette.border}`, background: palette.bgSoft, boxShadow: palette.cardShadow, '&:hover': { borderColor: palette.violet, background: palette.bgSoft }, ...sx }}
    >
      {isDark ? <LightModeRoundedIcon sx={{ fontSize: 21, color: palette.amber }} /> : <DarkModeRoundedIcon sx={{ fontSize: 20, color: palette.violet }} />}
    </IconButton>
  );
}

// Small round WhatsApp button for one-tap chat
export function WhatsAppButton({ sx }) {
  return (
    <Box
      component="a"
      href={waLink(WA_GREETING)}
      target="_blank"
      rel="noopener"
      aria-label="Chat with us on WhatsApp"
      title="Chat on WhatsApp"
      sx={{
        width: 44, height: 44, flexShrink: 0, borderRadius: '50%', display: 'grid', placeItems: 'center',
        background: 'linear-gradient(135deg, #2EE06F 0%, #1FB955 100%)', color: '#fff',
        transition: 'transform .2s', '&:hover': { transform: 'scale(1.07)' }, '&:active': { transform: 'scale(.95)' }, ...sx,
      }}
    >
      <WhatsAppIcon sx={{ fontSize: 24 }} />
    </Box>
  );
}

// Which section is in the middle of the screen
function useActiveSection() {
  const [active, setActive] = useState('');
  useEffect(() => {
    const seen = new Set();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? seen.add(e.target.id) : seen.delete(e.target.id)));
      setActive(links.map(([, href]) => href.slice(1)).find((id) => seen.has(id)) || '');
    }, { rootMargin: '-45% 0px -54% 0px' });
    links.forEach(([, href]) => {
      const el = document.querySelector(href);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);
  return active;
}

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [isDark, toggleMode] = useIsDark();
  const active = useActiveSection();
  const { scrollYProgress } = useScroll();

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 30);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <AppBar
        elevation={0}
        data-tone={scrolled ? undefined : 'deep'}
        color="transparent"
        sx={{
          background: scrolled ? palette.navBg : 'linear-gradient(rgba(18,30,150,.55), rgba(18,30,150,0))',
          backdropFilter: scrolled ? 'blur(14px)' : 'none',
          borderBottom: `1px solid ${scrolled ? palette.border : 'transparent'}`,
          transition: 'background-color .3s, border-color .3s',
        }}
      >
        <Container maxWidth="xl" sx={{ maxWidth: { xl: 1440 } }}>
          <Toolbar disableGutters sx={{ height: 68 }}>
            <Logo compact color={scrolled ? 'text.primary' : '#fff'} />
            <Box sx={{ flex: 1 }} />
            <Box component="nav" aria-label="Main" sx={{ display: { xs: 'none', md: 'flex' }, gap: { md: 0, lg: 0.5 }, mr: { md: 1, lg: 2 } }}>
              {links.map(([label, href]) => {
                const on = active === href.slice(1);
                return (
                  <Button
                    key={href}
                    href={href}
                    aria-current={on ? 'true' : undefined}
                    sx={{
                      color: !scrolled ? '#fff' : on ? 'text.primary' : 'text.secondary', px: { md: 1.4, lg: 1.9 }, py: 1, minWidth: 0, position: 'relative',
                      '&:hover': { color: scrolled ? 'text.primary' : '#fff', background: scrolled ? alpha(palette.violet, 8) : 'rgba(255,255,255,.14)' },
                      '&::after': { content: '""', position: 'absolute', left: '50%', bottom: 3, width: 18, height: 3, borderRadius: 2, background: palette.violet, transform: `translateX(-50%) scaleX(${on ? 1 : 0})`, transition: 'transform .25s' },
                    }}
                  >
                    {label}
                  </Button>
                );
              })}
            </Box>
            <WhatsAppButton sx={{ mr: { xs: 1, sm: 1.5 } }} />
            <Button variant="contained" href="#contact" sx={{ whiteSpace: 'nowrap', py: 1.25, px: { xs: 2, sm: 3.2 } }}>
              <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>Get a&nbsp;</Box>
              <Box component="span" sx={{ '&::first-letter': { textTransform: { xs: 'uppercase', sm: 'none' } }, display: 'inline-block' }}>free quote</Box>
            </Button>
            <IconButton onClick={() => setOpen(true)} sx={{ display: { md: 'none' }, ml: 0.5, mr: -1, width: 44, height: 44, color: scrolled ? 'text.primary' : '#fff' }} aria-label="Open menu">
              <MenuRoundedIcon />
            </IconButton>
          </Toolbar>
        </Container>
        <Box aria-hidden component={m.div} style={{ scaleX: scrollYProgress }} sx={{ opacity: scrolled ? 1 : 0, position: 'absolute', bottom: -1, left: 0, right: 0, height: 2, background: gradient, transformOrigin: '0%' }} />
      </AppBar>

      <Drawer
        anchor="right"
        open={open}
        onClose={() => setOpen(false)}
        slotProps={{ paper: { 'aria-label': 'Menu', sx: { width: 'min(320px, 86vw)', background: palette.bgSoft, p: 2, display: 'flex', flexDirection: 'column' } } }}
      >
        <Box onClick={(e) => e.target.closest('a') && setOpen(false)} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Logo />
          <IconButton onClick={() => setOpen(false)} aria-label="Close menu" sx={{ width: 44, height: 44, color: 'text.primary' }}><CloseRoundedIcon /></IconButton>
        </Box>
        <List component="nav" aria-label="Main" sx={{ py: 0 }}>
          {links.map(([label, href]) => (
            <ListItemButton key={href} component="a" href={href} selected={active === href.slice(1)} onClick={() => setOpen(false)} sx={{ borderRadius: '12px', py: 1.1, mb: 0.3 }}>
              <ListItemText primary={label} slotProps={{ primary: { sx: { fontWeight: 600, fontSize: 17 } } }} />
            </ListItemButton>
          ))}
        </List>
        <Box sx={{ mt: 'auto', pt: 2, display: 'grid', gap: 1.2 }}>
          <Button onClick={toggleMode} startIcon={isDark ? <LightModeRoundedIcon /> : <DarkModeRoundedIcon />} sx={{ color: 'text.primary', border: `1px solid ${palette.border}` }}>
            {isDark ? 'Use light mode' : 'Use dark mode'}
          </Button>
          <MotionSwitch sx={{ borderColor: palette.border }} />
          <Button variant="contained" href="#contact" onClick={() => setOpen(false)}>Get a free quote</Button>
        </Box>
      </Drawer>
    </>
  );
}
