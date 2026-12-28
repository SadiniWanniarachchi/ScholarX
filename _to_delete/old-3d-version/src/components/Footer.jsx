import { useEffect, useState } from 'react';
import { Box, Button, Container, Grid, Typography, Stack, IconButton, Link, Fab, Zoom } from '@mui/material';
import FacebookRoundedIcon from '@mui/icons-material/FacebookRounded';
import InstagramIcon from '@mui/icons-material/Instagram';
import LinkedInIcon from '@mui/icons-material/LinkedIn';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import KeyboardArrowUpRoundedIcon from '@mui/icons-material/KeyboardArrowUpRounded';
import { Logo, ThemeToggle } from './Navbar';
import { Section, front, onDeep } from './common';
import { useStageStatus } from '../three/state';
import { gradient, palette } from '../theme';
import { CONTACT, WA_GREETING, waLink } from '../config';

// The storm of pages becomes one finished book as this section arrives
export function CtaBanner() {
  const flat = useStageStatus() === 'off';
  return (
    <Section tone="deep" id="cta" sx={{ overflow: 'clip' }}>
      <Container maxWidth="xl" sx={{ position: 'static', maxWidth: { xl: 1440 } }}>
        <Box sx={{ minHeight: flat ? 0 : { md: '100vh' }, display: 'grid', gridTemplateColumns: { xs: 'minmax(0,1fr)', md: 'minmax(0,1.1fr) minmax(0,1fr)' }, alignItems: 'center', py: { xs: 9, md: 10 } }}>
          <Box sx={front}>
            <Typography variant="h2" sx={{ fontSize: 'clamp(50px, 8.4vw, 136px)', lineHeight: 0.9, mb: 3 }}>Deadline coming up?</Typography>
            <Typography sx={{ fontSize: { xs: 18, md: 22 }, color: onDeep, mb: 4, maxWidth: 440 }}>Tell us the topic and the date. No commitment, no hidden fees.</Typography>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
              <Button variant="contained" size="large" href="#contact" sx={{ fontSize: 17, py: 1.8, px: 3.6 }}>Get a free quote</Button>
              <Button size="large" href={waLink(WA_GREETING)} target="_blank" rel="noopener" startIcon={<WhatsAppIcon />} sx={{ fontSize: 17, py: 1.8, px: 3.4, color: '#fff', border: '1.5px solid rgba(255,255,255,0.55)', '&:hover': { background: 'rgba(255,255,255,0.14)', borderColor: '#fff' } }}>Chat on WhatsApp</Button>
            </Stack>
          </Box>
          <Box data-stage="closing" data-scrub="pass" data-fit="0.95" sx={{ position: { md: 'absolute' }, right: 0, top: 0, bottom: 0, width: { md: '50vw' }, height: { xs: 'min(110vw, 520px)', md: 'auto' }, display: flat ? 'none' : 'block' }} />
        </Box>
      </Container>
    </Section>
  );
}

export function FloatingButtons() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    let last = window.scrollY;
    // Only while scrolling back up, so the button never sits on the text being read
    const f = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) < 6) return;
      setShow(y > 700 && y < last);
      last = y;
    };
    window.addEventListener('scroll', f, { passive: true });
    return () => window.removeEventListener('scroll', f);
  }, []);
  const toTop = () => (window.__lenis ? window.__lenis.scrollTo(0) : window.scrollTo({ top: 0 }));
  return (
    <Stack spacing={1.2} sx={{ position: 'fixed', right: { xs: 14, md: 22 }, bottom: { xs: 14, md: 22 }, zIndex: 1100, alignItems: 'center' }}>
      <Zoom in={show} unmountOnExit>
        <Fab size="small" onClick={toTop} sx={{ width: 44, height: 44, background: palette.bgSoft, color: 'text.primary', border: `1px solid ${palette.border}`, boxShadow: palette.cardShadow, '&:hover': { background: palette.violet, color: '#fff' } }} aria-label="Back to top">
          <KeyboardArrowUpRoundedIcon />
        </Fab>
      </Zoom>
      {/* Light / dark switch. On phones it lives in the menu. */}
      <ThemeToggle sx={{ display: { xs: 'none', md: 'inline-flex' } }} />
    </Stack>
  );
}

