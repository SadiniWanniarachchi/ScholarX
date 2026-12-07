# XcholarX Website

Modern, animated website for XcholarX — React + Vite + Material UI + Framer Motion.

## 1. Run locally
```bash
npm install
npm run dev
```
Open http://localhost:5173

## 2. Edit your details
Open `src/config.js` and change your email, WhatsApp number, phone and social links.
(Optional) Create a free form on https://formspree.io and paste the form ID into `formspreeId`
so contact-form submissions arrive straight in your email. Without it, the form opens the visitor's email app.

## 3. Deploy to Vercel
1. Push this folder to a GitHub repository.
2. Go to https://vercel.com → **Add New → Project** → import the repo.
3. Framework preset: **Vite** (auto-detected). Build: `npm run build`, Output: `dist`.
4. Click **Deploy**. Add your own domain later in Project → Settings → Domains.

Or with the CLI: `npm i -g vercel` then `vercel --prod` inside this folder.

## Structure
- `src/theme.js` – colour palette & MUI theme
- `src/config.js` – contact details
- `src/components/` – Navbar, Hero, Services, Process, WhyUs, Global, Faq, Contact, Footer
