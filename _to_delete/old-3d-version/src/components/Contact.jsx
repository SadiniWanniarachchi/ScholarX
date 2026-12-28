import { useEffect, useRef, useState } from 'react';
import { Alert, Box, Button, CircularProgress, MenuItem, Stack, TextField, Typography } from '@mui/material';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import EmailRoundedIcon from '@mui/icons-material/EmailRounded';
import PhoneRoundedIcon from '@mui/icons-material/PhoneRounded';
import AccessTimeRoundedIcon from '@mui/icons-material/AccessTimeRounded';
import { glass } from './common';
import { palette, radius, whatsappGreen } from '../theme';
import { CONTACT, waLink } from '../config';
import { SERVICES } from '../data/services';
import { setStage, stage } from '../three/state';

const celebrate = () => setStage({ burst: stage.burst + 1 });

const services = [...SERVICES.map((s) => s.form), 'Other'];
const levels = ['High School / A-Level', 'Diploma / HND', 'Undergraduate', 'Master’s / MBA', 'PhD', 'Professional'];
const empty = { name: '', email: '', whatsapp: '', country: '', service: '', level: '', deadline: '', words: '', details: '' };
const DRAFT = 'scholarx-quote-draft';

// With Formspree set up, the form sends by itself and needs an address to reply to.
// Without it, WhatsApp is the most reliable way to reach us, so it becomes the main button.
const direct = !!CONTACT.formspreeId;
const required = direct ? ['name', 'email', 'service', 'details'] : ['name', 'service', 'details'];

// The draft lives in this tab only, so switching to WhatsApp and back never loses it
const readDraft = () => {
  try { return { ...empty, ...JSON.parse(sessionStorage.getItem(DRAFT)) }; } catch { return empty; }
};
const saveDraft = (f) => {
  try { sessionStorage.setItem(DRAFT, JSON.stringify(f)); } catch { /* storage is blocked */ }
};

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const check = (k, f) => {
  const v = f[k].trim();
  if (k === 'name' && !v) return 'Enter your name';
  if (k === 'email' && !v && direct) return 'Enter your email so we can reply';
  if (k === 'email' && v && !/^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(v)) return 'Check the email address, like name@example.com';
  if (k === 'whatsapp' && v && (v.match(/\d/g) || []).length < 7) return 'Check the number, with its country code';
  if (k === 'service' && !v) return 'Choose a service';
  if (k === 'deadline' && v && v < today()) return 'Choose today or a later date';
  if (k === 'details' && !v) return 'Tell us a little about your task';
  return undefined;
};

// Only the lines the visitor filled in
const summary = (f) => {
  const rows = [['Name', f.name], ['Email', f.email], ['WhatsApp', f.whatsapp], ['Country', f.country], ['Service', f.service], ['Level', f.level], ['Deadline', f.deadline], ['Word count', f.words]];
  return `New order enquiry for ScholarX\n\n${rows.filter(([, v]) => v.trim()).map(([k, v]) => `${k}: ${v.trim()}`).join('\n')}\n\nDetails:\n${f.details.trim()}`;
};

const info = [
  { icon: <WhatsAppIcon />, label: 'WhatsApp (chat)', value: CONTACT.whatsappDisplay, href: waLink() },
  { icon: <PhoneRoundedIcon />, label: 'Mobile (call)', value: CONTACT.mobileDisplay, href: `tel:${CONTACT.mobile}` },
  CONTACT.email && { icon: <EmailRoundedIcon />, label: 'Email', value: CONTACT.email, href: `mailto:${CONTACT.email}` },
  { icon: <AccessTimeRoundedIcon />, label: 'Availability', value: '24/7, all timezones' },
].filter(Boolean);

