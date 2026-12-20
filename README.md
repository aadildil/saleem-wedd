# Saleem & Fahmidha Wedding Website (React)

## Requirements
- Node.js 20.19+ or 22.12+

## Run locally
```bash
npm install
npm run dev
```

## Production build
```bash
npm run build
```
Upload the contents of `dist/` to your static host, or connect this repository to Vercel. Vercel will detect Vite automatically.

## Important autoplay note
The app attempts audible playback as soon as it loads. Chrome, Safari and other browsers may block audible autoplay until the visitor interacts with the page. React cannot override that browser policy; the app retries after the first intentional click or keyboard interaction.

All existing photos, videos and music are in `public/assets/`. The approved cinematic hero background is `public/assets/hero-wedding-bg.webp`.
