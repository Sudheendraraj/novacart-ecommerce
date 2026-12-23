# NovaCart · Full-Stack E-Commerce Portfolio

A responsive e-commerce application showcasing **React, JavaScript, REST APIs, Node.js, Express, MongoDB, authentication, business logic, and testing**. The storefront and read-only admin preview work without a database in a clearly labelled demo mode.

> Portfolio project — not a commercial store. All demo products, ratings, images and orders are synthetic. No payment is collected.

## Screenshots

### Storefront

![NovaCart storefront](docs/screenshots/01-storefront.png)

### Product catalogue

![Product filtering and catalogue](docs/screenshots/02-catalogue.png)

### Administration

![Read-only admin dashboard](docs/screenshots/05-admin-analytics.png)

See [more screenshots](docs/screenshots/) for cart, checkout, product management and mobile.

## Features

| Shopper | Administration | Engineering |
| --- | --- | --- |
| Catalogue, search, category/price filtering, sorting, pagination | Product creation, editing and deletion in API mode | Shared API contract and explicit offline demo |
| Product details, cart, wishlist | Category creation and stock editing | JWT authentication, bcrypt password hashing and backend role checks |
| Demo checkout and order history | Order list and validated status progression | Catalogue-derived prices, quantity validation, order ownership |
| Session-scoped cart and wishlist | Order-value charts, status breakdown and read-only public preview | Fixture-based HTTP tests, build, lint and CI |

Demo browsing, checkout and admin viewing run in the browser using synthetic data. The API mode is designed to connect to a local MongoDB database; it never falls back to demo if the API fails.

## Architecture

```mermaid
flowchart LR
    UI["React + Vite storefront"] --> Mode{"Selected data mode"}
    Mode -->|"demo (default)"| Mock["Synthetic catalogue and session storage"]
    Mode -->|"api"| API["Express REST API"]
    API --> Auth["JWT, role checks and validation"]
    Auth --> Data["Mongoose models"]
    Data --> DB[("MongoDB")]
    API --> Tests["Node test runner / fixture HTTP tests"]
```

```text
frontend/
  src/components/    Shared navigation, product cards, loading/error states
  src/contexts/      Authentication context
  src/data/          Synthetic catalogue and orders
  src/pages/         Shop, account, orders and admin pages
  src/utils/         Demo/API data adapter
  public/            Synthetic product photography
backend/
  controllers/       REST business logic
  routes/            Route definitions
  middleware/        Auth and error handling
  models/            Mongoose schemas
  utils/             Order policy and helpers
  test/              Unit and fixture-based HTTP tests
docs/
  screenshots/       Actual browser captures
.github/workflows/   CI
```

## Get started: zero-configuration demo

Requires Node.js 22.12+ and npm. Node 24 also works.

```sh
cd frontend
npm ci
npm run dev
```

Open the localhost URL printed by Vite. No MongoDB, credentials or API are required. Click **Sign in** to enter a synthetic shopper session, or **View admin preview** for the read-only admin dashboard. Guest cart items are moved into a shopper session when entering it. Browser demo data is session-scoped and persists across refreshes in the same tab.

## Optional local MongoDB API mode

Use a **dedicated local development database** named `novacart_demo`; do not use a production database.

1. Start MongoDB locally. The API is developed for the currently locked Mongoose driver.
2. In `backend`, copy `.env.example` to `.env` (PowerShell: `Copy-Item .env.example .env`; Linux: `cp .env.example .env`).
3. Set a private random `JWT_SECRET` (at least 32 characters) and a unique `SEED_ADMIN_PASSWORD` (12–72 bytes). Never commit the actual values.
4. Install, optionally seed and launch the API:

```sh
cd backend
npm ci
npm run seed
npm run dev
```

The seed is limited to a local `novacart_demo` MongoDB URL and adds missing sample records without deleting existing users or products. The local seeded admin email is `admin@novacart.local`; its password is the one you chose. Sign up normally for a customer account.

In another terminal, copy `frontend/.env.example` to `frontend/.env.local` and set:

```dotenv
VITE_MODE=api
VITE_API_BASE=http://localhost:5000
```

Then run `npm run dev` in `frontend`. If Vite chooses a different port, update the backend `CLIENT_URL` to the exact origin and restart it.

### Environment variables

| Variable | Location | Purpose |
| --- | --- | --- |
| `MONGO_URI` | Backend | Local MongoDB URL |
| `JWT_SECRET` | Backend | Private signing secret |
| `SEED_ADMIN_PASSWORD` | Backend | Private local seed password |
| `HOST`, `PORT` | Backend | Loopback bind and API port |
| `CLIENT_URL` | Backend | Allowed browser origin(s), comma-separated |
| `VITE_MODE` | Frontend | `demo` or `api` |
| `VITE_API_BASE` | Frontend | API base URL in API mode |

Frontend variables are public at build time; never add secrets to them.

## API overview

| Method | Endpoint | Access |
| --- | --- | --- |
| GET | `/api/health` | Public process check |
| POST | `/api/auth/register`, `/api/auth/login` | Public; rate limited |
| GET | `/api/auth/profile` | Authenticated |
| GET | `/api/products`, `/api/products/:id`, `/api/categories` | Public |
| POST / PUT / DELETE | `/api/products`, `/api/products/:id` | Admin |
| POST / DELETE | `/api/categories`, `/api/categories/:id` | Admin |
| POST | `/api/products/:id/reviews` | Authenticated |
| GET / POST | `/api/cart`, `/api/cart/add`, `/api/cart/update`, `/api/cart/remove` | Authenticated (optional backend cart endpoints) |
| POST | `/api/orders` | Authenticated |
| GET | `/api/orders/my-orders`, `/api/orders/:id` | Owner or authorized admin |
| GET | `/api/orders`, `/api/orders/summary`, `/api/admin/users` | Admin |
| PUT | `/api/orders/:id/status` | Admin |

Use `Authorization: Bearer <token>` after login in API mode. Product listing accepts `search`, `category`, `min`, `max`, `sort` (newest/price_asc/price_desc/rating), `page` and `limit`. Checkout accepts product IDs, quantities, a shipping address and `paymentMethod: "demo"`; all monetary values are calculated by the backend.

## Checks

```sh
cd backend
npm ci
npm test
cd ../frontend
npm ci
npm run lint
npm run build
```

CI performs these checks without database credentials. See [verification and review](docs/REVIEW_AND_VERIFICATION.md) for what was tested and remaining limitations.

## Publish a public demo

Import this repository into Vercel, set **Root Directory: frontend**, framework Vite, install `npm ci`, build `npm run build`, output `dist`. Leave `VITE_MODE` unset or set it to `demo`. Hash routing and relative asset paths also support static subdirectory hosting (e.g. GitHub Pages). The existing failed deployment workflow has been replaced with CI; deployment is manual.

Do not put your local MongoDB or backend on the public internet for a portfolio demo.

## Limitations

- Demo data is intentionally synthetic; generated catalogue imagery is for illustration.
- This is not a production-ready commerce system. Live MongoDB transactions, concurrency-safe stock reservation, payment processing, server-side checkout idempotency, and cross-device cart synchronization are not implemented. Stock is checked at order creation, but not reserved or decremented.
- Password recovery and social login are intentionally omitted rather than represented by nonfunctional controls.
- Review creation is an API capability, not a storefront submission form.
- Admin analytics display order value, not confirmed revenue. The public demo admin cannot mutate records.
- The API remains local-only by default. Before commercial/public API deployment, review token storage, persistent rate limiting, data privacy, HTTPS, operational safeguards and authorization.
