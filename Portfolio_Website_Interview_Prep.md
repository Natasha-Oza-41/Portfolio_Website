# Portfolio Website — Full-Stack FastAPI Project
### Interview Preparation Document

**GitHub:** https://github.com/Natasha-Oza-41/portfolio-website
**Role Target:** Full-Stack Engineer / Backend Engineer / AI Engineer (Demonstrating Engineering Depth)
**Stack:** Python · FastAPI · SQLAlchemy (async) · SQLite · Pydantic v2 · JWT Auth · Vanilla JS SPA · Pillow · aiofiles

---

## 1. Executive Summary (1-Minute Explanation)

### What Problem It Solves
Most portfolio sites are static HTML files — they can't be updated without editing code. Hiring managers and freelance clients expect portfolio content to be current, but developers hate context-switching to update their own site. This project is a **self-managed, admin-driven portfolio platform**: every section of the site is editable through a secure dashboard without touching a single line of code.

### Why It Matters
- Demonstrates real-world full-stack engineering — not a tutorial project
- Production-grade patterns: async DB, JWT auth, file uploads, schema validation
- Shows ability to design a complete system end-to-end: DB → API → Admin → Frontend

### What Makes It Technically Strong
- **Async throughout** — FastAPI + aiosqlite + aiofiles; no blocking I/O anywhere
- **Pydantic v2** — strict schema validation on all inputs/outputs, not just documentation
- **JWT-protected admin** — stateless authentication with bcrypt password hashing
- **Single-call public API** — all portfolio data fetched in one `/api/data` request, minimizing frontend round-trips
- **Dynamic theme system** — colors, fonts, card styles applied server-side and live-previewed in admin
- **Section manager** — drag-and-drop section reordering with SortableJS; visibility toggled per-section
- **Vanilla JS SPA** — no build toolchain, no bundler, instant load, zero framework overhead

---

## 2. Problem Statement

### Real-World Motivation
A developer's portfolio is their primary marketing asset, yet:
- Static portfolios require code edits for every content update (adding a project, uploading a cert)
- CMS platforms like WordPress are overkill and insecure for a single-person site
- No-code tools (Webflow, Wix) don't reflect engineering skill
- Custom-built + admin-driven = best of both worlds: full control + no code for content updates

### Why a Simple Static Site Is Insufficient

| Requirement | Static HTML | This System |
|---|---|---|
| Add new project without code edit | ❌ | ✅ Admin dashboard |
| Upload resume and serve as download | ❌ | ✅ `/api/resume` endpoint |
| Receive and view contact messages | ❌ | ✅ DB + admin inbox |
| Customize colors and fonts | ❌ | ✅ Theme engine with live preview |
| Toggle sections on/off | ❌ | ✅ SectionConfig model |
| Secure admin access | ❌ | ✅ JWT authentication |

---

## 3. System Architecture (Deep Technical)

### End-to-End Flow

```
Browser (index.html)
     │
     ├──[1] GET /api/theme  ← injected before page renders (prevents flash)
     ├──[2] GET /api/data   ← single call: Portfolio + Projects + Skills + Certs
     │                         + Education + Services + Photos + Sections
     └──[3] POST /api/contact ← contact form submission

Admin (admin.html)
     │
     ├──[1] POST /api/admin/login → JWT token → stored in localStorage
     └──[2] All CRUD endpoints → Authorization: Bearer <token>

FastAPI Backend
     │
     ├── app/main.py          → app init, lifespan (DB init + seed), StaticFiles mount
     ├── app/config.py        → Pydantic Settings (env vars, SECRET_KEY, ADMIN_PASSWORD)
     ├── app/database.py      → SQLAlchemy AsyncEngine + AsyncSession + init_db()
     ├── app/models/          → SQLAlchemy ORM models (10 tables)
     ├── app/schemas/         → Pydantic v2 request/response schemas
     └── app/api/
         ├── public.py        → Public endpoints (no auth)
         └── admin.py         → CRUD endpoints (JWT required)

SQLite (aiosqlite)
     └── portfolio.db → all tables, single file, zero ops
```

