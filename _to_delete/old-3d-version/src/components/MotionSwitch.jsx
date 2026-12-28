import { Button } from '@mui/material';
import PauseRoundedIcon from '@mui/icons-material/PauseRounded';
import PlayArrowRoundedIcon from '@mui/icons-material/PlayArrowRounded';
import { useMotionSwitch } from '../motion';

// Turns all movement on the page on or off
export default function MotionSwitch({ sx, ...rest }) {
  const { motion, toggle } = useMotionSwitch();
  return (
    <Button
      onClick={toggle}
      startIcon={motion ? <PauseRoundedIcon /> : <PlayArrowRoundedIcon />}
      sx={{ color: 'inherit', px: 2, py: 0.9, minHeight: 44, fontSize: 15, border: '1px solid', borderColor: motion ? 'transparent' : 'currentColor', whiteSpace: 'nowrap', ...sx }}
      {...rest}
    >
      {motion ? 'Pause motion' : 'Turn on 3D motion'}
    </Button>
  );
}
