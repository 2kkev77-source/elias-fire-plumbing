# ELIAS FIRE & PLUMBING LTD website

A responsive React website with a Supabase-powered admin area, project photo gallery, customer request inbox, and email notifications.

## What is included

- Public home page with company information, service cards, project gallery, phone/WhatsApp/email links, quote form, and a floating message widget.
- Admin sign-in at `/admin`. The administrator can update homepage text, upload/delete project photos, and review the latest 100 quote/chat requests.
- Supabase database and storage policies. Anonymous visitors can only read public site content/photos; customer requests are written by the Edge Function and readable only by admins.
- Supabase Edge Function sends new requests to `eliasfireplumbing@gmail.com` using Resend.

## Run locally

1. Install Node.js 22 or newer.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local` and add your Supabase project URL and anon/publishable key.
4. Run `npm run dev`.

The public website can be previewed without Supabase, but forms and admin login require the setup below.

## Supabase and email setup

1. Create a Supabase project and install the Supabase CLI.
2. Link this project and apply the database migration:

   ```powershell
   supabase login
   supabase link --project-ref YOUR_PROJECT_REF
   supabase db push
   ```

3. In Supabase Authentication, create an administrator user with `eliasfireplumbing@gmail.com` and a strong password. Do not enable public sign-up.
4. In the Supabase SQL Editor, grant that account website-admin access:

   ```sql
   insert into public.site_admins (user_id)
   select id
   from auth.users
   where email = 'eliasfireplumbing@gmail.com'
   on conflict (user_id) do nothing;
   ```

5. Create a Resend account, verify a sending domain, and choose a sender address on that verified domain.
6. Set the Edge Function secrets and deploy it:

   ```powershell
   supabase secrets set RESEND_API_KEY=re_your_key RESEND_FROM="ELIAS FIRE & PLUMBING <website@your-verified-domain.com>"
   supabase functions deploy submit-lead
   ```

   Supabase supplies `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` to deployed Edge Functions. Never put the service-role key or Resend key in frontend environment variables.

7. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `.env.local` for local work and in your hosting provider's environment settings for deployment. Redeploy the frontend after changing environment variables.

## Deployment

Build with `npm run build` and deploy the generated `dist` directory to a static host that supports SPA rewrites (for example, route `/admin` to `index.html`). Set the two `VITE_` variables in the host's build environment.

### GitHub Pages

The repository includes a GitHub Actions workflow for GitHub Pages. In the repository settings, open **Pages**, set **Build and deployment → Source** to **GitHub Actions**, and save. The workflow deploys on each push to `main`; the site URL will be `https://2kkev77-source.github.io/elias-fire-plumbing/`.

To enable Supabase features on Pages, add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` as repository **Variables** under **Settings → Secrets and variables → Actions → Variables**. These are public frontend settings; never add a service-role key or Resend key there.

The sender address must belong to a domain verified with Resend. Customer submissions are saved in Supabase before the email notification is attempted, so an email-provider issue does not erase the request; the form reports that case rather than showing a false success.
