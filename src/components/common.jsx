import { useCallback, useEffect, useRef, useState } from 'react';
import { Box, Typography } from '@mui/material';
import { PhonePicture } from '../scene/Scene';
import { PHONE } from '../scene/route';
import { palette } from '../theme';
import { Words } from './Words';

// Three layouts: `md` and up is the wide page, PORTRAIT is a phone held upright (picture above, words below),
// SIDEWAYS is a phone on its side (words on the left, like the wide page but smaller).
export const PORTRAIT = `@media ${PHONE}`;
export const SIDEWAYS = '@media (min-width: 540.05px) and (max-width: 899.95px) and (orientation: landscape)';
// Upright phones with little height. The class is set once in App.jsx, so the address bar coming and going cannot flip it.
export const SHORT = 'html.short &';
// Room for the action bar at the bottom of phones (QuickBar.jsx)
// A share of the screen height that stays the same while the address bar or the keyboard comes and goes (set in App.jsx)
export const tall = (n) => `calc(var(--svh, 1svh) * ${n})`;
export const BAR = 'calc(92px + env(safe-area-inset-bottom, 0px))';

export const wide = { width: '100%', maxWidth: 1480, mx: 'auto', pl: { xs: 'max(20px, env(safe-area-inset-left))', sm: 'max(32px, env(safe-area-inset-left))', md: 7 }, pr: { xs: 'max(20px, env(safe-area-inset-right))', sm: 'max(32px, env(safe-area-inset-right))', md: 7 } };
export const bigTitle = { fontSize: { xs: 'clamp(36px, 10.6vw, 60px)', md: 'clamp(42px, min(6vw, 11.4vh), 96px)' }, [SIDEWAYS]: { fontSize: 32 } };
export const lede = { fontSize: { xs: 17, md: 20 }, lineHeight: 1.55, color: palette.text, maxWidth: 520 };

// One stop of the camera. `shot` is a key frame name from scene/keys.json; `time` is minutes since midnight (24 * 60 and up is the next morning).
// On phones each stop is a page of its own. `pin` keeps it on screen for that much extra scrolling (in % of the screen height)
// while the camera eases closer; `link="travel"` makes the camera walk there instead of the page sliding in.
export function Shot({ shot, until, time, timeEnd, dim, side, pin = 0, link, children, sx, inner, ...rest }) {
  const { [PORTRAIT]: phonePage, ...column } = inner || {}; // on phones the spacing belongs to the page, not to the column inside it
  return (
    <Box
      component="section" data-cue=""
      {...{ 'data-shot': shot, 'data-until': until, 'data-time': time, 'data-time-end': timeEnd, 'data-dim': dim, 'data-side': side, 'data-link': link }}
      sx={{
        position: 'relative', minHeight: '100svh', display: 'flex', alignItems: 'center', py: { xs: 5, md: 12 }, ...sx,
        '@media (min-width: 900px) and (max-height: 820px)': { pt: '96px', pb: '36px' },
        [SIDEWAYS]: { pt: '78px', pb: '28px' },
        [PORTRAIT]: { display: 'block', isolation: 'isolate', p: 0, minHeight: tall(100 + pin), ...sx?.[PORTRAIT] },
      }}
      {...rest}
    >
      <PhonePicture shot={shot} />
      <Box data-page sx={{ width: '100%', [PORTRAIT]: { position: pin ? 'sticky' : 'relative', top: 0, minHeight: tall(100), display: 'flex', alignItems: 'flex-end', pt: '84px', pb: BAR, ...phonePage } }}>
        <Box sx={{ ...wide, [SIDEWAYS]: { maxWidth: '58%', ml: 0, pl: 'max(24px, env(safe-area-inset-left))' }, ...column }}>{children}</Box>
      </Box>
    </Box>
  );
}

// Empty scroll distance in which the camera travels to the next stop. Phones do not need it: there the pages follow each other.
export const Walk = ({ h = 70 }) => <Box aria-hidden sx={{ height: { xs: `${Math.round(h * 0.45)}vh`, md: `${Math.round(h * 0.82)}vh` }, [PORTRAIT]: { display: 'none' } }} />;

// A row that swipes sideways on phones: fades out only while there is more to see, and brings the chosen item to the middle
export function useSwipeRow() {
  const ref = useRef(null);
  const [more, setMore] = useState(true);
  const look = useCallback(() => { const e = ref.current; if (e) setMore(e.scrollWidth - e.clientWidth - e.scrollLeft > 8); }, []);
  useEffect(() => { look(); window.addEventListener('resize', look); return () => window.removeEventListener('resize', look); }, [look]);
  const reveal = (item) => {
    const row = ref.current;
    if (row.scrollWidth <= row.clientWidth) return;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    row.scrollTo({ left: item.offsetLeft - (row.clientWidth - item.offsetWidth) / 2, behavior: calm ? 'auto' : 'smooth' });
  };
  return { row: { ref, onScroll: look }, mask: more ? 'linear-gradient(90deg, #000 84%, transparent)' : 'none', reveal };
}

export function Title({ children, sub, sx }) {
  return (
    <Box sx={{ mb: { xs: 3, md: 'min(40px, 4.4vh)' }, ...sx }}>
      <Typography variant="h2" sx={bigTitle}><Words>{children}</Words></Typography>
      {sub && <Typography className="f" sx={{ ...lede, mt: { xs: 1.6, md: 2.5 } }}>{sub}</Typography>}
    </Box>
  );
}
