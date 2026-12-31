<div align="center">

<img src="public/favicon.svg" alt="ScholarX logo" width="72" />

# ScholarX

**Expert assignment and research help for students worldwide.**

One continuous camera move through a photoreal library, from 11:47 pm to sunrise, with a WhatsApp-first contact flow.

[**🌐 Live site**](https://scholarx-assignments.vercel.app) · [Features](#-features) · [Screenshots](#-screenshots) · [Getting started](#-getting-started) · [Deployment](#-deployment)

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![MUI](https://img.shields.io/badge/Material_UI-9-007FFF?logo=mui&logoColor=white)
![Framer Motion](https://img.shields.io/badge/Framer_Motion-15-0055FF?logo=framer&logoColor=white)
![Lenis](https://img.shields.io/badge/Lenis-smooth_scroll-111111)
![Vercel](https://img.shields.io/badge/Deployed_on-Vercel-000000?logo=vercel&logoColor=white)

<br />

![The ScholarX home page](docs/screenshots/hero.png)

</div>

---

## 📖 About

**ScholarX** helps undergraduate, postgraduate and professional students with assignments, research papers, dissertations, data analysis, editing and presentations, in any subject and from any country.

This repository holds the ScholarX website: a single-page site where visitors can explore the services, see how ordering works, read the FAQ and request a free quote straight from the page or on WhatsApp.

## ✨ Features

### The room
The page is one night in a library. It is 11:47 pm at the top and the sun is up at the end. Scrolling moves the camera from place to place, and every place has a job:

| Stop | What it says |
| --- | --- |
| The room, at night | Headline and quote button |
| The desk | The six services. Each one has its object: brief, microscope, manuscript, red pencil, chart and slide |
| The clock | The four steps. Its hands move as you scroll |
| The shelves | Why ScholarX, referencing styles, academic levels |
| The globe | Countries. Pick one and it turns there, or spin it by hand |
| The window | FAQ, while the sky turns blue |
| Sunrise | Quote form and closing |

**How it works.** The room is modelled in Blender and path-traced as 62 key frames, each saved with its depth. In the browser, `src/scene/engine.js` pushes the two nearest frames out to their real depth and blends them, so the camera can move freely between them and lean with the pointer. On top of that it draws what has to be alive: rain on the glass, dust, steam, the clock hands, the globe, sunlight, and a torch when the lamp is off.

- ⏯️ **Pause motion** in the hero, phone menu and footer. It starts from the device's "reduce motion" setting, and the choice is remembered.
- 🧱 **Works without 3D**: with motion off, data saver on, or no WebGL, the same places are shown as still pictures.
- 📉 **Adapts**: resolution drops on slower machines, and pictures load as the camera gets near them.
- ♿ **Accessible**: skip link, visible keyboard focus, and text that is always real HTML.

### Phones
Phones held upright get their own version, not a crop of the wide one:

- 📱 **Their own pictures.** Every stop was photographed again with a tall camera, with the object in the upper half and natural darkness below for the words.
- 👍 **Everything moves with the thumb.** Each section slides up over the last one while the camera eases straight ahead. The picture never moves sideways, and hiding the address bar does not move it either.
- 🟡 **Action bar** at the bottom: a quote button that asks for the service or country on screen, and WhatsApp.
- 📝 **Short form**: four fields first, one-tap deadlines, the phone's own pickers, the rest on request.
- 🎥 **One lens, one lamp.** Each picture comes into focus as it arrives, all close-ups share one exposure (`GRADE` in `engine.js`), the camera, dust and steam lean with the speed of the thumb, and the rain throws moving shadows on the desk.
- ✍️ **A mark per service** (`Words.jsx`): a highlighter, a microscope finding focus, a chapter line, a red-pencil correction, a fitted line, growing bars. Words rise when their page arrives; the rules are in `index.css`.
- 🌅 **Sunrise by thumb.** After the form there is an empty stretch of page (`data-lead` in `Footer.jsx`) in which the sun climbs as fast as you scroll. The view outside is its own picture (`p_out_*.webp`, made by `pplate.py`), so nothing smears round the window bars.
- 🔋 **Light on the phone**: pictures are unpacked only near where you are, half the frames when nobody is scrolling, and the 3D starts again by itself if the phone took the graphics away while WhatsApp was open.

The rules for this are in `locatePhone` in `src/scene/route.js`; the tall pictures are listed in `src/scene/keys-phone.json`.

### Content
- 🗂️ **Library card demo**: pull a tab to see one real book referenced in APA, Harvard, MLA, IEEE, Chicago, OSCOLA or Vancouver.
- 🎯 **One-tap quotes**: choosing a service or a country opens the quote form with it already filled in.
- ❓ **FAQ**, readable by search engines
- 📝 **Free quote form** (name, email, WhatsApp, country, service, level, deadline, word count, details)

### Contact
- 💬 **WhatsApp in the navbar** on every screen size, so a chat with **+94 72 562 2773** is always one tap away. A quote button sits beside it, always visible.
- 📲 **"Send on WhatsApp"** is the main form button until Formspree is set up. It opens WhatsApp with the request written out, with a way to reopen it or copy the message.
- 💾 **Drafts are kept** in the visitor's own tab, so switching apps never loses a half-written request
- 📞 **Tap to call** on **+94 76 630 8515**
- ✉️ **Email** at **scholarxassignments@gmail.com**

### Sharing
- 🔗 Links such as `/#contact` open at that section
- 🔎 Share image, structured data for the business and FAQ, sitemap and robots.txt
- 📱 Responsive from 320px phones to large desktops

## 📸 Screenshots

| | |
| --- | --- |
| ![Services](docs/screenshots/services.png) | ![One service](docs/screenshots/research.png) |
| ![Process](docs/screenshots/process.png) | ![Referencing](docs/screenshots/why.png) |
| ![Worldwide](docs/screenshots/global.png) | ![FAQ](docs/screenshots/faq.png) |
| ![Quote form](docs/screenshots/contact.png) | ![Sunrise](docs/screenshots/sunrise.png) |

<p align="center"><img src="docs/screenshots/mobile.png" alt="The site on a phone" width="760" /></p>

## 🛠 Tech stack

| Layer | Tool |
| --- | --- |
| UI library | [React 19](https://react.dev) |
| Build tool | [Vite 8](https://vite.dev) |
| Components and theming | [Material UI 9](https://mui.com) with Emotion and CSS variables |
| Icons | MUI Icons |
| 3D in the browser | [three.js](https://threejs.org) with custom shaders |
| 3D scene | [Blender](https://www.blender.org) Cycles |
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

Services, FAQs, referencing examples and countries each have their own file there.

### Colours: `src/theme.js`

`night` is the site; `paper` is for the quote form.

### The room: `scene-source/`

The Blender scripts that build and render the room are kept there for reference. They need Blender's Python module, the Poly Haven models and textures named in `room.py`, and about three hours on a small computer. The site itself only uses the finished pictures in `public/scene/`.

## 📁 Project structure

```
ScholarX/
├── docs/screenshots/       # README images
├── public/
│   ├── scene/              # Key frames (.webp; p_ = phones), their depth (_d.webp), globe map
│   ├── flags/              # Country flags
│   └── og.jpg, favicon.svg, apple-touch-icon.png, robots.txt, sitemap.xml
├── scene-source/           # Blender scripts for the room
├── src/
│   ├── scene/
│   │   ├── Scene.jsx       # Loads the engine, or shows still pictures
│   │   ├── engine.js       # Camera, blending, globe, clock, dust, steam
│   │   ├── shaders.js      # Depth warp, rain, sunlight, torch, globe
│   │   ├── route.js        # Scroll position -> camera position
│   │   ├── keys.json       # Where every key frame was taken from (keys-phone.json: the tall ones)
│   │   └── store.js        # What the page and the scene tell each other
│   ├── components/         # Hero, Services, Process, WhyUs, Global, Reviews, Faq, Contact, Footer, Navbar, QuickBar
│   │   └── common.jsx      # <Shot> is a camera stop, <Walk> the way to the next one
│   ├── data/               # Text and lists used by the sections
│   ├── motion.jsx          # Motion on/off switch
│   ├── App.jsx             # Page layout and smooth scrolling
│   ├── config.js           # Contact details
│   └── theme.js, index.css, main.jsx
├── index.html              # Page title and SEO meta tags
├── vercel.json             # Vercel settings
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

Everything used here is free for commercial use.

| What | Source | Licence |
| --- | --- | --- |
| 3D models: mantel clock, microscope, marble bust, tea set, magnifying glass, picture frame, stationery, armchair, plant, ladder | [Poly Haven](https://polyhaven.com) | CC0 |
| Textures: dark wood, wood panelling, herringbone parquet, brown leather, book cloth, jacquard, linen, plaster | [Poly Haven](https://polyhaven.com) | CC0 |
| Room, shelves, books, desk, lamp, window, globe stand, city, pages and notes | Made for this site (`scene-source/`) | Yours |

Typefaces: Gloock, Instrument Sans and EB Garamond from Google Fonts. Map data from [Natural Earth](https://www.naturalearthdata.com) (public domain). Flags from [country-flag-icons](https://gitlab.com/catamphetamine/country-flag-icons) (MIT).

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
