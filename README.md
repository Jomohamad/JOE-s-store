# JOE's Store

A dark gaming storefront built with Next.js 15, React, TypeScript, Tailwind CSS 4, Supabase Auth, and Supabase PostgreSQL. Categories, games, products, store settings, coupons, testimonials, and scheduled offers are database records. The storefront reads them through the Supabase Data API; admin writes use a cookie-authenticated Supabase client and RLS.

## Features

- Email/password registration and login, Google OAuth, cookie-backed sessions, password recovery, and account sign-out through Supabase Auth.
- Admin-only `/admin`, `/admin/categories`, and `/admin/offers` pages. Admin membership comes from `public.admin_users`, never editable user metadata.
- Dynamic game catalog and categories, product prices, homepage settings, testimonials, and coupons.
- Scheduled percentage and fixed-amount offers. A Postgres view filters start/end timestamps using database time. Checkout recalculates discounts from current product/offer records on the server and persists order totals to Supabase PostgreSQL.
- RLS on application tables, audit records for admin content changes, and a public-read/admin-write `store-media` Storage bucket.

## Supabase setup

1. Create a Supabase project. In Project Settings → API, copy the Project URL and publishable key. Choose a strong database password and keep it private.
2. Copy `.env.example` to `.env.local`. Set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `DATABASE_URL`, `DIRECT_URL`, and `NEXT_PUBLIC_APP_URL`. `SUPABASE_SERVICE_ROLE_KEY` is optional and unused by the app. Never expose it through a `NEXT_PUBLIC_` variable.
3. Install dependencies and link/push the migrations:

   ```bash
   npm install
   npx supabase login
   npx supabase link --project-ref YOUR_PROJECT_REF
   npx supabase db push --linked --include-seed
   ```

   This applies `supabase/migrations` and the idempotent sample catalog in `supabase/seed.sql`. It creates profiles, admin membership, categories, games, products, offers, coupons, testimonials, settings, orders, order items, audit logs, the active-offers view, RLS policies, and the storage bucket/policies.

4. Create the restricted server checkout role in the Supabase SQL Editor. Use a unique password, and keep its connection URL only in server-side environment variables:

   ```sql
   create role prisma login password 'USE_A_UNIQUE_LONG_RANDOM_PASSWORD';
   grant usage on schema public to prisma;
   grant select on public.products, public.offers to prisma;
   grant select (id) on public.orders to prisma;
   grant insert on public.orders, public.order_items to prisma;
   ```

   The role has no RLS bypass and can only read checkout catalog rows and insert orders. RLS policies permit those operations only for the server connection role. Use its Supavisor transaction/session pooler URLs for `DATABASE_URL` and `DIRECT_URL`.

5. In Supabase Authentication → URL Configuration, set the Site URL to your local or production origin and allow `/auth/callback` URLs. Enable Google in Authentication → Providers if Google sign-in is needed. In Google Cloud, set the authorized redirect URI to `https://YOUR_PROJECT_REF.supabase.co/auth/v1/callback`.
6. Create the first account from `/register`. Then promote that existing user once using the Supabase SQL Editor:

   ```sql
   insert into public.admin_users (user_id)
   select id from auth.users where email = 'owner@example.com'
   on conflict (user_id) do nothing;
   ```

   This is an initial bootstrap action. Afterward, manage categories, offers, games, products, and store content from the app's `/admin` pages. There is no public admin promotion flow.

## Local development

```bash
npm install
npm run dev
```

Useful checks:

```bash
npm run lint
npm run typecheck
npm run build
```

## Data and offer rules

- Add and reorder categories at `/admin/categories`; disable a category to hide it from public catalog reads.
- Create and update games/products in the database editor at `/admin`. Product and game records use category IDs from Supabase.
- Schedule offers at `/admin/offers` with local date/time inputs. The browser converts those values to ISO timestamps. PostgreSQL stores `timestamptz` values, keeps future and expired records for admins, and exposes only currently active offers through `active_offers`.
- The storefront refreshes catalog data periodically and hides offers when their end time passes. Checkout independently reloads product and offer records using database `now()` and calculates the final amount server-side. Values sent from the browser never determine order prices.
- Category/product images can use a URL or be uploaded to the `store-media` bucket from the admin editor. The bucket is publicly readable; only admins can write to it.

## Security

- The browser receives only the Supabase URL and publishable key. Supabase Auth stores sessions in secure cookies through `@supabase/ssr` and middleware refreshes them.
- Every admin page and mutation verifies the signed-in Supabase user and an `admin_users` row. RLS independently blocks non-admin writes. User metadata and client-provided role fields are not used for authorization.
- RLS is enabled on public tables. Anonymous users can read only active catalog records, active scheduled offers, public settings, and active testimonials. `admin_users` has no client insert/update/delete grants.
- Do not commit `.env`, `.env.local`, Supabase keys, database URLs, payment secrets, or OAuth credentials. The optional service-role environment variable is server-only and is not used by this implementation.

## Deployment

Configure the same required variables in Vercel Project Settings → Environment Variables for Preview and Production. Set `NEXT_PUBLIC_APP_URL` to the production domain, update Supabase Auth Site URL/redirect allow-list, then apply the Supabase migration and seed using the CLI commands above. Verify the production database and Google provider before sharing the public URL.

The included payment provider is a development boundary, not a live payment integration. Configure a real payment processor and signed webhook handling before accepting payments. Automatic digital fulfillment also needs an approved provider. Review legal content, support details, and artwork rights before production use.

## Git

Keep `.env.local` and other secrets out of commits. Commit `.env.example`, Supabase migrations, and seed data. Push code through the repository's approved GitHub branch workflow.