### Modular Breakdown

```
app/
├── main.py         → FastAPI init, lifespan hook, StaticFiles, router registration
├── config.py       → Settings(BaseSettings): SECRET_KEY, ADMIN_USERNAME, ADMIN_PASSWORD,
│                     DATABASE_URL, JWT_ALGORITHM, ACCESS_TOKEN_EXPIRE_MINUTES
├── database.py     → create_async_engine, AsyncSession, init_db (creates all tables),
│                     seed_db (populates defaults on first run)
├── models/
│   └── db_models.py → 10 SQLAlchemy models (Portfolio, Project, Certificate,
│                      Education, Skill, Service, Photo, Message, Theme, SectionConfig)
├── schemas/
│   └── schemas.py  → Pydantic v2 schemas: *Out (response), *In (request),
│                     PublicData (aggregated response), ContactForm, ThemeUpdate
└── api/
    ├── auth.py     → create_access_token(), verify_token(), get_current_admin() dependency
    ├── public.py   → GET /api/data, GET /api/theme, GET /api/resume, POST /api/contact
    └── admin.py    → All CRUD + file upload endpoints (JWT protected)
```

### Database Models (10 Tables)

| Model | Key Fields |
|---|---|
| **Portfolio** | name, title, tagline, bio, email, phone, location, github, linkedin, profile_photo_path, resume_path |
| **Project** | title, description, tech_stack (JSON), image_path, video_url, github_url, live_url, featured (bool), order (int) |
| **Certificate** | title, issuer, issue_date, image_path, pdf_path, category |
| **Education** | degree, institution, year_start, year_end, grade, description, marksheet_path |
| **Skill** | name, category (Languages/Frameworks/Tools/AI-ML), level (1–100), icon |
| **Service** | title, description, price_label, icon, features (JSON), featured (bool) |
| **Photo** | caption, path, category |
| **Message** | name, email, subject, body, created_at, is_read |
| **Theme** | color_bg, color_primary, color_accent, color_text, font_heading, font_body, card_style, card_radius |
| **SectionConfig** | section_key, label, icon, visible, order, deletable, deleted |

### API Endpoints

```
Public (no auth):
  GET  /api/data         → all portfolio data in one payload (PublicData schema)
  GET  /api/theme        → current theme config
  GET  /api/resume       → FileResponse (PDF download)
  POST /api/contact      → save message to DB

Admin (JWT Bearer):
  POST   /api/admin/login
  PATCH  /api/admin/portfolio
  POST   /api/admin/portfolio/photo   → multipart file upload
  POST   /api/admin/resume            → multipart file upload (PDF)

  GET/POST         /api/admin/projects
  PUT/DELETE       /api/admin/projects/{id}
  POST             /api/admin/projects/{id}/image

  GET/POST/PUT/DELETE  /api/admin/certificates/{id}
  GET/POST/PUT/DELETE  /api/admin/education/{id}
  GET/POST/PUT/DELETE  /api/admin/skills/{id}
  GET/POST/PUT/DELETE  /api/admin/services/{id}
  GET/POST/DELETE      /api/admin/photos/{id}

  GET   /api/admin/messages
  PATCH /api/admin/messages/{id}/read

  GET   /api/admin/sections
  PATCH /api/admin/sections/{sid}/toggle
  PATCH /api/admin/sections/{sid}/delete
  PATCH /api/admin/sections/{sid}/restore
  PATCH /api/admin/sections/reorder

  GET/PUT /api/admin/theme
```

### Authentication Flow

```
Admin Login:
  POST /api/admin/login { username, password }
       │
       ├── verify username == settings.ADMIN_USERNAME
       ├── bcrypt verify(password, hashed_password)
       └── create JWT: { sub: username, exp: now + expire_minutes }
           → return { access_token, token_type: "bearer" }

Protected Endpoint:
  Authorization: Bearer <token>
       │
       └── get_current_admin() dependency:
           → decode JWT (python-jose, HS256)
           → verify not expired
           → return username (or raise 401)
```

### Frontend Architecture (Vanilla JS SPA)

