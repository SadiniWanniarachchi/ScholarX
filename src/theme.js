import { createTheme } from '@mui/material/styles';
import { PHONE } from './scene/route';

// Two sets of colours. `night` is the site itself; `paper` is for sheets lying in the light (the quote form, the catalogue card).
// Anything inside an element with class="light" uses the paper colours.
const night = {
  bg: '#0C0806', panel: 'rgba(18,12,8,0.74)', border: 'rgba(255,226,180,0.20)', text: '#FDF3E1', muted: '#D6C6AB',
  lamp: '#FFC65C', lampInk: '#1E1206', link: '#FFC65C', field: 'rgba(255,240,214,0.05)', error: '#FFB4A6',
};
const paper = {
  bg: '#F4EAD6', panel: '#F4EAD6', border: 'rgba(66,40,16,0.30)', text: '#22160C', muted: '#574634',
  lamp: '#FFC65C', lampInk: '#1E1206', link: '#0A5B3A', field: 'rgba(255,255,255,0.42)', error: '#A3221C',
};
export const palette = Object.fromEntries(Object.keys(night).map((k) => [k, `var(--mui-palette-brand-${k})`]));
export const alpha = (color, percent) => `color-mix(in srgb, ${color} ${percent}%, transparent)`;

// WhatsApp green, dark enough for white text
export const whatsappGreen = '#0B7F3F';
export const display = '"Gloock", "Bodoni MT", Georgia, serif';

const scheme = (t) => ({
  palette: {
    primary: { main: t.link, contrastText: t.bg },
    error: { main: t.error },
    background: { default: t.bg, paper: t.bg },
    text: { primary: t.text, secondary: t.muted },
    divider: t.border,
    brand: t,
  },
});
const heading = { fontFamily: display, fontWeight: 400, letterSpacing: '-0.018em', lineHeight: 1.02 };

export default createTheme({
  cssVariables: { colorSchemeSelector: 'class' },
  defaultColorScheme: 'dark',
  colorSchemes: { dark: scheme(night), light: scheme(paper) },
  shape: { borderRadius: 3 },
  typography: {
    fontFamily: '"Instrument Sans", system-ui, sans-serif',
    h1: heading, h2: heading, h3: heading, h4: heading,
    button: { textTransform: 'none', fontWeight: 650 },
  },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: {
          borderRadius: 3, padding: '13px 24px', fontSize: 16, lineHeight: 1.3,
          [`@media ${PHONE}`]: { transition: 'transform .34s cubic-bezier(.3,1.7,.5,1), background-color .2s, box-shadow .3s, filter .2s', '& .MuiTouchRipple-root': { display: 'none' }, '&:active': { transform: 'scale(.965) translateY(1px)', filter: 'brightness(1.08)', transitionDuration: '.08s' } },
          variants: [
            {
              props: { variant: 'contained', color: 'primary' },
              style: {
                background: palette.lamp, color: palette.lampInk, boxShadow: '0 0 0 1px rgba(255,214,140,.5), 0 10px 44px -10px rgba(255,176,64,.65)',
                transition: 'background-color .2s, box-shadow .3s',
                '&:hover': { background: '#FFD583', boxShadow: '0 0 0 1px rgba(255,224,160,.9), 0 10px 60px -6px rgba(255,186,84,.95)' },
                '&.Mui-disabled': { color: palette.lampInk, opacity: 0.6 },
              },
            },
            {
              props: { variant: 'outlined', color: 'primary' },
              style: { color: palette.text, borderColor: alpha(palette.text, 45), background: alpha(palette.bg, 45), '&:hover': { borderColor: palette.text, background: alpha(palette.bg, 70) } },
            },
          ],
        },
      },
    },
    MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
    MuiTextField: { defaultProps: { variant: 'outlined', fullWidth: true } },
    MuiFormHelperText: { styleOverrides: { root: { [`@media ${PHONE}`]: { fontSize: 14, marginInline: 2 } } } },
    MuiMenu: { styleOverrides: { paper: { marginTop: 6, border: `1px solid ${palette.border}` } } },
    MuiOutlinedInput: { styleOverrides: { root: { background: palette.field, '& fieldset': { borderColor: palette.border } } } },
  },
});
