# Pet Skin AI — Project Audit

Audit date: 2026-12-28

This audit reflects the repository currently in this workspace. It is not a claim of deployment or partner approval.

| Feature | Current Status | Missing Work | Priority |
|---|---|---|---|
| AI Vision Screening | Partial | Verify live provider behavior and production credentials; provider-specific integration tests; remove demo-only material from production presentation | High |
| Image Upload | Partial | Mobile workflow and deployed-provider verification; report photo retention/preview design | High |
| Traffic-Light Report | Partial | Report photo and complete timestamp presentation; submitted photo should not be stored unnecessarily | High |
| External Authority Links | Partial | External resources can be displayed; verify partner URLs/content and partner-specific relevance | High |
| Product Matching | Partial | Replace unverified catalog prices, clinical claims, and internal placeholder purchase targets with approved partner data | High |
| LINE Integration | Missing | LIFF/login and authorized LINE user identification | High |
| Prisma Tracking | Partial | Database environment, migrations, anonymous/session identity, and live database click/screening verification | Critical |
| Security | Partial | Secret history cleanup/rotation, live database authorization review, and production session controls | Critical |
| Vercel Deployment | Partial | Build passes locally; deployment credentials and production environment variables are required | High |
| Documentation | Partial | README and SOP need to distinguish live/demo behavior and partner prerequisites | Medium |

## Existing Working Features

- Next.js App Router application with mobile-oriented screens.
- Camera/gallery image selection and JPEG/PNG/WebP validation.
- Live OpenAI-compatible vision-provider abstraction; no automatic mock fallback in the production screening API.
- Zod response validation and conservative risk processing.
- Green/yellow/red report and recommendation UI.
- Reusable product recommendation engine with tests.
- Prisma/PostgreSQL schema covering screenings, products, and clicks.
- Local screening history and demo presentations.
- Image-signature and validation-token tests.
- Successful local production build and lint baseline.
- Existing test suite: 16 passing tests.

## Missing or incomplete features

- Education resources have been added to the report, but partner URL/content approval remains external.
- LINE LIFF and authorized LINE identity are not implemented.
- Database and live product tracking require a configured PostgreSQL environment.
- Live buy destinations are not verified and must not be fabricated.
- The report should display the submitted photo only according to an approved, minimal-retention design.
- Vercel deployment and environment configuration require authorization.

## Security findings

- `.env.local` is ignored and not listed among tracked files, but a real-looking API key is present in the workspace and must be treated as exposed/rotated.
- API keys appear in repository history in older `.env.example` versions. Shared history should not be silently rewritten. Rotate affected credentials and use provider revocation/rotation controls.
- `.env.example` is tracked and should contain placeholders only.
- The live API key must not be copied into source, logs, screenshots, or documentation.

## Known limitations

- No credentials or database are assumed to be available.
- Live AI/provider success cannot be claimed without credentials and a real-image test.
- Partner products, approved descriptions, ingredients, prices, availability, and purchase URLs require partner confirmation.
- No deployment success is claimed without an actual verified deployment.
