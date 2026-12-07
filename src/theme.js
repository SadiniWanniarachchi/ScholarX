import { createTheme } from '@mui/material/styles';

// ScholarX colour tokens — one set per mode. Components use `palette.*` (CSS variables),
// so switching between light and dark updates the whole site instantly.
const tokens = {
  light: {
    bg: '#FFFFFF',
    bgSoft: '#F4F7FB',
    card: '#FFFFFF',
    border: '#E2E8F0',
    violet: '#2563EB', // primary blue
    violetLight: '#2563EB',
    cyan: '#0EA5E9', // sky blue
    amber: '#64748B', // ash / slate
    pink: '#6366F1', // indigo
    green: '#16A34A',
    text: '#0F172A',
    muted: '#5B6B82',
    navBg: 'rgba(255,255,255,0.82)',
    cardShadow: '0 1px 2px rgba(15,23,42,0.04), 0 10px 30px -14px rgba(15,23,42,0.14)',
    floatShadow: 'rgba(15,23,42,0.14)',
    blobOpacity: '0.10',
    g1: '#1E40AF',
    g2: '#2563EB',
    g3: '#0EA5E9',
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
    navBg: 'rgba(7,11,30,0.72)',
    cardShadow: 'none',
    floatShadow: 'rgba(0,0,0,0.6)',
    blobOpacity: '0.16',
    g1: '#A794FF',
    g2: '#22D3EE',
    g3: '#FFB547',
  },
};

// CSS-variable references used across the components
export const palette = Object.fromEntries(
  Object.keys(tokens.light).map((k) => [k, `var(--mui-palette-brand-${k})`]),
);

// Translucent version of any colour (works with CSS variables)
export const alpha = (color, percent) => `color-mix(in srgb, ${color} ${percent}%, transparent)`;

export const gradient = `linear-gradient(135deg, ${palette.violet} 0%, ${palette.cyan} 100%)`;
export const gradientText = {
  background: `linear-gradient(90deg, ${palette.g1}, ${palette.g2}, ${palette.g3})`,
  backgroundSize: '200% auto',
  WebkitBackgroundClip: 'text',
  backgroundClip: 'text',
  WebkitTextFillColor: 'transparent',
  animation: 'shine 6s linear infinite',
};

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
  shape: { borderRadius: 16 },
  typography: {
    fontFamily: '"Plus Jakarta Sans", "Inter", system-ui, sans-serif',
    h1: { fontFamily: '"Space Grotesk", sans-serif', fontWeight: 700, letterSpacing: '-0.03em' },
    h2: { fontFamily: '"Space Grotesk", sans-serif', fontWeight: 700, letterSpacing: '-0.02em' },
    h3: { fontFamily: '"Space Grotesk", sans-serif', fontWeight: 700 },
    h4: { fontFamily: '"Space Grotesk", sans-serif', fontWeight: 600 },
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
      styleOverrides: {
        root: { borderRadius: 999, padding: '12px 26px' },
        containedPrimary: {
          background: gradient,
          color: '#fff',
          boxShadow: `0 10px 30px -10px ${alpha(palette.violet, 70)}`,
          '&:hover': { boxShadow: `0 14px 40px -8px ${alpha(palette.cyan, 60)}` },
        },
      },
    },
    MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
    MuiTextField: { defaultProps: { variant: 'outlined', fullWidth: true } },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 14,
          background: alpha(palette.text, 3),
          '& fieldset': { borderColor: palette.border },
        },
      },
    },
  },
});

export default theme;