```
index.html loads → app.js runs:

1. fetch('/api/theme') → inject CSS variables into <style id="theme-vars">
   (runs before render to prevent color flash)

2. fetch('/api/data') → single payload:
   → renderPortfolio()    → hero, about, contact info
   → renderSkills()       → tabs by category + skill bars
   → renderProjects()     → filterable card grid
   → renderCerts()        → masonry grid + lightbox
   → renderEducation()    → vertical timeline
   → renderServices()     → feature cards
   → renderGallery()      → photo grid + lightbox
   → applySectionConfig() → reorder DOM sections, toggle visibility, update nav

3. Intersection Observer → reveal animations as sections scroll into view
4. Typewriter effect on hero role titles
5. Contact form → POST /api/contact
```

---

## 4. Core Engineering Concepts Used

### Async SQLAlchemy
All DB operations use `async with AsyncSession` — never blocking the event loop. Queries use `await db.execute(select(Model))` pattern. The `get_db()` dependency injects sessions per-request and auto-closes on completion.

### Pydantic v2 for Validation
- `response_model=PublicData` on the route enforces output shape — no accidental data leaks
- `model_validate(orm_obj)` converts SQLAlchemy ORM objects to Pydantic schemas (`from_attributes=True`)
- `ContactForm` validates and sanitizes contact form input at the API boundary
- `Settings(BaseSettings)` loads `.env` file and validates all config at startup — app fails fast if misconfigured

### JWT Authentication
- **Stateless** — no session table in DB; every request is self-contained
- Token payload: `{ sub: username, exp: expiry_timestamp }`
- Signed with `HS256` and `SECRET_KEY` from environment
- `get_current_admin()` is a FastAPI `Depends()` — reused across all protected routes
- Password never stored in plaintext — `passlib[bcrypt]` hashes at admin creation

### File Upload Handling
- `python-multipart` parses multipart form data
- Files saved to `uploads/{category}/` directories (created at startup)
- Pillow used for image validation and optional resizing before saving
- `aiofiles` for async file writes — never blocks the event loop during upload
- Paths stored in DB, not binary content — files served as static assets

### Dynamic Theme System
- `Theme` model stores 9 customizable fields (colors, fonts, card style, radius)
- `/api/theme` returns current theme; injected as CSS variables before page renders
- Admin sends `postMessage` to embedded iframe for live preview without page reload
- CSS variables cascade to all components — one theme change updates the entire UI

### SectionConfig System
- 9 sections tracked in DB with `visible`, `order`, `deleted` flags
- `applySectionConfig()` in JS: reorders `<section>` DOM elements, hides/shows sections, updates nav links
- Admin uses SortableJS for drag-and-drop; PATCH `/api/admin/sections/reorder` persists new order
- `seed_sections()` runs idempotently on every startup — safe to restart repeatedly

### Single-Call Public API Design
`GET /api/data` returns all portfolio content in one response (`PublicData` schema). This is a deliberate design choice:
- Reduces frontend round-trips from 8 to 1
- Simpler loading state management
- Cacheable at CDN/reverse proxy level
- Trade-off: larger payload, but for a personal portfolio (KB of JSON), this is irrelevant

---

## 5. Key Design Decisions

### Why SQLite Instead of PostgreSQL?
For a personal portfolio with one admin user and read-heavy public traffic, SQLite is the right tool. Zero ops, single file, backup = copy one file, sufficient for hundreds of concurrent readers. PostgreSQL would add operational complexity with zero benefit at this scale.

### Why Vanilla JS Instead of React/Vue?
- Zero build toolchain (no npm, no webpack, no node_modules)
- Instant load — no JS framework overhead on the visitor's browser
- Simpler deployment — just serve static files
- Sufficient for the use case — portfolio SPA has no complex state management needs
- Demonstrates JS fundamentals, not just framework knowledge

### Why No ORM Abstraction Layer?
Direct SQLAlchemy is used intentionally. An ORM on top of an ORM adds abstraction without benefit. The query patterns here are simple selects and inserts — SQLAlchemy's query API is expressive enough.

