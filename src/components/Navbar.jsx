import { useEffect, useState } from 'react';
import { Box, Button, Drawer, IconButton, List, ListItemButton, Typography } from '@mui/material';
import MenuRoundedIcon from '@mui/icons-material/MenuRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import { WA_GREETING, waLink } from '../config';
import { PORTRAIT } from './common';
import { alpha, display, palette, whatsappGreen } from '../theme';
import { timeLabel, useScene } from '../scene/store';
import MotionSwitch from './MotionSwitch';

// When each part of the night happens, shown beside the links in the phone menu
const hours = { '#services': '11:53 pm', '#process': '3:45 am', '#why': '4:35 am', '#global': '5:05 am', '#faq': '5:40 am', '#contact': '6:24 am' };
export const links = [['Services', '#services'], ['Process', '#process'], ['Why us', '#why'], ['Worldwide', '#global'], ['FAQ', '#faq'], ['Contact', '#contact']];

export function Logo({ size = 27 }) {
  return (
    <Box component="a" href="#top" aria-label="ScholarX, back to top" sx={{ fontFamily: display, fontSize: { xs: size - 3, sm: size }, whiteSpace: 'nowrap', letterSpacing: '-0.02em', lineHeight: 1, color: 'inherit', textDecoration: 'none', py: 1 }}>
      Scholar<Box component="span" sx={{ color: palette.lamp }}>X</Box>
    </Box>
  );
}

// How far the night has gone in the library behind the page: 11:47 pm at the top, sunrise at the end
function NightClock() {
  const clock = useScene('clock');
  const past = (clock - 1427) / 414;
  return (
    <Box aria-hidden sx={{ display: { xs: 'none', md: 'flex' }, [PORTRAIT]: { display: 'flex', ml: 'auto', mr: 0.5 }, alignItems: 'center', gap: 1.4, ml: 2.5, textShadow: '0 1px 12px rgba(0,0,0,.8)' }}>
      <Box sx={{ width: 92, height: 2, background: alpha(palette.text, 28), position: 'relative', display: { xs: 'none', lg: 'block' } }}>
        <Box sx={{ position: 'absolute', inset: 0, background: palette.lamp, transformOrigin: '0 0', transform: `scaleX(${Math.min(1, past)})` }} />
      </Box>
      <Typography component="span" sx={{ fontFamily: display, fontSize: 18, whiteSpace: 'nowrap', color: palette.muted }}>{timeLabel(clock)}</Typography>
    </Box>
  );
}

