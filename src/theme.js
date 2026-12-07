import { createTheme } from '@mui/material/styles';

// ScholarX palette — deep midnight base, electric violet primary, cyan + amber accents
export const palette = {
  bg: '#070B1E',
  bgSoft: '#0D1330',
  card: 'rgba(255,255,255,0.04)',
  border: 'rgba(255,255,255,0.09)',
  violet: '#7C5CFF',
  violetLight: '#A794FF',
  cyan: '#22D3EE',
  amber: '#FFB547',
  pink: '#F472B6',
  text: '#EEF0FF',
  muted: '#9AA3C7',
};

export const gradient = `linear-gradient(135deg, ${palette.violet} 0%, ${palette.cyan} 100%)`;
export const gradientText = {
  background: `linear-gradient(90deg, ${palette.violetLight}, ${palette.cyan}, ${palette.amber})`,
  backgroundSize: '200% auto',
  WebkitBackgroundClip: 'text',
  backgroundClip: 'text',
  WebkitTextFillColor: 'transparent',
  animation: 'shine 6s linear infinite',
};

const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: palette.violet, light: palette.violetLight },
    secondary: { main: palette.cyan },
    warning: { main: palette.amber },
    background: { default: palette.bg, paper: palette.bgSoft },
    text: { primary: palette.text, secondary: palette.muted },
  },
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
    MuiButton: {
      styleOverrides: {
        root: { borderRadius: 999, padding: '12px 26px' },
        containedPrimary: {
          background: gradient,
          boxShadow: '0 10px 30px -10px rgba(124,92,255,.7)',
          '&:hover': { boxShadow: '0 14px 40px -8px rgba(34,211,238,.6)' },
        },
      },
    },
    MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
    MuiTextField: { defaultProps: { variant: 'outlined', fullWidth: true } },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 14,
          background: 'rgba(255,255,255,0.03)',
          '& fieldset': { borderColor: palette.border },
        },
      },
    },
  },
});

export default theme;