### Why Aggregate All Data in `/api/data`?
Visitors arriving at the portfolio should see content immediately — not a cascade of loading spinners per section. One fetch, one loading state, full render. Simpler, faster perceived performance.

### Why JWT Over Session Cookies?
Admin dashboard is a separate HTML page (`admin.html`), not a same-origin SPA. JWT in localStorage is simpler to implement for this single-admin use case. Trade-off acknowledged: localStorage is accessible to JS (XSS risk). Mitigated by: Content-Security-Policy headers and the fact that the admin is the only user.

### Trade-offs Acknowledged

| Decision | Trade-off |
|---|---|
| SQLite | Not horizontally scalable; fine for single-instance |
| In-process file storage | Files lost if container is ephemeral (Render/Heroku); fix: S3 |
| JWT in localStorage | XSS risk vs. simplicity; acceptable for single-admin internal tool |
| Vanilla JS | More verbose DOM manipulation vs. framework convenience |
| Single `/api/data` call | Larger initial payload vs. fewer round-trips |

---

## 6. Challenges Faced

### Async SQLAlchemy Setup
**Problem**: Mixing sync and async SQLAlchemy patterns causes cryptic `MissingGreenlet` errors.
**Solution**: Strict async-only pattern throughout — `create_async_engine`, `AsyncSession`, `async def` route handlers. Never calling `.scalars()` without `await db.execute()`.

### DB Initialization on Startup
**Problem**: Tables must exist before first request; seed data must not overwrite existing data.
**Solution**: `lifespan` context manager in `main.py` runs `init_db()` (creates tables via `create_all`) then `seed_db()` (checks if Portfolio row exists before inserting defaults). `seed_sections()` separately checks if `section_config` is empty. Both are idempotent — safe to restart repeatedly.

### File Upload + Validation
**Problem**: Users can upload non-image files to image fields, or corrupt files.
**Solution**: Pillow's `Image.open()` verifies the file is a valid image before saving. Content-type header checked. File extension validated against whitelist. Invalid files return 400 before writing to disk.

### Theme Flash on Page Load
**Problem**: CSS variables from DB are not available before the page renders — causes a flash of default styles.
**Solution**: An inline `<script>` in `<head>` fetches `/api/theme` and injects CSS variables into `<style id="theme-vars">` synchronously before the browser renders body content. `async/await` in an IIFE ensures it completes before render.

### Section DOM Reordering
**Problem**: HTML sections are in a fixed order; SectionConfig may specify a different order.
**Solution**: `applySectionConfig()` reads the `order` field, sorts sections by it, then uses `document.body.appendChild()` to reorder DOM elements after the initial render. Nav links reordered to match. Intersection Observer re-initialized after reorder with a 150ms delay.

### Windows Deployment Issues
**Problem**: `PYTHONUTF8=1` inline with `&&` in Windows cmd sets the variable to `"1 "` (trailing space) causing Python to reject it.
**Solution**: Two separate commands — `set PYTHONUTF8=1` then `uvicorn ...` on the next line. Documented in README.

---

## 7. Edge Case Handling

### Empty Portfolio (First Run)
`/api/data` returns `portfolio: null` if no Portfolio row exists. Frontend checks for null and shows placeholder content gracefully rather than crashing.

### Missing Resume File
`/api/resume` checks: (1) Portfolio row exists, (2) `resume_path` is set, (3) file actually exists on disk. Returns 404 with a clear message for each failure case.

### Concurrent Admin Edits
SQLite with WAL mode handles concurrent reads safely. Admin is a single user — concurrent write conflicts are not a realistic concern at this scale.

### Invalid File Uploads
- File too large → FastAPI's `max_upload_size` limit enforced
- Non-image uploaded to image field → Pillow validation rejects at server
- PDF uploaded where image expected → extension + MIME type check

### Section Reorder with Deleted Sections
`applySectionConfig()` filters out sections with `deleted: true` before reordering. Deleted sections are hidden from nav and portfolio, but retained in DB for restore functionality.

### JWT Expiry
Expired tokens return 401. Admin JS catches 401 responses and redirects to login page, clearing the expired token from localStorage.

