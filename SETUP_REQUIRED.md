# JOE Store setup

## Supabase project

The app uses the existing Supabase project JOE-s-store (ljmgvyvbvinrcdmxptrx). Database changes for newsletter consent, profile fields, coupons, promotional banners, and sales are in supabase/migrations.

Set local and Vercel variables from .env.example. Never expose a service-role key through a NEXT_PUBLIC variable.

## Google sign-in

1. Create a Google OAuth web client in Google Cloud Console.
2. Add https://ljmgvyvbvinrcdmxptrx.supabase.co/auth/v1/callback as an authorized redirect URI.
3. In Supabase Dashboard → Authentication → Sign In / Providers → Google, enable Google and enter the OAuth client ID and secret.
4. In Authentication → URL Configuration, allow the production origin and /auth/callback. Add http://localhost:3000/auth/callback for local work.
5. Test on the exact production hostname.

Google OAuth requires the Google-issued client ID and secret; they are not present in this repository.

## Passkeys

The app opts into Supabase WebAuthn passkeys. Supabase Auth must also have passkeys enabled. Set the relying-party ID to the production hostname without a scheme or path, and add its exact HTTPS origin. Local development uses localhost and http://localhost:3000. 127.0.0.1 is a different origin and will be rejected. Production passkeys require HTTPS.

## Auth email and SMTP

Branded templates are in supabase/templates. In Supabase Dashboard → Authentication → Email Templates, use the matching HTML and subject. Configure an SMTP provider under Authentication → SMTP Settings and verify its sender domain. Keep SMTP credentials in Supabase only.

SMTP provider credentials are not in the repository; email delivery still needs dashboard configuration.

## Newsletter campaigns

Newsletter uses consent and double opt-in. Admin campaigns use Resend. Add RESEND_API_KEY, RESEND_FROM_EMAIL, and production NEXT_PUBLIC_SITE_URL to Vercel server environment variables. Verify the sender domain first, then test with an internal confirmed address before sending to customers.

## Admin access

The admin link is rendered only when the signed-in user's UUID exists in public.admin_users. The project currently has no admin membership. An authorized owner must add the intended Auth UUID in Supabase; do not grant by email alone.

## Phone verification

Phone verification uses Supabase Auth SMS OTP. Configure an SMS provider in Supabase Authentication → SMS. WhatsApp and contact fields are stored in profiles; only the Auth phone number receives OTP verification.

## Deployment

Set NEXT_PUBLIC_SITE_URL to the canonical deployed origin in Vercel and redeploy. Allow the same origin and /auth/callback in Supabase. Passkeys bind to the hostname, so use one canonical domain consistently.
