import { Box, Typography } from '@mui/material';
import { palette } from '../theme';

export const wide = { width: '100%', maxWidth: 1480, mx: 'auto', px: { xs: 2.5, sm: 4, md: 7 } };
export const bigTitle = { fontSize: 'clamp(42px, min(6vw, 11.4vh), 96px)' };
export const lede = { fontSize: { xs: 17, md: 20 }, lineHeight: 1.55, color: palette.text, maxWidth: 520 };

// One stop of the camera. `shot` is a key frame name from scene/keys.json; `time` is minutes since midnight (24 * 60 and up is the next morning).
// On phones the picture is at the top of the screen, so the words sit in the lower part.
export function Shot({ shot, until, time, timeEnd, dim, side, children, sx, inner, ...rest }) {
  return (
    <Box
      component="section"
      {...{ 'data-shot': shot, 'data-until': until, 'data-time': time, 'data-time-end': timeEnd, 'data-dim': dim, 'data-side': side }}
      sx={{ position: 'relative', minHeight: '100svh', display: 'flex', alignItems: { xs: 'flex-end', md: 'center' }, py: { xs: 5, md: 12 }, ...sx, '@media (min-width: 900px) and (max-height: 820px)': { pt: '96px', pb: '36px' } }}
      {...rest}
    >
      <Box sx={{ ...wide, ...inner }}>{children}</Box>
    </Box>
  );
}

// Empty scroll distance in which the camera travels to the next stop
export const Walk = ({ h = 70 }) => <Box aria-hidden sx={{ height: { xs: `${Math.round(h * 0.45)}vh`, md: `${Math.round(h * 0.82)}vh` } }} />;

export function Title({ children, sub, sx }) {
  return (
    <Box sx={{ mb: { xs: 3, md: 'min(40px, 4.4vh)' }, ...sx }}>
      <Typography variant="h2" sx={bigTitle}>{children}</Typography>
      {sub && <Typography sx={{ ...lede, mt: 2.5 }}>{sub}</Typography>}
    </Box>
  );
}
