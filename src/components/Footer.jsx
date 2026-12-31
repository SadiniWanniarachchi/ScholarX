import { useEffect, useState } from 'react';
import { Box, Button, Fab, Link, Typography, Zoom } from '@mui/material';
import KeyboardArrowUpRoundedIcon from '@mui/icons-material/KeyboardArrowUpRounded';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import { PORTRAIT, SIDEWAYS, Shot, bigTitle, lede, tall, wide } from './common';
import { links } from './Navbar';
import MotionSwitch from './MotionSwitch';
import { display, palette } from '../theme';
import { useScene } from '../scene/store';
import { CONTACT, WA_GREETING, waLink } from '../config';

export function BackToTop() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    let last = window.scrollY;
    // Only while scrolling back up, so the button never sits on the text being read
    const f = () => {
      const y = window.scrollY;
      const form = document.getElementById('contact')?.getBoundingClientRect();
      if (form && form.top < window.innerHeight && form.bottom > 0) { setShow(false); last = y; return; }
      if (Math.abs(y - last) < 6) return;
      setShow(y > 700 && y < last);
      last = y;
    };
    window.addEventListener('scroll', f, { passive: true });
    return () => window.removeEventListener('scroll', f);
  }, []);
  const toTop = () => (window.__lenis ? window.__lenis.scrollTo(0, { duration: 2.4 }) : window.scrollTo({ top: 0 }));
  return (
    <Zoom in={show} unmountOnExit>
      <Fab size="small" onClick={toTop} aria-label="Back to top" sx={{ [PORTRAIT]: { display: 'none' } /* the action bar lives there; the logo goes to the top */, position: 'fixed', right: { xs: 14, md: 26 }, bottom: { xs: 14, md: 24 }, zIndex: 1100, width: 46, height: 46, background: '#1B110B', color: palette.text, border: `1px solid ${palette.border}`, '&:hover': { background: palette.lamp, color: palette.lampInk } }}><KeyboardArrowUpRoundedIcon /></Fab>
    </Zoom>
  );
}

const line = { color: palette.text, textDecoration: 'none', fontSize: 17, py: { xs: 1.1, md: 0.6 }, display: 'inline-block', '&:hover': { color: palette.lamp } };
const social = [['Facebook', CONTACT.socials.facebook], ['Instagram', CONTACT.socials.instagram], ['LinkedIn', CONTACT.socials.linkedin]].filter(([, href]) => href);

export default function Footer() {
  const status = useScene('status');
  const asked = useScene('asked'); // someone who has just sent a request does not need to be asked again
  return (
    <Box component="footer">
      {/* Phones: an empty stretch of page. The night ends here: the sun climbs as fast as the thumb moves. */}
      {status !== 'off' && <Box data-lead="" aria-hidden sx={{ display: 'none', [PORTRAIT]: { display: 'block', height: tall(130) } }} />}
      <Shot shot="morning" time={1841} link="travel" sx={{ minHeight: '118svh' }} inner={{ [PORTRAIT]: { pb: '34px' } }}>
        <Box sx={{ maxWidth: 760 }}>
          <Typography variant="h2" sx={{ ...bigTitle, fontSize: 'clamp(46px, 7.4vw, 124px)', mb: 2.5, [PORTRAIT]: { fontSize: 'clamp(42px, 12.6vw, 80px)', mb: 1.6 }, [SIDEWAYS]: { fontSize: 40 } }} className="sunlit">Morning. You’re ready.</Typography>
          <Typography className="f" sx={{ ...lede, color: palette.text, mb: { xs: 2.6, md: 4 } }}>Careful research, honest communication and work you can learn from. Tell us the topic and the date.</Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.4 }}>
            <Button variant="contained" size="large" href="#contact" sx={{ px: 3.4, py: 1.9, fontSize: 17.5, [PORTRAIT]: { flex: '1 1 100%', display: asked ? 'none' : 'inline-flex' } }}>Get a free quote</Button>
            <Button variant="outlined" size="large" href={waLink(WA_GREETING)} target="_blank" rel="noopener" startIcon={<WhatsAppIcon />} sx={{ px: 3, py: 1.9, fontSize: 17.5, [PORTRAIT]: { flex: '1 1 100%' } }}>Chat on WhatsApp</Button>
          </Box>
        </Box>
      </Shot>
      <Box sx={{ position: 'relative', zIndex: 6, background: 'linear-gradient(transparent, #0C0806 120px)', pt: { xs: '90px', md: '150px' }, [PORTRAIT]: { background: '#0C0806', pt: '44px' }, overflow: 'hidden' }}>
        <Box sx={{ ...wide, display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', md: '1.3fr 1fr 1.4fr' }, gap: { xs: 3.5, md: 6 } }}>
          <Typography sx={{ gridColumn: { xs: '1 / -1', md: 'auto' }, color: palette.muted, fontSize: 17, lineHeight: 1.6, maxWidth: 340 }}>Academic research and writing support for students and professionals around the world.</Typography>
          <Box component="nav" aria-label="Footer" sx={{ gridColumn: { xs: '1 / -1', sm: 'auto' }, display: 'grid', gridTemplateColumns: '1fr 1fr', alignContent: 'start' }}>
            {links.map(([l, h]) => <Box key={h}><Link href={h} sx={line}>{l}</Link></Box>)}
          </Box>
          <Box sx={{ gridColumn: { xs: '1 / -1', sm: 'auto' }, display: 'grid', alignContent: 'start', justifyItems: 'start' }}>
            <Link href={waLink()} target="_blank" rel="noopener" sx={line}>WhatsApp {CONTACT.whatsappDisplay}</Link>
            <Link href={`tel:${CONTACT.mobile}`} sx={line}>Call {CONTACT.mobileDisplay}</Link>
            {CONTACT.email && <Link href={`mailto:${CONTACT.email}`} sx={{ ...line, overflowWrap: 'anywhere' }}>{CONTACT.email}</Link>}
            {social.map(([l, h]) => <Link key={l} href={h} target="_blank" rel="noopener" sx={line}>{l}</Link>)}
          </Box>
        </Box>
        <Box sx={{ ...wide, mt: 6, display: 'flex', flexWrap: 'wrap', columnGap: 6, rowGap: 2, alignItems: 'end', justifyContent: 'space-between', color: palette.muted }}>
          <Typography sx={{ fontSize: 14.5, lineHeight: 1.6, maxWidth: 720 }}>Disclaimer: Work provided by ScholarX is intended for research, reference and learning purposes. Clients are responsible for using it in line with their institution’s academic integrity policies.</Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}><Typography sx={{ fontSize: 14.5 }}>© {new Date().getFullYear()} ScholarX</Typography><MotionSwitch /></Box>
        </Box>
        <Typography aria-hidden sx={{ fontFamily: display, fontSize: '24.2vw', lineHeight: 0.78, letterSpacing: '-0.045em', textAlign: 'center', whiteSpace: 'nowrap', mt: { xs: 5, md: 4 }, mb: '-0.055em', pt: '0.06em', backgroundImage: 'linear-gradient(178deg, #FFE0A0 8%, #D8913B 45%, #4A2A10 92%)', backgroundClip: 'text', color: 'transparent', userSelect: 'none' }}>ScholarX</Typography>
      </Box>
    </Box>
  );
}
