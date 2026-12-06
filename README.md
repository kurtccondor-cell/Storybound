# Storybound Books

Storybound is a full-stack bookstore built for Figma Make. It combines a
responsive React storefront with Next.js server routes and a managed Payload
backend. Customers can register, verify email, sign in, maintain a profile,
search the catalog, keep a browser cart, place orders, and submit moderated
reviews. Application administrators get a separate `/staff` workspace.

## Architecture

- **Frontend:** React 19, Next.js App Router, Tailwind CSS v4
- **Backend/API:** Next.js route handlers and Payload Local API
- **Data:** Figma-managed Payload database and file storage
- **Authentication:** Payload email/password authentication with an isolated
  HTTP-only `app-session` JWT cookie
- **Email:** Nodemailer over SMTP
- **CMS:** Payload Admin at `/admin` for Figma/CMS editors
- **Application administration:** `/staff` for users whose app role is `admin`

The original request named Express and PostgreSQL. Figma Make’s connected
backend is Next.js + Payload with a platform-managed database, so no database
adapter, connection string, migrations, or separate Express process is needed.
Payload creates and evolves the schema from the collection definitions.

## How the pieces connect

1. Public server components read the catalog from Payload through cached helpers
   in `src/lib/catalog.ts`.
2. Catalog and media collection hooks invalidate list and book-detail cache
   tags after changes.
3. Browser forms call server-only route handlers under
   `src/app/(frontend)/api/`. Those handlers validate and allowlist input before
   invoking Payload with access control enabled.
4. Payload hashes passwords. Registration generates a random email token,
   stores only its SHA-256 hash, and expires it after 24 hours.
5. Nodemailer sends the verification link. In development, when SMTP is absent,
   the complete verification URL is printed to the server terminal.
6. Cart state stays in local storage. Checkout re-reads every book and price on
   the server before creating an owned order.
7. CMS admins and public app users are separate auth collections and sessions.

## Local setup

The Make development server is managed automatically. For a standalone clone:

1. Install the toolchain versions declared in `.mise.toml`.
2. Install dependencies:

   ```bash
   pnpm install
   ```

3. Copy the environment template:

   ```bash
   cp .env.example .env
   ```

4. Add SMTP credentials to `.env`. For development you may leave SMTP blank;
   verification links will be logged to the terminal.
5. Optionally fill `INITIAL_ADMIN_*`. The first application admin is created
   once when no matching account exists. Use a password of at least 8
   characters.
6. Start the app outside Figma Make:

   ```bash
   pnpm dev
   ```

In Figma Make, Payload database credentials and storage settings are injected by
the platform and must not be added to `.env`.

## Main routes

- `/` — homepage
- `/catalog` — searchable and filterable catalog
- `/books/[slug]` — book details and reviews
- `/cart` — cart and order placement
- `/account` — registration and login
- `/verify-email` — email confirmation callback
- `/dashboard` — protected profile, orders, and reviews
- `/staff` — protected application admin workspace
- `/admin` — platform-managed Payload CMS

## Security notes

- Payload uses bcrypt-compatible password hashing and never returns password
  hashes to the browser.
- Verification tokens are random, stored only as SHA-256 hashes, single-use,
  and checked against a 24-hour expiry.
- App sessions use an HTTP-only, secure-in-production, same-site cookie.
- Login and registration have IP-window throttling; Payload additionally locks
  accounts after repeated login failures.
- All user mutations allowlist fields and enforce ownership or administrator
  roles inside Payload access rules and server handlers.
- Catalog queries use Payload operators rather than interpolated SQL.
- React escapes rendered user text, while field lengths and enums are validated
  on both API and collection boundaries.
- Role, order total, owner, status, and verification fields are server-owned.

## Commands

```bash
pnpm exec tsc --noEmit       # strict TypeScript check
pnpm build                   # Payload-aware production build
pnpm format                  # format with oxfmt
figma make verify-deploy     # verify Make production delivery
```

## Deployment

1. Configure SMTP and the optional initial app admin through Make environment
   variables.
2. Use **Publish** in Figma Make. The managed deployment includes the Next.js
   server, Payload API/Admin, database connection, and file storage.
3. Set `APP_BASE_URL` to the final public origin so emailed verification links
   point at the published site.
4. After changing the published origin, update `APP_BASE_URL` and publish again.

Catalog changes made in Payload invalidate the catalog and affected detail-page
cache tags. A later visitor receives refreshed content without a source-code
redeploy.
