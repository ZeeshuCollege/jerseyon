# Jerseyon — 3D Sports Jersey Customizer

Multi-page custom sports jersey storefront built with **React + Vite (JSX)**, **Three.js / React Three Fiber**, **Supabase (Postgres, Auth, Edge Functions)**, **Cloudinary**, and **Cloudflare Pages**.

## Local Development

```bash
npm install
cp .env.example .env.local
npm run dev
```

## Verification Scripts

```bash
npm run lint
npm test
npm run build
```

## Supabase Setup

1. Create a Supabase project and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `.env.local`.
2. Apply migrations in `supabase/migrations/`:
   - `0001_initial_schema.sql`
   - `0002_seed_starter_catalog.sql`
3. Deploy Edge Functions in `supabase/functions/`:
   - `create-order`
   - `admin-update-order`
   - `cloudinary-upload-signature`
4. Set server-only secrets inside Supabase Edge Function Secrets (never in `VITE_*` variables):
   - `CLOUDINARY_CLOUD_NAME`
   - `CLOUDINARY_API_KEY`
   - `CLOUDINARY_API_SECRET`
5. Create an admin user in Supabase Auth and promote their row in `public.profiles`:
   ```sql
   update public.profiles set role = 'admin' where id = '<AUTH_USER_UUID>';
   ```

## Cloudflare Pages Deployment

- Connect `ZeeshuCollege/jerseyon` (`main` branch).
- Build command: `npm run build`
- Build output directory: `dist`
- SPA fallback is included via `public/_redirects`.
- Add `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_CLOUDINARY_CLOUD_NAME`, and `VITE_WHATSAPP_NUMBER` in Cloudflare Pages environment variables.
