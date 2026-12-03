# ARCHITECTURE.md — CrewUp System Architecture

## 1. High-Level Overview

**CrewUp** is a full-stack volunteer and eco-tech event coordination platform structured into a **React + Vite** frontend at the repository root and a **Node.js + Express + Mongoose** REST API in [Backend/](file:///d:/Project/Academic%20Project/CrewUp/Backend).

```mermaid
flowchart LR
  Browser["Browser (React 19 SPA)"]
  Vite["Vite Dev Server /api Proxy\n(or VITE_API_BASE_URL)"]
  Express["Express 5 API\n(Backend/index.js)"]
  AuthMW["checkToken Middleware\n(JWT httpOnly Cookie)"]
  Controllers["Controllers\n(auth, users, events, orgs, registrations)"]
  Mongo["MongoDB\n(Mongoose 9 ODM)"]

  Browser -->|"fetchJSON('/api/...')\ncredentials: 'include'"| Vite
  Vite -->|"http://localhost:4000"| Express
  Express --> AuthMW
  AuthMW --> Controllers
  Express -->|"Public GET / Login / Register"| Controllers
  Controllers --> Mongo
```

---

## 2. Frontend Architecture (`src/`)

### Entry & Global State
- **[src/main.jsx](file:///d:/Project/Academic%20Project/CrewUp/src/main.jsx):** Mounts `<App />` inside `<StrictMode>` and `<AuthProvider>`.
- **[src/context/AuthProvider.jsx](file:///d:/Project/Academic%20Project/CrewUp/src/context/AuthProvider.jsx) & [src/hooks/useAuth.js](file:///d:/Project/Academic%20Project/CrewUp/src/hooks/useAuth.js):**
  - On mount, calls `GET /api/users/profile` via `fetchJSON` to hydrate `user` from the `httpOnly` `token` cookie.
  - Exposes `{ user, loading, login, logout }`. `logout()` calls `POST /api/auth/logout` and clears `user` state.

### API Layer
- **[src/utils/api.js](file:///d:/Project/Academic%20Project/CrewUp/src/utils/api.js):**
  - `API_BASE`: reads `import.meta.env.VITE_API_BASE_URL` (trailing slash stripped) or defaults to `""` (using Vite's `/api` proxy in [vite.config.js](file:///d:/Project/Academic%20Project/CrewUp/vite.config.js)).
  - `fetchJSON(path, options = {})`: defaults `credentials: "include"`, throws `Error("Request failed: <status>")` on non-2xx responses, and returns parsed JSON.

### Routing & Access Control ([src/App.jsx](file:///d:/Project/Academic%20Project/CrewUp/src/App.jsx))
| Scope | Guard / Layout | Routes |
|---|---|---|
| Public Pages | `<Layout />` | `/`, `/events`, `/events/:id`, `/about`, `/organizations` |
| Legal Pages | `<Layout />` | `/legal/privacy`, `/legal/terms`, `/legal/support`, `/legal/guidelines` |
| Auth Pages | `<Layout />` → `<GuestRoute />` | `/auth/login`, `/auth/register`, `/auth/volunteer-login`, `/auth/volunteer-register`, `/auth/org-login`, `/auth/org-register` |
| Volunteer Portal | `<Layout />` → `<ProtectedRoute allowedRoles={['volunteer']} />` | `/volunteer/dashboard` |
| Organizer Portal | `<ProtectedRoute allowedRoles={['organization']} />` (uses `OrganizerSidebar`) | `/organizer/dashboard`, `/organizer/events`, `/organizer/volunteers`, `/organizer/create-event` |
| Admin Portal | Direct routes (URL-only, currently unguarded & static UI) | `/admin/dashboard`, `/admin/events`, `/admin/orgs` |

### Styling & Assets
- **[tailwind.config.js](file:///d:/Project/Academic%20Project/CrewUp/tailwind.config.js) & [src/index.css](file:///d:/Project/Academic%20Project/CrewUp/src/index.css):** Dark theme (`dark.bg`: `#0F1311`, `dark.surface`: `#1A1D1C`, `dark.border`: `#2A2E2C`, `brand`: `#B4F461`, `light`: `#F3F4F6`, `light.muted`: `#9CA3AF`).
- **[src/constants/cloudinaryImages.js](file:///d:/Project/Academic%20Project/CrewUp/src/constants/cloudinaryImages.js):** Central map (`CLOUDINARY_IMAGES`) of 16 `.webp` images hosted on Cloudinary.

---

## 3. Backend Architecture (`Backend/`)

### Request Pipeline ([Backend/index.js](file:///d:/Project/Academic%20Project/CrewUp/Backend/index.js))
1. `connectDB()` connects to `process.env.DATABASE_URL` (exits process with code `1` on failure).
2. `express.json()` parses JSON bodies.
3. `cookieParser()` populates `req.cookies`.
4. `cors()` allows `credentials: true` for `process.env.ALLOWED_ORIGIN`, `http://localhost:5173`, `http://localhost:5174`, requests with no `origin`, or any `http://localhost:<port>`.
5. `log` ([Backend/middlewares/logger.js](file:///d:/Project/Academic%20Project/CrewUp/Backend/middlewares/logger.js)) logs incoming requests.
6. Route mounts:
   - `GET /api` — health check (`{ message: "API is working" }`)
   - `/api/users` → [Backend/routes/users.js](file:///d:/Project/Academic%20Project/CrewUp/Backend/routes/users.js)
   - `/api/auth` → [Backend/routes/auth.js](file:///d:/Project/Academic%20Project/CrewUp/Backend/routes/auth.js)
   - `/api/organizations` → [Backend/routes/organizations.js](file:///d:/Project/Academic%20Project/CrewUp/Backend/routes/organizations.js)
   - `/api/events` → [Backend/routes/events.js](file:///d:/Project/Academic%20Project/CrewUp/Backend/routes/events.js)
   - `/api/registrations` → [Backend/routes/registrations.js](file:///d:/Project/Academic%20Project/CrewUp/Backend/routes/registrations.js)
7. Catch-all 404 handler returns `404 { error: "Route not found: <url>" }`.

---

## 4. Data Models (`Backend/model/`)

```mermaid
erDiagram
  User {
    ObjectId _id
    String username "unique, required"
    String displayName
    String password "bcrypt hash"
    String role "volunteer | organization"
  }
  Organization {
    ObjectId _id
    String name "unique, required"
    String desc
    String bio
    String image
    Number events "default 0"
    String volunteers
    Boolean verified "default true"
  }
  Event {
    ObjectId _id
    Number id "unique, required"
    String title "required"
    Date start_time
    Date end_time
    String location
    String address
    Boolean is_remote "default false"
    String status
    String icon
    String category
    String image_url
    Number participant_count "default 0"
    Number capacity
    Number filled
    Array description
    Array requirements
    ObjectId organizer "ref Organization"
    ObjectId created_by "ref User"
  }
  Registration {
    ObjectId _id
    ObjectId user "ref User, required"
    ObjectId event "ref Event, required"
    String status "Pending | Approved | Rejected"
    String role "default Volunteer"
    Array skills
  }

  User ||--o{ Event : "created_by"
  Organization ||--o{ Event : "organizer"
  User ||--o{ Registration : "user"
  Event ||--o{ Registration : "event"
```

---

## 5. REST API Surface

| Method | Endpoint | Auth (`checkToken`) | Controller / Notes |
|---|---|---|---|
| `GET` | `/api` | No | Inline health check |
| `POST` | `/api/auth/login` | No | `authController.login` — verifies bcrypt hash, sets `httpOnly` `token` cookie (`1h` / `"3600000"`) |
| `POST` | `/api/auth/logout` | Yes | `authController.logout` — clears `token` cookie |
| `GET` | `/api/users` | Yes | `useController.getAllUsers` — omits `password` and `__v` |
| `GET` | `/api/users/profile` | Yes | `useController.getProfile` — decodes cookie JWT and returns user |
| `POST` | `/api/users` | No | `useController.createUser` — registers user with hashed password |
| `PUT` | `/api/users/:id` | Yes | `useController.updatedUser` — updates user & re-hashes password |
| `DELETE` | `/api/users/:id` | Yes | `useController.deleteUser` |
| `DELETE` | `/api/users` | Yes | `useController.deleteAllUsers` |
| `GET` | `/api/organizations` | No | `organizationController.getOrganizations` |
| `GET` | `/api/organizations/:id` | No | `organizationController.getOrganizationById` |
| `GET` | `/api/events` | Optional (`mine=true`) | `eventController.getEvents` — filters `categories`, `date`, `city`, `q`, `organizer`, `mine=true` |
| `GET` | `/api/events/:id` | No | `eventController.getEventById` — queries numeric `id` |
| `POST` | `/api/events` | Yes | `eventController.createEvent` — auto-increments numeric `id`, resolves/creates `Organization` from `displayName`, increments `Organization.events` |
| `PUT` | `/api/events/:id` | Yes | `eventController.updateEvent` — queries numeric `id` |
| `DELETE` | `/api/events/:id` | Yes | `eventController.deleteEvent` — accepts numeric `id` or `_id`; verifies creator/org ownership (unless `role === "admin"`); decrements `Organization.events` |
| `GET` | `/api/registrations/my` | Yes | `registrationController.getMyRegistrations` — current user's registrations with populated `event` |
| `GET` | `/api/registrations` | Yes | `registrationController.getRegistrations` — filters `event`, `status`, `user`; scopes `organization` users to their own events |
| `POST` | `/api/registrations` | Yes | `registrationController.createRegistration` — volunteer-only, prevents duplicates (`409`) |
| `PUT` | `/api/registrations/:id` | Yes | `registrationController.updateRegistration` — syncs `Event.participant_count` & `filled` on `Approved` transitions |
| `DELETE` | `/api/registrations/:id` | Yes | `registrationController.deleteRegistration` — decrements `Event.participant_count` & `filled` if status was `Approved` |
