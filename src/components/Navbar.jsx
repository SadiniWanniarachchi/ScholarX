import { useEffect, useState } from 'react';
import {
  AppBar, Toolbar, Box, Button, IconButton, Drawer, List, ListItemButton, ListItemText, Container, Typography,
} from '@mui/material';
import MenuRoundedIcon from '@mui/icons-material/MenuRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import AutoStoriesRoundedIcon from '@mui/icons-material/AutoStoriesRounded';
import LightModeRoundedIcon from '@mui/icons-material/LightModeRounded';
import DarkModeRoundedIcon from '@mui/icons-material/DarkModeRounded';
import { useColorScheme } from '@mui/material/styles';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import { CONTACT } from '../config';
import { alpha, gradient, palette } from '../theme';

const links = [
  ['Services', '#services'],
  ['Process', '#process'],
  ['Why Us', '#why'],
  ['Global', '#global'],
  ['FAQ', '#faq'],
  ['Contact', '#contact'],
];

export function Logo({ color = 'text.primary' }) {
  return (
    <Box component="a" href="#top" sx={{ display: 'flex', alignItems: 'center', gap: 1.2, textDecoration: 'none', color: 'inherit' }}>
      <Box sx={{ width: 40, height: 40, borderRadius: 3, background: gradient, display: 'grid', placeItems: 'center', boxShadow: `0 8px 24px -6px ${alpha(palette.violet, 70)}` }}>
        <AutoStoriesRoundedIcon sx={{ color: '#fff', fontSize: 22 }} />
      </Box>
      <Typography sx={{ fontFamily: '"Space Grotesk"', fontWeight: 700, fontSize: 22, letterSpacing: '-0.02em', color }}>
        Scholar<Box component="span" sx={{ color: palette.cyan }}>X</Box>
      </Typography>
    </Box>
  );
}

export function ThemeToggle({ sx }) {
  const { mode, systemMode, setMode } = useColorScheme();
  const current = (mode === 'system' ? systemMode : mode) || 'light';
  const isDark = current === 'dark';
  return (
    <IconButton
      onClick={() => setMode(isDark ? 'light' : 'dark')}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Light mode' : 'Dark mode'}
      sx={{ width: 44, height: 44, border: `1px solid ${palette.border}`, color: 'text.primary', background: palette.card, boxShadow: palette.cardShadow, overflow: 'hidden', '&:hover': { borderColor: palette.violet, background: palette.card }, ...sx }}
    >
      <AnimatePresence mode="wait" initial={false}>
        <Box
          key={current}
          component={motion.span}
          initial={{ y: 18, rotate: -90, opacity: 0 }}
          animate={{ y: 0, rotate: 0, opacity: 1 }}
          exit={{ y: -18, rotate: 90, opacity: 0 }}
          transition={{ duration: 0.25 }}
          sx={{ display: 'grid', placeItems: 'center' }}
        >
          {isDark ? <LightModeRoundedIcon sx={{ fontSize: 21, color: '#FFB547' }} /> : <DarkModeRoundedIcon sx={{ fontSize: 20, color: palette.violet }} />}
        </Box>
      </AnimatePresence>
    </IconButton>
  );
}

// Small round WhatsApp button for one-tap chat
export function WhatsAppButton({ sx }) {
  return (
    <Box
      component={motion.a}
      href={`https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent('Hi ScholarX! I need help with an assignment.')}`}
      target="_blank"
      rel="noopener"
      aria-label="Chat with us on WhatsApp"
      title="Chat on WhatsApp"
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.94 }}
      sx={{
        position: 'relative', width: 42, height: 42, flexShrink: 0, borderRadius: '50%', display: 'grid', placeItems: 'center',
        background: 'linear-gradient(135deg, #2EE06F 0%, #1FB955 100%)', color: '#fff', textDecoration: 'none',
        boxShadow: '0 8px 20px -8px rgba(37,211,102,.75)',
        '&::after': {
          content: '""', position: 'absolute', inset: -4, borderRadius: '50%', border: '2px solid rgba(37,211,102,.55)',
          animation: 'waPulse 2.2s ease-out infinite',
        },
        ...sx,
      }}
    >
      <WhatsAppIcon sx={{ fontSize: 23 }} />
    </Box>
  );
}

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <AppBar
        elevation={0}
        color="transparent"
        sx={{
          background: scrolled ? palette.navBg : 'transparent',
          backdropFilter: scrolled ? 'blur(18px)' : 'none',
          borderBottom: scrolled ? `1px solid ${palette.border}` : '1px solid transparent',
          transition: 'all .35s ease',
        }}
      >
        <Container maxWidth="lg">
          <Toolbar disableGutters sx={{ height: scrolled ? 68 : 84, transition: 'height .35s' }}>
            <Logo />
            <Box sx={{ flex: 1 }} />
            <Box sx={{ display: { xs: 'none', md: 'flex' }, gap: 0.5, mr: 2 }}>
              {links.map(([label, href]) => (
                <Button
                  key={href}
                  href={href}
                  sx={{
                    color: 'text.secondary', px: 2, position: 'relative',
                    '&:hover': { color: 'text.primary', background: 'transparent' },
                    '&::after': { content: '""', position: 'absolute', left: '50%', bottom: 6, width: 0, height: 2, background: gradient, transition: 'all .3s', transform: 'translateX(-50%)', borderRadius: 2 },
                    '&:hover::after': { width: '50%' },
                  }}
                >
                  {label}
                </Button>
              ))}
            </Box>
            <WhatsAppButton sx={{ mr: { xs: 0.5, sm: 1.5 } }} />
            <Button variant="contained" href="#contact" sx={{ display: { xs: 'none', sm: 'inline-flex' } }}>
              Get a Free Quote
            </Button>
            <IconButton onClick={() => setOpen(true)} sx={{ display: { md: 'none' }, ml: 1, color: 'text.primary' }} aria-label="Open menu">
              <MenuRoundedIcon />
            </IconButton>
          </Toolbar>
        </Container>
        <Box component={motion.div} style={{ scaleX }} sx={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 2, background: gradient, transformOrigin: '0%' }} />
      </AppBar>

      <Drawer anchor="right" open={open} onClose={() => setOpen(false)} PaperProps={{ sx: { width: 280, background: palette.bgSoft, p: 2 } }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Logo />
          <IconButton onClick={() => setOpen(false)} aria-label="Close menu"><CloseRoundedIcon /></IconButton>
        </Box>
        <List>
          {links.map(([label, href]) => (
            <ListItemButton key={href} component="a" href={href} onClick={() => setOpen(false)} sx={{ borderRadius: 3 }}>
              <ListItemText primary={label} primaryTypographyProps={{ fontWeight: 600 }} />
            </ListItemButton>
          ))}
        </List>
        <Button variant="contained" href="#contact" onClick={() => setOpen(false)} fullWidth sx={{ mt: 2 }}>
          Get a Free Quote
        </Button>
      </Drawer>
    </>
  );
}
