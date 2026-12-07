# r_ecom

An online store with a customer storefront and an admin panel.

| Part | Stack | Folder | URL |
|---|---|---|---|
| API | NestJS 10, TypeORM, JWT auth | `backend/` | http://localhost:4000/api |
| Database | PostgreSQL 16 (Docker) | `docker-compose.yml` | localhost:5440 |
| Website + admin | Next.js 14 (App Router), Tailwind | `frontend/` | http://localhost:3100 |

## Run it

```bash
# 1. Database (from the r_ecom folder)
docker compose up -d

# 2. API
cd backend
npm install
npm run start:dev

# 3. Website (new terminal)
cd frontend
npm install
npm run dev
```

On first start the API creates the tables, an admin account, and 8 sample products.

- Admin sign-in: the `ADMIN_EMAIL` / `ADMIN_PASSWORD` in `backend/.env` (default `admin@recom.local` / `admin123` — change it).
- Admin panel: http://localhost:3100/admin

If you already have PostgreSQL installed, skip Docker and set the `DB_*` values in `backend/.env`.

## What's included

**Customers** browse and search products, filter by category, sort by price, view a product's description, price and image, add to cart, register/sign in, check out (cash on delivery), see their orders, and cancel a pending order.

**Admins** get full create / read / update / delete on:
- Products: name, description, price, stock, category, visible/hidden, image upload (JPG/PNG/WEBP/GIF/AVIF, 5 MB max) or image URL
- Categories
- Orders: change status (pending → processing → shipped → delivered, or cancelled), edit delivery details, delete
- Users: add customers or admins, change role/password, delete

Plus an overview page with revenue, order counts and low-stock alerts.

### Business rules
- Stock is checked and reduced in a locked transaction when an order is placed, so two buyers can't oversell.
- Cancelling an order returns its items to stock. Cancelled orders can't be reopened.
- Orders keep a copy of each product's name, image and price, so editing or deleting a product doesn't change past orders.
- Admins can't delete themselves or remove their own admin role.

## API overview

| Method | Path | Access |
|---|---|---|
| POST | `/api/auth/register`, `/api/auth/login` | public |
| GET | `/api/auth/me` | signed in |
| GET | `/api/products`, `/api/products/:id` | public |
| GET | `/api/products/admin/all`, `/api/products/admin/:id` | admin |
| POST / PATCH / DELETE | `/api/products`, `/api/products/:id` | admin |
| POST | `/api/products/upload` (multipart `file`) | admin |
| GET | `/api/categories` | public |
| POST / PATCH / DELETE | `/api/categories/:id` | admin |
| POST | `/api/orders` | signed in |
| GET | `/api/orders/mine` · POST `/api/orders/:id/cancel` | signed in (own orders) |
| GET / PATCH / DELETE | `/api/orders`, `/api/orders/:id` | admin |
| GET / POST / PATCH / DELETE | `/api/users`, `/api/users/:id` | admin |
| GET | `/api/stats` | admin |

## Production notes
- `synchronize: true` in `backend/src/app.module.ts` auto-creates tables. Switch to TypeORM migrations before going live.
- Set a long random `JWT_SECRET` and a real admin password.
- Uploaded images are stored in `backend/uploads/`; use persistent storage or S3 in production.
- The sample product photos are random placeholders from picsum.photos. Replace them from the admin panel.
