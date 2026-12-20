# FreshMart test guide

## Automated checks

```bash
npm test
npm run test:ui
docker build -t freshmart-pos:test .
```

- `npm test` runs API, feature, localization, and security regression tests.
- `npm run test:ui` runs the headless UI smoke suite and requires the workflow's temporary `jsdom` development dependency.
- The GitHub Actions workflow builds the Docker image, starts a disposable container with CI-only credentials, and checks `/healthz`.

## Security regression coverage

The security suite checks salted scrypt password hashes, password verification, session token creation and expiry, inactive-user rejection, session revocation, and cookie parsing. These are focused unit-level contracts, not a complete penetration test.

## Test environment safety

Use disposable database and backup paths and non-production credentials. Never point automated tests at a customer database or use production payment credentials. CI disables secure cookies only for its isolated local Docker smoke test.

## Remaining manual validation

Test restore procedures, physical peripherals, browser/device combinations, offline recovery under real network loss, reverse-proxy behavior, local tax/fiscal rules, and customer-specific operational procedures before a production rollout.
