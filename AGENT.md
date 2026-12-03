# AGENT.md — CrewUp Development Guide & Rules

This file defines the tech stack, coding conventions, commands, and strict rules for AI coding agents and contributors working in the **CrewUp** repository.

---

## 1. Tech Stack

### Frontend (Root `/`)
- **Framework:** React `19.x` (`react`, `react-dom`)
- **Build Tool / Dev Server:** Vite `8.x` (`@vitejs/plugin-react`), with `/api` dev proxy targeting `http://localhost:4000` (`vite.config.js`)
- **Routing:** `react-router-dom` `7.x` (`BrowserRouter`, `Routes`, `Route`, `Outlet`)
- **Styling:** Tailwind CSS `3.x` + PostCSS + Autoprefixer (`tailwind.config.js`, `src/index.css`)
  - Custom theme colors: `brand` (`#B4F461` / hover `#9DEB41`), `dark.bg` (`#0F1311`), `dark.surface` (`#1A1D1C`), `dark.border` (`#2A2E2C`), `light` (`#F3F4F6`), `light.muted` (`#9CA3AF`)
  - Fonts: `Inter` (`font-sans`), system monospace (`font-mono`), plus Google Fonts loaded in `index.html` (`Hanken Grotesk`, `JetBrains Mono`, `Material Symbols Outlined`)
