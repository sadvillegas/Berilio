# Architecture Overview

This document summarizes how Berilio is structured and how data moves through the system.

## Overview
Berilio is a single-page React frontend backed by a Laravel JSON API.

- Frontend URL: `https://berilio.au`
- API URL: `https://berilio.au/api`
- Deployment host: Laravel Forge on DigitalOcean (`170.64.225.112`)
- Persistence: MySQL in production, SQLite for local development

## Tech Stack

### Frontend
- React 18 + TypeScript
- Vite 6
- React Router (`HashRouter`)
- Tailwind CSS
- Vitest + React Testing Library

### Backend
- Laravel 12 (PHP 8.2+)
- Laravel Sanctum token authentication
- Eloquent ORM + API Resources
- Queue job for inquiry processing (`ProcessInquiryJob`)
- Caching via `ContentService`

### Infrastructure
- Cloudinary for image hosting/uploads
- GitHub Actions CI/CD
- Laravel Forge deploy webhook

## Frontend Architecture

### App shell and routing
`App.tsx` is the composition root:
- Uses `HashRouter` routes for `Home`, `Archive`, `About`, and `Contact`.
- Lazy-loads pages and modals (`InquiryModal`, `ProjectModal`, `MusicPlayerModal`, `AdminPanel`).
- Global modal state is owned at app level.
- Admin panel toggle is available via `Cmd/Ctrl + .` and a hidden footer trigger.

### State and data loading
`context/ContentContext.tsx` manages site content state.

Load strategy:
1. Try API (`api.getContent()`).
2. If API fails, fallback to `localStorage` (`berilio_db_mock`).
3. If storage fails/missing, fallback to `constants.tsx` defaults.

Implementation details:
- Request deduplication via shared pending promise.
- Retry with exponential backoff (3 attempts).
- Graceful degradation to defaults if all retries fail.

### API client
`services/api.ts` is a centralized client:
- One request wrapper for headers/error handling.
- Automatically injects `Authorization: Bearer <token>` from `localStorage` (`admin_token`).
- Unwraps `{ data: ... }` envelopes.
- Exposes typed methods for content, admin CMS, inquiries, and auth.

## Backend Architecture

### API layer
`backend/routes/api.php` groups endpoints by concerns:
- Public content read endpoints.
- Public inquiry submission endpoint.
- Auth endpoints.
- Protected admin endpoints (content edits + CMS operations).

### Controllers and validation
- Controllers in `backend/app/Http/Controllers/Api/` coordinate requests.
- Form requests in `backend/app/Http/Requests/` enforce payload validation.
- API resources in `backend/app/Http/Resources/` normalize JSON output shape.

### Content aggregation and caching
`backend/app/Services/ContentService.php` is the core read model service:
- Aggregates all sections into `getAllContent()`.
- Caches aggregate payload for 5 minutes.
- Caches section-level content (hero/cultural/contact/spotlight/events) for 10 minutes.
- Clears related cache keys after admin updates.

### Domain models
Eloquent models store the editable CMS domain:
- `ContentBlock` for simple key/value sections.
- `Service`, `Work`, `CulturalItem` for portfolio/music content.
- `AboutProfile`, `AboutStory`, `AboutValue`, `TeamMember`, `Partner` for about data.
- `Inquiry` for inbound leads.

## Data Flow

### Public page render flow
1. Frontend bootstraps and `ContentProvider` mounts.
2. `GET /api/content` returns aggregated content.
3. React pages render from context state.
4. If API unavailable, app falls back to local backup data, then static defaults.

### Admin edit flow
1. Admin logs in via `POST /api/auth/login`.
2. Sanctum token is saved as `admin_token`.
3. Admin panel sends PUT/POST/DELETE requests to protected endpoints.
4. Backend writes to DB, clears cache in `ContentService`.
5. Frontend refetches/uses updated data.

### Inquiry flow
1. Visitor submits inquiry form (`POST /api/inquiries`).
2. Inquiry is persisted with status `new`.
3. `ProcessInquiryJob` is dispatched.
4. Email notifications are sent asynchronously.
5. Admin reviews and updates statuses via `/api/admin/inquiries/*`.

## Admin Panel
The admin UI is integrated into the same frontend app (`components/AdminPanel.tsx` + tab components):
- Content editing (hero, services, work, music, about, contact, spotlight, categories).
- CRUD + ordering operations for work/music/about entities.
- Inquiry list/detail/status management.
- Authentication handled via Laravel Sanctum bearer token.

## Deployment Pipeline
`/.github/workflows/deploy.yml` defines CI/CD:

1. On push to `main` (or manual run), run `test` job:
   - Install Node + PHP dependencies.
   - Run frontend tests (`npm test`, currently `continue-on-error: true`).
   - Run backend tests (`php artisan test`, currently `continue-on-error: true`).
   - Build frontend with production API URL.
2. Run `deploy` job (depends on `test` completion):
   - Trigger Laravel Forge deploy webhook.
   - Wait, then check API (`/api/up`) and frontend availability.

## Key Files Reference
- Frontend entry: `index.tsx`, `App.tsx`
- Frontend state/data: `context/ContentContext.tsx`, `services/api.ts`, `constants.tsx`, `types.ts`
- Admin UI: `components/AdminPanel.tsx`, `components/admin/tabs/*`
- API routes: `backend/routes/api.php`
- Controllers: `backend/app/Http/Controllers/Api/*`
- Validation: `backend/app/Http/Requests/*`
- Response transformers: `backend/app/Http/Resources/*`
- Content orchestration/cache: `backend/app/Services/ContentService.php`
- Deployment workflow: `.github/workflows/deploy.yml`
