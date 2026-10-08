# JOE's Store

Premium dark gaming marketplace starter, built with Next.js, React, TypeScript, Tailwind CSS 4, Framer Motion, Supabase Postgres, and Prisma.

## What is included

- Responsive gaming storefront, game catalog/detail pages, product pages, global search suggestions, cart drawer, and cart page.
- Supabase Postgres database via Prisma for accounts, catalog, prices, stock, orders, promotions, testimonials, and editable store/homepage settings.
- Protected admin editor for store branding and homepage copy, games, products, coupons, and testimonials. Edits are validated server-side and take effect from the database.
- Email/password and Google sign-in through Auth.js with role checks on account/admin routes.
- PostgreSQL migrations and a development seed for 10 games, 33 products, coupons, testimonials, and an optional admin account.
- Checkout steps with server-side product lookup, stock checks, and price calculation. Orders stay pending until a real payment provider confirms them.
- Payment and fulfillment provider interfaces, dynamic metadata, sitemap, robots rules, and legal policy pages.

## Supabase setup

1. Create a Supabase project and copy its project reference and database password from the project dashboard. Keep the database password private.
2. In the Supabase SQL Editor, create a dedicated Prisma role with `BYPASSRLS` (the app uses server-side Prisma rather than the browser Data API):

   ```sql
   create user prisma with password 'USE_A_LONG_RANDOM_PASSWORD' bypassrls createdb;
   grant prisma to postgres;
   grant all on schema public to prisma;
   ```

3. Copy `.env.example` to `.env` and replace the Supabase connection placeholders. Use the Supavisor transaction pooler URL on port `6543` for `DATABASE_URL` and session pooler URL on port `5432` for `DIRECT_URL`. URL-encode special characters in the password. Set a long random `NEXTAUTH_SECRET` and your public site URL.
4. Install packages and create the schema:

   ```bash
   npm install
   npx prisma generate
   npm run db:migrate -- --name init
   ```

   Prisma migrations enable RLS on public application tables; the server-only Prisma role bypasses RLS. Do not expose the database password or Prisma connection URL in `NEXT_PUBLIC_*` variables.
5. To seed the catalog and create the first admin, set `ADMIN_EMAIL` and a strong `ADMIN_PASSWORD` in `.env`, then run:

   ```bash
   npm run db:seed
   ```

6. Start the app with `npm run dev`. Sign in using the configured admin credentials, then open `/admin` to change the store settings, homepage hero, game catalog, products, promotions, and testimonials. For Google sign-in, configure `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`, with `/api/auth/callback/google` as the authorized redirect URL.

Supabase's browser Data API is not used for admin editing; all database writes are handled by authenticated server routes. Supabase Studio remains available for direct database inspection and maintenance.

## Vercel deployment

Import `Jomohamad/JOE-s-store` into Vercel, set the Vercel project root to this repository, then add the production variables from `.env.example` in Project Settings. Set `DATABASE_URL` and `DIRECT_URL` to the Supabase pooler strings, `NEXTAUTH_SECRET`, `NEXTAUTH_URL`, and `NEXT_PUBLIC_APP_URL` to the Vercel production URL, and add Google OAuth values if enabling Google sign-in. Apply Prisma migrations and run the seed against Supabase before using the admin editor. Never commit `.env` files or expose database credentials in client-side variables.

## Integrations and production readiness

`src/server/payments.ts` defines the payment provider boundary. The mock provider creates only a development pending-order reference and is rejected in production. Implement a provider adapter that verifies signed webhooks, persists each event idempotently, and enqueues fulfillment before enabling live payments. Never collect or store card numbers in this app.

`src/server/fulfillment.ts` defines the fulfillment boundary. The included manual provider queues orders for operator action; connect an approved top-up or code provider and persist provider references and retries before automatic fulfillment.

The admin editor manages content and catalog data, not customer credentials, payment records, or order state. Payment, automatic delivery, password reset, and production legal copy still require production-specific providers and review.

Placeholder artwork comes from Unsplash at runtime. Replace it with licensed or original assets for production. Currency, locale, store name, support email, hero content, and hero image are editable in the admin editor.

