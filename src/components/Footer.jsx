import { Box, Container, Grid, Typography, Stack, IconButton, Link, Fab, Zoom } from '@mui/material';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import FacebookRoundedIcon from '@mui/icons-material/FacebookRounded';
import InstagramIcon from '@mui/icons-material/Instagram';
import LinkedInIcon from '@mui/icons-material/LinkedIn';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import KeyboardArrowUpRoundedIcon from '@mui/icons-material/KeyboardArrowUpRounded';
import { Logo } from './Navbar';
import { alpha, gradient, gradientText, palette } from '../theme';
import { CONTACT } from '../config';
import { Reveal } from './common';

export function CtaBanner() {
  return (
    <Container maxWidth="lg" sx={{ py: 6 }}>
      <Reveal>
        <Box sx={{ position: 'relative', overflow: 'hidden', borderRadius: 6, p: { xs: 5, md: 8 }, textAlign: 'center', background: palette.ctaBg, color: palette.ctaText, border: `1px solid ${palette.border}`, boxShadow: `0 30px 60px -30px ${alpha(palette.violet, 60)}` }}>
          {[0, 1, 2].map((i) => (
            <Box key={i} component={motion.div} animate={{ y: [0, -20, 0], x: [0, 15, 0] }} transition={{ duration: 6 + i * 2, repeat: Infinity, ease: 'easeInOut' }}
              sx={{ position: 'absolute', width: 160 + i * 60, height: 160 + i * 60, borderRadius: '50%', border: `1px solid ${palette.ctaRing}`, top: `${-20 + i * 30}%`, left: i === 1 ? '75%' : `${-5 + i * 10}%` }} />
          ))}
          <Typography variant="h2" sx={{ position: 'relative', fontSize: { xs: 32, md: 48 }, mb: 2, color: palette.ctaText }}>
            Deadline coming up? <Box component="span" sx={{ ...gradientText, background: palette.ctaHighlight, backgroundSize: '200% auto' }}>Let’s get started.</Box>
          </Typography>
          <Typography sx={{ position: 'relative', mb: 4, fontSize: 18, color: palette.ctaMuted }}>Get a free quote in minutes. No commitment, no hidden fees.</Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ justifyContent: 'center', position: 'relative' }}>
            <Box component="a" href="#contact" sx={{ px: 4, py: 1.6, borderRadius: 999, background: palette.ctaBtnBg, color: palette.ctaBtnText, fontWeight: 700, textDecoration: 'none', boxShadow: '0 12px 30px -12px rgba(0,0,0,.35)', transition: 'transform .2s', '&:hover': { transform: 'translateY(-2px)' } }}>Get a Free Quote</Box>
            <Box component="a" href={`https://wa.me/${CONTACT.whatsapp}`} target="_blank" rel="noopener" sx={{ px: 4, py: 1.6, borderRadius: 999, background: '#25D366', color: '#fff', fontWeight: 700, textDecoration: 'none', transition: 'transform .2s', '&:hover': { transform: 'translateY(-2px)' } }}>WhatsApp Us</Box>
          </Stack>
        </Box>
      </Reveal>
    </Container>
  );
}

export function FloatingButtons() {
  const [show, setShow] = useState(false);
  const [showWa, setShowWa] = useState(false);
  useEffect(() => {
    // On phones the hero already has a WhatsApp button, so the floating one appears after scrolling a little
    const f = () => { setShow(window.scrollY > 600); setShowWa(window.innerWidth >= 900 || window.scrollY > 450); };
    f();
    window.addEventListener('scroll', f, { passive: true });
    return () => window.removeEventListener('scroll', f);
  }, []);
  return (
    <Stack spacing={1.5} sx={{ position: 'fixed', right: { xs: 14, md: 20 }, bottom: { xs: 14, md: 20 }, zIndex: 1200, alignItems: 'center' }}>
      <Zoom in={show}>
        <Fab size="small" onClick={() => (window.__lenis ? window.__lenis.scrollTo(0) : window.scrollTo({ top: 0, behavior: 'smooth' }))} sx={{ background: palette.bgSoft, color: 'text.primary', border: `1px solid ${palette.border}`, boxShadow: palette.cardShadow, '&:hover': { background: palette.violet, color: '#fff' } }} aria-label="Back to top">
          <KeyboardArrowUpRoundedIcon />
        </Fab>
      </Zoom>
<Zoom in={showWa}>
              <Fab component={motion.a} href={`https://wa.me/${CONTACT.whatsapp}`} target="_blank" rel="noopener"
        animate={{ boxShadow: ['0 0 0 0 rgba(37,211,102,.6)', '0 0 0 16px rgba(37,211,102,0)'] }} transition={{ duration: 1.8, repeat: Infinity }}
        sx={{ width: { xs: 50, md: 56 }, height: { xs: 50, md: 56 }, background: '#25D366', color: '#fff', '&:hover': { background: '#1ebe5a' } }} aria-label="Chat on WhatsApp">
        <WhatsAppIcon />
      </Fab>
      </Zoom>
    </Stack>
  );
}

