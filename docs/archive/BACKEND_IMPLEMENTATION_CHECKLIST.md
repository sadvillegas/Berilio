# Backend Implementation Checklist

Quick reference checklist for implementing the Berilio backend.

## Phase 1: Project Setup

### Laravel Installation
- [ ] Install Laravel API-only project
- [ ] Configure `.env` file
- [ ] Set up database connection
- [ ] Install Laravel Sanctum for authentication
- [ ] Configure CORS for frontend domain
- [ ] Set up Redis for caching (optional but recommended)

### Project Structure
- [ ] Create `app/Services/ContentService.php`
- [ ] Create model files:
  - [ ] `app/Models/Service.php`
  - [ ] `app/Models/Work.php`
  - [ ] `app/Models/CulturalItem.php`
  - [ ] `app/Models/ContentBlock.php`
  - [ ] `app/Models/AboutProfile.php`
  - [ ] `app/Models/AboutStory.php`
  - [ ] `app/Models/AboutValue.php`
  - [ ] `app/Models/TeamMember.php`
  - [ ] `app/Models/Partner.php`
  - [ ] `app/Models/Inquiry.php`
  - [ ] `app/Models/User.php` (extends Authenticatable)

---

## Phase 2: Database Schema

### Migrations
- [ ] `create_content_blocks_table`
- [ ] `create_services_table`
- [ ] `create_works_table`
- [ ] `create_cultural_items_table`
- [ ] `create_about_profiles_table`
- [ ] `create_about_stories_table`
- [ ] `create_about_values_table`
- [ ] `create_team_members_table`
- [ ] `create_partners_table`
- [ ] `create_inquiries_table`
- [ ] `create_users_table` (if not exists)
- [ ] Add indexes to migrations

### Seeders
- [ ] Create `ContentSeeder` with default data from `constants.tsx`
- [ ] Create `UserSeeder` with admin user
- [ ] Run seeders: `php artisan db:seed`

---

## Phase 3: Models & Relationships

### Model Implementation
- [ ] Implement `Service` model with `$fillable`, `$casts`, scopes
- [ ] Implement `Work` model
- [ ] Implement `CulturalItem` model
- [ ] Implement `ContentBlock` model
- [ ] Implement `AboutProfile` model
- [ ] Implement `AboutStory` model
- [ ] Implement `AboutValue` model
- [ ] Implement `TeamMember` model
- [ ] Implement `Partner` model
- [ ] Implement `Inquiry` model with status enum
- [ ] Implement `User` model with Sanctum HasApiTokens trait

### Model Relationships (if needed)
- [ ] Define any relationships between models

---

## Phase 4: Service Layer

### ContentService
- [ ] `getAllContent()` - Aggregated content endpoint
- [ ] `getHero()` - Get hero section
- [ ] `getServices()` - Get services list
- [ ] `getWork()` - Get portfolio items
- [ ] `getMusic()` - Get cultural items
- [ ] `getCultural()` - Get cultural section headers
- [ ] `getAbout()` - Get about section (nested)
- [ ] `getContact()` - Get contact info
- [ ] Implement caching in all getter methods
- [ ] `updateHero(array $data)` - Update hero content
- [ ] `updateService(int $id, array $data)` - Update service
- [ ] `createService(array $data)` - Create service
- [ ] `deleteService(int $id)` - Delete service
- [ ] Similar CRUD methods for other content types

---

## Phase 5: API Controllers

### ContentController
- [ ] `index()` - GET `/api/content` (all content)
- [ ] `hero()` - GET `/api/content/hero`
- [ ] `updateHero()` - PUT `/api/content/hero` (admin)
- [ ] `services()` - GET `/api/content/services`
- [ ] `updateServices()` - PUT `/api/content/services` (admin)
- [ ] `createService()` - POST `/api/content/services` (admin)
- [ ] `deleteService($id)` - DELETE `/api/content/services/{id}` (admin)
- [ ] Similar endpoints for work, music, about, contact
- [ ] Add proper error handling
- [ ] Add validation using Form Requests

