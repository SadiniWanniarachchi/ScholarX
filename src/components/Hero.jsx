import { useState } from 'react';
import { Box, Button, IconButton, Typography } from '@mui/material';
import LightbulbIcon from '@mui/icons-material/Lightbulb';
import LightbulbOutlinedIcon from '@mui/icons-material/LightbulbOutlined';
import { PORTRAIT, SIDEWAYS, Shot, lede, tall } from './common';
import PauseRoundedIcon from '@mui/icons-material/PauseRounded';
import PlayArrowRoundedIcon from '@mui/icons-material/PlayArrowRounded';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import MotionSwitch from './MotionSwitch';
import { WA_GREETING, waLink } from '../config';
import { setScene, useScene } from '../scene/store';
import { useMotionSwitch } from '../motion';
import { palette, whatsappGreen } from '../theme';

const onPicture = { width: 58, height: 56, display: 'grid', placeContent: 'center', justifyItems: 'center', gap: '1px', fontFamily: 'inherit', fontSize: 13, fontWeight: 600, lineHeight: 1.1, '&:hover, &:active': { background: 'rgba(60,38,20,.8)' }, borderRadius: '3px', color: palette.text, background: 'rgba(12,8,6,.62)', border: `1px solid ${palette.border}` };
const lines = ['Your deadline', 'is close. We’re', 'still up.'];

export default function Hero() {
  const lamp = useScene('lamp');
  const status = useScene('status');
  const { motion, toggle } = useMotionSwitch();
  const [dark, setDark] = useState(false); // the visitor switched the lamp off, so a finger on the picture is a torch
  const flip = () => { setDark(!!lamp); setScene({ lamp: lamp ? 0 : 1 }); };
  return (
    <Shot shot="hero" time={1427} id="top" sx={{ pb: { xs: 3, md: 13 } }} inner={{ [PORTRAIT]: { pb: 'calc(18px + env(safe-area-inset-bottom, 0px))' } }}>
      {/* Phones: the two switches sit on the picture, out of the way of the words */}
      <Box sx={{ display: 'none', [PORTRAIT]: { display: 'block' } }}>
        {motion && dark && lamp === 0 && <Box sx={{ position: 'absolute', inset: '62px 0 auto', height: tall(42), touchAction: 'none' }} />}
        <Box sx={{ position: 'absolute', top: 74, right: 16, display: 'grid', gap: 1, justifyItems: 'end' }}>
          <IconButton onClick={toggle} aria-label={motion ? 'Pause motion' : 'Turn on 3D motion'} sx={onPicture}>{motion ? <PauseRoundedIcon /> : <PlayArrowRoundedIcon />}{motion ? 'Pause' : '3D'}</IconButton>
          {motion && status === 'on' && <IconButton aria-pressed={lamp === 1} aria-label="Desk lamp" onClick={flip} sx={onPicture}>{lamp ? <LightbulbIcon sx={{ color: palette.lamp }} /> : <LightbulbOutlinedIcon />}Lamp</IconButton>}
        </Box>
        {motion && dark && lamp === 0 && <Typography role="status" sx={{ position: 'absolute', top: 74, left: 20, right: 90, fontSize: 16, lineHeight: 1.4, textShadow: '0 1px 8px #000' }}>Drag your finger over the picture to shine a torch.</Typography>}
      </Box>
      <Typography variant="h1" aria-label={lines.join(' ')} sx={{ fontSize: 'clamp(45px, min(7.3vw, 13vh), 128px)', lineHeight: 0.99, [PORTRAIT]: { fontSize: `clamp(42px, min(14.5vw, ${tall(8.1)}), 92px)`, lineHeight: 0.95, color: 'color-mix(in srgb, #A6967F, #FDF3E1 calc(var(--lit, 1) * 100%))', textShadow: 'none' }, [SIDEWAYS]: { fontSize: 'clamp(34px, 11vh, 52px)' }, mb: { xs: 2, md: 3.2 }, textShadow: '0 2px 40px rgba(0,0,0,.45)' }}>
        {lines.map((l, i) => (
          <Box key={l} aria-hidden component="span" sx={{ display: 'block', overflow: 'hidden', pb: '.12em', mb: '-.12em', whiteSpace: 'nowrap' }}>
            <Box component="span" sx={{ display: 'inline-block', transformOrigin: '0 100%', animation: `rise 1.05s ${0.15 + i * 0.11}s cubic-bezier(.16,1,.3,1) both` }}>{l}</Box>
          </Box>
        ))}
      </Typography>
      <Box sx={{ animation: 'appear 1.1s .75s both' }}>
        <Typography sx={{ ...lede, color: palette.text, mb: { xs: 2.2, md: 4 }, maxWidth: 500, [SIDEWAYS]: { fontSize: 16, mb: 1.6 } }}>
          Expert help with assignments, research papers and dissertations. Any subject, any level, any country, any hour.
        </Typography>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.4 }}>
          <Button data-hero-action variant="contained" size="large" href="#contact" sx={{ px: 3.4, py: 1.9, fontSize: 17.5, [PORTRAIT]: { flex: '1 1 55%', px: 1, height: 56 }, [SIDEWAYS]: { py: 1.3 } }}>Get a free quote</Button>
          <Button href={waLink(WA_GREETING)} target="_blank" rel="noopener" aria-label="Chat with us on WhatsApp" startIcon={<WhatsAppIcon />} sx={{ display: 'none', [PORTRAIT]: { display: 'inline-flex', flex: '1 1 32%', px: 0.5, height: 56, fontSize: 'min(16.5px, 4.3vw)', '& .MuiButton-startIcon': { mr: 0.7 }, color: '#fff', background: whatsappGreen, '&:hover': { background: '#0A6B36' } } }}>WhatsApp</Button>
          <Button variant="outlined" size="large" href="#services" sx={{ px: 3, py: 1.9, fontSize: 17.5, [PORTRAIT]: { display: 'none' }, [SIDEWAYS]: { py: 1.3 } }}>See what we do</Button>
        </Box>
        <Box sx={{ mt: { xs: 1, md: 'min(28px, 2.4vh)' }, ml: -1.5, display: 'flex', flexWrap: 'wrap', [PORTRAIT]: { display: 'none' } }}>
          {motion && status === 'on' && (
            <Button aria-pressed={lamp === 1} onClick={flip} startIcon={lamp ? <LightbulbIcon sx={{ color: palette.lamp }} /> : <LightbulbOutlinedIcon />} sx={{ color: palette.text, px: 1.5, fontSize: 15 }}>
              {lamp ? 'Switch off the lamp' : 'Switch on the lamp'}
            </Button>
          )}
          <MotionSwitch sx={{ px: 1.5 }} />
        </Box>
      </Box>
    </Shot>
  );
}