function ContactDetails() {
  return (
    <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0 }}>
      {info.map((it) => (
        <Box component="li" key={it.label} sx={{ borderBottom: `1px solid ${palette.border}`, '&:first-of-type': { borderTop: `1px solid ${palette.border}` } }}>
          <Box
            component={it.href ? 'a' : 'div'}
            href={it.href}
            {...(it.href?.startsWith('http') && { target: '_blank', rel: 'noopener' })}
            sx={{ py: 2, display: 'flex', gap: 2, alignItems: 'center', textDecoration: 'none', color: 'inherit', borderRadius: radius.small, '&:hover .value': it.href ? { textDecoration: 'underline', textUnderlineOffset: 4 } : {} }}
          >
            <Box sx={{ width: 48, height: 48, flexShrink: 0, borderRadius: '50%', display: 'grid', placeItems: 'center', border: `2px solid ${palette.text}` }}>{it.icon}</Box>
            <Box sx={{ minWidth: 0 }}>
              <Typography color="textSecondary" sx={{ fontSize: 14.5 }}>{it.label}</Typography>
              <Typography className="value" sx={{ fontWeight: 700, fontSize: { xs: 15.5, sm: 17 }, overflowWrap: 'anywhere' }}>{it.value}</Typography>
            </Box>
          </Box>
        </Box>
      ))}
    </Box>
  );
}