### InquiryController
- [ ] `store()` - POST `/api/inquiries` (public)
- [ ] Add validation
- [ ] Dispatch `ProcessInquiryJob` after creation
- [ ] Return proper response format

### AdminInquiryController
- [ ] `index()` - GET `/api/admin/inquiries` (admin, paginated)
- [ ] `show($id)` - GET `/api/admin/inquiries/{id}` (admin)
- [ ] `updateStatus($id)` - PUT `/api/admin/inquiries/{id}/status` (admin)
- [ ] Add filters (status, date range)

### AuthController
- [ ] `login()` - POST `/api/auth/login`
- [ ] `logout()` - POST `/api/auth/logout` (admin)
- [ ] `me()` - GET `/api/auth/me` (admin)
- [ ] Return Sanctum token on login

---

## Phase 6: Form Requests (Validation)

- [ ] `StoreInquiryRequest` - Validate inquiry submission
- [ ] `UpdateContentRequest` - Validate content updates
- [ ] `LoginRequest` - Validate admin login
- [ ] Add custom validation rules if needed

---

## Phase 7: API Resources (Response Transformation)

- [ ] `ContentResource` - Transform content responses
- [ ] `InquiryResource` - Transform inquiry responses
- [ ] Ensure consistent response format with `meta` field

---

## Phase 8: Jobs & Queues

### ProcessInquiryJob
- [ ] Implement `handle()` method
- [ ] Send email notification to admin
- [ ] Send confirmation email to client
- [ ] Configure queue connection (database/redis)
- [ ] Test job execution

---

## Phase 9: Routes

### API Routes (`routes/api.php`)
- [ ] Public routes (no auth):
  - [ ] `GET /api/content`
  - [ ] `GET /api/content/{section}`
  - [ ] `POST /api/inquiries`
- [ ] Admin routes (auth:sanctum):
  - [ ] `PUT /api/content/{section}`
  - [ ] `POST /api/content/{section}`
  - [ ] `DELETE /api/content/{section}/{id}`
  - [ ] `GET /api/admin/inquiries`
  - [ ] `GET /api/admin/inquiries/{id}`
  - [ ] `PUT /api/admin/inquiries/{id}/status`
- [ ] Auth routes:
  - [ ] `POST /api/auth/login`
  - [ ] `POST /api/auth/logout`
  - [ ] `GET /api/auth/me`
- [ ] Add rate limiting middleware
- [ ] Add CORS middleware

---

## Phase 10: Middleware & Security

- [ ] Configure CORS in `config/cors.php`
- [ ] Set up rate limiting:
  - [ ] 60 requests/minute for content endpoints
  - [ ] 10 requests/minute for inquiry submission
- [ ] Add authentication middleware to admin routes
- [ ] Configure Sanctum stateful domains
- [ ] Set up API token expiration (optional)

---

## Phase 11: Caching Strategy

- [ ] Implement cache tags (if using Redis)
- [ ] Cache `getAllContent()` for 5 minutes
- [ ] Cache individual sections for 10 minutes
- [ ] Clear cache on content updates
- [ ] Add cache warming command (optional)

---

## Phase 12: Frontend Integration

### Update ContentContext
- [ ] Replace localStorage with API calls
- [ ] Update `loadContent()` to fetch from `/api/content`
- [ ] Update `updateContent()` to PUT to API
- [ ] Add authentication token storage
- [ ] Add error handling and fallback to defaults
- [ ] Add loading states

### Update AdminPanel
- [ ] Add login form (if not exists)
- [ ] Store auth token in localStorage/sessionStorage
- [ ] Add token to API request headers
- [ ] Handle authentication errors
- [ ] Update save functionality to use API

### Update InquiryModal
- [ ] Submit form to `/api/inquiries`
- [ ] Handle success/error states
- [ ] Show proper feedback messages

### Update Contact Page
- [ ] Submit form to `/api/inquiries`
- [ ] Handle success/error states

---

## Phase 13: Testing

