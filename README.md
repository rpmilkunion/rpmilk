# RP MILK UNION LTD — Full-stack starter

Responsive customer storefront + separate admin portal. Guest checkout, Cash on Delivery only.

## Stack
React + Vite frontend, Express API, PostgreSQL database.

## Run locally
1. Install Node.js 20+ and PostgreSQL.
2. Create a PostgreSQL database named `rpmilk`.
3. In `server`, copy `.env.example` to `.env`, set `DATABASE_URL`, `JWT_SECRET` (32+ random characters), `ADMIN_EMAIL`, and `ADMIN_PASSWORD` (14+ characters).
4. Run `npm install`, `npm run db:init`, `npm run db:seed`, `npm run dev` in `server`.
5. In another terminal, in `client`, copy `.env.example` to `.env`, run `npm install`, `npm run dev`.
6. Open the Vite URL. Admin is at `/admin`.

## Production
Deploy the API to a Node host and PostgreSQL to a managed database. Deploy `client/dist` to a static host. Configure HTTPS, `COOKIE_SECURE=true`, exact `FRONTEND_ORIGIN`, `VITE_API_URL`, backups, monitoring and secrets in the host environment. Run schema and seed scripts as a release step.

## Before accepting real orders
Replace sample products/prices, add approved product photography, real company contacts and policies; confirm delivery PIN-code coverage, delivery fee, tax treatment, stock process, refund/cancellation policy and legal/licensing information. Test order concurrency, admin security, mobile devices and backup restore. Add an SMS/email provider if customer notifications are required.

This is deployable source code, not a hosted or audited production service. It does not accept online payments. No real orders are processed until deployed and connected to your operations.
