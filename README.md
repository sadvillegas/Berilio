# Berilio

Portfolio and CMS website for Berilio, an event production company specializing in technical event production, spatial design, music production, and artist curation.

**Live site:** https://berilio.au

## Tech Stack

- **Frontend:** React 18 + TypeScript + Vite 6 + Tailwind CSS 3.4
- **Backend:** Laravel 12 API + Sanctum authentication
- **Database:** MySQL (production) / SQLite (local dev)
- **Hosting:** Laravel Forge on DigitalOcean
- **CI/CD:** GitHub Actions -> Forge webhook
- **Images:** Cloudinary

## Quick Start

### Prerequisites

- Node.js 20+
- PHP 8.2+ with extensions: mbstring, pdo_mysql, zip, bcmath
- Composer 2+
- MySQL 8+ (or use SQLite for quick local dev)

### Frontend

```bash
npm install
npm run dev        # Starts dev server at http://localhost:3000
```

### Backend

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate
php artisan db:seed
php artisan serve   # Starts API at http://localhost:8000
```

### Create Admin User

```bash
cd backend
php artisan admin:create
# Uses ADMIN_EMAIL and ADMIN_DEFAULT_PASSWORD from .env
```

## Documentation

| Document | Description |
|----------|-------------|
| [SETUP.md](SETUP.md) | Detailed local development setup |
| [DEPLOYMENT.md](DEPLOYMENT.md) | Production deployment guide |
| [API.md](API.md) | API endpoint reference |
| [ARCHITECTURE.md](ARCHITECTURE.md) | System architecture overview |
| [GUIDELINES.md](GUIDELINES.md) | Development standards and conventions |
| [docs/archive/](docs/archive/) | Historical development docs |

## Key Features

- **Content Management:** Full CMS admin panel accessible via Cmd/Ctrl + . or hidden footer button
- **Portfolio:** Work/event showcase with categories, ordering, and detail modals
- **Music:** Audio content with SoundCloud/Bandcamp embed support
- **Inquiry Forms:** Multi-step contact forms with async email notifications
- **PWA:** Offline support, service worker caching
- **Performance:** Code splitting, image optimization, Web Vitals monitoring

## Scripts

### Frontend
| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server |
| `npm run build` | Production build |
| `npm run preview` | Preview production build |
| `npm test` | Run tests (Vitest) |
| `npm run analyze` | Bundle analysis |

### Backend
| Command | Description |
|---------|-------------|
| `php artisan serve` | Start API server |
| `php artisan test` | Run tests |
| `php artisan migrate` | Run migrations |
| `php artisan db:seed` | Seed default content |
| `php artisan admin:create` | Create/reset admin user |
| `php artisan db:backup` | Backup database |
