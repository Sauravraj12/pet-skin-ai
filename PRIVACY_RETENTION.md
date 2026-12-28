# Photo and Data Retention

The current screening route does not store the uploaded photograph in the application database or object storage; it sends the image to the configured vision provider for request-time analysis. This may not be the provider's zero-retention behavior. Verify the provider account/API data-retention policy before production.

## Required approval

The product owner and privacy/legal reviewer must approve:

- upload purpose and explicit consent wording;
- whether the provider may retain request images;
- application image retention (currently should be no longer than the request unless a different approved policy is implemented);
- screening record retention;
- deletion and export procedure;
- authorized access and log retention;
- applicable Taiwan/local privacy requirements.

Do not enable indefinite photograph storage or product analytics without this approval. Uploaded photographs should not be retained unless a documented, approved purpose and deletion schedule exist.