---

## 8. Improvements / Future Scope

### Replace SQLite with PostgreSQL
For deployment on multi-instance infrastructure (not needed for portfolio, but demonstrates production awareness). Change `DATABASE_URL` in config — SQLAlchemy async supports both.

### S3 for File Storage
Currently files stored on local disk — lost on ephemeral deployments (Render, Heroku). Replace `uploads/` with S3 bucket: `aiofiles` → `aioboto3`. Store S3 keys in DB instead of local paths.

### CDN + Caching
`/api/data` response is read-only for public visitors. Add `Cache-Control: max-age=300` header and serve via Cloudflare CDN — near-zero backend load for public traffic.

### Image Optimization Pipeline
Currently Pillow saves originals. Add: auto-resize to max dimensions, WebP conversion, thumbnail generation for gallery grid. Reduces page load time significantly.

### Analytics
Track section views, project link clicks, resume downloads. Lightweight event table in DB — no third-party analytics (privacy-respecting).

### Multi-Portfolio Support
Extend the model to support multiple portfolio owners (multi-tenant). Adds `owner_id` foreign key to all models, JWT carries owner identity. Makes this a portfolio-as-a-service platform.

### Email Notification for Contact Messages
On `POST /api/contact`, send email notification via SMTP or SendGrid. Currently messages are only visible in admin dashboard — an admin could miss them.

---

## 9. 10-Minute Interview Explanation Script

---

**Minute 0–1 → Problem**

"The portfolio website started from a real frustration: every time I wanted to update a project or upload a new certificate, I had to edit HTML, push to Git, and redeploy. That's a terrible developer experience for your own site. So I built a full-stack portfolio platform where every section — projects, skills, certificates, education, services, gallery — is managed through a secure admin dashboard. No code changes, no redeployment. Just log in, edit, save."

---

**Minute 1–3 → Architecture**

"The backend is FastAPI with async SQLAlchemy on SQLite. I chose async throughout because FastAPI's strength is concurrent I/O — async DB queries, async file writes with aiofiles, async everything. There are two API layers: a public API that anyone can access to fetch portfolio content, and a protected admin API behind JWT authentication. The public API is designed for one thing: a single GET /api/data endpoint returns all portfolio content in one payload — portfolio info, projects, skills, certs, education, services, photos, and section config. One fetch, full render. No waterfall of API calls."

---

**Minute 3–6 → Technical Depth**

"The frontend is a vanilla JavaScript SPA — no React, no Vue, no build toolchain. Just HTML, CSS, and app.js. It fetches the data, dynamically renders every section, and applies the section config — which controls the visibility and order of sections. If an admin hides the Gallery section, it disappears from both the portfolio and the navigation. If they reorder sections with drag-and-drop, the JavaScript reorders the actual DOM elements. The theme system is interesting: colors, fonts, card styles are stored in a Theme table. They're injected as CSS variables before the page renders using an inline script in the head — this prevents the flash of default colors you'd otherwise see. The admin can even live-preview theme changes in an iframe before saving."

---

**Minute 6–8 → Auth and File Handling**

"Authentication is JWT, stateless. The admin logs in with username and bcrypt-hashed password. The server returns a signed token. Every subsequent admin request carries it as a Bearer header. There's no session table — the token is self-contained. For file uploads — profile photos, project screenshots, certificates, resume PDF, gallery photos — I use python-multipart for parsing, Pillow for validation and optional resizing, and aiofiles for async writes to disk. File paths are stored in the database, not binary content. Files are served as static assets. One production improvement I'd make: replace local disk storage with S3 for portability across deployments."

---

**Minute 8–9 → Challenges**

"The trickiest challenge was the async SQLAlchemy setup. Mixing sync and async patterns causes cryptic greenlet errors that are hard to debug. The solution was strict discipline: async-only, everywhere. Another challenge was the section reordering — sections are fixed in the HTML, but the DB can specify a different order. The JavaScript reorders DOM elements after initial render and re-initializes the Intersection Observer for scroll animations. And there's the classic first-run problem: tables need to exist before the first request, seed data needs to populate without overwriting existing data. The lifespan hook in FastAPI handles this with idempotent init and seed functions."

