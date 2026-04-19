# Local Development Setup

Complete guide for getting the Berilio project running locally.

## Prerequisites

| Tool | Version | Check |
|------|---------|-------|
| Node.js | 20+ | `node --version` |
| npm | 10+ | `npm --version` |
| PHP | 8.2+ | `php --version` |
| Composer | 2+ | `composer --version` |
| MySQL | 8+ | `mysql --version` (or use SQLite) |

**Required PHP extensions:** mbstring, pdo_mysql (or pdo_sqlite), zip, bcmath

## 1. Clone and Install

```bash
git clone <repo-url>
cd Berilio

# Frontend dependencies
npm install

# Backend dependencies
cd backend
composer install
cd ..
```

## 2. Backend Configuration

### Copy environment file

```bash
cd backend
cp .env.example .env
php artisan key:generate
```

### Configure database

**Option A: SQLite (quickest for local dev)**

The `.env.example` defaults to SQLite. Just create the database file:

```bash
touch database/database.sqlite
```

**Option B: MySQL**

Create a database, then update `backend/.env`:

```
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=berilio
DB_USERNAME=root
DB_PASSWORD=your_password
```

### Run migrations and seed

```bash
php artisan migrate
php artisan db:seed
```

This seeds default content for all sections (hero, services, work, music, about, contact).

### Create admin user

Add these to your `backend/.env`:

```
ADMIN_EMAIL=admin@berilio.au
ADMIN_DEFAULT_PASSWORD=your_secure_password
```

Then run:

```bash
php artisan admin:create
```

## 3. Frontend Configuration

Create/edit `.env.local` in the project root (not the backend directory):

```
VITE_API_URL=http://localhost:8000
VITE_CLOUDINARY_CLOUD_NAME=dvobexqck
VITE_CLOUDINARY_UPLOAD_PRESET=berilio_unsigned
VITE_CLOUDINARY_FOLDER=berilio
```

The frontend will fall back to local constants if the API is unavailable, so you can run the frontend without the backend for UI work.

## 4. Run the Project

### Terminal 1: Backend API

```bash
cd backend
php artisan serve
# API running at http://localhost:8000
```

### Terminal 2: Frontend

```bash
npm run dev
# App running at http://localhost:3000
```

### Alternative: Run everything at once (from backend/)

```bash
cd backend
composer dev
# Starts: API server, queue worker, log viewer, and Vite dev server
```

## 5. Access the Admin Panel

1. Open http://localhost:3000
2. Press **Cmd/Ctrl + .** (or find the hidden button in the footer)
3. Log in with the credentials you set in step 2

## 6. Running Tests

### Frontend

```bash
npm test              # Run tests in watch mode
npm run test:ui       # Run with Vitest UI
npm run test:coverage # Run with coverage report
```

### Backend

```bash
cd backend
php artisan test
```

## Environment Variables Reference

### Frontend (project root `.env.local`)

| Variable | Description | Required |
|----------|-------------|----------|
| `VITE_API_URL` | Backend API base URL | Yes |
| `VITE_CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name | For image uploads |
| `VITE_CLOUDINARY_UPLOAD_PRESET` | Cloudinary upload preset | For image uploads |
| `VITE_CLOUDINARY_FOLDER` | Cloudinary folder name | For image uploads |
| `VITE_SENTRY_DSN` | Sentry DSN for error tracking | Production only |
| `VITE_THEME_COLOR` | Theme color (default: #017F7A) | No |
| `VITE_BACKGROUND_COLOR` | Background color (default: #050505) | No |

### Backend (`backend/.env`)

| Variable | Description | Required |
|----------|-------------|----------|
| `APP_KEY` | Application encryption key (generated) | Yes |
| `APP_URL` | Backend URL | Yes |
| `FRONTEND_URL` | Frontend URL (for CORS) | Yes |
| `DB_CONNECTION` | Database driver (mysql/sqlite) | Yes |
| `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD` | Database credentials | For MySQL |
| `ADMIN_EMAIL` | Default admin email | For admin:create |
| `ADMIN_DEFAULT_PASSWORD` | Default admin password | For admin:create |
| `MAIL_MAILER` | Email driver | For notifications |

## Troubleshooting

### CORS errors
Ensure `FRONTEND_URL` in `backend/.env` matches your frontend URL (e.g., `http://localhost:3000`).

### API returns 500
Check `backend/storage/logs/laravel.log` for details. Common causes:
- Missing `APP_KEY` — run `php artisan key:generate`
- Database not migrated — run `php artisan migrate`
- Missing `.env` file — copy from `.env.example`

### Frontend shows fallback content
The API is either not running or not reachable. Check that `VITE_API_URL` points to the correct backend URL and the backend is serving.

### Admin login fails
Verify the admin user exists: `php artisan tinker` then `User::where('email', 'admin@berilio.au')->first()`. If null, run `php artisan admin:create`.
