import { useState } from 'react';
import { Accordion, AccordionDetails, AccordionSummary, Box, Button, Typography } from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import { PORTRAIT, SIDEWAYS, Shot, Title, tall } from './common';
import { display, palette } from '../theme';
import { waLink } from '../config';
import { FAQS } from '../data/faqs';

// Lets search engines read the questions and answers
const structuredData = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQS.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
});

export default function Faq() {
  const [open, setOpen] = useState(0);
  return (
    <Shot shot="window" until="blue" time={1768} timeEnd={1792} dim={0.22} id="faq" sx={{ minHeight: { xs: '110svh', md: '130svh' } }} inner={{ [PORTRAIT]: { pt: tall(34) }, [SIDEWAYS]: { maxWidth: '70%', ml: 0, pl: 'max(24px, env(safe-area-inset-left))' } }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: structuredData }} />
      <Box sx={{ maxWidth: { md: '54%' } }}>
        <Title>Questions, answered</Title>
        <Box sx={{ borderTop: `1px solid ${palette.lamp}`, background: { xs: 'transparent', md: 'linear-gradient(90deg, rgba(12,8,6,.55), rgba(12,8,6,.30))' } }}>
          {FAQS.map(([q, a], i) => (
            <Accordion key={q} expanded={open === i} onChange={() => setOpen(open === i ? -1 : i)} disableGutters elevation={0} square slotProps={{ heading: { component: 'h3' } }} sx={{ background: 'transparent', borderBottom: `1px solid ${palette.border}`, '&::before': { display: 'none' } }}>
              <AccordionSummary id={`faq-q${i}`} aria-controls={`faq-a${i}`} expandIcon={<AddRoundedIcon sx={{ color: palette.lamp }} />} sx={{ px: { xs: 0, md: 2 }, py: 0.8, '& .MuiAccordionSummary-expandIconWrapper.Mui-expanded': { transform: 'rotate(45deg)' }, '&:hover': { color: palette.lamp } }}>
                <Typography component="span" sx={{ fontFamily: display, fontSize: { xs: 20, md: 25 }, lineHeight: 1.25, pr: 2 }}>{q}</Typography>
              </AccordionSummary>
              <AccordionDetails sx={{ px: { xs: 0, md: 2 }, pb: 3, pt: 0, pr: { md: 9 } }}>
                <Typography sx={{ lineHeight: 1.6, fontSize: 17.5, color: palette.text }}>{a}</Typography>
              </AccordionDetails>
            </Accordion>
          ))}
        </Box>
        <Button variant="outlined" href={waLink('Hi ScholarX! I have a question.')} target="_blank" rel="noopener" startIcon={<WhatsAppIcon />} sx={{ mt: 3 }}>Ask something else on WhatsApp</Button>
      </Box>
    </Shot>
  );
}
