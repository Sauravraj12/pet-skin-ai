# LINE / LIFF Integration Preparation

The application currently provides a normal web fallback. LINE user identity is not fabricated or inferred.

## Required partner-owned configuration

- LINE channel ID
- LINE channel secret
- LINE LIFF ID
- Authorized LIFF endpoint URL
- Official account QR/deep-link configuration

Set `LINE_CHANNEL_ID`, `LINE_CHANNEL_SECRET`, and `LINE_LIFF_ID` only in server/host secrets except for values explicitly required by the LIFF SDK/public app configuration. Channel secrets must never use `NEXT_PUBLIC_*`.

## Remaining implementation

1. Add the LIFF SDK and initialize with the approved `LIFF_ID`.
2. Request only the identity scopes approved for the partner journey.
3. Verify LIFF/OIDC identity server-side; never trust a browser-only LINE user ID.
4. Encrypt or minimize stored identifiers and document consent/retention.
5. Configure the LIFF endpoint and Official Account QR/deep link in LINE Developers.
6. Test in LINE mobile and ordinary web fallback.

Until partner credentials and authorization are supplied, the normal web journey remains available.
