import { useState } from 'react';
import { Box, Button, Container, Accordion, AccordionSummary, AccordionDetails, Typography } from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import { Section, SectionHeader, front } from './common';
import { palette } from '../theme';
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
    <Section id="faq" sx={{ py: { xs: 9, md: 13 } }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: structuredData }} />
      <Container maxWidth="xl" sx={{ ...front, maxWidth: { xl: 1320 } }}>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0,1fr)', md: 'minmax(0,1fr) minmax(0,1.7fr)' }, columnGap: 8 }}>
          <Box sx={{ position: { md: 'sticky' }, top: 110, alignSelf: 'start', mb: { xs: 4, md: 0 } }}>
            <SectionHeader title="Questions, answered" subtitle="Can’t find yours? Ask us directly." sx={{ mb: 3 }} />
            <Button href={waLink('Hi ScholarX! I have a question.')} target="_blank" rel="noopener" startIcon={<WhatsAppIcon />} sx={{ color: 'text.primary', border: `1px solid ${palette.border}`, background: palette.card }}>Ask on WhatsApp</Button>
          </Box>
          <Box sx={{ borderTop: `2px solid ${palette.text}` }}>
            {FAQS.map(([q, a], i) => (
              <Accordion
                key={q}
                expanded={open === i}
                onChange={() => setOpen(open === i ? -1 : i)}
                disableGutters
                elevation={0}
                square
                sx={{ background: 'transparent', borderBottom: `1px solid ${palette.border}`, '&::before': { display: 'none' } }}
              >
                <AccordionSummary
                  id={`faq-q${i}`}
                  aria-controls={`faq-a${i}`}
                  expandIcon={<AddRoundedIcon sx={{ color: palette.violet }} />}
                  sx={{ px: 0.5, py: 1.2, '& .MuiAccordionSummary-expandIconWrapper.Mui-expanded': { transform: 'rotate(45deg)' }, '&:hover': { color: palette.link } }}
                >
                  <Typography component="span" sx={{ fontWeight: 700, fontSize: { xs: 17, md: 18.5 }, pr: 2 }}>{q}</Typography>
                </AccordionSummary>
                <AccordionDetails sx={{ px: 0.5, pb: 3, pt: 0, pr: { md: 7 } }}>
                  <Typography color="textSecondary" sx={{ lineHeight: 1.7, fontSize: 16.5 }}>{a}</Typography>
                </AccordionDetails>
              </Accordion>
            ))}
          </Box>
        </Box>
      </Container>
    </Section>
  );
}
