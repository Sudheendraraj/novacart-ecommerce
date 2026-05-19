# E-Commerce Backend

Express + MongoDB backend for the E-Commerce project.

Setup:

1. Copy `.env.example` to `.env` and update values.
2. Install dependencies:

```
npm install
```

3. Start dev server:

```
npm run dev
```

Seed sample data:

```
npm run seed
```

API endpoints overview:

- `POST /api/auth/register` - Register user
- `POST /api/auth/login` - Login
- `GET /api/products` - List products
- `POST /api/products` - Create product (admin)
 - `GET /api/categories` - List categories
 - `POST /api/categories` - Create category (admin)
 - `GET /api/products` - List products (supports `search`, `category`, `min`, `max`, `sort`, `page`, `limit`)
	 - `sort` values: `newest`, `price_asc`, `price_desc`, `rating`