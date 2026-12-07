import { useState } from 'react';
import {
  Box, Container, Grid, Typography, TextField, MenuItem, Button, Stack, Snackbar, Alert, CircularProgress,
} from '@mui/material';
import { motion } from 'framer-motion';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import EmailRoundedIcon from '@mui/icons-material/EmailRounded';
import PhoneRoundedIcon from '@mui/icons-material/PhoneRounded';
import PlaceRoundedIcon from '@mui/icons-material/PlaceRounded';
import SendRoundedIcon from '@mui/icons-material/SendRounded';
import AccessTimeRoundedIcon from '@mui/icons-material/AccessTimeRounded';
import { SectionHeader, Reveal, glass } from './common';
import { palette, gradient } from '../theme';
import { CONTACT } from '../config';

const services = ['Assignment / Essay', 'Research Paper', 'Dissertation / Thesis', 'Data Analysis', 'Editing & Proofreading', 'Presentation', 'Other'];
const levels = ['High School / A-Level', 'Diploma / HND', 'Undergraduate', 'Master’s / MBA', 'PhD', 'Professional'];

const empty = { name: '', email: '', whatsapp: '', country: '', service: '', level: '', deadline: '', words: '', details: '' };

export default function Contact() {
  const [f, setF] = useState(empty);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const summary = () =>
    `New order enquiry — ScholarX\n\nName: ${f.name}\nEmail: ${f.email}\nWhatsApp: ${f.whatsapp}\nCountry: ${f.country}\nService: ${f.service}\nLevel: ${f.level}\nDeadline: ${f.deadline}\nWord count: ${f.words}\n\nDetails:\n${f.details}`;

  const validate = () => {
    const e = {};
    if (!f.name.trim()) e.name = 'Please enter your name';
    if (!/^\S+@\S+\.\S+$/.test(f.email)) e.email = 'Enter a valid email';
    if (!f.service) e.service = 'Choose a service';
    if (!f.details.trim()) e.details = 'Tell us a little about your task';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    if (CONTACT.formspreeId) {
      setLoading(true);
      try {
        const r = await fetch(`https://formspree.io/f/${CONTACT.formspreeId}`, {
          method: 'POST', headers: { Accept: 'application/json', 'Content-Type': 'application/json' }, body: JSON.stringify(f),
        });
        if (!r.ok) throw new Error();
        setToast({ type: 'success', msg: 'Thanks! We’ve received your request and will reply shortly.' });
        setF(empty);
      } catch {
        setToast({ type: 'error', msg: 'Something went wrong. Please try WhatsApp instead.' });
      } finally { setLoading(false); }
    } else if (CONTACT.email) {
      window.location.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent(`Quote request: ${f.service}`)}&body=${encodeURIComponent(summary())}`;
    } else {
      window.open(`https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(summary())}`, '_blank', 'noopener');
    }
  };

  const sendWhatsApp = () => {
    if (!validate()) return;
    window.open(`https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(summary())}`, '_blank', 'noopener');
  };

  const info = [
    { icon: <WhatsAppIcon />, label: 'WhatsApp (chat)', value: CONTACT.whatsappDisplay, href: `https://wa.me/${CONTACT.whatsapp}`, color: '#25D366' },
    { icon: <PhoneRoundedIcon />, label: 'Mobile (call)', value: CONTACT.mobileDisplay, href: `tel:${CONTACT.mobile}`, color: palette.violetLight },
    CONTACT.email && { icon: <EmailRoundedIcon />, label: 'Email', value: CONTACT.email, href: `mailto:${CONTACT.email}`, color: palette.cyan },
    { icon: <AccessTimeRoundedIcon />, label: 'Availability', value: '24/7 · All timezones', color: palette.amber },
    { icon: <PlaceRoundedIcon />, label: 'Based in', value: CONTACT.location, color: palette.pink },
  ].filter(Boolean);

  return (
    <Box id="contact" sx={{ py: { xs: 10, md: 14 }, position: 'relative' }}>
      <Container maxWidth="lg">
        <SectionHeader eyebrow="Contact us" title="Let’s talk about" highlight="your project" subtitle="Share your requirements and get a free, no-obligation quote. We usually reply within minutes." />
        <Grid container spacing={4}>
          <Grid size={{ xs: 12, md: 4.5 }}>
            <Stack spacing={2}>
              {info.map((it, i) => (
                <Reveal key={it.label} i={i}>
                  <Box
                    component={it.href ? 'a' : 'div'}
                    href={it.href}
                    target={it.href?.startsWith('http') ? '_blank' : undefined}
                    rel="noopener"
                    sx={{ ...glass, p: 2.5, display: 'flex', gap: 2, alignItems: 'center', textDecoration: 'none', color: 'inherit', transition: 'all .3s', '&:hover': it.href ? { borderColor: it.color, transform: 'translateX(6px)' } : {} }}
                  >
                    <Box sx={{ width: 50, height: 50, flexShrink: 0, borderRadius: 3, display: 'grid', placeItems: 'center', color: it.color, background: `${it.color}1A` }}>{it.icon}</Box>
                    <Box sx={{ minWidth: 0 }}>
                      <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>{it.label}</Typography>
                      <Typography sx={{ fontWeight: 700, wordBreak: 'break-word' }}>{it.value}</Typography>
                    </Box>
                  </Box>
                </Reveal>
              ))}
              <Reveal i={4}>
                <Box sx={{ p: 3, borderRadius: 5, background: gradient, position: 'relative', overflow: 'hidden' }}>
                  <Box component={motion.div} animate={{ rotate: 360 }} transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
                    sx={{ position: 'absolute', width: 200, height: 200, right: -70, top: -70, borderRadius: '40%', background: 'rgba(255,255,255,.15)' }} />
                  <Typography variant="h6" sx={{ position: 'relative', mb: 1 }}>Fastest reply?</Typography>
                  <Typography sx={{ position: 'relative', mb: 2, opacity: 0.9 }}>Message us on WhatsApp — send screenshots or files directly.</Typography>
                  <Button href={`https://wa.me/${CONTACT.whatsapp}`} target="_blank" rel="noopener" startIcon={<WhatsAppIcon />}
                    sx={{ position: 'relative', background: '#fff', color: '#111', '&:hover': { background: '#f1f1f1' } }}>
                    Open WhatsApp
                  </Button>
                </Box>
              </Reveal>
            </Stack>
          </Grid>

          <Grid size={{ xs: 12, md: 7.5 }}>
            <Reveal i={1}>
              <Box component="form" noValidate onSubmit={submit} sx={{ ...glass, p: { xs: 3, md: 5 } }}>
                <Typography variant="h5" sx={{ mb: 3 }}>Request a free quote</Typography>
                <Grid container spacing={2.5}>
                  <Grid size={{ xs: 12, sm: 6 }}><TextField label="Full name *" value={f.name} onChange={set('name')} error={!!errors.name} helperText={errors.name} /></Grid>
                  <Grid size={{ xs: 12, sm: 6 }}><TextField label="Email *" type="email" value={f.email} onChange={set('email')} error={!!errors.email} helperText={errors.email} /></Grid>
                  <Grid size={{ xs: 12, sm: 6 }}><TextField label="WhatsApp number" value={f.whatsapp} onChange={set('whatsapp')} /></Grid>
                  <Grid size={{ xs: 12, sm: 6 }}><TextField label="Country" value={f.country} onChange={set('country')} /></Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField select label="Service *" value={f.service} onChange={set('service')} error={!!errors.service} helperText={errors.service}>
                      {services.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
                    </TextField>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField select label="Academic level" value={f.level} onChange={set('level')}>
                      {levels.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
                    </TextField>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}><TextField label="Deadline" type="date" value={f.deadline} onChange={set('deadline')} slotProps={{ inputLabel: { shrink: true } }} /></Grid>
                  <Grid size={{ xs: 12, sm: 6 }}><TextField label="Word count / pages" value={f.words} onChange={set('words')} /></Grid>
                  <Grid size={12}><TextField label="Tell us about your task *" multiline minRows={4} value={f.details} onChange={set('details')} error={!!errors.details} helperText={errors.details || 'Topic, module, referencing style, special instructions…'} /></Grid>
                </Grid>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mt: 3 }}>
                  <Button type="submit" variant="contained" size="large" disabled={loading} endIcon={loading ? <CircularProgress size={18} color="inherit" /> : <SendRoundedIcon />} sx={{ flex: 1 }}>
                    Send request
                  </Button>
                  <Button onClick={sendWhatsApp} size="large" startIcon={<WhatsAppIcon />} sx={{ flex: 1, borderRadius: 999, color: '#fff', background: '#25D366', '&:hover': { background: '#1ebe5a' } }}>
                    Send via WhatsApp
                  </Button>
                </Stack>
              </Box>
            </Reveal>
          </Grid>
        </Grid>
      </Container>
      <Snackbar open={!!toast} autoHideDuration={5000} onClose={() => setToast(null)} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
        {toast ? <Alert severity={toast.type} variant="filled" onClose={() => setToast(null)}>{toast.msg}</Alert> : undefined}
      </Snackbar>
    </Box>
  );
}
