import { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import * as m from 'framer-motion/m';
import { Box, Container, Typography } from '@mui/material';
import BoltRoundedIcon from '@mui/icons-material/BoltRounded';
import LockRoundedIcon from '@mui/icons-material/LockRounded';
import AutorenewRoundedIcon from '@mui/icons-material/AutorenewRounded';
import SupportAgentRoundedIcon from '@mui/icons-material/SupportAgentRounded';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import { Section, SectionHeader, Reveal, front } from './common';
import { palette } from '../theme';
import { REFERENCE_STYLES } from '../data/references';

const benefits = [
  [BoltRoundedIcon, 'Urgent deadlines? Covered.', 'Tight timeline? Tell us. We’ll be upfront about what’s realistic and prioritise your work.'],
  [LockRoundedIcon, 'Strictly confidential', 'Your identity, files and conversations stay private. We never share or resell your work.'],
  [AutorenewRoundedIcon, 'Free revisions', 'Not quite right? We revise until it matches your original brief.'],
  [SupportAgentRoundedIcon, 'Real humans, 24/7', 'Talk directly with our team on WhatsApp or email, in any timezone.'],
];

const levels = [
  ['Undergraduate', ['Diploma and HND', 'Bachelor’s coursework', 'Final-year projects']],
  ['Postgraduate', ['Master’s and MBA', 'PhD research support', 'Journal-style papers']],
  ['Professional', ['Certifications (CIM, CIPD, ACCA…)', 'Business reports', 'Research proposals']],
];

// "&1&" stands for "[1]", because square brackets mark italics
const Entry = ({ text }) => text.split(/[[\]]/).map((part, i) => (i % 2 ? <em key={part}>{part}</em> : part.replace('&1&', '[1]')));

const PAPER = '#FFFDF4';
const RED = '#C2303A';

// A library catalogue drawer: pull a tab and that card turns up with the same book in that style
function ReferenceDemo() {
  const [style, setStyle] = useState(REFERENCE_STYLES[0]);
  return (
    <Box>
      <Typography variant="h3" sx={{ fontSize: { xs: 27, md: 36 }, lineHeight: 1.05, mb: 1.4 }}>100% original, properly referenced</Typography>
      <Typography color="textSecondary" sx={{ lineHeight: 1.6, fontSize: 17, mb: 3, maxWidth: 560 }}>
        Written from scratch, checked for plagiarism and AI-generated text, and referenced the way your university asks. Pull a card to see your style.
      </Typography>
      <Box role="group" aria-label="Referencing style" sx={{ display: 'flex', flexWrap: 'wrap', columnGap: '4px', rowGap: 0, px: { xs: 1, sm: 2 }, position: 'relative', zIndex: 1 }}>
        {REFERENCE_STYLES.map((r) => {
          const on = r.name === style.name;
          return (
            <Box
              key={r.name}
              component="button"
              type="button"
              aria-pressed={on}
              onClick={() => setStyle(r)}
              sx={{ font: 'inherit', fontSize: 15, fontWeight: 700, px: 1.6, minHeight: 44, borderRadius: '10px 10px 0 0', border: 0, cursor: 'pointer', background: on ? PAPER : '#DDD6C1', color: on ? RED : '#3B3524', transform: on ? 'none' : 'translateY(5px)', transition: 'transform .2s, background-color .2s', '&:hover': { transform: 'none', background: on ? PAPER : '#EBE5D3' } }}
            >
              {r.name}
            </Box>
          );
        })}
      </Box>
      <Box sx={{ perspective: '1300px', position: 'relative' }}>
        {[14, 7].map((y) => <Box key={y} aria-hidden sx={{ position: 'absolute', inset: 0, transform: `translate(${y / 2}px, ${y}px)`, background: y === 14 ? '#D8D1BC' : '#EDE7D6', borderRadius: '10px', boxShadow: '0 18px 40px -22px rgba(11,20,55,.6)' }} />)}
        <Box aria-live="polite" sx={{ position: 'relative', minHeight: { xs: 292, sm: 250 } }}>
          <AnimatePresence mode="popLayout" initial={false}>
            <Box
              key={style.name}
              component={m.div}
              initial={{ rotateX: -100, y: 30 }}
              animate={{ rotateX: 0, y: 0, transition: { type: 'spring', stiffness: 170, damping: 17 } }}
              exit={{ rotateX: 82, opacity: 0, transition: { duration: 0.24 } }}
              sx={{
                position: 'absolute', inset: 0, transformOrigin: '50% 100%', backfaceVisibility: 'hidden', borderRadius: '10px', color: '#1B1B1B', p: { xs: 2.5, sm: 3.5 }, pt: { xs: 5.5, sm: 6 },
                backgroundColor: PAPER, backgroundImage: `linear-gradient(${RED}, ${RED}), repeating-linear-gradient(transparent 0 29px, rgba(37,99,235,.17) 29px 30px)`, backgroundSize: '100% 2px, 100% 100%', backgroundPosition: '0 34px, 0 36px', backgroundRepeat: 'no-repeat',
              }}
            >
              <Typography sx={{ position: 'absolute', top: 8, left: { xs: 20, sm: 28 }, fontFamily: '"Courier New", monospace', fontWeight: 700, fontSize: 15, color: RED }}>{style.full}</Typography>
              <Typography sx={{ fontFamily: '"Courier New", monospace', fontWeight: 600, fontSize: { xs: 16.5, sm: 19 }, lineHeight: '30px', pl: '1.8em', textIndent: '-1.8em' }}><Entry text={style.entry} /></Typography>
              <Typography sx={{ mt: '15px', fontFamily: '"Courier New", monospace', fontSize: 16, lineHeight: '30px' }}>In the text: {style.inText}</Typography>
              <Box aria-hidden sx={{ position: 'absolute', bottom: 14, left: '50%', ml: '-9px', width: 18, height: 18, borderRadius: '50%', background: '#B9B19A', boxShadow: 'inset 0 2px 4px rgba(0,0,0,.4)' }} />
            </Box>
          </AnimatePresence>
        </Box>
      </Box>
    </Box>
  );
}

export default function WhyUs() {
  return (
    <Section id="why" sx={{ py: { xs: 9, md: 15 } }}>
      <Container maxWidth="xl" sx={{ ...front, maxWidth: { xl: 1320 } }}>
        <SectionHeader title="Built on quality, trust and speed" subtitle="Everything you need from an academic partner, and nothing you don’t." />
        <Reveal sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0,1fr)', md: 'minmax(0,1.25fr) minmax(0,1fr)' }, gap: { xs: 5, md: 7 }, alignItems: 'stretch' }}>
          <ReferenceDemo />
          <Box sx={{ display: 'grid', gap: 3.5, alignContent: 'space-between', py: { md: 2 } }}>
            {benefits.map(([Icon, title, desc]) => (
              <Box key={title} sx={{ display: 'grid', gridTemplateColumns: '48px 1fr', columnGap: 2.2 }}>
                <Box sx={{ width: 48, height: 48, borderRadius: '50%', display: 'grid', placeItems: 'center', border: `2px solid ${palette.text}` }}><Icon /></Box>
                <Box>
                  <Typography variant="h3" sx={{ fontSize: 20, mb: 0.6 }}>{title}</Typography>
                  <Typography color="textSecondary" sx={{ lineHeight: 1.65 }}>{desc}</Typography>
                </Box>
              </Box>
            ))}
          </Box>
        </Reveal>

        {/* Academic levels */}
        <Box sx={{ mt: { xs: 7, md: 10 }, display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' }, borderTop: `2px solid ${palette.text}` }}>
          {levels.map(([title, items], i) => (
            <Box key={title} sx={{ py: { xs: 3, md: 4 }, pl: { md: i ? 4 : 0 }, borderLeft: { md: i ? `1px solid ${palette.border}` : 0 }, borderTop: { xs: i ? `1px solid ${palette.border}` : 0, md: 0 } }}>
              <Typography variant="h3" sx={{ fontSize: { xs: 22, md: 25 }, mb: 2 }}>{title}</Typography>
              <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0, display: 'grid', gap: 1.1 }}>
                {items.map((it) => (
                  <Box component="li" key={it} sx={{ display: 'flex', gap: 1.2, alignItems: 'center' }}>
                    <CheckRoundedIcon sx={{ fontSize: 20, color: palette.violet }} />
                    <Typography component="span" color="textSecondary">{it}</Typography>
                  </Box>
                ))}
              </Box>
            </Box>
          ))}
        </Box>

        <Typography component="blockquote" sx={{ m: 0, mt: { xs: 5, md: 8 }, fontFamily: '"Bricolage Grotesque"', fontSize: 'clamp(27px, 4.4vw, 58px)', letterSpacing: '-0.03em', lineHeight: 1.08, fontWeight: 700, maxWidth: 1100, textWrap: 'balance' }}>
          Our promise is simple: careful research, honest communication and work you can learn from.
        </Typography>
      </Container>
    </Section>
  );
}
