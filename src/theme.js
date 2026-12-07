import { createTheme } from '@mui/material/styles';

// ScholarX colour tokens — one set per mode. Components use `palette.*` (CSS variables),
// so switching between light and dark updates the whole site instantly.
const tokens = {
  light: {
    bg: '#F5F7FF', // soft ice-blue page
    bgSoft: '#FFFFFF',
    card: 'rgba(255,255,255,0.78)',
    border: 'rgba(37,99,235,0.12)',
    violet: '#2563EB', // royal blue (primary)
    violetLight: '#4F46E5', // indigo
    cyan: '#0EA5E9', // sky
    amber: '#F59E0B', // warm accent
    pink: '#8B5CF6', // purple
    green: '#10B981', // emerald
    text: '#0B1437', // deep navy
    muted: '#4B5878', // ash blue-grey
    navBg: 'rgba(245,247,255,0.78)',
    cardShadow: '0 1px 2px rgba(11,20,55,0.04), 0 14px 34px -18px rgba(37,99,235,0.28)',
    floatShadow: 'rgba(37,99,235,0.22)',
    blobOpacity: '0.55',
    blob1: '#A5C8FF',
    blob2: '#D3C4FF',
    blob3: '#A8EEFF',
    tileGlow: '0.32',
    iconBgMix: '100%',
    iconFgMix: '0%',
    bandBg: '#0B1437',
    bandText: '#EEF1FF',
    bandMuted: '#A7B2D6',
    bandChip: 'rgba(255,255,255,0.06)',
    bandBorder: 'rgba(255,255,255,0.12)',
    ctaBg: 'linear-gradient(135deg, #2563EB 0%, #6D28D9 100%)',
    ctaText: '#FFFFFF',
    ctaMuted: 'rgba(255,255,255,0.85)',
    ctaHighlight: 'linear-gradient(90deg, #FDE68A, #FFFFFF, #A8EEFF)',
    ctaBtnBg: '#FFFFFF',
    ctaBtnText: '#2563EB',
    ctaRing: 'rgba(255,255,255,0.22)',
    g1: '#2563EB',
    g2: '#7C3AED',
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
    blob1: '#7C5CFF',
    blob2: '#22D3EE',
    blob3: '#F472B6',
    tileGlow: '0.25',
    iconBgMix: '10%',
    iconFgMix: '100%',
    bandBg: 'rgba(124,92,255,0.03)',
    bandText: '#EEF0FF',
    bandMuted: '#9AA3C7',
    bandChip: 'rgba(255,255,255,0.04)',
    bandBorder: 'rgba(255,255,255,0.09)',
    ctaBg: 'linear-gradient(135deg, rgba(124,92,255,0.22), rgba(34,211,238,0.14))',
    ctaText: '#EEF0FF',
    ctaMuted: '#9AA3C7',
    ctaHighlight: 'linear-gradient(90deg, #A794FF, #22D3EE, #FFB547)',
    ctaBtnBg: 'linear-gradient(135deg, #7C5CFF 0%, #22D3EE 100%)',
    ctaBtnText: '#FFFFFF',
    ctaRing: 'rgba(238,240,255,0.12)',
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

// Icon tiles: solid colour + white icon in light mode, soft tint + coloured icon in dark mode
export const iconTile = (color) => ({
  background: `linear-gradient(135deg, color-mix(in srgb, ${color} ${palette.iconBgMix}, transparent), color-mix(in srgb, color-mix(in srgb, ${color} 70%, #ffffff) ${palette.iconBgMix}, transparent))`,
  color: `color-mix(in srgb, ${color} ${palette.iconFgMix}, #ffffff)`,
  boxShadow: `0 10px 22px -10px color-mix(in srgb, ${color} calc(${palette.iconBgMix} * 0.7), transparent)`,
});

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
