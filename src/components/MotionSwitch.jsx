import { Button } from '@mui/material';
import PauseRoundedIcon from '@mui/icons-material/PauseRounded';
import PlayArrowRoundedIcon from '@mui/icons-material/PlayArrowRounded';
import { useMotionSwitch } from '../motion';
import { palette } from '../theme';

// Turns all movement on the page on or off
export default function MotionSwitch({ sx }) {
  const { motion, toggle } = useMotionSwitch();
  return (
    <Button onClick={toggle} startIcon={motion ? <PauseRoundedIcon /> : <PlayArrowRoundedIcon />} sx={{ color: motion ? palette.text : palette.lamp, minHeight: 46, fontSize: 15, whiteSpace: 'nowrap', ...sx }}>
      {motion ? 'Pause motion' : 'Turn on 3D motion'}
    </Button>
  );
}