### Feature Tests
- [ ] Test content fetching endpoints
- [ ] Test content update endpoints (admin)
- [ ] Test inquiry submission
- [ ] Test admin inquiry management
- [ ] Test authentication flow
- [ ] Test rate limiting
- [ ] Test caching behavior

### Unit Tests
- [ ] Test ContentService methods
- [ ] Test model relationships
- [ ] Test validation rules

---

## Phase 14: Performance Optimization

- [ ] Add database indexes
- [ ] Optimize queries (eager loading, select specific columns)
- [ ] Enable query caching
- [ ] Configure Redis for sessions/cache
- [ ] Enable response compression (gzip)
- [ ] Add CDN for static assets (if applicable)
- [ ] Performance testing and benchmarking

---

## Phase 15: Monitoring & Logging

- [ ] Set up application logging
- [ ] Log all admin actions
- [ ] Log inquiry submissions
- [ ] Set up error tracking (Sentry, etc.)
- [ ] Configure monitoring alerts
- [ ] Add health check endpoint

---

## Phase 16: Documentation

- [ ] Document API endpoints
- [ ] Create API documentation (Postman collection or OpenAPI spec)
- [ ] Document environment variables
- [ ] Document deployment process
- [ ] Create README for backend

---

## Phase 17: Deployment

- [ ] Set up production environment
- [ ] Configure production database
- [ ] Set up Redis in production
- [ ] Configure environment variables
- [ ] Set up SSL certificates
- [ ] Configure domain and DNS
- [ ] Set up backup strategy
- [ ] Deploy application
- [ ] Run migrations in production
- [ ] Test production endpoints

---

## Quick Commands Reference

```bash
# Install Laravel
composer create-project laravel/laravel backend

# Install Sanctum
composer require laravel/sanctum
php artisan vendor:publish --provider="Laravel\Sanctum\SanctumServiceProvider"
php artisan migrate

# Create migration
php artisan make:migration create_services_table

# Create model
php artisan make:model Service

# Create controller
php artisan make:controller Api/ContentController

# Create service
php artisan make:service ContentService

# Create form request
php artisan make:request StoreInquiryRequest

# Create API resource
php artisan make:resource ContentResource

# Create job
php artisan make:job ProcessInquiryJob

# Run migrations
php artisan migrate

# Seed database
php artisan db:seed

# Clear cache
php artisan cache:clear
php artisan config:clear
php artisan route:clear

# Generate API token (for testing)
php artisan tinker
>>> $user = User::first();
>>> $user->createToken('test-token')->plainTextToken;
```

---

## Environment Variables Checklist

```env
# Application
APP_NAME=Berilio
APP_ENV=production
APP_DEBUG=false
APP_URL=http://api.berilio.com

# Database
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=berilio
DB_USERNAME=your_username
DB_PASSWORD=your_password

# Cache
CACHE_DRIVER=redis
REDIS_HOST=127.0.0.1
REDIS_PASSWORD=null
REDIS_PORT=6379

# Frontend
FRONTEND_URL=http://berilio.com

# Sanctum
SANCTUM_STATEFUL_DOMAINS=berilio.com
SESSION_DOMAIN=.berilio.com

# Mail (for inquiry notifications)
MAIL_MAILER=smtp
MAIL_HOST=smtp.mailtrap.io
MAIL_PORT=2525
MAIL_USERNAME=your_username
MAIL_PASSWORD=your_password
MAIL_ENCRYPTION=tls
MAIL_FROM_ADDRESS=noreply@berilio.com
MAIL_FROM_NAME="Berilio"
```

---

## Testing Checklist

- [ ] All public endpoints return 200
- [ ] Admin endpoints require authentication
- [ ] Invalid tokens return 401
- [ ] Rate limiting works correctly
- [ ] Caching works and invalidates on update
- [ ] Inquiry submission sends email
- [ ] Content updates persist correctly
- [ ] Error responses are consistent
- [ ] CORS headers are correct
- [ ] Frontend can successfully fetch content
- [ ] Admin panel can update content
- [ ] Forms submit successfully

---

**Last Updated**: 2024




