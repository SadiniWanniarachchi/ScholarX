import { useState } from 'react';
import { Box, Container, Accordion, AccordionSummary, AccordionDetails, Typography } from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import { SectionHeader, Reveal } from './common';
import { alpha, palette } from '../theme';

const faqs = [
  ['How do I place an order?', 'Fill in the contact form below or message us on WhatsApp with your topic, academic level, word count, deadline and any guidelines. We’ll reply with a quote and timeline.'],
  ['How is the price calculated?', 'Pricing depends on academic level, word count, complexity and deadline. You always get a clear quote before any work begins — no hidden fees.'],
  ['Do you work with students outside Sri Lanka?', 'Yes. We support students worldwide and adapt to your university’s requirements, referencing style and local timezone.'],
  ['Is my information kept private?', 'Absolutely. Your personal details and files are kept strictly confidential and are never shared with third parties.'],
  ['What if I need changes?', 'We offer free revisions in line with your original brief. Just tell us what needs to change.'],
  ['Which subjects do you cover?', 'Business, IT, engineering, nursing, law, psychology, economics, education and many more. If you have a niche topic, ask us — we’ll tell you honestly if we can help.'],
  ['How will I receive my work?', 'We deliver by email or WhatsApp in your preferred format (Word, PDF, PowerPoint, Excel, code files, etc.).'],
];

export default function Faq() {
  const [open, setOpen] = useState(0);
  return (
    <Box id="faq" sx={{ py: { xs: 8, md: 14 } }}>
      <Container maxWidth="md">
        <SectionHeader eyebrow="FAQ" title="Questions?" highlight="We’ve got answers" />
        {faqs.map(([q, a], i) => (
          <Reveal key={q} i={i * 0.5}>
            <Accordion
              expanded={open === i}
              onChange={() => setOpen(open === i ? -1 : i)}
              disableGutters
              elevation={0}
              sx={{
                mb: 1.5, borderRadius: '18px !important', background: palette.card, border: `1px solid ${open === i ? alpha(palette.violet, 50) : palette.border}`,
                transition: 'border-color .3s', '&::before': { display: 'none' },
              }}
            >
              <AccordionSummary
                expandIcon={<AddRoundedIcon sx={{ color: palette.violetLight, transition: 'transform .3s', transform: open === i ? 'rotate(45deg)' : 'none' }} />}
                sx={{ px: 3, py: 1, '& .MuiAccordionSummary-expandIconWrapper.Mui-expanded': { transform: 'none' } }}
              >
                <Typography sx={{ fontWeight: 700, fontSize: 17 }}>{q}</Typography>
              </AccordionSummary>
              <AccordionDetails sx={{ px: 3, pb: 3, pt: 0 }}>
                <Typography color="text.secondary" sx={{ lineHeight: 1.8 }}>{a}</Typography>
              </AccordionDetails>
            </Accordion>
          </Reveal>
        ))}
      </Container>
    </Box>
  );
}
