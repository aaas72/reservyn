# Security Policy

## Supported Versions

Reservyn is currently in active pre-1.0 development. Security fixes are applied to the `main` branch.

| Version | Supported |
| ------- | --------- |
| `main`  | Yes       |

## Reporting a Vulnerability

Please **do not** open a public GitHub issue for security vulnerabilities, especially issues involving:

- Bidding manipulation, race conditions, or anti-sniping bypasses
- Payment, escrow, or order state tampering
- Authentication, session, or authorization bypasses
- Exposure of user data or secrets

Instead, please report the issue privately using **GitHub Security Advisories** on the repository (`Security` tab -> `Report a vulnerability`), or contact the project admin directly.

Include:

- A clear description of the vulnerability and potential impact
- Steps to reproduce or a minimal proof of concept
- Affected files or endpoints, if known

We aim to acknowledge reports within 48 hours and provide an assessment or fix timeline within 7 days.

## Contributor Security Hygiene

- Never commit `.env` files, API tokens, or payment gateway credentials.
- Never use real personal data in tests, seed scripts, or issue reports.
- Keep dependencies updated and avoid unmaintained packages.
