import { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import * as m from 'framer-motion/m';
import { Box, Typography } from '@mui/material';
import { PORTRAIT, SIDEWAYS, Shot, Title, Walk, bigTitle, lede, tall, useSwipeRow } from './common';
import { Words } from './Words';
import { display, palette } from '../theme';
import { REFERENCE_STYLES } from '../data/references';

const benefits = [
  ['Urgent deadlines? Covered.', 'Tight timeline? Tell us. We’ll be upfront about what’s realistic and prioritise your work.'],
  ['Strictly confidential', 'Your identity, files and conversations stay private. We never share or resell your work.'],
  ['Free revisions', 'Not quite right? We revise until it matches your original brief.'],
  ['Real humans, 24/7', 'Talk directly with our team on WhatsApp or email, in any timezone.'],
];
const levels = [
  ['Undergraduate', 'Diploma and HND, Bachelor’s coursework, final-year projects'],
  ['Postgraduate', 'Master’s and MBA, PhD research support, journal-style papers'],
  ['Professional', 'Certifications (CIM, CIPD, ACCA…), business reports, research proposals'],
];

// "&1&" stands for "[1]", because square brackets mark italics
const Entry = ({ text }) => text.split(/[[\]]/).map((part, i) => (i % 2 ? <em key={part}>{part}</em> : part.replace('&1&', '[1]')));

// A library catalogue drawer: pull a tab and the same book turns up in that style
function ReferenceDemo() {
  const [style, setStyle] = useState(REFERENCE_STYLES[0]);
  const { row, mask, reveal } = useSwipeRow();
  return (
    <Box sx={{ maxWidth: 720 }}>
      <Box role="group" aria-label="Referencing style" {...row} sx={{ [PORTRAIT]: { maskImage: mask }, display: 'flex', columnGap: '3px', px: { xs: 0.8, sm: 1.5 }, position: 'relative', overflowX: 'auto', overflowY: 'clip', overscrollBehaviorX: 'contain', scrollbarWidth: 'none', '&::-webkit-scrollbar': { display: 'none' }, pt: '4px', mt: '-4px' }}>
        {REFERENCE_STYLES.map((r) => {
          const on = r.name === style.name;
          return (
            <Box key={r.name} component="button" type="button" aria-pressed={on} onClick={(e) => { setStyle(r); reveal(e.currentTarget); }} sx={{ font: 'inherit', fontSize: 15, fontWeight: 650, px: { xs: 1.35, sm: 1.7 }, flexShrink: 0, minHeight: 44, borderRadius: '6px 6px 0 0', border: 0, cursor: 'pointer', background: on ? '#F4EAD6' : '#C9B48C', color: '#22160C', transform: on ? 'none' : 'translateY(6px)', transition: 'transform .25s, background-color .2s', '&:hover': { transform: 'none', background: on ? '#F4EAD6' : '#DCC9A4' } }}>{r.name}</Box>
          );
        })}
      </Box>
      <Box sx={{ perspective: '1400px', position: 'relative' }}>
        {[12, 6].map((y) => <Box key={y} aria-hidden sx={{ position: 'absolute', inset: 0, transform: `translate(${y / 2}px, ${y}px)`, background: y === 12 ? '#A8936C' : '#CDBB97', borderRadius: '4px', boxShadow: '0 30px 60px -20px rgba(0,0,0,.8)' }} />)}
        <Box aria-live="polite" sx={{ position: 'relative', minHeight: { xs: 246, sm: 244 } }}>
          <AnimatePresence mode="popLayout" initial={false}>
            <Box
              key={style.name} component={m.div}
              initial={{ rotateX: -96, y: 34 }} animate={{ rotateX: 0, y: 0, transition: { type: 'spring', stiffness: 160, damping: 18 } }} exit={{ rotateX: 80, opacity: 0, transition: { duration: 0.22 } }}
              sx={{ position: 'absolute', inset: 0, transformOrigin: '50% 100%', backfaceVisibility: 'hidden', borderRadius: '4px', color: '#22160C', p: { xs: 2.5, sm: 3.5 }, pt: { xs: 5.8, sm: 6.2 }, background: 'linear-gradient(#A3221C, #A3221C) 0 38px / 100% 1.5px no-repeat, repeating-linear-gradient(transparent 0 31px, rgba(40,70,120,.16) 31px 32px) 0 39px, radial-gradient(120% 140% at 80% 0%, #FBF3E2, #EFE2C8)' }}
            >
              <Typography sx={{ position: 'absolute', top: 9, left: { xs: 20, sm: 28 }, fontWeight: 650, fontSize: 15.5, color: '#A3221C' }}>{style.full}</Typography>
              <Typography sx={{ fontFamily: '"EB Garamond", Georgia, serif', fontWeight: 500, fontSize: { xs: 20, sm: 24 }, lineHeight: '32px', pl: '1.6em', textIndent: '-1.6em' }}><Entry text={style.entry} /></Typography>
              <Typography sx={{ mt: '16px', fontFamily: '"EB Garamond", Georgia, serif', fontSize: { xs: 18, sm: 20 }, lineHeight: '32px', color: '#574634' }}>In the text: {style.inText}</Typography>
            </Box>
          </AnimatePresence>
        </Box>
      </Box>
    </Box>
  );
}

export default function WhyUs() {
  return (
    <Box id="why">
      <Shot shot="shelfA" time={1708} dim={0.36}>
        <Title>What you can count on</Title>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, columnGap: { sm: 5, md: 9 }, rowGap: { xs: 2.5, md: 5 }, maxWidth: 1040, [PORTRAIT]: { gridTemplateColumns: '1fr', rowGap: 1.8 } }}>
          {benefits.map(([title, text]) => (
            <Box key={title} sx={{ borderTop: `1px solid ${palette.lamp}`, pt: { xs: 1.4, md: 2 } }}>
              <Typography variant="h3" sx={{ fontSize: { xs: 23, md: 31 }, mb: { xs: 0.6, md: 1 } }}>{title}</Typography>
              <Typography sx={{ color: palette.text, fontSize: { xs: 16.5, md: 18 }, lineHeight: 1.55 }}>{text}</Typography>
            </Box>
          ))}
        </Box>
      </Shot>
      <Walk h={50} />
      <Shot shot="shelfB" time={1730} dim={0.34} inner={{ [PORTRAIT]: { pt: tall(22) } }}>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0,1fr)', lg: 'minmax(0,1.25fr) minmax(0,1fr)' }, gap: { xs: 6, lg: 10 }, [PORTRAIT]: { gap: 4.5 }, alignItems: 'end' }}>
          <Box>
            <Typography variant="h2" sx={{ ...bigTitle, fontSize: 'clamp(36px, min(4.6vw, 8.2vh), 74px)', mb: 2.2, [PORTRAIT]: { fontSize: 'clamp(34px, 9.8vw, 56px)' }, [SIDEWAYS]: { fontSize: 30 } }}><Words>100% original, properly referenced</Words></Typography>
            <Typography sx={{ ...lede, color: palette.text, maxWidth: 620, mb: 'min(28px, 3vh)' }}>Written from scratch, checked for plagiarism and AI-generated text, and referenced the way your university asks. Pull a card to see your style.</Typography>
            <ReferenceDemo />
          </Box>
          <Box component="dl" sx={{ m: 0 }}>
            {levels.map(([title, text]) => (
              <Box key={title} sx={{ borderTop: `1px solid ${palette.border}`, py: 2.4, [PORTRAIT]: { display: 'grid', gridTemplateColumns: '128px 1fr', columnGap: 1.5, alignItems: 'baseline', py: 1.1, '& dt': { fontSize: 18, m: 0 }, '& dd': { fontSize: 15.5, lineHeight: 1.4 } } }}>
                <Typography component="dt" sx={{ fontFamily: display, fontSize: { xs: 26, md: 32 }, lineHeight: 1.15, mb: 0.6 }}>{title}</Typography>
                <Typography component="dd" sx={{ m: 0, color: palette.text, fontSize: 17, lineHeight: 1.5 }}>{text}</Typography>
              </Box>
            ))}
          </Box>
        </Box>
      </Shot>
    </Box>
  );
}
