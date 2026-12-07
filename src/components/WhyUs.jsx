import { Box, Container, Grid, Typography, Stack } from '@mui/material';
import { motion } from 'framer-motion';
import ShieldRoundedIcon from '@mui/icons-material/ShieldRounded';
import BoltRoundedIcon from '@mui/icons-material/BoltRounded';
import LockRoundedIcon from '@mui/icons-material/LockRounded';
import AutorenewRoundedIcon from '@mui/icons-material/AutorenewRounded';
import SupportAgentRoundedIcon from '@mui/icons-material/SupportAgentRounded';
import FormatQuoteRoundedIcon from '@mui/icons-material/FormatQuoteRounded';
import SchoolRoundedIcon from '@mui/icons-material/SchoolRounded';
import WorkspacePremiumRoundedIcon from '@mui/icons-material/WorkspacePremiumRounded';
import BusinessCenterRoundedIcon from '@mui/icons-material/BusinessCenterRounded';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import { SectionHeader, Reveal, glass } from './common';
import { alpha, gradient, iconTile, palette } from '../theme';

function Tile({ icon, title, desc, color, children, sx, i }) {
  return (
    <Reveal i={i} sx={{ height: '100%' }}>
      <Box component={motion.div} whileHover={{ scale: 1.02 }} sx={{ ...glass, p: { xs: 3, md: 4 }, height: '100%', position: 'relative', overflow: 'hidden', ...sx }}>
        <Box sx={{ position: 'absolute', width: 180, height: 180, borderRadius: '50%', background: color, filter: 'blur(90px)', opacity: palette.tileGlow, top: -60, right: -60 }} />
        <Box sx={{ position: 'relative' }}>
          <Box sx={{ ...iconTile(color), width: 54, height: 54, borderRadius: 3.5, display: 'grid', placeItems: 'center', mb: 2.5, '& svg': { fontSize: 28 } }}>{icon}</Box>
          <Typography variant="h5" sx={{ mb: 1 }}>{title}</Typography>
          <Typography color="text.secondary" sx={{ lineHeight: 1.7 }}>{desc}</Typography>
          {children}
        </Box>
      </Box>
    </Reveal>
  );
}

const levels = [
  { icon: <SchoolRoundedIcon />, title: 'Undergraduate', items: ['Diploma & HND', 'Bachelor’s coursework', 'Final-year projects'] },
  { icon: <WorkspacePremiumRoundedIcon />, title: 'Postgraduate', items: ['Master’s & MBA', 'PhD research support', 'Journal-style papers'] },
  { icon: <BusinessCenterRoundedIcon />, title: 'Professional', items: ['Certifications (CIM, CIPD, ACCA…)', 'Business reports', 'Research proposals'] },
];

export default function WhyUs() {
  return (
    <Box id="why" sx={{ py: { xs: 8, md: 14 }, position: 'relative' }}>
      <Container maxWidth="lg">
        <SectionHeader eyebrow="Why ScholarX" title="Built on quality," highlight="trust & speed" subtitle="Everything you need from an academic partner — and nothing you don’t." />

        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 7 }}>
            <Tile i={0} icon={<ShieldRoundedIcon />} color={palette.violet} title="100% original, properly referenced" desc="Every piece is written from scratch, checked for plagiarism and AI-generated text, and referenced in your required style — APA, Harvard, MLA, IEEE, Chicago or OSCOLA.">
              <Stack direction="row" sx={{ gap: 1, flexWrap: 'wrap', mt: 3 }}>
                {['APA', 'Harvard', 'MLA', 'IEEE', 'Chicago', 'OSCOLA', 'Vancouver'].map((r) => (
                  <Box key={r} sx={{ px: 1.6, py: 0.5, borderRadius: 999, fontSize: 13, fontWeight: 600, border: `1px solid ${palette.border}`, background: alpha(palette.violet, 10) }}>{r}</Box>
                ))}
              </Stack>
            </Tile>
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 5 }}>
            <Tile i={1} icon={<BoltRoundedIcon />} color={palette.amber} title="Urgent deadlines? Covered." desc="Tight timeline? Tell us. We’ll be upfront about what’s realistic and prioritise your work." />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Tile i={2} icon={<LockRoundedIcon />} color={palette.cyan} title="Strictly confidential" desc="Your identity, files and conversations stay private. We never share or resell your work." />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Tile i={3} icon={<AutorenewRoundedIcon />} color={palette.green} title="Free revisions" desc="Not quite right? We revise until it matches your original brief." />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Tile i={4} icon={<SupportAgentRoundedIcon />} color={palette.pink} title="Real humans, 24/7" desc="Talk directly with our team on WhatsApp or email, in any timezone." />
          </Grid>
        </Grid>

        {/* Academic levels */}
        <Grid container spacing={3} sx={{ mt: 3 }}>
          {levels.map((l, i) => (
            <Grid key={l.title} size={{ xs: 12, md: 4 }}>
              <Reveal i={i} sx={{ height: '100%' }}>
                <Box sx={{ p: '1px', borderRadius: 5, background: i === 1 ? gradient : palette.border, height: '100%' }}>
                  <Box sx={{ p: { xs: 3, md: 4 }, borderRadius: 5, background: palette.bgSoft, height: '100%' }}>
                    <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', mb: 2.5 }}>
                      <Box sx={{ width: 44, height: 44, borderRadius: 3, display: 'grid', placeItems: 'center', background: gradient }}>{l.icon}</Box>
                      <Typography variant="h5">{l.title}</Typography>
                    </Stack>
                    {l.items.map((it) => (
                      <Stack key={it} direction="row" spacing={1.2} sx={{ alignItems: 'center', mb: 1.2 }}>
                        <CheckCircleRoundedIcon sx={{ fontSize: 18, color: palette.cyan }} />
                        <Typography color="text.secondary">{it}</Typography>
                      </Stack>
                    ))}
                  </Box>
                </Box>
              </Reveal>
            </Grid>
          ))}
        </Grid>

        <Reveal sx={{ mt: 8, textAlign: 'center', maxWidth: 760, mx: 'auto' }}>
          <FormatQuoteRoundedIcon sx={{ fontSize: 48, color: palette.violet, opacity: 0.6 }} />
          <Typography sx={{ fontFamily: '"Space Grotesk"', fontSize: { xs: 22, md: 28 }, lineHeight: 1.5, fontWeight: 500 }}>
            Our promise is simple: careful research, honest communication and work you can learn from.
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 2 }}>— The ScholarX Team</Typography>
        </Reveal>
      </Container>
    </Box>
  );
}