export default function Footer() {
  const cols = [
    ['Services', [['Assignments', '#services'], ['Research Papers', '#services'], ['Dissertations', '#services'], ['Data Analysis', '#services']]],
    ['Company', [['How it works', '#process'], ['Why us', '#why'], ['FAQ', '#faq'], ['Contact', '#contact']]],
  ];
  return (
    <Box component="footer" sx={{ background: palette.bandBg, color: palette.bandText, borderTop: `1px solid ${palette.bandBorder}`, pt: 8, pb: 4, mt: 6 }}>
      <Container maxWidth="lg">
        <Grid container spacing={5}>
          <Grid size={{ xs: 12, md: 4 }}>
            <Logo color={palette.bandText} />
            <Typography color={palette.bandMuted} sx={{ mt: 2, maxWidth: 360, lineHeight: 1.7 }}>
              Academic research and writing support for students and professionals around the world.
            </Typography>
            <Stack direction="row" spacing={1} sx={{ mt: 3 }}>
              {[[<FacebookRoundedIcon key="f" />, CONTACT.socials.facebook, 'Facebook'], [<InstagramIcon key="i" />, CONTACT.socials.instagram, 'Instagram'], [<LinkedInIcon key="l" />, CONTACT.socials.linkedin, 'LinkedIn'], [<WhatsAppIcon key="w" />, `https://wa.me/${CONTACT.whatsapp}`, 'WhatsApp']].filter(([, href]) => href).map(([icon, href, label]) => (
                <IconButton key={label} href={href} target="_blank" rel="noopener" aria-label={label} sx={{ border: `1px solid ${palette.bandBorder}`, color: palette.bandMuted, '&:hover': { color: '#fff', background: gradient } }}>{icon}</IconButton>
              ))}
            </Stack>
          </Grid>
          {cols.map(([title, links]) => (
            <Grid key={title} size={{ xs: 6, md: 2 }}>
              <Typography sx={{ fontWeight: 700, mb: 2 }}>{title}</Typography>
              <Stack spacing={1.2}>
                {links.map(([l, h]) => (
                  <Link key={l} href={h} underline="none" sx={{ color: palette.bandMuted, '&:hover': { color: palette.cyan } }}>{l}</Link>
                ))}
              </Stack>
            </Grid>
          ))}
          <Grid size={{ xs: 12, md: 4 }}>
            <Typography sx={{ fontWeight: 700, mb: 2 }}>Contact</Typography>
            <Stack spacing={1.2}>
              <Link href={`https://wa.me/${CONTACT.whatsapp}`} target="_blank" rel="noopener" underline="none" sx={{ color: palette.bandMuted, whiteSpace: 'nowrap', '&:hover': { color: '#25D366' } }}>WhatsApp: {CONTACT.whatsappDisplay}</Link>
              <Link href={`tel:${CONTACT.mobile}`} underline="none" sx={{ color: palette.bandMuted, whiteSpace: 'nowrap', '&:hover': { color: palette.cyan } }}>Mobile: {CONTACT.mobileDisplay}</Link>
              {CONTACT.email && <Link href={`mailto:${CONTACT.email}`} underline="none" sx={{ color: palette.bandMuted, overflowWrap: 'anywhere', '&:hover': { color: palette.cyan } }}>Email: {CONTACT.email}</Link>}
            </Stack>
          </Grid>
        </Grid>
        <Typography color={palette.bandMuted} sx={{ fontSize: 12, mt: 6, lineHeight: 1.7, opacity: 0.7 }}>
          Disclaimer: Work provided by ScholarX is intended for research, reference and learning purposes. Clients are responsible for using it in line with their institution’s academic integrity policies.
        </Typography>
        <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ justifyContent: 'space-between', mt: 3, pt: 3, borderTop: `1px solid ${palette.bandBorder}` }}>
          <Typography color={palette.bandMuted} sx={{ fontSize: 14 }}>© {new Date().getFullYear()} ScholarX. All rights reserved.</Typography>
          <Typography color={palette.bandMuted} sx={{ fontSize: 14 }}>Made with care for students worldwide 🌍</Typography>
        </Stack>
      </Container>
    </Box>
  );
}
