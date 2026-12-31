import { useEffect, useState } from 'react';
import { Box, Button, IconButton } from '@mui/material';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import { PORTRAIT } from './common';
import { SERVICES } from '../data/services';
import { waLink, WA_GREETING } from '../config';
import { useScene } from '../scene/store';
import { palette, whatsappGreen } from '../theme';

// Phones: the main action, always within reach of the thumb. While a service is on screen, the button asks for that service.
export default function QuickBar({ onPick }) {
  const [now, setNow] = useState({ show: false, shot: '' });
  useEffect(() => {
    let frame = 0;
    const look = () => {
      frame = 0;
      const h = window.innerHeight;
      const cta = document.querySelector('[data-hero-action]')?.getBoundingClientRect();
      const form = document.getElementById('contact')?.getBoundingClientRect();
      // The section that fills most of the screen: by then the heading of the one before has left
      const middle = [...document.querySelectorAll('[data-shot]')].reverse().find((e) => e.getBoundingClientRect().top < h * 0.38);
      const next = { show: !!cta && cta.bottom < 60 && !(form && form.top < h * 0.7), shot: middle?.dataset.shot || '' };
      setNow((o) => (o.show === next.show && o.shot === next.shot ? o : next));
    };
    const f = () => { if (!frame) frame = requestAnimationFrame(look); };
    look();
    window.addEventListener('scroll', f, { passive: true });
    window.addEventListener('resize', f);
    return () => { cancelAnimationFrame(frame); window.removeEventListener('scroll', f); window.removeEventListener('resize', f); };
  }, []);
  const place = useScene('country');
  const country = now.shot === 'globe' ? place : '';
  const service = SERVICES.find((s) => s.shot === now.shot);
  const label = service ? `Quote: ${service.short || service.title}` : country ? `Quote: ${country}` : 'Get a free quote';

  return (
    <Box
      role="region" aria-label="Get in touch" inert={!now.show}
      sx={{
        display: 'none',
        [PORTRAIT]: {
          position: 'fixed', inset: 'auto 0 0', zIndex: 1090, display: 'flex', gap: 1.2, px: 2, pt: '22px', pb: 'calc(14px + env(safe-area-inset-bottom, 0px))',
          background: 'linear-gradient(transparent, rgba(12,8,6,.94) 26px)',
          transform: now.show ? 'none' : 'translateY(110%)', visibility: now.show ? 'visible' : 'hidden', transition: `transform .45s cubic-bezier(.2,.9,.2,1), visibility 0s ${now.show ? '0s' : '.45s'}`,
        },
      }}
    >
      <Button variant="contained" href="#contact" onClick={() => { if (service) onPick({ service: service.form }); else if (country) onPick({ country }); }} sx={{ flex: 1, minWidth: 0, height: 54, px: 1.5, fontSize: 17, whiteSpace: 'nowrap' }}>
        <Box component="span" key={label} className="roll">{label}</Box>
      </Button>
      <IconButton href={waLink(service ? `Hi ScholarX! I’d like help with: ${service.form}.` : WA_GREETING)} target="_blank" rel="noopener" aria-label="Chat with us on WhatsApp" sx={{ width: 54, height: 54, borderRadius: '3px', color: '#fff', background: whatsappGreen, boxShadow: `0 0 0 1px ${palette.border}`, '&:hover': { background: '#0A6B36' } }}><WhatsAppIcon /></IconButton>
    </Box>
  );
}