export default function Footer() {
  const cols = [
    ['Services', [['Assignments', '#services'], ['Research Papers', '#services'], ['Dissertations', '#services'], ['Data Analysis', '#services']]],
    ['Company', [['How it works', '#process'], ['Why us', '#why'], ['FAQ', '#faq'], ['Contact', '#contact']]],
  ];
  return (
    <Box component="footer" sx={{ background: palette.bandBg, color: palette.bandText, borderTop: `1px solid ${palette.bandBorder}`, pt: 8, pb: 4 }}>
      <Container maxWidth="lg">
        <Grid container spacing={5}>
          <Grid size={{ xs: 12, md: 4 }}>
            <Logo color={palette.bandText} />
            <Typography sx={{ color: palette.bandMuted, mt: 2, maxWidth: 360, lineHeight: 1.7 }}>
              Academic research and writing support for students and professionals around the world.
            </Typography>
            <Stack direction="row" spacing={1} sx={{ mt: 3 }}>
              {[[<FacebookRoundedIcon key="f" />, CONTACT.socials.facebook, 'Facebook'], [<InstagramIcon key="i" />, CONTACT.socials.instagram, 'Instagram'], [<LinkedInIcon key="l" />, CONTACT.socials.linkedin, 'LinkedIn'], [<WhatsAppIcon key="w" />, waLink(), 'WhatsApp']].filter(([, href]) => href).map(([icon, href, label]) => (
                <IconButton key={label} href={href} target="_blank" rel="noopener" aria-label={label} sx={{ border: `1px solid ${palette.bandBorder}`, color: palette.bandMuted, '&:hover': { color: '#fff', background: gradient } }}>{icon}</IconButton>
              ))}
            </Stack>
          </Grid>
          {cols.map(([title, links]) => (
            <Grid key={title} size={{ xs: 6, md: 2 }}>
              <Typography component="h2" sx={{ fontWeight: 700, mb: 2 }}>{title}</Typography>
              <Stack spacing={1.2}>
                {links.map(([l, h]) => (
                  <Link key={l} href={h} underline="none" sx={{ color: palette.bandMuted, '&:hover': { color: palette.cyan } }}>{l}</Link>
                ))}
              </Stack>
            </Grid>
          ))}
          <Grid size={{ xs: 12, md: 4 }}>
            <Typography component="h2" sx={{ fontWeight: 700, mb: 2 }}>Contact</Typography>
            <Stack spacing={1.2}>
              <Link href={waLink()} target="_blank" rel="noopener" underline="none" sx={{ color: palette.bandMuted, whiteSpace: 'nowrap', '&:hover': { color: '#25D366' } }}>WhatsApp: {CONTACT.whatsappDisplay}</Link>
              <Link href={`tel:${CONTACT.mobile}`} underline="none" sx={{ color: palette.bandMuted, whiteSpace: 'nowrap', '&:hover': { color: palette.cyan } }}>Mobile: {CONTACT.mobileDisplay}</Link>
              {CONTACT.email && <Link href={`mailto:${CONTACT.email}`} underline="none" sx={{ color: palette.bandMuted, overflowWrap: 'anywhere', '&:hover': { color: palette.cyan } }}>Email: {CONTACT.email}</Link>}
            </Stack>
          </Grid>
        </Grid>
        <Typography sx={{ color: palette.bandMuted, fontSize: 14, mt: 6, lineHeight: 1.7, maxWidth: 900 }}>
          Disclaimer: Work provided by ScholarX is intended for research, reference and learning purposes. Clients are responsible for using it in line with their institution’s academic integrity policies.
        </Typography>
        <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ justifyContent: 'space-between', gap: 0.5, mt: 3, pt: 3, borderTop: `1px solid ${palette.bandBorder}` }}>
          <Typography sx={{ color: palette.bandMuted, fontSize: 14 }}>© {new Date().getFullYear()} ScholarX. All rights reserved.</Typography>
          <Typography sx={{ color: palette.bandMuted, fontSize: 14 }}>Made with care for students worldwide</Typography>
        </Stack>
      </Container>
    </Box>
  );
}
