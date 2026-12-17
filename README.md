# Nzabana Merci — Developer Portfolio

A personal portfolio built with **React, TypeScript and Vite**. The visual direction is minimal, editorial and dimensional: a dark canvas, restrained lime accents, subtle motion and a custom CSS 3D-inspired hero.

## ✦ Overview

- Responsive layout for desktop, tablet and mobile
- Animated abstract hero artwork built with CSS (no heavy 3D dependency)
- About, selected work, skills and contact sections
- Mobile navigation and active-section tracking
- Copy-email interaction
- Accessible labels, reduced-motion support and basic SEO metadata

## Tech stack

- React 18
- TypeScript
- Vite
- Lucide React
- Custom CSS

## Run locally

```bash
npm install
npm run dev
```

Create a production build:

```bash
npm run build
npm run preview
```

## Personalize before launch

Review the project links, contact email and social links in `src/App.tsx`. Replace any placeholder repository links with the exact project repositories. The current portfolio intentionally highlights Agasobanuye Free, Expense Tracker, XM Bakery and Cooperative.

## Deployment

The project can be deployed to Vercel, Netlify or any static hosting provider. For Vercel, import this repository and use the default Vite settings:

- Build command: `npm run build`
- Output directory: `dist`

---

Designed and built by **Nzabana Merci** · Rwanda · 2026

## Private admin dashboard

Open /nmcosta to manage the portfolio content. The dashboard supports profile and hero copy, navigation, contact details, the horizontal technology strip, featured projects, project covers and downloadable attachments.

Portfolio content is stored in src/data/portfolio.json. Uploaded project assets are stored under public/uploads/projects/. Saving dashboard changes writes a commit to the main branch; the connected hosting project can then build and publish the new version.

### One-time Vercel setup

The admin API is server-side. Add these environment variables to the Vercel project (Project Settings → Environment Variables):

| Variable | Purpose |
| --- | --- |
| ADMIN_PASSWORD | A strong, unique password for /nmcosta |
| ADMIN_SESSION_SECRET | A cryptographically random secret with at least 32 characters |
| GITHUB_TOKEN | A GitHub fine-grained personal access token with Contents: Read and write access to nmcosta5/3dportfolio |

Do not place these secrets in React code, src/data/portfolio.json, or any committed .env file. After adding or changing environment variables, redeploy the Vercel project.

The dashboard uses a signed, HTTP-only, SameSite=Strict session cookie with an eight-hour expiry. Login attempts are rate-limited. Uploads currently accept PNG, JPG, WebP, GIF, PDF, ZIP, Markdown, TXT and CSV files up to 2.8 MB each. Executable web files such as HTML and JavaScript are deliberately not accepted as public uploads.

### Local development

The visual dashboard is available at http://localhost:5173/nmcosta when using Vite, but the admin API is a Vercel serverless function. To test sign-in and GitHub publishing locally, use Vercel CLI with the three server-side variables available in your local Vercel environment:

```bash
npx vercel dev
```

Never commit a local environment file containing these secrets.
