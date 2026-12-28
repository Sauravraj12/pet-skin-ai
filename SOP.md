# Pet Skin AI — Operating SOP

## Start the application

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env.local` when local overrides are needed.
3. Configure an approved AI provider and PostgreSQL before starting live features.
4. Run `npm run dev`.
5. Open `http://localhost:3000`.

## Upload a pet photograph

1. Open the skin-check flow.
2. Enter pet details and consent.
3. Choose camera or gallery.
4. Use a clear, close, well-lit image of visible skin/fur.
5. Submit JPEG, PNG, or WebP only.
6. The app validates the photo and live AI availability before screening.

## How screening works

The server validates the image, asks the configured vision provider to inspect the supplied pixels, validates the provider JSON against a Zod schema, and derives the report. Production screening does not return a mock successful result when the provider fails. Demo routes/scenarios are presentation-only and must be labeled.

## Interpret risk levels

- Green: no obvious concerning visible signs in the supplied image; continue routine care and monitoring.
- Yellow: possible visible changes; monitor and seek veterinary advice if persistent or worsening.
- Red: concerning visible signs; prompt licensed veterinary evaluation is recommended.

The result is preliminary and educational, not a diagnosis.

## Product matching

The recommendation service matches detected concerns to configured catalog tags. Partner product data must be approved before publication. Do not treat matched products as diagnosis, cures, or veterinary prescriptions.

## Verify tracking

When PostgreSQL is configured, verify screenings and product clicks in Prisma/PostgreSQL. The buy action should fail visibly if tracking cannot be written; it must not claim success. Database availability and credentials are environment-dependent.

## Update product information

Update `lib/recommendation/recommendationEngine.ts` only after partner approval. Remove or clearly label placeholders for images, prices, ingredients, availability, and purchase URLs. Do not invent clinical benefits or claims.

## Manage API credentials

Store credentials in `.env.local` or the hosting provider's encrypted environment settings. Never commit secrets or add them to frontend variables. Rotate credentials if committed or exposed. Shared Git history should not be rewritten silently.

## Deploy updates

1. Run `npm run lint`, `npm test`, and `npm run build`.
2. Configure only approved server and public environment variables in Vercel.
3. Configure PostgreSQL and run required Prisma migrations.
4. Deploy and verify the live health/screening routes.
5. Record actual deployment URL and test evidence.

## Troubleshoot failures

- AI not configured: verify `AI_PROVIDER`, `AI_API_KEY`/`OPENAI_API_KEY`, model, and API URL.
- Billing/quota: provider account and quota.
- Database unavailable: verify `DATABASE_URL`/`DIRECT_URL`, network access, Prisma schema, and migrations.
- Tracking failure: confirm PostgreSQL write permissions and product/session IDs.
- Build/type failure: run `npm run build` and address the reported file.
