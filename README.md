# Apna Durg

**Ek shehar, ek community, ek platform.**

Apna Durg is a mobile-first local community and business discovery platform for Durg, Chhattisgarh.

## Current status

This repository contains the first frontend prototype (React + Vite + TypeScript + PWA shell). The current feed and directory use sample data stored in the browser session. No real user accounts, posts, business submissions, bookings, or payments are connected yet.

## Run locally

Requirements: Node.js 22+

```bash
npm install
npm run dev
```

Production build:

```bash
npm run build
npm run preview
```

## Deploy

Build command: `npm run build`  
Output directory: `dist`

The app can be deployed as a static site to Cloudflare Pages. Connect this repository and select the build command and output directory above.

## Roadmap

- [x] Responsive home and navigation prototype
- [x] Community feed interactions (demo/local state)
- [x] Shop and service discovery screens (sample listings)
- [x] PWA manifest and service worker shell
- [ ] Supabase database, authentication and Row Level Security
- [ ] Real post creation, image uploads and moderation
- [ ] Business owner onboarding and admin approval
- [ ] Local events, jobs and marketplace
- [ ] Production privacy, safety and backup review

## Project principles

- Hindi-friendly, simple, mobile-first experience
- Basic browsing should remain free
- User phone numbers are private unless explicitly shared
- Public business listings require moderation
- Never publish unverified emergency or civic alerts

## Security

Do not commit secrets, Supabase service-role keys, or private environment files. Production database access must use Row Level Security (RLS) and least-privilege policies.

## License

MIT. See [LICENSE](LICENSE).
