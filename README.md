# آل شلتوت — Landing Page

Static, production-ready landing page built with pure HTML5, CSS3 and vanilla JavaScript.

Features:
- Arabic RTL layout using the Cairo font.
- Dark / Light mode persisted in `localStorage`.
- Floating particles, orbiting icons, and glassmorphism visuals.
- Accessible markup (ARIA attributes), SEO meta tags and JSON-LD structured data.
- Lazy-loading images, intersection-observer reveals, animated counters.

Run locally:

Run locally:

```bash
# Serve the folder (simple static server). Example using Python 3:
python3 -m http.server 8000
# then open http://localhost:8000 in your browser
```

Production notes:

- This project is pure static frontend (no backend). For production deploy to any static host (Netlify, Vercel, GitHub Pages, or your own CDN).
- The page includes ARIA attributes, keyboard controls (Esc to close search, Ctrl/Cmd+K to open search, Arrow keys for testimonials), a focus-trap for the search modal, and prefers-reduced-motion support.
- Replace the placeholder images in `assets/images` and `assets/icons` with your final assets. Use optimized WebP/AVIF where possible for better Lighthouse scores.

Quick tips to optimize for Lighthouse:

- Pre-compress/minify assets and serve them with proper caching headers.
- Convert large images to modern formats and provide appropriate sizes + `srcset`.
- Serve from HTTPS and a performant CDN.


Notes:
- All assets are included as SVG or data-URI placeholders. Replace `assets/images/*` and `assets/icons/*` with production images as needed.
- No backend required.
