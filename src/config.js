// ✏️  ScholarX contact details — edit here and the whole site updates
export const CONTACT = {
  brand: 'ScholarX',
  // Leave email empty ('') to hide it everywhere on the site
  email: 'scholarxassignments@gmail.com',
  // WhatsApp: country code + number, no "+", spaces or leading 0  (0725622773 → 94725622773)
  whatsapp: '94725622773',
  whatsappDisplay: '+94 72 562 2773',
  // Mobile (calls)
  mobile: '+94766308515',
  mobileDisplay: '+94 76 630 8515',
  location: 'Sri Lanka · Serving students worldwide',
  // Optional: free form backend from https://formspree.io — paste your form ID to receive form submissions by email.
  formspreeId: '',
  // Leave as '' to hide a social icon until you have the link
  socials: {
    facebook: '',
    instagram: '',
    linkedin: '',
  },
};

// WhatsApp chat link, with an optional ready-made message
export const waLink = (text) =>
  `https://wa.me/${CONTACT.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ''}`;

export const WA_GREETING = 'Hi ScholarX! I need help with an assignment.';