---

**Minute 9–10 → Conclusion**

"This project demonstrates that you don't need a heavy stack to build something production-grade. FastAPI + SQLAlchemy + Pydantic v2 + Vanilla JS — chosen deliberately, not by default. Every architectural decision has a clear reason. SQLite because it's right-sized for the load. Vanilla JS because a portfolio SPA has no state management complexity. Single aggregate API endpoint because visitors shouldn't see a cascade of loading spinners. JWT because it's stateless and sufficient for a single-admin tool. What I'm most proud of is that this is actually deployed and used — not a tutorial project. The admin dashboard works, the content is live, and zero code changes are needed to update it."

---

## 10. Interview Question Bank

---

### Technical Questions (15)

**Q1. Why did you use FastAPI over Flask or Django?**
FastAPI is async-native, has automatic OpenAPI documentation, and uses Pydantic for request/response validation out of the box. Flask is sync by default (WSGI) — adding async requires ASGI workarounds. Django is too heavy for a portfolio API; it brings ORM, templating, admin, and auth we'd have to override anyway.

**Q2. Explain your SQLAlchemy async setup.**
`create_async_engine` with `aiosqlite` driver. `AsyncSession` via `async_sessionmaker`. `get_db()` is a FastAPI dependency that yields a session per request and closes it after. All queries use `await db.execute(select(Model))` — never synchronous query methods. Tables created via `async with engine.begin() as conn: await conn.run_sync(Base.metadata.create_all)`.

**Q3. What is Pydantic v2 and how does it differ from v1?**
Pydantic v2 is a complete rewrite in Rust — 5–50x faster validation. Key changes: `model_validate()` replaces `from_orm()`, `model_config = ConfigDict(from_attributes=True)` replaces `class Config: orm_mode = True`, validators use `@field_validator` instead of `@validator`. Schemas are stricter about type coercion by default.

**Q4. How does your JWT implementation work?**
`python-jose` creates tokens: `jwt.encode({"sub": username, "exp": expiry}, SECRET_KEY, algorithm="HS256")`. Verification: `jwt.decode(token, SECRET_KEY, algorithms=["HS256"])` — raises `JWTError` if expired or tampered. The `get_current_admin()` dependency extracts the Bearer token from the `Authorization` header, decodes it, and returns the username or raises HTTP 401.

**Q5. Why bcrypt for password hashing?**
bcrypt is intentionally slow — computationally expensive by design. This makes brute-force attacks infeasible. `passlib[bcrypt]` handles the salt generation automatically. Work factor can be increased as hardware gets faster. Alternatives: Argon2 (winner of Password Hashing Competition, slightly better) — acceptable upgrade for future.

**Q6. How does your single `/api/data` endpoint work?**
It runs 7 async DB queries (Portfolio, Projects, Certs, Education, Skills, Services, Photos, Sections), validates each result with Pydantic, and returns a single `PublicData` Pydantic model. Because all queries are independent, they could be run concurrently with `asyncio.gather()` — a performance improvement I'd add in production.

**Q7. How does the theme system prevent a flash of unstyled content?**
An inline `<script>` in `<head>` (before any `<body>` content) calls `fetch('/api/theme')` and injects CSS variables into `<style id="theme-vars">`. This runs synchronously from the browser's perspective — the theme variables exist before the browser paints any content. If the fetch fails, default CSS variables fall back gracefully.

**Q8. How does the section reordering work end-to-end?**
Admin drags sections in SortableJS → on "Save Order" click → PATCH `/api/admin/sections/reorder` with `[{id: 1, order: 1}, ...]` payload → DB updated. On portfolio load, `applySectionConfig()` reads sections sorted by `order`, calls `document.body.appendChild()` on each `<section>` in order (which moves it to end of body in order), rebuilds nav links to match. Intersection Observer re-initialized after 150ms delay.

