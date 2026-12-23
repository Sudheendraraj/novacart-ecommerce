# NovaCart — review and verification

## Scope
Reviewed the user-provided updated E-Commerce archive. Built a cleaned, locally verified portfolio edition instead of implementing a commercial marketplace. The source archive is untouched. No production services, GitHub repository or MongoDB database were modified.

## Findings and implementation
| Original issue | Resolution |
| --- | --- |
| Actual environment files and thousands of installed dependencies included | New release excludes all real env files, node_modules, build output and logs; safe examples and root ignore rules added. Remote commit history has not been scanned. |
| Missing express-async-handler and order summary import prevented startup | Local Promise error wrapper, corrected import and independently loadable Express app. |
| Order details exposed without ownership checking; checkout trusted browser prices | Owner/admin access checks; server-side catalogue pricing, integer quantities, stock availability, shipping validation and allowed status transitions. |
| Frontend session, catalogue, inventory fields and wishlist were inconsistent | Shared data adapter, session authentication, aligned product fields, shared guest/user-scoped cart and wishlist, server-backed filters with pagination in API mode. |
| False payment/social login controls and random reviews | Clearly labelled demo checkout, no card data or real payment, deterministic synthetic ratings; unsupported password recovery and social sign-in removed. |
| Seed could erase existing data | Restricted local additive seed, unique manually configured admin password. |
| Public frontend required a localhost API | Explicit synthetic default demo; static hash navigation and read-only admin preview; API mode does not fall back to demo. |
| Basic documentation and absent tests | Root README, CI, screenshot gallery, fixture-backed tests and reproducible browser smoke script. |
| Old dependencies flagged by audit | Upgraded React Router, Axios, Vite, Express, Mongoose and supporting dependencies; removed unused mail/upload/nodemon packages. |

## Verified results
- Clean dependency installs via npm ci for both packages.
- Backend Node test runner: **9 passed, 0 failed, 0 skipped**. Includes pure order policy tests and HTTP route tests with injected model fixtures for authentication, admin access, ownership and server-derived prices/stock validation. These are **not live MongoDB integration tests**.
- Frontend ESLint: exit 0, no lint errors or warnings. npm warns that ESLint 9 is no longer supported; pinned compatibility version remains a development-only maintenance item.
- Vite production build: passed. 90 modules transformed; approximately 267 kB JS (88 kB gzip), 12 kB CSS (3 kB gzip).
- npm audit: **0 vulnerabilities** in both complete dependency graphs at time of verification. This is not a guarantee of application security.
- Isolated Chromium browser, actual local production build: category filtering, product detail, wishlist, cart quantity state, guest-cart transfer to demo shopper, demo checkout, order confirmation, session reload, admin overview and read-only product catalogue. No browser console/page errors or failed requests during the smoke run.
- No horizontal page overflow on tested home/catalogue screens at 360, 390, 768, 1024 and 1440 px widths.
- Actual frontend browser screenshots in docs/screenshots. Products and sales data are synthetic; sample product photography was AI-generated.

## Reproduction
After installing and building the demo, run `npm run preview` in frontend on port 4173. Install Python Playwright locally (`pip install playwright`, then `python -m playwright install chromium`). From project root, run `python scripts/browser_smoke.py`. The script can accept CHROMIUM_EXECUTABLE and NOVACART_PREVIEW_URL via environment variables.

## Remaining limitations / publishing conditions
- No authenticated live MongoDB connection or live CRUD/inventory workflow was exercised. The API mode needs local MongoDB verification before deployment. The public demo does not need it.
- Inventory is validated against catalogue stock but not decremented/reserved; concurrent checkout, server-side idempotency and actual payment are intentionally out of scope.
- Browser cart/wishlist and demo order state are scoped to the current session/tab. The optional backend cart routes are not used by the current frontend.
- No Lighthouse audit, full accessibility certification, remote Git history scan or actual Vercel deployment was performed.
- Original ZIP contained real env configuration files. Check all existing remote branches/history and rotate any valid secrets previously exposed before pushing. A clean new ZIP cannot erase earlier commits.
- Public-facing demo is suitable for a portfolio. Production commerce/security readiness is not claimed.