export default function Contact({ picked }) {
  const [f, setF] = useState(readDraft);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null); // 'sent' | 'mail' | 'whatsapp' | 'failed'
  const [copied, setCopied] = useState(null); // 'yes' | 'blocked'
  const form = useRef(null);

  // Any change makes an earlier "sent" or "opened" message out of date
  const update = (change) => {
    const next = { ...f, ...change };
    setF(next);
    setResult(null);
    setCopied(null);
    return next;
  };

  useEffect(() => { saveDraft(f); }, [f]);

  // A service or country chosen further up the page
  const [seen, setSeen] = useState(null);
  if (picked && picked !== seen) {
    setSeen(picked);
    update(picked);
    setErrors({ ...errors, service: undefined });
  }

  const field = (k, label, props) => ({
    name: k,
    label,
    required: required.includes(k),
    value: f[k],
    onChange: (e) => {
      const next = update({ [k]: e.target.value });
      if (errors[k]) setErrors({ ...errors, [k]: check(k, next) });
    },
    error: !!errors[k],
    ...props,
    helperText: errors[k] || props?.helperText,
  });

  const validate = () => {
    setResult(null);
    setCopied(null);
    const found = Object.fromEntries(Object.keys(empty).map((k) => [k, check(k, f)]).filter(([, v]) => v));
    setErrors(found);
    const first = Object.keys(empty).find((k) => found[k]);
    if (first) {
      const input = form.current.querySelector(`[name="${first}"]`);
      (input?.closest('.MuiInputBase-root')?.querySelector('[role="combobox"]') || input)?.focus();
    }
    return !first;
  };

  const sendWhatsApp = () => {
    if (!validate()) return;
    window.open(waLink(summary(f)), '_blank', 'noopener');
    setResult('whatsapp');
    celebrate();
  };

  const sendMail = () => {
    if (!validate()) return;
    window.location.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent(`Quote request: ${f.service}`)}&body=${encodeURIComponent(summary(f))}`;
    setResult('mail');
    celebrate();
  };

  const sendDirect = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      const r = await fetch(`https://formspree.io/f/${CONTACT.formspreeId}`, {
        method: 'POST', headers: { Accept: 'application/json', 'Content-Type': 'application/json' }, body: JSON.stringify(f),
      });
      if (!r.ok) throw new Error(`Form service answered ${r.status}`);
      setF(empty);
      setResult('sent');
      celebrate();
    } catch {
      setResult('failed');
    } finally {
      setLoading(false);
    }
  };

  const submit = (e) => {
    e.preventDefault();
    if (loading) return;
    if (direct) sendDirect(); else sendWhatsApp();
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(summary(f));
      setCopied('yes');
    } catch {
      setCopied('blocked');
    }
  };

  const messages = {
    sent: ['success', 'Request sent. We’ll reply by email shortly.'],
    whatsapp: ['info', 'WhatsApp should now be open with your message ready. Press send there to finish, and attach any files in the chat.'],
    mail: ['info', 'Your email app should now be open with everything filled in. Attach any files and press send there to finish.'],
    failed: ['error', 'Your request didn’t go through. Your details are still here: try again, or send them on WhatsApp.'],
  };
  const handedOver = result === 'whatsapp' || result === 'mail';
  const small = { px: 2, py: 0.9, border: '1px solid currentColor', color: 'inherit' };

  const whatsAppButton = (
    <Button type={direct ? 'button' : 'submit'} onClick={direct ? sendWhatsApp : undefined} size="large" startIcon={<WhatsAppIcon />} sx={{ flex: 1, py: 1.6, color: '#fff', background: whatsappGreen, whiteSpace: 'nowrap', '&:hover': { background: '#096B35' } }}>
      Send on WhatsApp
    </Button>
  );

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0,1fr)', md: 'minmax(0,1.75fr) minmax(0,1fr)' }, gap: { xs: 5, md: 7 }, alignItems: 'start' }}>
      <Box component="form" ref={form} noValidate onSubmit={submit} aria-label="Request a free quote" sx={{ ...glass, background: palette.bgSoft, p: { xs: 2.5, sm: 4 } }}>
        <Typography variant="h3" sx={{ fontSize: { xs: 20, sm: 23 }, mb: 2.5 }}>{f.service && f.service !== 'Other' ? `Quote for: ${f.service}` : 'What do you need help with?'}</Typography>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0,1fr)', sm: '1fr 1fr' }, gap: 2.2 }}>
          <TextField {...field('name', 'Full name', { autoComplete: 'name' })} />
          <TextField {...field('email', 'Email', { type: 'email', autoComplete: 'email', helperText: direct ? undefined : 'Optional' })} />
          <TextField {...field('whatsapp', 'WhatsApp number', { type: 'tel', autoComplete: 'tel' })} />
          <TextField {...field('country', 'Country', { autoComplete: 'country-name' })} />
          <TextField select {...field('service', 'Service')}>
            {services.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
          </TextField>
          <TextField select {...field('level', 'Academic level')}>
            {levels.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
          </TextField>
          <TextField {...field('deadline', 'Deadline', { type: 'date', slotProps: { inputLabel: { shrink: true }, htmlInput: { min: today() } } })} />
          <TextField {...field('words', 'Word count or pages')} />
          <TextField {...field('details', 'Tell us about your task', { multiline: true, minRows: 4, sx: { gridColumn: '1 / -1' }, helperText: 'Topic, module, referencing style, special instructions. You can send files in the chat or by email.' })} />
        </Box>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mt: 3 }}>
          {direct ? (
            <>
              <Button type="submit" variant="contained" size="large" disabled={loading} startIcon={loading ? <CircularProgress size={18} color="inherit" /> : undefined} sx={{ flex: 1, py: 1.6 }}>
                {loading ? 'Sending' : 'Send request'}
              </Button>
              {whatsAppButton}
            </>
          ) : (
            <>
              {whatsAppButton}
              {CONTACT.email && (
                <Button onClick={sendMail} size="large" startIcon={<EmailRoundedIcon />} sx={{ flex: 1, py: 1.6, color: 'text.primary', border: `1px solid ${palette.border}`, whiteSpace: 'nowrap', '&:hover': { borderColor: palette.violet } }}>
                  Send by email
                </Button>
              )}
            </>
          )}
        </Stack>
        <Box role="status">
          {result && (
            <Alert severity={messages[result][0]} sx={{ mt: 2.5, borderRadius: radius.tile, '& .MuiAlert-message': { flex: 1, minWidth: 0 } }}>
              {messages[result][1]}
              {handedOver && (
                <Stack direction="row" sx={{ mt: 1.5, gap: 1, flexWrap: 'wrap' }}>
                  <Button size="small" sx={small} href={waLink(summary(f))} target="_blank" rel="noopener">{result === 'whatsapp' ? 'Open WhatsApp again' : 'Use WhatsApp instead'}</Button>
                  <Button size="small" sx={small} onClick={copy}>{copied === 'yes' ? 'Copied' : 'Copy the message'}</Button>
                </Stack>
              )}
              {copied === 'blocked' && (
                <TextField label="Select and copy this message" multiline maxRows={8} value={summary(f)} onFocus={(e) => e.target.select()} slotProps={{ htmlInput: { readOnly: true } }} sx={{ mt: 2 }} />
              )}
            </Alert>
          )}
        </Box>
      </Box>
      <ContactDetails />
    </Box>
  );
}
