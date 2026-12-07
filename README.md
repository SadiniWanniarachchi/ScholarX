<div align="center">

# ScholarX

**A modern, animated landing page for an academic support service.**

Built with React, Vite, Material UI and Framer Motion.

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![MUI](https://img.shields.io/badge/Material_UI-9-007FFF?logo=mui&logoColor=white)
![Framer Motion](https://img.shields.io/badge/Framer_Motion-15-0055FF?logo=framer&logoColor=white)
![Vercel](https://img.shields.io/badge/Deployed_on-Vercel-000000?logo=vercel&logoColor=white)

![ScholarX hero section](docs/screenshots/hero.png)

</div>

## About

ScholarX is a single-page marketing website for an academic support service that works with undergraduate, postgraduate and professional students worldwide. Visitors can browse the services, see how the process works, read the FAQ and request a free quote by form, email or WhatsApp.

The design uses a deep midnight background with violet, cyan and amber accents, glass-style cards, an animated aurora backdrop and scroll-triggered reveals.

## Features

- **Animated hero** with a rotating headline, floating feature chips and quick stats
- **Six service cards** covering assignments, research papers, dissertations, data analysis, editing and presentations
- **Four-step process timeline** from brief to delivery
- **Why Us grid** highlighting originality, deadlines, confidentiality and revisions
- **Worldwide section** with an animated dotted globe and country chips
- **FAQ accordion** for common questions
- **Quote request form** with service, academic level, deadline and word count fields
- **WhatsApp integration** through a floating chat button and a "send via WhatsApp" option on the form
- **Fully responsive** layout with a mobile drawer menu
- **Scroll progress bar**, cursor glow and back-to-top button

## Screenshots

### Services

![Services section](docs/screenshots/services.png)

### How it works

![Process section](docs/screenshots/process.png)

### Why ScholarX

![Why Us section](docs/screenshots/why.png)

### Worldwide service

![Global section](docs/screenshots/global.png)

### FAQ

![FAQ section](docs/screenshots/faq.png)

### Contact and quote form

![Contact section](docs/screenshots/contact.png)

### Mobile

<img src="docs/screenshots/mobile.png" alt="Mobile view" width="320" />

## Tech stack

| Layer | Tool |
| --- | --- |
| UI library | React 19 |
| Build tool | Vite 8 |
| Components | Material UI 9 with Emotion |
| Icons | MUI Icons |
| Animation | Framer Motion |
| Linting | oxlint |
| Hosting | Vercel |

## Getting started

You need Node.js and npm installed.

```bash
git clone https://github.com/SadiniWanniarachchi/ScholarX.git
cd ScholarX
npm install
npm run dev
```

Then open http://localhost:5173.

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Build for production into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run oxlint |

## Configuration

All contact details live in one file, `src/config.js`:

```js
export const CONTACT = {
  brand: 'ScholarX',
  email: '',                        // leave '' to hide email on the site
  whatsapp: '94725622773',          // country code + number, no "+" or leading 0
  whatsappDisplay: '+94 72 562 2773',
  mobile: '+94766308515',
  mobileDisplay: '+94 76 630 8515',
  location: 'Sri Lanka · Serving students worldwide',
  formspreeId: '',                  // optional
  socials: { facebook: '', instagram: '', linkedin: '' }, // '' hides the icon
};
```

**Contact form:** if `formspreeId` is set to a [Formspree](https://formspree.io) form ID, submissions are sent straight to your inbox. If it is left empty, the form opens the visitor's email app with the details filled in.

**Colours and fonts:** edit `src/theme.js` to change the palette, gradients and typography.

## Project structure

```
ScholarX/
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── Navbar.jsx      # Top navigation and mobile drawer
│   │   ├── Hero.jsx        # Headline, CTAs, stats
│   │   ├── Marquee.jsx     # Scrolling subject strip
│   │   ├── Services.jsx    # Service cards
│   │   ├── Process.jsx     # Four-step timeline
│   │   ├── WhyUs.jsx       # Benefits grid
│   │   ├── Global.jsx      # Globe and countries
│   │   ├── Faq.jsx         # Accordion
│   │   ├── Contact.jsx     # Contact cards and quote form
│   │   ├── Footer.jsx      # Footer, CTA banner, floating buttons
│   │   └── common.jsx      # Shared section header and reveal helpers
│   ├── App.jsx             # Page layout and background effects
│   ├── config.js           # Contact details
│   ├── theme.js            # Palette and MUI theme
│   ├── index.css
│   └── main.jsx
├── index.html
├── vercel.json
└── vite.config.js
```

## Deployment

The site is deployed on Vercel and redeploys automatically on every push to `main`.

To deploy your own copy:

1. Push the project to a GitHub repository.
2. On [vercel.com](https://vercel.com), choose **Add New → Project** and import the repository.
3. Keep the detected settings (framework: Vite, build command: `npm run build`, output: `dist`).
4. Click **Deploy**.

## Author

**Sadini Wanniarachchi** · [@SadiniWanniarachchi](https://github.com/SadiniWanniarachchi)
