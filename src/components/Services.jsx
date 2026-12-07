import { Box, Container, Grid, Typography } from '@mui/material';
import { motion } from 'framer-motion';
import AssignmentRoundedIcon from '@mui/icons-material/AssignmentRounded';
import ScienceRoundedIcon from '@mui/icons-material/ScienceRounded';
import MenuBookRoundedIcon from '@mui/icons-material/MenuBookRounded';
import InsightsRoundedIcon from '@mui/icons-material/InsightsRounded';
import EditNoteRoundedIcon from '@mui/icons-material/EditNoteRounded';
import SlideshowRoundedIcon from '@mui/icons-material/SlideshowRounded';
import ArrowOutwardRoundedIcon from '@mui/icons-material/ArrowOutwardRounded';
import { SectionHeader, Reveal, glass } from './common';
import { alpha, palette } from '../theme';

const services = [
  { icon: <AssignmentRoundedIcon />, title: 'Assignments & Essays', desc: 'Coursework, essays, reports and case studies — structured to your marking rubric and referencing style.', color: palette.violet },
  { icon: <ScienceRoundedIcon />, title: 'Research Papers', desc: 'In-depth literature reviews, methodology design and academic research with credible sources.', color: palette.cyan },
  { icon: <MenuBookRoundedIcon />, title: 'Dissertations & Theses', desc: 'Proposal to final chapter guidance for undergraduate, Master’s and PhD level projects.', color: palette.amber },
  { icon: <InsightsRoundedIcon />, title: 'Data Analysis', desc: 'SPSS, R, Python, Excel and NVivo — quantitative and qualitative analysis with clear interpretation.', color: palette.pink },
  { icon: <EditNoteRoundedIcon />, title: 'Editing & Proofreading', desc: 'Polish grammar, flow, structure and citations so your own work reads at its best.', color: palette.green },
  { icon: <SlideshowRoundedIcon />, title: 'Presentations', desc: 'Professional slide decks, posters and speaker notes that make your research stand out.', color: palette.violetLight },
];

function ServiceCard({ s, i }) {
  return (
    <Reveal i={i} sx={{ height: '100%' }}>
      <Box
        component={motion.div}
        whileHover={{ y: -8 }}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          e.currentTarget.style.setProperty('--x', `${e.clientX - r.left}px`);
          e.currentTarget.style.setProperty('--y', `${e.clientY - r.top}px`);
        }}
        sx={{
          ...glass,
          height: '100%',
          p: { xs: 3, md: 4 },
          position: 'relative',
          overflow: 'hidden',
          cursor: 'default',
          '&::before': {
            content: '""', position: 'absolute', inset: 0, opacity: 0, transition: 'opacity .3s',
            background: `radial-gradient(400px circle at var(--x) var(--y), ${alpha(s.color, 15)}, transparent 40%)`,
          },
          '&:hover::before': { opacity: 1 },
          '&:hover': { borderColor: alpha(s.color, 40) },
          '&:hover .arrow': { transform: 'translate(4px,-4px)', opacity: 1 },
        }}
      >
        <Box sx={{ position: 'relative' }}>
          <Box sx={{ width: 56, height: 56, borderRadius: 3.5, display: 'grid', placeItems: 'center', mb: 3, color: s.color, background: alpha(s.color, 10), border: `1px solid ${alpha(s.color, 25)}`, '& svg': { fontSize: 28 } }}>
            {s.icon}
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 1 }}>
            <Typography variant="h5" sx={{ mb: 1.5, fontSize: 21 }}>{s.title}</Typography>
            <ArrowOutwardRoundedIcon className="arrow" sx={{ color: s.color, opacity: 0.4, transition: 'all .3s' }} />
          </Box>
          <Typography color="text.secondary" sx={{ lineHeight: 1.7 }}>{s.desc}</Typography>
        </Box>
      </Box>
    </Reveal>
  );
}

export default function Services() {
  return (
    <Box id="services" sx={{ py: { xs: 8, md: 14 }, position: 'relative' }}>
      <Container maxWidth="lg">
        <SectionHeader
          eyebrow="What we do"
          title="Academic support for"
          highlight="every stage"
          subtitle="From a first-year essay to a doctoral thesis, our specialists cover the full academic journey across 50+ disciplines."
        />
        <Grid container spacing={3}>
          {services.map((s, i) => (
            <Grid key={s.title} size={{ xs: 12, sm: 6, md: 4 }}>
              <ServiceCard s={s} i={i} />
            </Grid>
          ))}
        </Grid>
      </Container>
    </Box>
  );
}
