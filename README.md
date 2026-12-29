# Pet Skin AI Screening Platform

## Overview

This project is a mobile-first pet skin screening MVP for dog and cat owners. It supports image upload from a phone camera or gallery, validates image quality, performs AI preliminary screening, surfaces a traffic-light risk result, matches relevant supplements, stores screening history, tracks product clicks, and provides an analytics dashboard for admin testing.

## Features

- Mobile-first landing page and onboarding flow
- Pet profile capture for name, species, and optional metadata
- Camera / gallery image upload with client-side compression
- Image validation and quality feedback
- Live OpenAI-compatible vision screening without a mock fallback in the production screening API
- Green / Yellow / Red result reporting
- Product and supplement suggestion matching based on indicators
- Dr. Zhang’s Happy Farm supplement attribution
- Product click tracking and redirect flow, with an in-memory fallback when PostgreSQL is not configured
- Screening history and report review
- Admin analytics dashboard and table
- Privacy consent and disclaimer messaging
- Demo mode for presentation use

## Architecture

The app uses a Next.js App Router structure with a service-layer design:

- lib/ai: AI provider abstraction, mock provider, and risk logic
- lib/recommendation: product recommendation matching
- lib/analytics: click tracking helpers and analytics payloads
- lib/validation: schemas and image checks
- app/api: HTTP API endpoints for members, screenings, products, analytics, and admin
- prisma: database schema and future migrations

## Tech Stack

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS
- Prisma + PostgreSQL
- Zod validation
- Lucide React icons

## Project Structure

- app/
- lib/
- prisma/
- public/
- .env.example
- README.md

## Environment Variables

Copy .env.example to `.env.local` and add server-approved values:

- DATABASE_URL
- DIRECT_URL
- AI_API_KEY
- AI_PROVIDER
- AI_API_URL
- AI_MODEL
- NEXT_PUBLIC_APP_URL
- SCREENING_TOKEN_SECRET
- ADMIN_SECRET
- LINE credentials when LINE LIFF is configured

## Database Setup

1. Install PostgreSQL locally or use Supabase/Neon.
2. Create a database named pet_skin_ai.
3. Set DATABASE_URL and DIRECT_URL in .env.
4. Run Prisma migration commands after install.

## Prisma Migration

```bash
npx prisma generate
npx prisma migrate dev --name init
```

## AI Provider Setup

Gemini is the default live provider. Copy `.env.example` to `.env.local`, set `AI_PROVIDER=gemini`, and configure server-only `GEMINI_API_KEY`. `GEMINI_MODEL` defaults to `gemini-3.5-flash-lite`. Google account/project free-tier eligibility and quotas are account- and region-dependent; if quota is exhausted, the app displays an error and does not generate a mock result.

OpenAI remains optional: set `AI_PROVIDER=openai` (or legacy `vision_api`) and configure `AI_API_KEY`/`OPENAI_API_KEY`. `AI_API_URL` is optional for OpenAI and `AI_MODEL` defaults to `gpt-4o`. Restart the dev server after changing environment variables.

The `/demo` scenarios use deterministic mock reports for presentation only. The mock provider is never used by the real upload-and-screen flow.

Screening history and product-click counts are stored in the current browser's local storage and are not shared between devices. The current admin analytics endpoint still contains sample values; server-wide persistence requires applying the Prisma schema/migrations and configuring PostgreSQL.

## Image Storage Setup

The storage layer is abstracted and can support Supabase, Cloudinary, or S3-compatible storage. The default project uses a mock placeholder configuration and will be ready for provider-specific integration later.

## Local Development

```bash
npm install
cp .env.example .env
npm run dev
```

Visit http://localhost:3000.

## Database and Prisma 7

Prisma 7 uses `prisma.config.ts` for the datasource URL and a PostgreSQL driver adapter. Set `DATABASE_URL` and `DIRECT_URL`, then:

```bash
npx prisma generate
npx prisma migrate deploy
```

The migration in `prisma/migrations/20261126091500_product_upgrade` adds product health models, clinic/veterinarian records, reminders, notifications, consent, audit logs, and secure-image references. Existing databases must have the original Prisma tables before applying it.

## Demo Mode

The demo page provides preset runs for:

- Demo Green
- Demo Yellow
- Demo Red

## API Documentation

The application includes API routes for:

- POST /api/members
- POST /api/pets
- POST /api/screenings
- POST /api/screenings/analyze
- GET /api/screenings/:id
- GET /api/members/:id/screenings
- GET /api/products
- GET /api/recommendations/:screeningId
- POST /api/analytics/product-click
- GET /api/admin/analytics
- GET /api/admin/screenings
- GET /api/health

## Deployment

This is designed for deployment on Vercel with a PostgreSQL backing database such as Supabase or Neon. Set production environment variables in the Vercel project dashboard.

## Security

- Keep API keys in environment variables
- Never expose secret keys in the browser
- Validate all inputs on the server
- Use secure redirect handling for product clicks
- Protect admin routes in a production deployment

## Privacy

This app processes pet images and owner metadata for preliminary screening. The UI includes consent wording and a privacy notice, and it does not expose uploaded images publicly.

## Known Limitations

- Live AI inference requires a configured OpenAI-compatible vision provider. Missing or failed provider configuration returns an unavailable state; demo scenarios are isolated and explicitly labeled.
- Image storage currently records an abstraction and retention-ready schema but does not yet upload bytes to Supabase or S3. Configure and implement an approved private provider before production use.
- Database persistence requires a reachable PostgreSQL database and successful migration deployment.
- Owner and veterinarian authentication are deployment-level areas that require an identity provider or a complete password/session implementation. The current veterinary workspace uses a configured credential and does not independently verify a veterinary license.
- Product catalog details require manufacturer-verified ingredients, warnings, usage instructions, and sponsorship disclosure.

## Future Development

- Real AI provider integration with vision model
- Actual storage and upload provider implementation
- Authentication and member protection
- Real analytics aggregation and dashboards
- Custom-trained model pipeline for species-specific screening

## Production Notes

This MVP is intended as a demo-ready assessment tool, not a veterinary diagnostic device. The UI clearly labels the output as preliminary AI screening and instructs users to consult a veterinarian when needed.
