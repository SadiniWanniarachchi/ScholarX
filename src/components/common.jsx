import { Box, Typography, Chip } from '@mui/material';
import { motion } from 'framer-motion';
import { alpha, gradientText, palette } from '../theme';

export const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  show: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, delay: Math.min(i * 0.08, 0.4), ease: [0.22, 1, 0.36, 1] },
  }),
};

export function Reveal({ children, i = 0, ...rest }) {
  return (
    <Box
      component={motion.div}
      variants={fadeUp}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.15, margin: '0px 0px -40px 0px' }}
      custom={i}
      {...rest}
    >
      {children}
    </Box>
  );
}

export function SectionHeader({ eyebrow, title, highlight, subtitle, align = 'center' }) {
  return (
    <Reveal sx={{ textAlign: align, mb: { xs: 6, md: 8 }, maxWidth: 760, mx: align === 'center' ? 'auto' : 0 }}>
      <Chip
        label={eyebrow}
        sx={{
          mb: 2,
          fontWeight: 700,
          letterSpacing: 1.5,
          fontSize: 12,
          textTransform: 'uppercase',
          color: palette.violetLight,
          background: alpha(palette.violet, 12),
          border: `1px solid ${alpha(palette.violet, 35)}`,
        }}
      />
      <Typography variant="h2" sx={{ fontSize: { xs: 30, sm: 38, md: 50 }, mb: 2, lineHeight: 1.15 }}>
        {title}{' '}
        <Box component="span" sx={gradientText}>
          {highlight}
        </Box>
      </Typography>
      {subtitle && (
        <Typography color="text.secondary" sx={{ fontSize: { xs: 15.5, md: 18 }, lineHeight: 1.7 }}>
          {subtitle}
        </Typography>
      )}
    </Reveal>
  );
}

export const glass = {
  background: palette.card,
  border: `1px solid ${palette.border}`,
  backdropFilter: { xs: 'none', md: 'blur(14px)' },
  boxShadow: palette.cardShadow,
  borderRadius: 5,
};