- **Icons:** `lucide-react`
- **Linting:** ESLint `10.x` (`@eslint/js`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`, `globals`)
- **Module System:** ES Modules (`"type": "module"` in `package.json`)

### Backend (`Backend/`)
- **Runtime / Server:** Node.js + Express `5.x` (`express`)
- **Database / ODM:** MongoDB via Mongoose `9.x` (`mongoose`)
- **Authentication:** `jsonwebtoken` (JWT stored in an `httpOnly` cookie named `token`) + `cookie-parser`
- **Password Hashing:** `bcrypt` (`saltRounds = 10`)
- **CORS & Config:** `cors` (`credentials: true`, origin validated against `ALLOWED_ORIGIN` and `http://localhost:<port>`), `dotenv`
- **Validation & Utilities:** `express-validator`, `uuid`
- **Dev Watcher:** `nodemon`
- **Module System:** ES Modules (`"type": "module"` in `Backend/package.json`)

### Media & Static Assets
- Cloudinary-hosted `.webp` URLs defined in `src/constants/cloudinaryImages.js` (`CLOUDINARY_IMAGES`)
- Local static images in `src/assets/`

---

## 2. Project Structure

```text
CrewUp/
├── src/
│   ├── App.jsx                         # Route tree (Layout, GuestRoute, ProtectedRoute)
│   ├── main.jsx                        # App entry wrapped in AuthProvider
│   ├── index.css                       # Tailwind directives & base styles
│   ├── utils/api.js                    # Shared API_BASE & fetchJSON helper
│   ├── context/
│   │   ├── AuthContext.js              # React AuthContext
│   │   └── AuthProvider.jsx            # Session bootstrap, login, logout
│   ├── hooks/useAuth.js                # Hook to consume AuthContext
│   ├── constants/cloudinaryImages.js   # Hosted image URL map
│   ├── data/eventsData.js              # Static placeholder data (non-live only)
│   ├── components/
│   │   ├── common/                     # Button, Card, Input, Navbar, Footer, Layout, ProtectedRoute, GuestRoute
│   │   ├── organizer_portal/           # OrganizerSidebar
│   │   ├── EventCard.jsx
│   │   ├── FilterSidebar.jsx
│   │   └── OrgCard.jsx
│   └── pages/
│       ├── main/                       # Home, ExploreEvents, EventDetails, About
│       ├── auth/                       # LoginSelection, RegisterSelection, VolunteerLogin/Register, OrgLogin/Register
│       ├── volunteer_portal/           # VolunteerDashboard
│       ├── organizer_portal/           # OrganizerDashboard, OrganizerManageEvents, OrganizerManageVolunteers, OrganizerCreateEvent
│       ├── admin_portal/               # AdminDashboard, AdminManageEvents, AdminManageOrgs
│       ├── legal/                      # PrivacyPolicy, Terms, ContactSupport, VolunteerGuidelines
│       └── Organizations.jsx
├── Backend/
│   ├── index.js                        # Express setup, MongoDB connection, CORS, /api routes
│   ├── seed.js                         # Database seed script
│   ├── model/                          # user.js, event.js, organization.js, registration.js
│   ├── controller/                     # authController.js, eventController.js, organizationController.js, registrationController.js, useController.js
│   ├── routes/                         # auth.js, events.js, organizations.js, registrations.js, users.js
│   ├── middlewares/                    # checkToken.js, logger.js
│   └── utils/                          # helpers.js, validationSchemas.js
├── eslint.config.js                    # Covers both src/**/*.{js,jsx} and Backend/**/*.js
├── tailwind.config.js
├── vite.config.js
└── test_browser.mjs                    # Puppeteer console/error smoke check script
```

---

## 3. Build, Dev, Test, and Lint Commands

### Frontend (run from repository root)
```bash
npm run dev       # Start Vite dev server (proxies /api -> http://localhost:4000)
npm run build     # Build production bundle into dist/
npm run preview   # Preview the dist/ build locally
npm run lint      # Run ESLint across src/**/*.{js,jsx} and Backend/**/*.js
```

### Backend (run from `Backend/`)
```bash
npm run dev       # Start Express server with nodemon (auto-restart on change)
npm start         # Start Express server with node index.js
npm run seed      # Run Backend/seed.js to seed MongoDB
npm test          # Currently unconfigured placeholder (exits 1: "Error: no test specified")
```

### Testing Status
- There is currently **no automated unit/integration test framework** (no Jest/Vitest configured in root `package.json`, and `Backend/package.json` `npm test` is a placeholder).
- `test_browser.mjs` is a standalone Puppeteer smoke script targeting `http://localhost:5173/` (note: `puppeteer` is not declared in `package.json`).
- Before finishing any change, always run `npm run lint` and `npm run build` from the root directory to verify there are no ESLint or build errors.

---

## 4. Coding Format & Conventions

### General
- **Plain JavaScript / JSX only** — do not introduce TypeScript unless explicitly requested.
- **ES Modules only** (`import ... from ...` / `export`). Never use `require()` or `module.exports`.
- **Indentation:** 2 spaces across all JS, JSX, and config files.
- **Unused identifiers:** ESLint enforces `no-unused-vars` (`error`). Prefix intentionally unused arguments or destructured variables with `_` (e.g., `_err`, `const { password: _, ...rest } = ...`).
- **Formatting:** No Prettier config exists in the repo; match the exact quote/semicolon style of the file you are editing.

### Backend (`Backend/**/*.js`)
- **Quotes & Semicolons:** Use double quotes (`"..."`) and semicolons (`;`) on every statement.
- **Relative Imports:** Always include the explicit `.js` extension (e.g., `import User from "../model/user.js";`).
- **File Naming:**
  - Models: `Backend/model/<singular>.js` (lowercase, exports PascalCase Mongoose model as default).
  - Controllers: `Backend/controller/<resource>Controller.js` (named async exports).
  - Routes: `Backend/routes/<resource>.js` (lowercase, exports `router` as default).
- **Schema & Query Style:**
  - Use `snake_case` for schema field names where established (`start_time`, `end_time`, `image_url`, `participant_count`, `is_remote`, `created_by`).
  - Always strip internal/sensitive fields with `.select("-__v")` or `.select(["-password", "-__v"])`.
  - Wrap DB handlers in `try { ... } catch (err) { return res.status(400).json(err); }`.
  - Standard error payload: `{ error: "Message" }`. Standard action success payload: `{ message: "Message" }`.
- **Route Ordering:** Always place fixed routes (e.g., `/profile`, `/my`) **before** parameterized `/:id` routes so they are not shadowed.
- **Auth Middleware:** Protect private routes using `checkToken` (`Backend/middlewares/checkToken.js`), which verifies the `token` cookie (or Bearer header) and attaches `req.user`.

### Frontend (`src/**/*.{js,jsx}`)
- **React Rules:** Must satisfy `eslint-plugin-react-hooks` and `eslint-plugin-react-refresh`.
- **Async Fetching Pattern:** In `useEffect`, use a `let cancelled = false;` flag in cleanup to avoid setting state on unmounted components, and handle `loading` and `error` states explicitly.
- **Routing & Guards:** Register all new pages in `src/App.jsx`. Wrap public/volunteer routes in `<Layout />`, unauthenticated-only auth routes in `<GuestRoute />`, and role-restricted portals in `<ProtectedRoute allowedRoles={[...]} redirectTo="..." />`.
- **Styling:** Use Tailwind utility classes and the configured theme tokens (`bg-dark-bg`, `bg-dark-surface`, `border-dark-border`, `text-brand`, `bg-brand`, `text-light`, `text-light-muted`).

---

## 5. Strict Rules

1. **Never modify `.env` files.**
   - Do not read, edit, overwrite, or commit `.env` or `Backend/.env`. If a new environment variable is needed, document its key name in `Backend/.env.example` (without secrets) and instruct the user.

2. **Always use existing utility functions, hooks, and shared components before creating new ones.**
   - **API requests:** Always use `fetchJSON` and `API_BASE` from `src/utils/api.js` (which automatically prefixes `API_BASE` and sets `credentials: "include"`). Do not hardcode `http://localhost:4000` or duplicate `fetch` wrapper helpers.
   - **Auth state:** Always use `useAuth()` from `src/hooks/useAuth.js` (`AuthProvider` in `src/context/AuthProvider.jsx`). Do not build parallel auth contexts or attempt to read the `httpOnly` `token` cookie from client JS.
   - **UI & Assets:** Reuse components in `src/components/common/` (`Button`, `Input`, `Card`, `Navbar`, `Footer`, `Layout`, `ProtectedRoute`, `GuestRoute`), `EventCard`, `OrgCard`, `FilterSidebar`, and `CLOUDINARY_IMAGES` from `src/constants/cloudinaryImages.js`.
   - **Backend helpers:** Reuse `hashPassword` / `comparePassword` from `Backend/utils/helpers.js` and `checkToken` from `Backend/middlewares/checkToken.js`.

3. **Never rename intentional legacy identifiers.**
   - Keep `Backend/controller/useController.js` (filename) and `updatedUser` (exported handler) exactly as named.

4. **Never expose passwords or weaken auth/cookie settings.**
   - Always omit `password` from user payloads (`.select(["-password", "-__v"])` or object destructuring).
   - Keep `httpOnly: true` and environment-aware `secure` / `sameSite` flags (`process.env.NODE_ENV === "production"`) in `authController.js` and `checkToken.js`.

5. **Never wire live pages to static mock data.**
   - `src/data/eventsData.js` is static placeholder data only. Database-backed views must fetch from `/api/...`.

6. **Never install new dependencies or introduce TypeScript unprompted.**
   - Use packages already in `package.json` and `Backend/package.json` unless the user explicitly approves adding a new dependency.

7. **Keep changes strictly scoped and always verify.**
   - Only modify files required for the current task; do not refactor unrelated files.
   - Run `npm run lint` and `npm run build` after edits to confirm zero lint or build errors before reporting completion.
