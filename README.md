# Apna Durg

**Ek shehar, ek community, ek platform.**

Apna Durg is a mobile-first local community and business discovery platform for Durg, Chhattisgarh.

## Live test preview

The first preview uses sample data. Likes, filters, draft posts and the business form are browser-only and are not shared with other users. Do not enter sensitive or real personal information into this preview.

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

## GitHub Pages preview

1. Open repository **Settings → Pages**.
2. Under **Build and deployment → Source**, choose **GitHub Actions**.
3. Open **Actions → Deploy Apna Durg to GitHub Pages**.
4. Choose **Run workflow** on branch `main`.
5. When deployment succeeds, open the published URL shown by the workflow.

The Vite base path is configured for `/apna-durg/`.

## Roadmap

- [x] Responsive home and navigation prototype
- [x] Community feed interactions (demo/local state)
- [x] Shop and service discovery screens (sample listings)
- [x] PWA manifest and service worker shell
- [x] GitHub Actions build verification
- [x] GitHub Pages deployment workflow
- [x] Initial Supabase schema and Row Level Security policies
- [ ] Create Supabase project and configure the project URL/publishable key
- [ ] Connect real authentication, posts, image uploads and moderation
- [ ] Business owner onboarding and admin approval
- [ ] Local events, jobs and marketplace
- [ ] Production privacy, safety and backup review

## Security

Never commit Supabase service-role keys, passwords, or private environment files. The browser must only use a Supabase publishable/anon key protected by Row Level Security (RLS). Do not make real personal or business contact data public without explicit consent.

## License

MIT. See [LICENSE](LICENSE).
