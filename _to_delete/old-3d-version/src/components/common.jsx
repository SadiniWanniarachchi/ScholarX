import { Box, Typography } from '@mui/material';
import * as m from 'framer-motion/m';
import { palette, radius } from '../theme';

/* A full-width band of colour. The background, the 3D canvas and the text are three layers:
   background (z 0) → canvas (z 1, see three/Stage.jsx) → content (z 2). Keep z-index off the section itself. */
const TONES = {
  page: [palette.bg, 'text.primary'],
  deep: [palette.heroBg, '#FFFFFF'],
  tint: [palette.tint, 'text.primary'],
  ink: [palette.bandBg, palette.bandText],
};
export function Section({ tone = 'page', children, sx, ...rest }) {
  const [background, color] = TONES[tone];
  return (
    <Box component="section" data-tone={tone === 'deep' || tone === 'ink' ? 'deep' : undefined} sx={{ position: 'relative', color, ...sx }} {...rest}>
      <Box aria-hidden sx={{ position: 'absolute', inset: 0, background, zIndex: 0 }} />
      {children}
    </Box>
  );
}

// Text sits above the 3D canvas
export const front = { position: 'relative', zIndex: 2 };
export const onDeep = 'rgba(255,255,255,0.86)';

// Gentle one-time entrance. Used once per section, not on every element.
export function Reveal({ children, delay = 0, ...rest }) {
  return (
    <Box
      component={m.div}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
      {...rest}
    >
      {children}
    </Box>
  );
}

export const bigTitle = { fontSize: 'clamp(36px, 5.6vw, 76px)', lineHeight: 0.98 };

export function SectionHeader({ title, subtitle, sx, muted = 'text.secondary' }) {
  return (
    <Box sx={{ mb: { xs: 4.5, md: 6 }, maxWidth: 860, ...sx }}>
      <Typography variant="h2" sx={bigTitle}>{title}</Typography>
      {subtitle && (
        <Typography sx={{ mt: 2.2, fontSize: { xs: 16.5, md: 19 }, lineHeight: 1.6, maxWidth: 600, color: muted }}>
          {subtitle}
        </Typography>
      )}
    </Box>
  );
}

export const glass = {
  background: palette.card,
  border: `1px solid ${palette.border}`,
  boxShadow: palette.cardShadow,
  borderRadius: radius.panel,
};