**Q9. How do you handle file storage? What's the production limitation?**
Files saved to `uploads/{category}/` on local disk. Paths stored in DB. Files served as static files via FastAPI `StaticFiles` mount. Production limitation: files are tied to the server's filesystem — not portable across instances, lost on ephemeral deployments. Fix: S3 with presigned URLs, replace local paths with S3 keys in DB.

**Q10. What is `lifespan` in FastAPI and why use it?**
`lifespan` is a context manager passed to `FastAPI(lifespan=...)`. Code before `yield` runs on startup, code after runs on shutdown. Used here to: create DB tables, seed default data, create upload directories. Replaces deprecated `@app.on_event("startup")` pattern. Ensures DB is ready before the first request is accepted.

**Q11. How does the admin live theme preview work?**
Admin edits theme fields → JS calls `previewIframe.contentWindow.postMessage({type: 'theme-preview', theme: themeObj}, '*')`. The portfolio page (`index.html`) listens for this message: `window.addEventListener('message', e => { if (e.data?.type === 'theme-preview') applyThemeVars(e.data.theme); })`. Theme variables update instantly in the iframe without any API call or page reload.

**Q12. How is the contact form protected against spam?**
Currently: Pydantic validates field types and required fields. Production additions: rate limiting per IP (slowapi/fastapi-limiter), CAPTCHA (hCaptcha/Cloudflare Turnstile), honeypot field. The message is saved to DB — admin reviews in dashboard.

**Q13. Why not use a frontend framework like React?**
For a portfolio site: React adds 40KB+ of JS overhead, requires a build toolchain (node, npm, webpack/vite), and introduces component state complexity that isn't needed. Vanilla JS is sufficient — the DOM manipulation is straightforward: fetch data, insert HTML, attach event listeners. Zero dependencies, instant load, easier debugging.

**Q14. How do you handle CORS in FastAPI?**
`CORSMiddleware` added in `main.py` with `allow_origins`, `allow_methods`, `allow_headers`. For a portfolio where frontend and backend are same-origin (both served from FastAPI), CORS isn't strictly needed. It's configured for cases where an external frontend (or the admin preview iframe) makes cross-origin requests.

**Q15. What happens on first run with an empty database?**
`lifespan` calls `init_db()` → creates all tables via `metadata.create_all`. Then `seed_db()` checks if a Portfolio row exists — if not, inserts a placeholder row with default values. `seed_sections()` checks if `section_config` table is empty — if so, inserts 9 default section rows. The portfolio page renders with placeholder content, guiding the admin to fill it in.

---

### Architecture Design Questions (5)

**Q1. How would you scale this to a multi-user portfolio SaaS?**
Add `owner_id` (UUID) foreign key to all models. JWT payload carries `owner_id`. `get_current_admin()` returns the owner object. Public endpoints filter by subdomain or slug → `owner_id` lookup. Replace SQLite with PostgreSQL. Replace local file storage with S3 with per-owner prefixes. Add a `Plan` model for free/paid tiers.

**Q2. How would you add a CI/CD pipeline for this project?**
GitHub Actions: on push to `main` → (1) run `pytest` against test DB, (2) lint with `ruff`, (3) build Docker image, (4) push to registry, (5) deploy to Render/Railway via webhook. DB migrations handled by Alembic — add migration step before app startup in the Docker entrypoint.

**Q3. How would you replace the file storage with S3?**
Install `aioboto3`. Create `storage.py` service with `upload_file(file, key) -> str` returning the S3 URL. Replace every `aiofiles.open(path, 'wb')` call with `await storage.upload_file(file, key)`. Store the S3 key (not local path) in DB. Files served via S3 presigned URLs or CloudFront CDN. Add lifecycle policies for automatic cleanup of orphaned files.

**Q4. How would you add database migrations (Alembic)?**
`alembic init alembic` → configure `alembic.ini` with `DATABASE_URL`. Replace `init_db()` (create_all) with `alembic upgrade head` in the Docker entrypoint. Generate migrations with `alembic revision --autogenerate -m "add column"`. This allows schema changes without dropping and recreating tables — essential for production where data must be preserved.

