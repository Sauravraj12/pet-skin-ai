# Credential Exposure and Rotation

The workspace `.env.local` has been sanitized and the tracked `.env.example` contains placeholders only. This does not revoke or rotate any previously used credential.

The repository administrator must:

1. revoke/rotate every AI, database, LINE, admin, and veterinarian credential that appeared in committed or shared environments;
2. replace production and local credentials;
3. purge them from logs, screenshots, CI variables, and deployment variables before reusing;
4. search provider dashboards and Git history for exposed key prefixes/values;
5. use provider key revocation controls and database password rotation;
6. update Vercel/CI environment variables without adding them to source;
7. decide whether to rewrite shared Git history only with repository-owner/legal approval.

Do not silently rewrite shared history. Rotation and revocation are required even if history is later cleaned.
