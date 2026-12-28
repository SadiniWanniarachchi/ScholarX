import { Box, Typography } from '@mui/material';
import { Title, wide } from './common';
import { palette } from '../theme';
import { REVIEWS } from '../data/reviews';

export default function Reviews() {
  if (!REVIEWS.length) return null;
  return (
    <Box component="section" id="reviews" sx={{ py: 14 }}>
      <Box sx={wide}>
        <Title>What students say</Title>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: `repeat(${Math.min(REVIEWS.length, 3)}, 1fr)` }, gap: 4 }}>
          {REVIEWS.map((r) => (
            <Box component="figure" key={r.quote} sx={{ m: 0, p: 3.5, background: palette.panel, borderTop: `1px solid ${palette.lamp}` }}>
              <Typography component="blockquote" sx={{ m: 0, fontSize: 19, lineHeight: 1.55 }}>“{r.quote}”</Typography>
              <Typography component="figcaption" sx={{ mt: 2, color: palette.muted }}><Box component="strong" sx={{ color: palette.text }}>{r.name}</Box><br />{r.detail}</Typography>
            </Box>
          ))}
        </Box>
      </Box>
    </Box>
  );
}
