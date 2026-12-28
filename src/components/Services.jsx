import { Fragment } from 'react';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';
import { Box, Button, Typography } from '@mui/material';
import { PORTRAIT, SHORT, SIDEWAYS, Shot, Title, Walk, lede } from './common';
import { SERVICES } from '../data/services';
import { display, palette } from '../theme';

const times = [1460, 1502, 1548, 1590, 1628, 1660]; // the night passes from one object to the next

export default function Services({ onPick }) {
  return (
    <Box id="services">
      <Shot shot="desk" time={1433} link="travel">
        <Box sx={{ maxWidth: 640, [SHORT]: { '& h2': { fontSize: 32 }, '& h2 + p': { display: 'none' }, '& li a': { py: 0.8, fontSize: 20 } } }}>
          <Title sub="Six things, each with its place on this desk. Choose one, or keep scrolling.">What we help with</Title>
          <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0 }}>
            {SERVICES.map((s) => (
              <Box component="li" key={s.shot} sx={{ borderTop: `1px solid ${palette.border}`, '&:last-of-type': { borderBottom: `1px solid ${palette.border}` } }}>
                <Box component="a" href={`#${s.shot}`} sx={{ display: 'block', [PORTRAIT]: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', '&:active': { color: palette.lamp, background: 'rgba(255,198,92,.10)' } }, py: { xs: 1.15, md: 1.25 }, [SIDEWAYS]: { py: 0.4, fontSize: 19 }, fontFamily: display, fontSize: { xs: 22, md: 'clamp(22px, 3.6vh, 31px)' }, lineHeight: 1.2, color: 'inherit', textDecoration: 'none', transition: 'padding .35s cubic-bezier(.2,.9,.2,1), color .2s', '&:hover, &:focus-visible': { color: palette.lamp, pl: 1.8 } }}>{s.title}<ChevronRightRoundedIcon sx={{ display: 'none', [PORTRAIT]: { display: 'block', color: palette.lamp } }} /></Box>
              </Box>
            ))}
          </Box>
        </Box>
      </Shot>
      {SERVICES.map((s, i) => (
        <Fragment key={s.shot}>
          <Walk h={62} />
          <Shot shot={s.shot} side={s.side} time={times[i]} id={s.shot}>
            <Box component="article" sx={{ maxWidth: { xs: 'none', md: '38%' }, ml: { md: s.side ? 'auto' : 0 } }}>
              <Typography variant="h3" sx={{ fontSize: 'clamp(38px, 5vw, 80px)', mb: { xs: 1.6, md: 2.6 }, [PORTRAIT]: { fontSize: 'clamp(36px, 11vw, 64px)' }, [SIDEWAYS]: { fontSize: 34 } }}>{s.title}</Typography>
              <Typography sx={{ ...lede, color: palette.text, mb: { xs: 2.5, md: 4 }, [PORTRAIT]: { mb: 1 } }}>{s.desc}</Typography>
              <Button variant="contained" href="#contact" onClick={() => onPick(s.form)} sx={{ [PORTRAIT]: { display: 'none' } /* the bar below asks for this service */ }}>Ask for a quote on this</Button>
            </Box>
          </Shot>
        </Fragment>
      ))}
    </Box>
  );
}
