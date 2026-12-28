import { Fragment } from 'react';
import { Box, Button, Typography } from '@mui/material';
import { Shot, Title, Walk, lede } from './common';
import { SERVICES } from '../data/services';
import { display, palette } from '../theme';

const times = [1460, 1502, 1548, 1590, 1628, 1660]; // the night passes from one object to the next

export default function Services({ onPick }) {
  return (
    <Box id="services">
      <Shot shot="desk" time={1433}>
        <Box sx={{ maxWidth: 640 }}>
          <Title sub="Six things, each with its place on this desk. Choose one, or keep scrolling.">What we help with</Title>
          <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0 }}>
            {SERVICES.map((s) => (
              <Box component="li" key={s.shot} sx={{ borderTop: `1px solid ${palette.border}`, '&:last-of-type': { borderBottom: `1px solid ${palette.border}` } }}>
                <Box component="a" href={`#${s.shot}`} sx={{ display: 'block', py: { xs: 1, md: 1.25 }, fontFamily: display, fontSize: { xs: 22, md: 'clamp(22px, 3.6vh, 31px)' }, lineHeight: 1.2, color: 'inherit', textDecoration: 'none', transition: 'padding .35s cubic-bezier(.2,.9,.2,1), color .2s', '&:hover, &:focus-visible': { color: palette.lamp, pl: 1.8 } }}>{s.title}</Box>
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
              <Typography variant="h3" sx={{ fontSize: 'clamp(38px, 5vw, 80px)', mb: { xs: 1.6, md: 2.6 } }}>{s.title}</Typography>
              <Typography sx={{ ...lede, color: palette.text, mb: { xs: 2.5, md: 4 } }}>{s.desc}</Typography>
              <Button variant="contained" href="#contact" onClick={() => onPick(s.form)}>Ask for a quote on this</Button>
            </Box>
          </Shot>
        </Fragment>
      ))}
    </Box>
  );
}
