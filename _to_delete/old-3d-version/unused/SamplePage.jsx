import { Box, Stack, Typography } from '@mui/material';
import { AnimatePresence } from 'framer-motion';
import * as m from 'framer-motion/m';
import DescriptionRoundedIcon from '@mui/icons-material/DescriptionRounded';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import { alpha, gradient, palette, radius } from '../theme';
import { SAMPLES } from '../data/samples';

// [Title] is italic, but a reference number such as [1] stays as it is
const italics = (text) => text.split(/(\[[^\]\d][^\]]*\])/).map((part) => (/^\[\D/.test(part) ? <em key={part}>{part.slice(1, -1)}</em> : part));

function Highlighted({ text }) {
  const [before, marked, after] = text.split(/[{}]/);
  return (
    <>
      {before}
      <Box
        component={m.mark}
        initial={{ backgroundSize: '0% 100%' }}
        animate={{ backgroundSize: '100% 100%' }}
        transition={{ delay: 0.55, duration: 0.7, ease: 'easeOut' }}
        sx={{ color: 'inherit', fontWeight: 600, backgroundColor: 'transparent', backgroundImage: `linear-gradient(${palette.mark}, ${palette.mark})`, backgroundRepeat: 'no-repeat', borderRadius: '3px', px: '2px', mx: '-2px' }}
      >
        {marked}
      </Box>
      {after}
    </>
  );
}

function PageContent({ sample, children }) {
  return (
    <>
      <Stack direction="row" spacing={1.4} sx={{ alignItems: 'center', pb: 2, mb: 2.4, borderBottom: `1px solid ${palette.border}` }}>
        <Box sx={{ width: 40, height: 40, flexShrink: 0, borderRadius: radius.small, background: gradient, display: 'grid', placeItems: 'center' }}>
          <DescriptionRoundedIcon sx={{ fontSize: 21, color: '#fff' }} />
        </Box>
        <Box>
          <Typography sx={{ fontWeight: 700, fontSize: 15 }}>{sample.file}</Typography>
          <Typography color="textSecondary" sx={{ fontSize: 13 }}>Sample page. {sample.meta}</Typography>
        </Box>
      </Stack>
      <Typography sx={{ fontFamily: '"Bricolage Grotesque"', fontWeight: 700, fontSize: { xs: 20, sm: 23 }, lineHeight: 1.2, mb: 1.5 }}>{sample.title}</Typography>
      <Typography sx={{ fontSize: 15.5, lineHeight: 1.7 }}>{children}</Typography>
      <Typography sx={{ fontWeight: 700, fontSize: 14, mt: 2.2, mb: 0.6 }}>{sample.list}</Typography>
      <Typography color="textSecondary" sx={{ fontSize: 14, lineHeight: 1.55, pl: '1.5em', textIndent: '-1.5em' }}>{italics(sample.source)}</Typography>
    </>
  );
}

// Flat version of the hero page, shown where 3D can't run
export default function SamplePage({ sample }) {
  return (
    <Box aria-hidden sx={{ position: 'relative', pb: 4 }}>
      {/* pages underneath */}
      {[[3.5, 0.55], [-2.5, 0.8]].map(([r, o]) => (
        <Box key={r} sx={{ position: 'absolute', inset: '0 0 32px 0', borderRadius: radius.panel, background: palette.bgSoft, border: `1px solid ${palette.border}`, transform: `rotate(${r}deg)`, opacity: o }} />
      ))}
      <Box sx={{ position: 'relative', borderRadius: radius.panel, background: palette.bgSoft, border: `1px solid ${palette.border}`, boxShadow: `0 40px 70px -40px ${alpha(palette.violet, 60)}`, p: { xs: 2.5, sm: 3.5 }, pb: { xs: 4.5, sm: 5 }, display: 'grid' }}>
        {/* Every page sits invisibly in the same cell, so the tallest one sets the height and nothing below ever moves */}
        {SAMPLES.map((s) => (
          <Box key={s.word} sx={{ gridArea: '1 / 1', visibility: 'hidden' }}><PageContent sample={s}><Box component="span" sx={{ fontWeight: 600 }}>{s.body.replace(/[{}]/g, '')}</Box></PageContent></Box>
        ))}
        <Box sx={{ gridArea: '1 / 1' }}>
          <AnimatePresence mode="wait" initial={false}>
            <m.div key={sample.word} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3 }}>
              <PageContent sample={sample}><Highlighted text={sample.body} /></PageContent>
            </m.div>
          </AnimatePresence>
        </Box>
        {/* margin note */}
        <AnimatePresence mode="wait" initial={false}>
          <Box
            key={sample.word}
            component={m.div}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1, transition: { delay: 0.9, duration: 0.3 } }}
            exit={{ opacity: 0, transition: { duration: 0.2 } }}
            sx={{ position: 'absolute', right: { xs: -10, sm: -14 }, bottom: -22, display: 'flex', alignItems: 'center', gap: 1, px: 2, py: 1.3, borderRadius: radius.tile, background: palette.fill, color: '#fff', boxShadow: `0 16px 30px -14px ${palette.floatShadow}` }}
          >
            <CheckRoundedIcon sx={{ fontSize: 19 }} />
            <Typography component="span" sx={{ fontSize: 14, fontWeight: 700 }}>{sample.note}</Typography>
          </Box>
        </AnimatePresence>
      </Box>
    </Box>
  );
}
