import { useEffect, useRef, useState } from 'react';
import { Alert, AlertTitle, Box, Button, CircularProgress, Collapse, MenuItem, Stack, TextField, Typography, useMediaQuery } from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import EmailRoundedIcon from '@mui/icons-material/EmailRounded';
import PhoneRoundedIcon from '@mui/icons-material/PhoneRounded';
import AccessTimeRoundedIcon from '@mui/icons-material/AccessTimeRounded';
import { palette, whatsappGreen } from '../theme';
import { CONTACT, waLink } from '../config';
import { SERVICES } from '../data/services';

const services = [...SERVICES.map((s) => s.form), 'Other'];
// Menus open outside the form, so they need the paper colours again
const paperMenu = { select: { MenuProps: { slotProps: { paper: { className: 'light' } } } } };
const grid = { display: 'grid', gridTemplateColumns: { xs: 'minmax(0,1fr)', sm: '1fr 1fr' }, gap: 2.2 };
const extra = ['email', 'whatsapp', 'country', 'level', 'words'];
// In the order they are shown, so a problem takes the visitor to the first one
const order = ['service', 'deadline', 'details', 'name', 'email', 'level', 'words', 'country', 'whatsapp'];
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
    <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0, background: 'rgba(16,9,5,.80)', color: '#FDF3E1' }}>
      {info.map((it, i) => (
        <Box component="li" key={it.label} sx={{ borderTop: i ? '1px solid rgba(255,226,180,.20)' : 0 }}>
          <Box
            component={it.href ? 'a' : 'div'}
            href={it.href}
            {...(it.href?.startsWith('http') && { target: '_blank', rel: 'noopener' })}
            sx={{ p: 2.4, display: 'flex', gap: 2, alignItems: 'center', textDecoration: 'none', color: 'inherit', '&:hover .value': it.href ? { color: '#FFC65C' } : {} }}
          >
            <Box sx={{ color: '#FFC65C', display: 'grid' }}>{it.icon}</Box>
            <Box sx={{ minWidth: 0 }}>
              <Typography sx={{ fontSize: 14.5, color: '#D6C6AB' }}>{it.label}</Typography>
              <Typography className="value" sx={{ fontWeight: 600, fontSize: { xs: 16, sm: 17.5 }, overflowWrap: 'anywhere' }}>{it.value}</Typography>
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
  const note = useRef(null);
  // Phones start with the four things we need. The rest opens on request, or by itself if it holds something.
  const roomy = useMediaQuery('(min-width: 900px)', { noSsr: true });
  const [more, setMore] = useState(false);
  const open = roomy || more || extra.some((k) => f[k] && !(direct && k === 'email')) || extra.some((k) => errors[k]);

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
    const first = order.find((k) => found[k]);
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
  };

  const sendMail = () => {
    if (!validate()) return;
    window.location.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent(`Quote request: ${f.service}`)}&body=${encodeURIComponent(summary(f))}`;
    setResult('mail');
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
    sent: ['success', 'We’ll reply by email shortly.', 'Request sent'],
    whatsapp: ['info', 'WhatsApp should now be open with your message ready. You can attach files in the chat too.', 'One more step: press send in WhatsApp'],
    mail: ['info', 'Your email app should now be open with everything filled in. Attach any files there.', 'One more step: press send in your email app'],
    failed: ['error', 'Your details are still here: try again, or send them on WhatsApp.', 'Your request didn’t go through'],
  };
  const handedOver = result === 'whatsapp' || result === 'mail';
  const email = <TextField {...field('email', 'Email', { type: 'email', autoComplete: 'email', helperText: direct ? undefined : 'Only if you want the reply by email', sx: direct ? undefined : { gridColumn: '1 / -1' } })} />;
  // Bring the outcome into view: on most screens it appears below the fold
  useEffect(() => {
    if (!result) return;
    note.current?.scrollIntoView({ block: 'center', behavior: 'instant' });
    note.current?.focus({ preventScroll: true });
  }, [result]);
  const small = { px: 2, py: 0.9, border: '1px solid currentColor', color: 'inherit' };

  const whatsAppButton = (
    <Button type={direct ? 'button' : 'submit'} onClick={direct ? sendWhatsApp : undefined} size="large" startIcon={<WhatsAppIcon />} sx={{ flex: 1, py: 1.6, color: '#fff', background: whatsappGreen, whiteSpace: 'nowrap', '&:hover': { background: '#096B35' } }}>
      Send on WhatsApp
    </Button>
  );

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0,1fr)', md: 'minmax(0,1.9fr) minmax(0,1fr)' }, gap: { xs: 3, md: 5 }, alignItems: 'start' }}>
      <Box component="form" ref={form} noValidate onSubmit={submit} className="light" aria-label="Request a free quote" sx={{ color: 'text.primary', background: 'radial-gradient(130% 120% at 85% 0%, #FCF4E4, #EEDFC4)', boxShadow: '0 2px 0 #FFF8EA inset, 0 60px 120px -30px rgba(0,0,0,.75), 0 0 90px -20px rgba(255,170,80,.45)', p: { xs: 2.5, sm: 4.5 } }}>
        <Typography variant="h3" sx={{ fontSize: { xs: 27, sm: 34 }, mb: 3 }}>{f.service && f.service !== 'Other' ? `Quote for: ${f.service}` : 'What do you need help with?'}</Typography>
        <Box sx={grid}>
          <TextField select {...field('service', 'Service', { slotProps: paperMenu })}>
            {services.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
          </TextField>
          <TextField {...field('deadline', 'Deadline', { type: 'date', slotProps: { inputLabel: { shrink: true }, htmlInput: { min: today() } } })} />
          <TextField {...field('details', 'Tell us about your task', { multiline: true, minRows: 4, sx: { gridColumn: '1 / -1' }, helperText: 'Topic, module, referencing style, special instructions. You can send files in the chat or by email.' })} />
          <TextField {...field('name', 'Full name', { autoComplete: 'name', sx: direct ? undefined : { gridColumn: '1 / -1' } })} />
          {direct && email}
        </Box>
        {!open && <Button onClick={() => setMore(true)} aria-expanded={false} startIcon={<AddRoundedIcon />} sx={{ mt: 1, ml: -1.5, px: 1.5, color: palette.link }}>Add more details (optional)</Button>}
        <Collapse in={open} timeout={300} unmountOnExit>
          <Box sx={{ ...grid, pt: 2.2 }}>
            <TextField select {...field('level', 'Academic level', { slotProps: paperMenu })}>
              {levels.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
            </TextField>
            <TextField {...field('words', 'Word count or pages')} />
            <TextField {...field('country', 'Country', { autoComplete: 'country-name' })} />
            <TextField {...field('whatsapp', 'WhatsApp number', { type: 'tel', autoComplete: 'tel' })} />
            {!direct && email}
          </Box>
        </Collapse>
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
                <Button onClick={sendMail} size="large" startIcon={<EmailRoundedIcon />} sx={{ flex: 1, py: 1.6, color: 'text.primary', border: `1px solid ${palette.border}`, whiteSpace: 'nowrap', '&:hover': { borderColor: palette.text } }}>
                  Send by email
                </Button>
              )}
            </>
          )}
        </Stack>
        <Box role="status" ref={note} tabIndex={-1} sx={{ outline: 'none !important' }}>
          {result && (
            <Alert severity={messages[result][0]} sx={{ mt: 2.5, '& .MuiAlert-message': { flex: 1, minWidth: 0 } }}>
              <AlertTitle sx={{ fontWeight: 700 }}>{messages[result][2]}</AlertTitle>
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
