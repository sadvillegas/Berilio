# Deployment Guide

## Production Environment

| Component | Details |
|-----------|---------|
| Frontend | https://berilio.au |
| API | https://berilio.au/api |
| Server | DigitalOcean droplet (170.64.225.112) |
| Platform | Laravel Forge |
| Database | MySQL 8 |
| CI/CD | GitHub Actions -> Forge deploy webhook |

## How Deployment Works

1. Code is pushed/merged to `main` branch
2. GitHub Actions runs (`.github/workflows/deploy.yml`):
   - Installs frontend + backend dependencies
   - Runs frontend tests (`npm test`)
   - Runs backend tests (`php artisan test`)
   - Builds frontend (`npm run build`)
   - Triggers Laravel Forge deploy webhook
3. Forge pulls latest code, runs deploy script, restarts services
4. GitHub Actions verifies deployment with health checks:
   - `GET https://berilio.au/api/up` (API health)
   - `GET https://berilio.au` (Frontend accessibility)

### Important Notes

- Tests run with `continue-on-error: true` — they won't block deployment. Consider tightening this once test coverage improves.
- The Forge deploy webhook URL is stored as `FORGE_DEPLOY_WEBHOOK` in GitHub Actions secrets.
- The frontend build uses `VITE_API_URL=https://berilio.au/api` (hardcoded in the workflow).

## Manual Deployment

If you need to deploy manually or the CI pipeline is down:

### SSH into the server

```bash
ssh forge@170.64.225.112
```

### Pull and build

```bash
cd /home/forge/berilio.au

# Frontend
npm ci
npm run build

# Backend
cd backend
composer install --no-dev --optimize-autoloader
php artisan migrate --force
php artisan config:cache
php artisan route:cache
php artisan view:cache

# Restart queue worker
php artisan queue:restart
```

## Database Operations

### Backup

```bash
cd backend
php artisan db:backup              # Creates backup in storage/app/backups/
php artisan db:backup --compress   # Compressed backup
```

### Restore

```bash
mysql -u root -p berilio < storage/app/backups/backup_file.sql
```

### Cleanup old backups

```bash
php artisan db:backup --keep-days=7   # Removes backups older than 7 days
```

## Environment Configuration

### GitHub Actions Secrets

| Secret | Purpose |
|--------|---------|
| `FORGE_DEPLOY_WEBHOOK` | Forge deployment trigger URL |

### Production Environment Variables

The production `.env` files are managed on the server via Forge's environment UI. Key variables to set:

**Frontend (project root `.env.production`):**
- `VITE_API_URL` — Production API URL
- `VITE_SENTRY_DSN` — Sentry error tracking DSN
- `VITE_CLOUDINARY_CLOUD_NAME`, `VITE_CLOUDINARY_UPLOAD_PRESET`, `VITE_CLOUDINARY_FOLDER`

**Backend (`backend/.env` on server):**
- `APP_ENV=production`
- `APP_DEBUG=false`
- `APP_KEY` — Generated encryption key
- `APP_URL` — Production URL
- `FRONTEND_URL` — Frontend URL (for CORS)
- Database credentials (DB_HOST, DB_DATABASE, DB_USERNAME, DB_PASSWORD)
- Mail service credentials (MAIL_MAILER, MAIL_HOST, etc.)
- `ADMIN_EMAIL` — Admin user email

## Rollback

### Quick rollback via Forge

1. Go to Forge dashboard -> berilio.au site
2. Use "Deployment History" to identify the last good deploy
3. SSH in and `git checkout <commit-hash>`
4. Re-run the build steps above

### Database rollback

```bash
cd backend
php artisan migrate:rollback --step=1   # Rolls back last migration batch
```

Only do this if a migration was the cause of the issue. Database rollbacks can be destructive.

## Monitoring

- **Error tracking:** Sentry (configured via `VITE_SENTRY_DSN` for frontend)
- **Server logs:** `backend/storage/logs/laravel.log`
- **Queue monitoring:** `php artisan queue:monitor` or check Forge dashboard
- **Performance:** Web Vitals reported to Sentry in production
