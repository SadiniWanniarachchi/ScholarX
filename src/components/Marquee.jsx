import { Box, Typography } from '@mui/material';
import { alpha, palette } from '../theme';

const subjects = [
  'Business & Management', 'Computer Science', 'Nursing & Healthcare', 'Engineering', 'Law', 'Psychology',
  'Economics', 'Marketing', 'Finance & Accounting', 'Education', 'Biology', 'Data Science', 'Sociology',
  'Information Technology', 'Literature', 'Public Health', 'Architecture', 'Hospitality & Tourism',
];

function Row({ items, reverse, speed = 40 }) {
  return (
    <Box sx={{ display: 'flex', overflow: 'hidden', maskImage: 'linear-gradient(90deg, transparent, #000 10%, #000 90%, transparent)' }}>
      {[0, 1].map((k) => (
        <Box
          key={k}
          aria-hidden={k === 1}
          sx={{ display: 'flex', gap: 2, pr: 2, flexShrink: 0, willChange: 'transform', animation: `${reverse ? 'marqueeR' : 'marquee'} ${speed}s linear infinite` }}
        >
          {items.map((s) => (
            <Box key={s} sx={{ px: 3, py: 1.5, borderRadius: 999, whiteSpace: 'nowrap', border: `1px solid ${palette.bandBorder}`, background: palette.bandChip, color: palette.bandText, display: 'flex', alignItems: 'center', gap: 1.2 }}>
              <Box sx={{ width: 6, height: 6, borderRadius: '50%', background: palette.cyan }} />
              <Typography sx={{ fontWeight: 600, fontSize: 15 }}>{s}</Typography>
            </Box>
          ))}
        </Box>
      ))}
    </Box>
  );
}

export default function Marquee() {
  const half = Math.ceil(subjects.length / 2);
  return (
    <Box sx={{ py: 5, display: 'flex', flexDirection: 'column', gap: 2, borderTop: `1px solid ${palette.bandBorder}`, borderBottom: `1px solid ${palette.bandBorder}`, background: palette.bandBg }}>
      <Row items={subjects.slice(0, half)} />
      <Row items={subjects.slice(half)} reverse speed={45} />
    </Box>
  );
}
