import { Box, Typography } from '@mui/material';
import { useMotionSwitch } from '../motion';

const subjects = [
  'Business & Management', 'Computer Science', 'Nursing & Healthcare', 'Engineering', 'Law', 'Psychology',
  'Economics', 'Marketing', 'Finance & Accounting', 'Education', 'Biology', 'Data Science', 'Sociology',
  'Information Technology', 'Literature', 'Public Health', 'Architecture', 'Hospitality & Tourism',
];

// A strip of paper laid across the join between two sections
export default function Marquee() {
  const { motion } = useMotionSwitch();
  const row = (copy) => (
    <Box
      key={copy}
      component="ul"
      aria-hidden={copy === 1}
      sx={{
        display: 'flex', flexWrap: motion ? 'nowrap' : 'wrap', justifyContent: 'center', rowGap: 0.5, listStyle: 'none', p: 0, m: 0, flexShrink: motion ? 0 : 1,
        animation: 'marquee 70s linear infinite',
      }}
    >
      {subjects.map((s) => (
        <Typography component="li" key={s} sx={{ px: { xs: 1.6, md: 2.6 }, whiteSpace: 'nowrap', fontFamily: '"Bricolage Grotesque"', fontWeight: 700, letterSpacing: '-0.02em', fontSize: motion ? { xs: 22, md: 32 } : { xs: 18, md: 22 }, color: '#0B1437' }}>{s}</Typography>
      ))}
    </Box>
  );
  return (
    <Box component="section" aria-label="Subjects we cover" sx={{ position: 'relative', zIndex: 3, height: motion ? { xs: 56, md: 76 } : 'auto', my: motion ? { xs: -3.5, md: -4.75 } : 0 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', overflow: 'hidden', height: '100%', py: motion ? 0 : 2, background: '#FFFCF2', boxShadow: '0 18px 40px -18px rgba(5,10,50,0.55)', width: motion ? '104vw' : 'auto', ml: motion ? '-2vw' : 0, transform: motion ? 'rotate(-1.6deg)' : 'none', '&:hover > *': { animationPlayState: 'paused' } }}>
        {motion ? [row(0), row(1)] : row(0)}
      </Box>
    </Box>
  );
}