function useActiveSection() {
  const [active, setActive] = useState('');
  useEffect(() => {
    const f = () => {
      const middle = window.innerHeight * 0.55;
      const now = [...links].reverse().find(([, href]) => document.querySelector(href)?.getBoundingClientRect().top <= middle);
      setActive(now ? now[1] : '');
    };
    f();
    window.addEventListener('scroll', f, { passive: true });
    return () => window.removeEventListener('scroll', f);
  }, []);
  return active;
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const active = useActiveSection();
  useEffect(() => {
    const f = () => setScrolled(window.scrollY > 40);
    f();
    window.addEventListener('scroll', f, { passive: true });
    return () => window.removeEventListener('scroll', f);
  }, []);

  return (
    <>
      <Box component="header" sx={{ position: 'fixed', inset: '0 0 auto', zIndex: 1100, '&::before': { content: '""', position: 'absolute', inset: { xs: '0 0 -22px', md: '0 0 -30px' }, background: 'linear-gradient(rgba(12,8,6,.97) 55%, rgba(12,8,6,.80) 74%, transparent)', opacity: scrolled ? 1 : 0, transition: 'opacity .4s', pointerEvents: 'none' } }}>
        <Box sx={{ position: 'relative', height: { xs: 62, md: 80 }, pl: { xs: 'max(16px, env(safe-area-inset-left))', sm: 'max(32px, env(safe-area-inset-left))', md: 7 }, pr: { xs: 'max(16px, env(safe-area-inset-right))', sm: 'max(32px, env(safe-area-inset-right))', md: 7 }, display: 'flex', alignItems: 'center', gap: { xs: 0.8, sm: 1 } }}>
          <Logo />
          <NightClock />
          <Box component="nav" aria-label="Main" sx={{ display: { xs: 'none', md: 'flex' }, ml: 'auto', mr: { md: 1, lg: 2.5 } }}>
            {links.map(([label, href]) => {
              const on = active === href;
              return (
                <Box key={href} component="a" href={href} aria-current={on ? 'true' : undefined} sx={{ px: { md: 1.3, lg: 1.9 }, py: 1.4, fontSize: 15.5, fontWeight: 550, textDecoration: 'none', whiteSpace: 'nowrap', color: on ? palette.lamp : palette.text, textShadow: '0 1px 12px rgba(0,0,0,.7)', '&:hover': { color: palette.lamp } }}>
                  {label}
                </Box>
              );
            })}
          </Box>
          <IconButton href={waLink(WA_GREETING)} target="_blank" rel="noopener" aria-label="Chat with us on WhatsApp" title="Chat on WhatsApp" sx={{ ml: { xs: 'auto', md: 0 }, [PORTRAIT]: { display: 'none' }, width: { xs: 42, sm: 46 }, height: { xs: 42, sm: 46 }, color: '#fff', background: whatsappGreen, '&:hover': { background: '#0A6B36' } }}><WhatsAppIcon /></IconButton>
          <Button variant="contained" href="#contact" sx={{ py: 1.35, px: { xs: 1.6, sm: 2.6 }, fontSize: { xs: 15, sm: 16 }, whiteSpace: 'nowrap', [PORTRAIT]: { display: 'none' } }}>Free quote</Button>
          <IconButton onClick={() => setOpen(true)} aria-label="Open menu" sx={{ display: { md: 'none' }, mr: -1.2, width: 46, height: 46, color: palette.text }}><MenuRoundedIcon /></IconButton>
        </Box>
      </Box>

      <Drawer anchor="right" open={open} onClose={() => setOpen(false)} slotProps={{ paper: { 'aria-label': 'Menu', sx: { width: '100%', maxWidth: 440, background: '#120B07', [PORTRAIT]: { background: 'linear-gradient(rgba(12,8,6,.58), rgba(12,8,6,.86) 58%, rgba(12,8,6,.96))', backdropFilter: 'blur(7px)', WebkitBackdropFilter: 'blur(7px)' }, p: 2.5, display: 'flex' } } }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Logo />
          <IconButton onClick={() => setOpen(false)} aria-label="Close menu" sx={{ width: 46, height: 46, color: palette.text }}><CloseRoundedIcon /></IconButton>
        </Box>
        <List component="nav" aria-label="Main" sx={{ py: 0 }}>
          {links.map(([label, href], i) => (
            <ListItemButton key={href} className="menu-line" style={{ '--i': i }} component="a" href={href} onClick={() => setOpen(false)} sx={{ px: 0.5, py: 'min(12px, 1.35svh)', borderBottom: `1px solid ${palette.border}` }}>
              <Typography component="span" sx={{ fontFamily: display, fontSize: 34, lineHeight: 1.25, color: active === href ? palette.lamp : palette.text }}>{label}</Typography>
              <Typography component="span" aria-hidden sx={{ display: 'none', [PORTRAIT]: { display: 'block', ml: 'auto', fontFamily: display, fontSize: 17, color: palette.muted } }}>{hours[href]}</Typography>
            </ListItemButton>
          ))}
        </List>
        <Box sx={{ mt: 'auto', pt: 3, display: 'grid', gap: 1.2 }}>
          <MotionSwitch />
          <Button variant="contained" size="large" href="#contact" onClick={() => setOpen(false)}>Get a free quote</Button>
          <Button size="large" href={waLink(WA_GREETING)} target="_blank" rel="noopener" startIcon={<WhatsAppIcon />} sx={{ color: '#fff', background: whatsappGreen, '&:hover': { background: '#0A6B36' } }}>Chat on WhatsApp</Button>
        </Box>
      </Drawer>
    </>
  );
}
