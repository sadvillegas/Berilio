# Berilio Project Guidelines

> Comprehensive documentation for maintaining consistency, efficiency, and best practices across the Berilio project.

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Documentation](#documentation)
3. [Tech Stack](#tech-stack)
4. [Architecture](#architecture)
5. [Directory Structure](#directory-structure)
6. [Coding Conventions](#coding-conventions)
7. [Component Patterns](#component-patterns)
8. [API Design](#api-design)
9. [Error Handling](#error-handling)
10. [Testing](#testing)
11. [Git Workflow](#git-workflow)
12. [Environment Setup](#environment-setup)
13. [Performance Best Practices](#performance-best-practices)
14. [Security Guidelines](#security-guidelines)
15. [AI-Assisted Development](#ai-assisted-development)

---

## Project Overview

**Berilio** is a portfolio/service showcase website with an integrated admin CMS for content management.

- **Production URL**: https://berilio.au
- **API Base**: https://berilio.au/api
- **Purpose**: Service portfolio with event/music production services, work showcase, and inquiry management

---

## Documentation

Current documentation (project root):
- [README.md](README.md) — Project overview and quick start
- [SETUP.md](SETUP.md) — Local development setup guide
- [DEPLOYMENT.md](DEPLOYMENT.md) — Production deployment guide
- [API.md](API.md) — API endpoint reference
- [ARCHITECTURE.md](ARCHITECTURE.md) — System architecture overview
- [GUIDELINES.md](GUIDELINES.md) — Development standards and conventions

Historical documentation:
- [docs/archive/](docs/archive/) — Archived planning and implementation documents from earlier phases

---

## Tech Stack

### Frontend

| Technology | Version | Purpose |
|------------|---------|---------|
| React | 18.2.0 | UI framework |
| TypeScript | 5.8.2 | Type safety |
| Vite | 6.2.0 | Build tool & dev server |
| Tailwind CSS | 3.4.0 | Styling |
| React Router DOM | 6.22.3 | Client-side routing |
| React Hook Form | 7.51.0 | Form management |
| Yup | 1.4.0 | Schema validation |
| SWR | 2.2.4 | Data fetching & caching |
| Lucide React | 0.263.1 | Icons |
| Vitest | 1.6.0 | Testing |
| @testing-library/react | 16.0.0 | Component testing |
| Sentry | 7.91.0 | Error tracking |

### Backend

| Technology | Version | Purpose |
|------------|---------|---------|
| Laravel | 12.0 | PHP framework |
| PHP | 8.2+ | Runtime |
| SQLite | - | Development database |
| MySQL/PostgreSQL | - | Production database (optional) |
| Laravel Sanctum | 4.2 | API token authentication |
| PHPUnit | 11.5.3 | Testing |
| Laravel Pint | - | Code formatting |

---

## Architecture

### High-Level Overview

```
┌─────────────────────────────────────────────────────────────┐
│                        Frontend (SPA)                        │
│  React + TypeScript + Tailwind CSS + Vite                   │
│  ┌─────────┐  ┌──────────┐  ┌─────────┐  ┌───────────────┐  │
│  │  Pages  │──│Components│──│ Context │──│ Custom Hooks  │  │
│  └─────────┘  └──────────┘  └─────────┘  └───────────────┘  │
└────────────────────────────┬────────────────────────────────┘
                             │ REST API (JSON)
┌────────────────────────────┴────────────────────────────────┐
│                     Backend (Laravel API)                    │
│  ┌────────────┐  ┌──────────┐  ┌─────────┐  ┌────────────┐  │
│  │ Controllers│──│ Services │──│ Models  │──│ Resources  │  │
│  └────────────┘  └──────────┘  └─────────┘  └────────────┘  │
│                                     │                        │
│                              ┌──────┴──────┐                 │
│                              │   Database  │                 │
│                              └─────────────┘                 │
└─────────────────────────────────────────────────────────────┘
```

### Frontend Architecture

- **State Management**: React Context API (`ContentContext`)
- **Data Fetching**: SWR with automatic revalidation (5-minute intervals)
- **Routing**: React Router with HashRouter
- **Code Splitting**: Lazy-loaded pages and modals
- **Fallback Strategy**: localStorage backup when API fails

### Backend Architecture

- **Pattern**: Service Layer + Repository Pattern
- **Authentication**: Token-based via Laravel Sanctum
- **Caching**: Database-backed cache with 5-10 minute TTL
- **Queues**: Database-driven job queue for email processing
- **API Responses**: JSON Resource transformers

---

## Directory Structure

### Frontend (`/`)

```
/
├── components/           # Reusable UI components
│   ├── admin/           # Admin panel components
│   │   └── tabs/        # Admin tab components (Hero, Work, Music, etc.)
│   └── home/            # Homepage section components
├── pages/               # Page components (lazy-loaded)
├── context/             # React Context providers
├── hooks/               # Custom React hooks
├── services/            # API client and external services
├── utils/               # Utility functions
├── tests/               # Test files
├── public/              # Static assets
├── App.tsx              # Root component
├── index.tsx            # React mount point
├── types.ts             # TypeScript type definitions
├── constants.tsx        # Default content/constants
└── index.html           # HTML template
```

### Backend (`/backend`)

```
backend/
├── app/
│   ├── Http/
│   │   ├── Controllers/Api/    # API controllers
│   │   ├── Requests/           # Form request validation
│   │   │   ├── Admin/          # Admin request validators
│   │   │   ├── Auth/           # Auth request validators
│   │   │   ├── Content/        # Content request validators
│   │   │   └── Inquiry/        # Inquiry request validators
│   │   ├── Resources/          # API response transformers
│   │   └── Middleware/         # Request middleware
│   ├── Models/                 # Eloquent models
│   ├── Services/               # Business logic services
│   ├── Jobs/                   # Queue jobs
│   ├── Mail/                   # Mailable classes
│   └── Providers/              # Service providers
├── config/                     # Configuration files
├── database/
│   ├── migrations/             # Database migrations
│   ├── factories/              # Model factories
│   └── seeders/                # Database seeders
├── routes/
│   └── api.php                 # API route definitions
└── tests/
    ├── Feature/                # Feature tests
    └── Unit/                   # Unit tests
```

---

## Coding Conventions

### Naming Conventions

| Context | Convention | Example |
|---------|------------|---------|
| React Components | PascalCase | `Button.tsx`, `AdminPanel.tsx` |
| Custom Hooks | camelCase with "use" prefix | `useSmoothScroll.ts`, `useContentData.ts` |
| TypeScript Interfaces/Types | PascalCase | `ButtonProps`, `WorkItem`, `ContentState` |
| Constants | UPPER_SNAKE_CASE | `HERO_COPY`, `SERVICES`, `WORK_ITEMS` |
| PHP Classes | PascalCase | `ContentController`, `ServiceResource` |
| PHP Methods | camelCase | `getAllContent()`, `updateHero()` |
| Database Columns | snake_case | `icon_name`, `created_at`, `last_login_at` |
| API Routes | kebab-case | `/content/hero`, `/admin/work` |
| CSS Classes | Tailwind utility-first | `bg-brand-black text-white` |

### TypeScript Guidelines

```typescript
// Always define explicit types for props
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'text';
  fullWidth?: boolean;
}

// Use type inference where obvious, explicit types for complex cases
const [count, setCount] = useState(0); // ✓ Type inferred
const [data, setData] = useState<WorkItem[]>([]); // ✓ Explicit for complex types

// Prefer interfaces for objects, types for unions/primitives
interface User { name: string; email: string; }
type Status = 'pending' | 'active' | 'completed';
```

### PHP Guidelines

```php
// Use strict typing
declare(strict_types=1);

// Use type declarations for parameters and returns
public function getServices(): array
{
    return Cache::remember('content:services', 300, function () {
        return Service::ordered()->get();
    });
}

// Use Form Requests for validation
public function update(HeroUpdateRequest $request): JsonResponse
{
    $validated = $request->validated();
    // ...
}
```

---

## Component Patterns

### React Component Structure

```typescript
// components/Button.tsx
import { forwardRef } from 'react';
import { cn } from '@/utils/cn';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'text';
  fullWidth?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', fullWidth = false, className, children, ...props }, ref) => {
    const baseStyles = 'px-6 py-3 font-medium transition-colors';
    const variants = {
      primary: 'bg-brand-teal text-white hover:bg-brand-teal/90',
      secondary: 'bg-brand-gunmetal text-white hover:bg-brand-gunmetal/90',
      outline: 'border border-brand-silver text-brand-white hover:bg-white/10',
      text: 'text-brand-white hover:text-brand-teal',
    };

    return (
      <button
        ref={ref}
        className={cn(baseStyles, variants[variant], fullWidth && 'w-full', className)}
        {...props}
      >
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';
```

### Custom Hook Pattern

```typescript
// hooks/useContentData.ts
import useSWR from 'swr';
import { api } from '@/services/api';

export function useContentData<T>(endpoint: string) {
  const { data, error, isLoading, mutate } = useSWR<T>(
    endpoint,
    () => api.get(endpoint).then(res => res.data),
    {
      revalidateOnFocus: false,
      refreshInterval: 5 * 60 * 1000, // 5 minutes
    }
  );

  return { data, error, isLoading, refresh: mutate };
}
```

### Context Provider Pattern

```typescript
// context/ContentContext.tsx
import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface ContentContextType {
  hero: HeroContent;
  services: ServiceItem[];
  isLoading: boolean;
  error: Error | null;
}

const ContentContext = createContext<ContentContextType | undefined>(undefined);

export function ContentProvider({ children }: { children: ReactNode }) {
  // State and effects...

  return (
    <ContentContext.Provider value={{ hero, services, isLoading, error }}>
      {children}
    </ContentContext.Provider>
  );
}

export function useContent() {
  const context = useContext(ContentContext);
  if (!context) {
    throw new Error('useContent must be used within ContentProvider');
  }
  return context;
}
```

---

## API Design

### Endpoint Structure

```
Public Endpoints (Rate limit: 60/min)
GET    /api/content              # All content aggregated
GET    /api/content/hero         # Hero section
GET    /api/content/services     # Services list
GET    /api/content/work         # Work/portfolio items
GET    /api/content/about        # About page content
GET    /api/content/contact      # Contact information

POST   /api/inquiries            # Submit inquiry (Rate limit: 10/min)

Authentication
POST   /api/auth/login           # Login, returns token
GET    /api/auth/me              # Current user (protected)
POST   /api/auth/logout          # Logout (protected)

Protected Admin Endpoints (Require Bearer token)
PUT    /api/content/hero         # Update hero
PUT    /api/content/services     # Update services
POST   /api/admin/work           # Create work item
PUT    /api/admin/work/{id}      # Update work item
DELETE /api/admin/work/{id}      # Delete work item
PUT    /api/admin/work/order     # Reorder work items
```

### Response Format

**Success Response:**
```json
{
  "data": { ... },
  "message": "Content updated successfully",
  "meta": {
    "timestamp": 1706284800,
    "version": "1.0"
  }
}
```

**Error Response:**
```json
{
  "error": "Validation Error",
  "message": "The title field is required.",
  "errors": {
    "title": ["The title field is required."]
  }
}
```

### Laravel Controller Pattern

```php
// app/Http/Controllers/Api/ContentController.php
class ContentController extends Controller
{
    public function __construct(
        private ContentService $contentService
    ) {}

    public function index(): JsonResponse
    {
        try {
            $content = $this->contentService->getAllContent();
            return response()->json([
                'data' => $content,
                'meta' => [
                    'timestamp' => now()->timestamp,
                    'version' => '1.0',
                ],
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'error' => 'Failed to fetch content',
                'message' => $e->getMessage(),
            ], 500);
        }
    }
}
```

---

## Error Handling

### Frontend Error Handling

**ErrorBoundary Component:**
```typescript
// components/ErrorBoundary.tsx
class ErrorBoundary extends Component<Props, State> {
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    Sentry.captureException(error, { extra: errorInfo });
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback || <ErrorFallback error={this.state.error} />;
    }
    return this.props.children;
  }
}
```

**Exponential Backoff Retry:**
```typescript
async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  maxRetries = 3,
  baseDelay = 1000
): Promise<T> {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error) {
      if (i === maxRetries - 1) throw error;
      await new Promise(r => setTimeout(r, baseDelay * Math.pow(2, i)));
    }
  }
  throw new Error('Max retries exceeded');
}
```

### Backend Error Handling

**Controller Error Pattern:**
```php
public function update(HeroUpdateRequest $request): JsonResponse
{
    try {
        $validated = $request->validated();
        // Update logic...
        Cache::forget('content:hero');
        Cache::forget('content:all');

        return response()->json([
            'message' => 'Hero updated successfully',
            'data' => $this->contentService->getHero(),
        ]);
    } catch (\Exception $e) {
        Log::error('Failed to update hero', [
            'error' => $e->getMessage(),
            'trace' => $e->getTraceAsString(),
        ]);

        return response()->json([
            'error' => 'Update failed',
            'message' => config('app.debug') ? $e->getMessage() : 'An error occurred',
        ], 500);
    }
}
```

---

## Testing

### Frontend Testing (Vitest)

**Test File Structure:**
```typescript
// tests/components/Button.test.tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Button } from '@/components/Button';

describe('Button', () => {
  it('renders with text', () => {
    render(<Button>Click me</Button>);
    expect(screen.getByText('Click me')).toBeInTheDocument();
  });

  it('calls onClick when clicked', async () => {
    const handleClick = vi.fn();
    const user = userEvent.setup();

    render(<Button onClick={handleClick}>Click</Button>);
    await user.click(screen.getByText('Click'));

    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('applies variant styles', () => {
    render(<Button variant="outline">Outline</Button>);
    expect(screen.getByText('Outline')).toHaveClass('border');
  });
});
```

**Run Commands:**
```bash
npm test                    # Run all tests
npm run test:ui            # Run with UI
npm run test:coverage      # Generate coverage report
```

### Backend Testing (PHPUnit)

**Feature Test Example:**
```php
// tests/Feature/ContentApiTest.php
class ContentApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_can_fetch_all_content(): void
    {
        $response = $this->getJson('/api/content');

        $response->assertStatus(200)
            ->assertJsonStructure([
                'data' => [
                    'hero',
                    'services',
                    'work',
                ],
                'meta' => ['timestamp', 'version'],
            ]);
    }

    public function test_protected_routes_require_auth(): void
    {
        $response = $this->putJson('/api/content/hero', [
            'title' => 'Test',
        ]);

        $response->assertStatus(401);
    }

    public function test_admin_can_update_hero(): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user)
            ->putJson('/api/content/hero', [
                'title' => 'New Title',
                'subtitle' => 'New Subtitle',
            ]);

        $response->assertStatus(200)
            ->assertJson(['message' => 'Hero updated successfully']);
    }
}
```

**Run Commands:**
```bash
cd backend
composer test              # Run all tests
php artisan test --filter=ContentApiTest  # Run specific test
```

---

## Git Workflow

### Branch Strategy

- **main**: Production-ready code, auto-deploys
- **feature/***: New features
- **fix/***: Bug fixes
- **hotfix/***: Urgent production fixes

### Commit Message Convention

```
<type>: <subject>

Types:
- feat: New feature
- fix: Bug fix
- docs: Documentation changes
- style: Code style changes (formatting, etc.)
- refactor: Code refactoring
- test: Adding/updating tests
- chore: Maintenance tasks

Examples:
feat: Add dark mode toggle to settings
fix: Resolve inquiry form validation error
docs: Update API documentation
refactor: Extract ContentService from controller
```

### CI/CD Pipeline (GitHub Actions)

The project uses automated CI/CD via `.github/workflows/deploy.yml`:

1. **Test Phase**:
   - Setup Node.js 20 & PHP 8.2
   - Run `npm test` (frontend)
   - Run `php artisan test` (backend)
   - Build frontend (`npm run build`)

2. **Deploy Phase**:
   - Trigger Laravel Forge webhook
   - Health checks for API and frontend
   - Success/failure notifications

---

## Environment Setup

### Frontend Environment Variables

```env
# .env.local (development)
VITE_API_URL=http://localhost:8000/api

# .env.production
VITE_API_URL=https://berilio.au/api
VITE_THEME_COLOR=#00B4A6
VITE_BACKGROUND_COLOR=#0D0D0D
```

### Backend Environment Variables

```env
# .env (development)
APP_NAME=Berilio
APP_ENV=local
APP_DEBUG=true
APP_URL=http://localhost:8000

DB_CONNECTION=sqlite
DB_DATABASE=/absolute/path/to/database.sqlite

CACHE_STORE=database
QUEUE_CONNECTION=database
SESSION_DRIVER=database

SANCTUM_STATEFUL_DOMAINS=localhost:3000

# .env.production
APP_ENV=production
APP_DEBUG=false
DB_CONNECTION=mysql
# ... production database credentials
```

### Development Commands

**Frontend:**
```bash
npm install                # Install dependencies
npm run dev               # Start dev server (port 3000)
npm run build             # Production build
npm run preview           # Preview production build
npm test                  # Run tests
```

**Backend:**
```bash
cd backend
composer install          # Install dependencies
php artisan migrate       # Run migrations
php artisan db:seed       # Seed database
composer dev              # Start all dev services (server, queue, logs)
composer test             # Run tests
```

---

## Performance Best Practices

### Frontend

1. **Code Splitting**: Use `React.lazy()` for pages and large modals
   ```typescript
   const Archive = lazy(() => import('./pages/Archive'));
   ```

2. **Image Optimization**: Use `OptimizedImage` component with lazy loading
   ```typescript
   <OptimizedImage src={url} alt={alt} loading="lazy" />
   ```

3. **Memoization**: Use `useMemo` and `useCallback` for expensive operations
   ```typescript
   const filteredItems = useMemo(() =>
     items.filter(item => item.category === selected),
     [items, selected]
   );
   ```

4. **Request Deduplication**: ContentContext prevents duplicate API calls

5. **PWA Caching**: Service worker caches API responses (5 min) and fonts (1 year)

### Backend

1. **Query Caching**: Use `Cache::remember()` for frequently accessed data
   ```php
   return Cache::remember('content:all', 300, fn() => $this->buildContent());
   ```

2. **Eager Loading**: Prevent N+1 queries
   ```php
   Work::with(['media', 'categories'])->ordered()->get();
   ```

3. **Rate Limiting**: Applied at route level
   ```php
   Route::middleware('throttle:60,1')->group(...);
   ```

4. **Resource Responses**: Use API Resources for consistent, optimized responses

---

## Security Guidelines

### Frontend

1. **Sanitize User Input**: Never render raw HTML from user input
2. **HTTPS Only**: Ensure all API calls use HTTPS in production
3. **Token Storage**: Store auth tokens securely (httpOnly cookies preferred)
4. **Environment Variables**: Never expose sensitive keys in client code

### Backend

1. **Input Validation**: Always use Form Requests
   ```php
   public function rules(): array
   {
       return [
           'email' => ['required', 'email'],
           'title' => ['required', 'string', 'max:255'],
       ];
   }
   ```

2. **Authentication**: Use Sanctum middleware on protected routes
   ```php
   Route::middleware('auth:sanctum')->group(...);
   ```

3. **CORS Configuration**: Whitelist specific origins only
   ```php
   'allowed_origins' => ['https://berilio.au'],
   ```

4. **Rate Limiting**: Apply stricter limits to sensitive endpoints
   ```php
   Route::middleware('throttle:10,1')->post('/inquiries', ...);
   ```

5. **SQL Injection**: Use Eloquent ORM or parameterized queries

6. **Mass Assignment**: Define `$fillable` or `$guarded` on models

---

## AI-Assisted Development

### Best Practices for Claude/Codex

#### Providing Context

When asking AI for help, include:

1. **File paths**: Always reference specific files
   ```
   "In components/Button.tsx, the hover state isn't working correctly"
   ```

2. **Relevant code snippets**: Paste the specific code you're working with

3. **Error messages**: Include the full error message and stack trace

4. **Expected vs actual behavior**: Clearly describe what should happen

#### Effective Prompts

**Good:**
```
In backend/app/Http/Controllers/Api/ContentController.php,
the updateHero method returns 500 when updating the hero section.
Here's the error: [paste error]
The request payload is: [paste payload]
```

**Less effective:**
```
Hero update doesn't work, please fix
```

#### Code Review Expectations

When AI generates code, verify:

1. **Type Safety**: Ensure TypeScript/PHP types are correct
2. **Error Handling**: Check for try-catch blocks where needed
3. **Security**: Validate input sanitization and auth checks
4. **Conventions**: Ensure naming and patterns match this guide
5. **Tests**: Request tests for new functionality

#### Project-Specific Context

Include these details when relevant:

- **Stack**: React 18 + TypeScript + Tailwind + Vite (frontend), Laravel 12 + PHP 8.2 (backend)
- **State Management**: React Context API
- **Forms**: React Hook Form + Yup
- **API**: RESTful JSON API with Laravel Sanctum auth
- **Styling**: Tailwind CSS with custom brand colors
- **Testing**: Vitest (frontend), PHPUnit (backend)

#### File Reference Format

Use this format for file references:
```
[filename](relative/path/to/file)
[filename:line](relative/path/to/file#L42)
```

Examples:
- [Button.tsx](components/Button.tsx)
- [ContentController.php:45](backend/app/Http/Controllers/Api/ContentController.php#L45)

---

## Quick Reference

### Common Commands

```bash
# Frontend
npm run dev              # Start development
npm run build            # Build for production
npm test                 # Run tests

# Backend
cd backend
composer dev             # Start all services
php artisan migrate      # Run migrations
php artisan db:seed      # Seed database
composer test            # Run tests
php artisan tinker       # Interactive shell

# Git
git checkout -b feature/new-feature
git commit -m "feat: Add new feature"
git push origin feature/new-feature
```

### Key File Locations

| Purpose | Frontend | Backend |
|---------|----------|---------|
| Entry Point | `App.tsx` | `routes/api.php` |
| Types | `types.ts` | Model classes |
| API Client | `services/api.ts` | N/A |
| State | `context/ContentContext.tsx` | N/A |
| Config | `vite.config.ts`, `tailwind.config.js` | `config/*.php` |
| Tests | `tests/` | `tests/Feature/`, `tests/Unit/` |

### Brand Colors

```css
--color-brand-black: #0D0D0D
--color-brand-gunmetal: #2A2D34
--color-brand-silver: #BFC0C0
--color-brand-white: #FFFFFF
--color-brand-teal: #00B4A6
--color-brand-flame: #E85D04
--color-brand-accent: #FF6B35
```

---

*Last updated: January 2026*
