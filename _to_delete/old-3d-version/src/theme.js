import { createTheme } from '@mui/material/styles';

// ScholarX colour tokens — one set per mode. Components use `palette.*` (CSS variables),
// so switching between light and dark updates the whole site instantly.
const tokens = {
  light: {
    bg: '#F5F7FF', // soft ice-blue page
    bgSoft: '#FFFFFF',
    card: 'rgba(255,255,255,0.86)',
    border: 'rgba(37,99,235,0.12)',
    violet: '#2563EB', // royal blue (primary)
    violetLight: '#4F46E5', // indigo
    cyan: '#0EA5E9', // sky
    amber: '#F59E0B', // warm accent
    pink: '#8B5CF6', // purple
    green: '#10B981', // emerald
    text: '#0B1437', // deep navy
    muted: '#4B5878', // ash blue-grey
    navBg: 'rgba(245,247,255,0.92)',
    cardShadow: '0 1px 2px rgba(11,20,55,0.04), 0 14px 34px -18px rgba(37,99,235,0.28)',
    floatShadow: 'rgba(37,99,235,0.22)',
    bandBg: '#0B1437',
    bandText: '#EEF1FF',
    bandMuted: '#A7B2D6',
    bandChip: 'rgba(255,255,255,0.06)',
    bandBorder: 'rgba(255,255,255,0.12)',
    btn: '#FFC53D', // quote buttons: the one colour nothing else on the page uses
    btnText: '#0B1437',
    tint: '#D5DFFF', // services band: dark enough for white paper to stand out
    fill: '#2563EB',
    heroBg: 'linear-gradient(155deg, #2B50F5 0%, #1C36DC 48%, #3B1FC2 100%)',
    mark: 'rgba(245,158,11,0.26)', // highlighter pen
    link: '#1D4ED8',
  },
  dark: {
    bg: '#070B1E',
    bgSoft: '#0D1330',
    card: 'rgba(255,255,255,0.04)',
    border: 'rgba(255,255,255,0.09)',
    violet: '#7C5CFF',
    violetLight: '#A794FF',
    cyan: '#22D3EE',
    amber: '#FFB547',
    pink: '#F472B6',
    green: '#4ADE80',
    text: '#EEF0FF',
    muted: '#9AA3C7',
    navBg: 'rgba(7,11,30,0.88)',
    cardShadow: 'none',
    floatShadow: 'rgba(0,0,0,0.6)',
    bandBg: '#0C1130',
    bandText: '#EEF0FF',
    bandMuted: '#9AA3C7',
    bandChip: 'rgba(255,255,255,0.04)',
    bandBorder: 'rgba(255,255,255,0.09)',
    btn: '#FFC53D', // quote buttons: the one colour nothing else on the page uses
    btnText: '#0B1437',
    tint: '#0B1030',
    fill: '#6D4AF5',
    heroBg: 'linear-gradient(155deg, #0A0F38 0%, #141B66 55%, #24135E 100%)',
    mark: 'rgba(255,181,71,0.24)',
    link: '#B9AAFF',
  },
};

// CSS-variable references used across the components
export const palette = Object.fromEntries(
  Object.keys(tokens.light).map((k) => [k, `var(--mui-palette-brand-${k})`]),
);

// Translucent version of any colour (works with CSS variables)
export const alpha = (color, percent) => `color-mix(in srgb, ${color} ${percent}%, transparent)`;

// Corner sizes, so nested shapes step down evenly
export const radius = { panel: '24px', tile: '14px', small: '10px' };

// WhatsApp green, dark enough for white text
export const whatsappGreen = '#0B7F3F';

export const gradient = `linear-gradient(135deg, ${palette.violet} 0%, ${palette.cyan} 100%)`;
const scheme = (t) => ({
  palette: {
    primary: { main: t.violet, contrastText: '#fff' },
    secondary: { main: t.cyan },
    background: { default: t.bg, paper: t.bgSoft },
    text: { primary: t.text, secondary: t.muted },
    divider: t.border,
    brand: t,
  },
});

const theme = createTheme({
  cssVariables: { colorSchemeSelector: 'class' },
  colorSchemes: { light: scheme(tokens.light), dark: scheme(tokens.dark) },
  shape: { borderRadius: 8 },
  typography: {
    fontFamily: '"Plus Jakarta Sans", "Inter", system-ui, sans-serif',
    h1: { fontFamily: '"Bricolage Grotesque", sans-serif', fontWeight: 800, letterSpacing: '-0.03em' },
    h2: { fontFamily: '"Bricolage Grotesque", sans-serif', fontWeight: 800, letterSpacing: '-0.028em' },
    h3: { fontFamily: '"Bricolage Grotesque", sans-serif', fontWeight: 700, letterSpacing: '-0.015em' },
    h4: { fontFamily: '"Bricolage Grotesque", sans-serif', fontWeight: 600 },
    h5: { fontWeight: 700 },
    h6: { fontWeight: 700 },
    button: { textTransform: 'none', fontWeight: 700 },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: { transition: 'background-color .4s ease, color .4s ease' },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: {
          borderRadius: 999,
          padding: '12px 26px',
          // MUI 9 has no `containedPrimary` slot, so the filled style is set as a variant
          variants: [
            {
              props: { variant: 'contained', color: 'primary' },
              style: {
                background: palette.btn,
                color: palette.btnText,
                boxShadow: '0 14px 30px -14px rgba(255,170,20,0.75)',
                transition: 'filter .2s, box-shadow .2s',
                '&:hover': { background: '#FFD264', boxShadow: '0 18px 36px -14px rgba(255,170,20,0.9)' },
                '&.Mui-disabled': { color: palette.btnText, opacity: 0.6 },
              },
            },
          ],
        },
      },
    },
    MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
    MuiTextField: { defaultProps: { variant: 'outlined', fullWidth: true } },
    MuiMenu: { styleOverrides: { paper: { borderRadius: 12, marginTop: 6, border: `1px solid ${palette.border}` } } },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          background: alpha(palette.text, 3),
          '& fieldset': { borderColor: palette.border },
        },
      },
    },
  },
});

export default theme;
