import { Box, Container, Typography } from '@mui/material';
import { Section, SectionHeader, front } from './common';
import { palette } from '../theme';
import { REVIEWS } from '../data/reviews';

export default function Reviews() {
  if (!REVIEWS.length) return null;
  return (
    <Section id="reviews" sx={{ pt: { xs: 6, md: 9 }, pb: { xs: 2, md: 4 } }}>
      <Container maxWidth="xl" sx={{ ...front, maxWidth: { xl: 1320 } }}>
        <SectionHeader title="What students say" />
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: `repeat(${Math.min(REVIEWS.length, 3)}, 1fr)` }, gap: { xs: 4, md: 5 } }}>
          {REVIEWS.map((r) => (
            <Box component="figure" key={r.quote} sx={{ m: 0, pt: 2.5, borderTop: `2px solid ${palette.text}` }}>
              <Typography component="blockquote" sx={{ m: 0, fontSize: 18, lineHeight: 1.6 }}>“{r.quote}”</Typography>
              <Typography component="figcaption" color="textSecondary" sx={{ mt: 2 }}><Box component="strong" sx={{ color: 'text.primary' }}>{r.name}</Box><br />{r.detail}</Typography>
            </Box>
          ))}
        </Box>
      </Container>
    </Section>
  );
}