**Q5. How would you implement a CDN strategy for this portfolio?**
`/api/data` response: add `Cache-Control: public, max-age=300, stale-while-revalidate=60`. Admin dashboard clears CDN cache on content update via Cloudflare API. Static assets (`/css/`, `/js/`): `Cache-Control: immutable, max-age=31536000` with content-hash filenames. Uploaded files: serve from S3 + CloudFront with long-lived cache. Backend load becomes near-zero for public traffic.

---

### Backend / API Design Questions (5)

**Q1. Why is your public API read-only and why does that matter?**
Public visitors should never modify data — they can only read portfolio content and submit contact forms. All write operations require JWT. This enforces the principle of least privilege at the API layer — unauthenticated users have no pathway to modify the DB.

**Q2. How would you add rate limiting to the contact form?**
`slowapi` (FastAPI-compatible): `@limiter.limit("3/hour")` on the `POST /api/contact` route, keyed by client IP. Returns HTTP 429 if exceeded. For better accuracy: use Redis as the rate limit backend (instead of in-memory) so limits persist across restarts and work across instances.

**Q3. How would you version your API?**
Add `/v1/` prefix to all routes: `router = APIRouter(prefix="/api/v1")`. When breaking changes are needed, create `v2` routes alongside `v1`. Frontend migrates to `v2` at its own pace. Deprecate `v1` with a sunset header after migration period. For this portfolio, versioning is overkill — but demonstrates awareness.

**Q4. How does FastAPI's dependency injection work?**
`Depends()` declares a dependency that FastAPI resolves per-request. `get_db()` is a generator dependency — `yield`s the session, then closes it after the route handler returns (even on exceptions). `get_current_admin()` depends on `get_db()` plus the Bearer token — FastAPI resolves the full dependency graph automatically. This enables composable, testable route logic.

**Q5. How would you write tests for this project?**
`pytest` + `httpx.AsyncClient` for async API testing. Use `pytest-asyncio` for async test functions. Override `get_db` dependency with a test DB (in-memory SQLite): `app.dependency_overrides[get_db] = get_test_db`. Test cases: (1) public endpoints return correct schemas, (2) admin endpoints reject unauthenticated requests, (3) login returns valid JWT, (4) CRUD operations persist correctly, (5) file upload validation rejects invalid files.

---

### "Why Didn't You Use X?" Questions (5)

**Q1. Why not Django instead of FastAPI?**
Django is a batteries-included framework designed for content-heavy applications with server-side templating. This portfolio has a decoupled frontend (static SPA) and a JSON API backend — FastAPI is purpose-built for this pattern. Django's ORM, templating engine, and admin panel would all be replaced or bypassed anyway. FastAPI gives us async, automatic schema docs, and Pydantic with zero overhead.

**Q2. Why not use a headless CMS (Contentful, Sanity)?**
Headless CMSes solve the same content management problem but add: monthly cost, external API dependency (site goes down if CMS is down), vendor lock-in, and less control over data structure. Building the admin dashboard demonstrates full-stack engineering skill — using Contentful would just demonstrate API integration.

**Q3. Why not store files in the database as BLOBs?**
Binary content in the DB bloats database size rapidly, makes backups large and slow, and prevents CDN caching of files. The filesystem (or S3) is the right storage layer for binary content. DBs are optimized for structured queryable data — not file serving.

**Q4. Why not use GraphQL instead of REST?**
For a portfolio with fixed data shapes and a single consumer (the frontend), REST is simpler. GraphQL shines when: multiple clients need different data shapes, you want to avoid overfetching across many endpoints, or you have a complex graph of related data. The `/api/data` aggregate endpoint already eliminates overfetching without GraphQL's complexity.

**Q5. Why not use an existing portfolio template or WordPress?**
WordPress is overkill (PHP, MySQL, plugin ecosystem) and doesn't reflect engineering skill. Templates demonstrate frontend skill only — not system design. Building from scratch demonstrates: backend API design, async Python, authentication, file handling, DB modeling, and frontend JS. It's a portfolio of engineering, not just design.

---

*Document generated for interview preparation — Portfolio Website (Full-Stack FastAPI)*
*Last updated: February 2026*
