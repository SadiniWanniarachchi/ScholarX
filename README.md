<div align="center">

<img src="public/favicon.svg" alt="ScholarX logo" width="72" />

# ScholarX

**Expert assignment and research help for students worldwide.**

A modern, animated website for an academic support service, with light and dark modes, smooth scrolling and a WhatsApp-first contact flow.

[**🌐 Live site**](https://scholarx-assignments.vercel.app) · [Features](#-features) · [Screenshots](#-screenshots) · [Getting started](#-getting-started) · [Deployment](#-deployment)

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![MUI](https://img.shields.io/badge/Material_UI-9-007FFF?logo=mui&logoColor=white)
![Framer Motion](https://img.shields.io/badge/Framer_Motion-15-0055FF?logo=framer&logoColor=white)
![Lenis](https://img.shields.io/badge/Lenis-smooth_scroll-111111)
![Vercel](https://img.shields.io/badge/Deployed_on-Vercel-000000?logo=vercel&logoColor=white)

<br />

![ScholarX in light and dark mode](docs/screenshots/modes.png)

</div>

---

## 📖 About

**ScholarX** helps undergraduate, postgraduate and professional students with assignments, research papers, dissertations, data analysis, editing and presentations, in any subject and from any country.

This repository holds the ScholarX website: a single-page site where visitors can explore the services, see how ordering works, read the FAQ and request a free quote straight from the page or on WhatsApp.

## ✨ Features

### Design
- 🌗 **Light and dark mode**: a small floating ☀️ / 🌙 button in the bottom-right corner switches modes, and the visitor's choice is remembered.
  - **Light (default):** soft ice-blue page with pastel blue, lilac and sky aurora gradients, frosted cards, colourful icon tiles, navy contrast bands and a blue-to-purple call-to-action banner.
  - **Dark:** deep midnight background with violet, cyan and amber glows and glass cards.
- 🎨 **One colour system**: every colour for both modes lives in `src/theme.js`, so the whole site changes from one file.
- 🧊 **Modern UI**: rounded cards, gradient headings, smooth hover effects and a 3D-style globe with glowing city points, connection arcs and an orbit ring.

### Motion
- 🧈 **Smooth scrolling** on mouse and trackpad with [Lenis](https://lenis.darkroom.engineering). Phones keep their native scrolling.
- 🎬 **Animations**: rotating hero headline, 3D tilt card that follows the cursor, floating badges, scroll-reveal sections, an auto-scrolling subject strip and a scroll progress bar.
- ♿ **Respects "reduce motion"** settings on the visitor's device.

### Content
- 🏠 **Hero** with headline, call-to-action buttons and quick highlights
- 📚 **6 services**: assignments & essays, research papers, dissertations & theses, data analysis, editing & proofreading, presentations
- 🪜 **4-step process** from brief to delivery
- 🛡️ **Why ScholarX**: originality, deadlines, confidentiality, free revisions, 24/7 support, plus undergraduate, postgraduate and professional levels
- 🌍 **Worldwide section** with an animated globe and country list
- ❓ **FAQ** accordion
- 📝 **Free quote form** (name, email, WhatsApp, country, service, level, deadline, word count, details)

### Contact
- 💬 **WhatsApp in the navbar**: a round WhatsApp button sits next to "Get a Free Quote" on every screen size, so a chat with **+94 72 562 2773** is always one tap away. It also appears in the hero, contact cards and footer.
- 📲 **"Send via WhatsApp"**: sends the filled-in quote form as a ready-made WhatsApp message
- 📞 **Tap to call** on **+94 76 630 8515**
- ✉️ **Email** at **scholarxassignments@gmail.com**

### Performance and mobile
- 📱 **Responsive** from 320px phones to large desktops, with a slide-in mobile menu
- ⚡ **Lighter on phones**: background effects are toned down, the globe pauses when it is off screen and the cursor glow only runs on desktop

## 📸 Screenshots

<table>
  <tr>
    <th width="50%">☀️ Light mode</th>
    <th width="50%">🌙 Dark mode</th>
  </tr>
  <tr>
    <td colspan="2" align="center"><b>Hero</b></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/hero.png" alt="Hero, light mode" /></td>
    <td><img src="docs/screenshots/hero-dark.png" alt="Hero, dark mode" /></td>
  </tr>
  <tr>
    <td colspan="2" align="center"><b>Services</b></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/services.png" alt="Services, light mode" /></td>
    <td><img src="docs/screenshots/services-dark.png" alt="Services, dark mode" /></td>
  </tr>
  <tr>
    <td colspan="2" align="center"><b>How it works</b></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/process.png" alt="Process, light mode" /></td>
    <td><img src="docs/screenshots/process-dark.png" alt="Process, dark mode" /></td>
  </tr>
  <tr>
    <td colspan="2" align="center"><b>Why ScholarX</b></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/why.png" alt="Why ScholarX, light mode" /></td>
    <td><img src="docs/screenshots/why-dark.png" alt="Why ScholarX, dark mode" /></td>
  </tr>
  <tr>
    <td colspan="2" align="center"><b>Worldwide service</b></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/global.png" alt="Worldwide, light mode" /></td>
    <td><img src="docs/screenshots/global-dark.png" alt="Worldwide, dark mode" /></td>
  </tr>
  <tr>
    <td colspan="2" align="center"><b>FAQ</b></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/faq.png" alt="FAQ, light mode" /></td>
    <td><img src="docs/screenshots/faq-dark.png" alt="FAQ, dark mode" /></td>
  </tr>
  <tr>
    <td colspan="2" align="center"><b>Contact and quote form</b></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/contact.png" alt="Contact, light mode" /></td>
    <td><img src="docs/screenshots/contact-dark.png" alt="Contact, dark mode" /></td>
  </tr>
</table>

### 📱 Mobile

<p align="center">
  <img src="docs/screenshots/mobile-both.png" alt="Mobile view in light and dark mode" width="560" />
</p>

## 🛠 Tech stack

| Layer | Tool |
| --- | --- |
| UI library | [React 19](https://react.dev) |
| Build tool | [Vite 8](https://vite.dev) |
| Components and theming | [Material UI 9](https://mui.com) with Emotion and CSS-variable colour schemes |
| Icons | MUI Icons |
| Animation | [Framer Motion](https://motion.dev) |
| Smooth scrolling | [Lenis](https://github.com/darkroomengineering/lenis) |
| Linting | oxlint |
| Hosting | [Vercel](https://vercel.com) |

## 🚀 Getting started

You need [Node.js](https://nodejs.org) (LTS) and npm.

```bash
git clone https://github.com/SadiniWanniarachchi/ScholarX.git
cd ScholarX
npm install
npm run dev
```

Then open **http://localhost:5173**.

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server with live reload |
| `npm run build` | Build for production into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run oxlint |

## ⚙️ Configuration

### Contact details: `src/config.js`

Every phone number, link and contact option on the site comes from this one file:

```js
export const CONTACT = {
  brand: 'ScholarX',
  email: 'scholarxassignments@gmail.com', // leave '' to hide email on the site
  whatsapp: '94725622773',            // country code + number, no "+" or leading 0
  whatsappDisplay: '+94 72 562 2773',
  mobile: '+94766308515',             // used for tap-to-call
  mobileDisplay: '+94 76 630 8515',
  location: 'Sri Lanka · Serving students worldwide',
  formspreeId: '',                    // optional, see below
  socials: { facebook: '', instagram: '', linkedin: '' }, // '' hides the icon
};
```

### How the quote form is sent

| Setup | What "Send request" does |
| --- | --- |
| `formspreeId` set | Sends the form to your inbox through [Formspree](https://formspree.io) |
| `email` set, no `formspreeId` (current) | Opens the visitor's email app with the details filled in, addressed to scholarxassignments@gmail.com |
| Neither set | Opens WhatsApp with the details as a message |

"Send via WhatsApp" always opens WhatsApp with the form details.

### Colours: `src/theme.js`

Colours are grouped into `tokens.light` and `tokens.dark`: page and card colours, accent colours, the aurora blob colours (`blob1`–`blob3`), the navy bands (`band*`) and the call-to-action banner (`cta*`). Change a value there and it updates everywhere in that mode. Light mode is the default; to change that, edit `defaultMode` in `src/main.jsx`.

## 📁 Project structure

```
ScholarX/
├── docs/screenshots/       # README images (light and dark)
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── Navbar.jsx      # Navigation, WhatsApp button, mobile drawer, light/dark toggle
│   │   ├── Hero.jsx        # Headline, call-to-action buttons, highlights
│   │   ├── Marquee.jsx     # Scrolling subject strip
│   │   ├── Services.jsx    # Service cards
│   │   ├── Process.jsx     # Four-step timeline
│   │   ├── WhyUs.jsx       # Benefits and academic levels
│   │   ├── Global.jsx      # Animated globe and countries
│   │   ├── Faq.jsx         # FAQ accordion
│   │   ├── Contact.jsx     # Contact cards and quote form
│   │   ├── Footer.jsx      # Footer, CTA banner, floating light/dark and back-to-top buttons
│   │   └── common.jsx      # Shared section header and reveal animation
│   ├── App.jsx             # Page layout, smooth scrolling, background effects
│   ├── config.js           # Contact details
│   ├── theme.js            # Light and dark colours, MUI theme
│   ├── index.css           # Global styles and keyframes
│   └── main.jsx            # App entry, theme provider
├── index.html              # Page title and SEO meta tags
├── vercel.json             # Vercel build settings
└── vite.config.js
```

## ☁️ Deployment

The site runs on **Vercel** and redeploys automatically on every push to `main`.

To deploy your own copy:

1. Push the project to a GitHub repository.
2. On [vercel.com](https://vercel.com), choose **Add New → Project** and import the repository.
3. Keep the detected settings (framework **Vite**, build command `npm run build`, output `dist`).
4. Click **Deploy**.

If pushes stop showing up on the live site, check **Project → Settings → Git** in Vercel and make sure it is connected to `SadiniWanniarachchi/ScholarX` with `main` as the production branch.

## 📬 Contact

| | |
| --- | --- |
| 💬 WhatsApp | [+94 72 562 2773](https://wa.me/94725622773) |
| 📞 Mobile | [+94 76 630 8515](tel:+94766308515) |
| ✉️ Email | [scholarxassignments@gmail.com](mailto:scholarxassignments@gmail.com) |
| 🌐 Website | [scholarx-assignments.vercel.app](https://scholarx-assignments.vercel.app) |

## 👩‍💻 Author

**Sadini Wanniarachchi** · [@SadiniWanniarachchi](https://github.com/SadiniWanniarachchi)

---

<div align="center">
  <sub>© 2026 ScholarX. All rights reserved.</sub>
</div>
