<div align="center">

<img src="public/favicon.svg" alt="ScholarX logo" width="72" />

# ScholarX

**Expert assignment and research help for students worldwide.**

A 3D website for an academic support service, with light and dark modes, smooth scrolling and a WhatsApp-first contact flow.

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

### 3D
One story runs down the page: loose sheets become a finished book. Everything is modelled in code with [three.js](https://threejs.org), with no downloaded models.
- 📖 **Hero:** pages stream into an open book, under a readable sample page that changes with the headline. Every sample cites a real source.
- 🧪 **Services:** six objects on a ring (essay, flask, thesis, chart, red pencil, slides). Scroll turns it on desktop; tap or swipe on phones.
- 🖍️ **Process:** scrolling turns a messy brief into a stack, a quote, written pages and a bound book, and back again.
- 🌍 **Globe:** real land, with paper planes leaving Colombo. Drag to spin it, or pick a country.
- 📕 **Closing:** a storm of pages snaps into one finished book.
- 🎓 **Graduation caps** fly when a request is handed over.

### Design
- 🎨 **Colour bands**: cobalt, pale blue and ink, with yellow kept for the quote buttons only.
- 🗂️ **Library card demo**: pull a tab to see one real book referenced in APA, Harvard, MLA, IEEE, Chicago, OSCOLA or Vancouver.
- 🌗 **Light and dark mode**: a floating button on desktop, and a button in the menu on phones. The choice is remembered.
- 🎯 **One-tap quotes**: choosing a service or a country opens the quote form with it already filled in.

### Motion and accessibility
- ⏯️ **Motion switch**: "Pause motion" and "Turn on 3D motion" in the hero and the phone menu. It starts from the device's "reduce motion" setting, and the choice is remembered.
- 🧱 **Works without 3D**: where WebGL, data saver or a failed download rules it out, the page shows flat versions instead.
- ♿ **Accessible**: skip link, visible keyboard focus, readable contrast, and text that is always real HTML, never part of the 3D.

### Content
- 🏠 **Hero** with headline, call-to-action buttons and quick highlights
- 📚 **6 services**: assignments & essays, research papers, dissertations & theses, data analysis, editing & proofreading, presentations
- 🪜 **4-step process** from brief to delivery
- 🛡️ **Why ScholarX**: originality, deadlines, confidentiality, free revisions, 24/7 support, plus undergraduate, postgraduate and professional levels
- 🌍 **Worldwide section** with the globe and country list
- ❓ **FAQ** accordion
- 📝 **Free quote form** (name, email, WhatsApp, country, service, level, deadline, word count, details)

### Contact
- 💬 **WhatsApp in the navbar** on every screen size, so a chat with **+94 72 562 2773** is always one tap away. A yellow quote button sits beside it, always visible.
- 📲 **"Send on WhatsApp"** is the main form button until Formspree is set up. It opens WhatsApp with the request written out, with a way to reopen it or copy the message.
- 💾 **Drafts are kept** in the visitor's own tab, so switching apps never loses a half-written request
- 📞 **Tap to call** on **+94 76 630 8515**
- ✉️ **Email** at **scholarxassignments@gmail.com**

### Performance and mobile
- ⚡ **Text first**: the 3D engine (about 160 KB compressed) loads after the page, and only draws while a scene is on screen
- 📉 **Adapts to the device**: slower machines drop shadows, then resolution, then continuous movement
- 🔗 **Shareable sections**: links such as `/#contact` open at that section
- 🔎 **Search and sharing**: share image, structured data for the business and FAQ, sitemap and robots.txt
- 📱 **Responsive** from 320px phones to large desktops, with a slide-in mobile menu
- 🔋 **Lighter on phones**: fewer pages, smaller textures and no shadows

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
| 3D | [three.js](https://threejs.org) |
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

| Setup | Main button | Second button |
| --- | --- | --- |
| `formspreeId` set (recommended) | "Send request" goes straight to your inbox through [Formspree](https://formspree.io) | "Send on WhatsApp" |
| No `formspreeId` (current) | "Send on WhatsApp" opens WhatsApp with the message ready | "Send by email" opens the visitor's email app |
| No `formspreeId` and no `email` | "Send on WhatsApp" | None |

**Why Formspree is recommended:** with WhatsApp or email, the visitor still has to press send in the other app. With Formspree, one tap is enough.

### Student reviews: `src/data/reviews.js`

Add real reviews there and a "What students say" section appears above the FAQ. It stays hidden while the list is empty.

If you change the contact details or the domain, also update the matching lines in `index.html`, `public/robots.txt` and `public/sitemap.xml`.

### Text: `src/data/`

Services, FAQs, hero sample pages, referencing examples and countries each have their own file there.

### Colours: `src/theme.js`

Colours are grouped into `tokens.light` and `tokens.dark`: page and card colours, accents, the section bands (`heroBg`, `tint`, `band*`) and the quote buttons (`btn`). Change a value there and it updates everywhere in that mode. The colours of the 3D objects are in `src/three/props.js` and `src/three/sets.js`. Light mode is the default; to change that, edit `defaultMode` in `src/main.jsx`.

## 📁 Project structure

```
ScholarX/
├── docs/screenshots/       # README images (light and dark)
├── public/
│   ├── flags/              # Country flags
│   ├── favicon.svg, apple-touch-icon.png
│   ├── og.png              # Image shown when the link is shared
│   └── robots.txt, sitemap.xml
├── src/
│   ├── components/
│   │   ├── Navbar.jsx      # Navigation, WhatsApp button, mobile drawer, light/dark toggle
│   │   ├── Hero.jsx        # Headline, sample pages, call-to-action buttons
│   │   ├── Marquee.jsx     # Scrolling subject strip
│   │   ├── Services.jsx    # Services, each linked to the quote form
│   │   ├── Process.jsx     # Four-step timeline
│   │   ├── WhyUs.jsx       # Referencing demo, benefits and academic levels
│   │   ├── Global.jsx      # Worldwide section and country buttons
│   │   ├── Globe.jsx, SamplePage.jsx  # Flat versions, for devices without 3D
│   │   ├── Reviews.jsx     # Student reviews (hidden until you add some)
│   │   ├── Faq.jsx         # FAQ accordion
│   │   ├── Contact.jsx     # Contact cards and quote form
│   │   ├── Footer.jsx      # Footer, CTA banner, floating light/dark and back-to-top buttons
│   │   └── common.jsx      # Shared section header and reveal animation
│   ├── data/               # Text and lists used by the sections
│   ├── three/              # The 3D scenes
│   │   ├── Stage.jsx       # Loads the engine, or falls back to the flat page
│   │   ├── engine.js       # Canvas, camera, light, and matching scenes to the layout
│   │   ├── sets.js         # Hero, services, process, globe, closing, caps
│   │   ├── props.js        # Models: paper, books, pencil, cap, service objects
│   │   ├── textures.js     # Printed pages and covers
│   │   └── state.js        # What the page tells the engine
│   ├── motion.jsx          # Motion on/off switch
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

## 🙏 Credits

Map data from [Natural Earth](https://www.naturalearthdata.com) (public domain). Flags from [country-flag-icons](https://gitlab.com/catamphetamine/country-flag-icons) (MIT).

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
