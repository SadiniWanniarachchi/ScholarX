import { Box, Button, Typography } from '@mui/material';
import LightbulbIcon from '@mui/icons-material/Lightbulb';
import LightbulbOutlinedIcon from '@mui/icons-material/LightbulbOutlined';
import { Shot, lede } from './common';
import MotionSwitch from './MotionSwitch';
import { setScene, useScene } from '../scene/store';
import { useMotionSwitch } from '../motion';
import { palette } from '../theme';

const lines = ['Your deadline', 'is close. We’re', 'still up.'];

export default function Hero() {
  const lamp = useScene('lamp');
  const status = useScene('status');
  const { motion } = useMotionSwitch();
  return (
    <Shot shot="hero" time={1427} id="top" sx={{ minHeight: { xs: '100svh', md: '100svh' }, pb: { xs: 3, md: 13 } }}>
      <Typography variant="h1" aria-label={lines.join(' ')} sx={{ fontSize: 'clamp(45px, min(7.3vw, 13vh), 128px)', lineHeight: 0.99, mb: { xs: 2, md: 3.2 }, textShadow: '0 2px 40px rgba(0,0,0,.45)' }}>
        {lines.map((l, i) => (
          <Box key={l} aria-hidden component="span" sx={{ display: 'block', overflow: 'hidden', pb: '.12em', mb: '-.12em', whiteSpace: 'nowrap' }}>
            <Box component="span" sx={{ display: 'inline-block', transformOrigin: '0 100%', animation: `rise 1.05s ${0.15 + i * 0.11}s cubic-bezier(.16,1,.3,1) both` }}>{l}</Box>
          </Box>
        ))}
      </Typography>
      <Box sx={{ animation: 'appear 1.1s .75s both' }}>
        <Typography sx={{ ...lede, color: palette.text, mb: { xs: 2.5, md: 4 }, maxWidth: 500 }}>
          Expert help with assignments, research papers and dissertations. Any subject, any level, any country, any hour.
        </Typography>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.4 }}>
          <Button variant="contained" size="large" href="#contact" sx={{ px: 3.4, py: 1.9, fontSize: 17.5 }}>Get a free quote</Button>
          <Button variant="outlined" size="large" href="#services" sx={{ px: 3, py: 1.9, fontSize: 17.5 }}>See what we do</Button>
        </Box>
        <Box sx={{ mt: { xs: 1.5, md: 'min(28px, 2.4vh)' }, ml: -1.5, display: 'flex', flexWrap: 'wrap' }}>
          {motion && status === 'on' && (
            <Button aria-pressed={lamp === 1} onClick={() => setScene({ lamp: lamp ? 0 : 1 })} startIcon={lamp ? <LightbulbIcon sx={{ color: palette.lamp }} /> : <LightbulbOutlinedIcon />} sx={{ color: palette.text, px: 1.5, fontSize: 15 }}>
              {lamp ? 'Switch off the lamp' : 'Switch on the lamp'}
            </Button>
          )}
          <MotionSwitch sx={{ px: 1.5 }} />
        </Box>
      </Box>
    </Shot>
  );
}
