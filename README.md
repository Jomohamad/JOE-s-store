# JOE's Store

Premium dark gaming marketplace starter, built with Next.js, React, TypeScript, Tailwind CSS 4, Framer Motion, PostgreSQL, and Prisma.

## What is included

- Responsive gaming storefront, game catalog/detail pages, product pages, global search suggestions, cart drawer and cart page.
- Checkout steps with server-side product lookup, stock checks, and price calculation. Orders are created as pending; payment is never marked successful by the mock provider.
- PostgreSQL Prisma schema for users/roles, games, products, orders, fulfillment state, wishlist, coupons, reviews, testimonials, and idempotency records for payment events.
- Email/password and Google sign-in through Auth.js with role checks on account/admin routes. Seed can promote an admin using environment credentials.
- Development seed for 10 games, 33 products, two coupons, and testimonials.
- Payment and fulfillment provider interfaces; isolated development mock payment provider and manual fulfillment provider.
- Dynamic route metadata, Open Graph metadata, product/game sitemap, robots rules, legal policy pages, and `.env.example`.

## Run locally

1. Install Node.js 20.9+ and PostgreSQL 15+.
2. Copy `.env.example` to `.env` and set `DATABASE_URL` and a long random `NEXTAUTH_SECRET`.
3. Install dependencies: `npm install`.
4. Create the local database, then run `npm run db:migrate -- --name init`.
5. Optionally set `ADMIN_EMAIL` and a strong `ADMIN_PASSWORD` in `.env` to create a development admin, then load sample games/products: `npm run db:seed`.
6. Start the app: `npm run dev`, then open http://localhost:3000.

Useful scripts: `npm run build`, `npm start`, `npm run lint`, `npm run typecheck`, `npm run db:migrate`, and `npm run db:seed`.

## Configuration

See `.env.example` for `DATABASE_URL`, `NEXTAUTH_SECRET`, `NEXTAUTH_URL`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `PAYMENT_PROVIDER`, `PAYMENT_SECRET`, and the development admin email/password placeholders. Set up a Google OAuth client and add `http://localhost:3000/api/auth/callback/google` as an authorized redirect URI. For deployment, use the matching HTTPS callback URL for the production domain. Google sign-in creates a customer account on first consent; the database migration must be applied before OAuth is enabled. Currency, locale, store name, support email, and description are centralized in `src/config/store.ts`.

## Integrations and production readiness

`src/server/payments.ts` defines the payment provider boundary. The mock provider creates only a development pending-order reference and is rejected in production. Implement a provider adapter that verifies signed webhooks, persist each provider event in `PaymentEvent` using its unique event ID, and make order transition plus fulfillment enqueue idempotent before enabling live payments. Never collect or store card numbers in this app.

`src/server/fulfillment.ts` defines the fulfillment boundary. The included manual provider queues orders for operator action; connect a publisher-approved top-up or code provider and persist provider references and retries before automatic fulfillment.

The current build is a commerce foundation, not a finished production deployment: admin CRUD screens, coupon application rules, password reset, full account/order detail and wishlist workflows, email notifications, verified payment webhook endpoints, payment provider credentials, and automated fulfillment must be completed before taking real orders. The schema and provider boundaries are ready to support those additions. Admin dashboard access is role-checked, but management operations are not exposed. Legal copy is placeholder text and should be reviewed for your jurisdiction and business.

Placeholder artwork comes from Unsplash at runtime. Replace it with licensed or original assets for production. Product fixtures in `src/lib/catalog.ts` support the no-database visual demo; the `/api/catalog` endpoint and checkout use PostgreSQL records populated by the seed.
