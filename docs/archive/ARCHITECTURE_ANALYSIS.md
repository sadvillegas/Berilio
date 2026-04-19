# Berilio Project - Architecture & Backend Analysis

## Executive Summary

**Project Type**: Portfolio/CMS Website for Event Production Company  
**Frontend**: React 18 + TypeScript + Vite  
**Backend**: Laravel PHP (Currently Stub/Empty)  
**Current State**: Frontend fully functional with localStorage mock backend  
**Objective**: Build lightweight, fast, elegant backend for CMS and client data management

---

## 1. Current Architecture Analysis

### 1.1 Frontend Architecture

#### Technology Stack
- **Framework**: React 18.2.0 with TypeScript
- **Build Tool**: Vite 6.2.0
- **Routing**: React Router DOM 6.22.3
- **Icons**: Lucide React 0.263.1
- **State Management**: React Context API (ContentContext)
- **Styling**: Tailwind CSS (implied from className usage)

#### Architecture Pattern
The frontend follows a **modular component architecture** with clear separation:

```
App.tsx (Root)
├── ContentProvider (Context)
├── Navigation
├── Routes
│   ├── Home (Orchestrator)
│   ├── Archive
│   ├── About
│   └── Contact
└── Modals
    ├── InquiryModal
    ├── ProjectModal
    ├── MusicPlayerModal
    └── AdminPanel (CMS Interface)
```

#### Key Design Patterns

1. **Context-Based State Management**
   - `ContentContext` provides global content state
   - Optimistic UI updates (Aurora Pattern)
   - Fallback to default constants if API fails

2. **Component Composition**
   - Home page orchestrates sections (Hero, Services, Work, Culture)
   - Reusable components (Marquee, Reveal, ParallaxImage)
   - Modal system for overlays

3. **Physics-Based Animations**
   - Smooth scroll interpolation (0.1 lerp factor)
   - RequestAnimationFrame for performance
   - Parallax effects using smooth scroll values

#### Current Data Flow

```
User Action → Component → ContentContext.updateContent()
                                    ↓
                            localStorage (Mock)
                                    ↓
                            Optimistic UI Update
```

**Problem**: No real backend integration. All data persists in localStorage.

---

### 1.2 Backend Architecture (Current State)

#### Current Backend Structure
```
backend/
├── app/
│   ├── Http/Controllers/Api/
│   │   └── ContentController.php (EMPTY)
│   ├── Jobs/
│   │   └── ProcessInquiryJob.php (EMPTY)
│   ├── Models/
│   │   ├── ContentBlock.php (EMPTY)
│   │   ├── CulturalItem.php (EMPTY)
│   │   ├── Service.php (EMPTY)
│   │   └── Work.php (EMPTY)
│   └── Services/
│       └── ContentService.php (EMPTY)
├── database/migrations/
│   ├── 2024_02_14_000001_create_berilio_schema.php (EMPTY)
│   ├── 2024_03_15_000000_create_berilio_schema.php (EMPTY)
│   └── 2024_03_15_000000_create_berilio_tables.php (EMPTY)
└── routes/
    └── api.php (EMPTY)
```

**Status**: Backend skeleton exists but is completely empty. No Laravel configuration files found (composer.json, .env, config/).

---

## 2. Content Structure Analysis

### 2.1 Data Models (From TypeScript Types)

The frontend expects the following content structure:

#### Core Content Types

1. **Hero Section**
   ```typescript
   {
     headline: string;
     subheading: string;
     primaryCta: string;
     secondaryCta: string;
   }
   ```

2. **Services** (Array)
   ```typescript
   {
     id: string | number;
     title: string;
     description: string;
     iconName: string; // Lucide icon name
   }
   ```

3. **Work/Portfolio** (Array)
   ```typescript
   {
     id: string | number;
     title: string;
     category: string;
     image: string; // URL
     description: string;
   }
   ```

4. **Music/Cultural Items** (Array)
   ```typescript
   {
     id: string | number;
     title: string;
     artist: string;
     catalogNumber: string;
     format: string;
     image: string; // URL
     link?: string;
     type: 'release' | 'mix';
   }
   ```

5. **About Content** (Complex Nested)
   ```typescript
   {
     profile: { headline, subheading, image },
     story: { title, body, imagePrimary, imageSecondary },
     values: Array<{ id, title, desc, iconName, num }>,
     team: Array<{ id, name, role, bg, bio, image }>,
     partners: Array<{ id, name }>
   }
   ```

6. **Contact Content**
   ```typescript
   {
     email: string;
     phone: string;
     address: string;
     status: 'OPEN' | 'CLOSED' | 'LIMITED' | 'WAITLIST';
   }
   ```

### 2.2 Client Data (Inquiries)

From `InquiryModal` and `Contact` page:

```typescript
{
  name: string;
  email: string;
  company?: string;
  interest: 'event' | 'music' | 'other';
  eventType?: string;
  date?: string;
  details?: string;
  message?: string;
  phone?: string;
  budget?: string;
}
```

---

## 3. Backend Recommendations: Lightweight & Elegant Architecture

### 3.1 Technology Stack Recommendation

**Option A: Laravel (Minimal) - RECOMMENDED**
- **Pros**: Already scaffolded, robust ORM, built-in API features
- **Cons**: Heavier than micro-frameworks
- **Optimization**: Use Laravel API-only installation, disable unused features

**Option B: Lumen (Laravel Micro-Framework)**
- **Pros**: Ultra-lightweight, same Laravel ecosystem
- **Cons**: Fewer built-in features, may need manual setup

**Option C: Slim Framework**
- **Pros**: Minimal, fast, PSR-compliant
- **Cons**: More manual setup, different ecosystem

**Recommendation**: **Laravel API-only** with aggressive optimization:
- Disable sessions, cookies, CSRF for API routes
- Use API resources for clean responses
- Implement caching aggressively
- Use database query optimization

### 3.2 Database Schema Design

#### Core Tables

```sql
-- Content Management Tables
content_blocks
├── id (bigint, primary)
├── type (enum: 'hero', 'cultural', 'contact')
├── key (string, unique) -- e.g., 'hero.headline'
├── value (json/text)
├── created_at
└── updated_at

services
├── id (bigint, primary)
├── title (string)
├── description (text)
├── icon_name (string)
├── order (integer, default: 0)
├── created_at
└── updated_at

works (portfolio items)
├── id (bigint, primary)
├── title (string)
├── category (string)
├── description (text)
├── image_url (string)
├── order (integer, default: 0)
├── created_at
└── updated_at

cultural_items (music/releases)
├── id (bigint, primary)
├── title (string)
├── artist (string)
├── catalog_number (string, unique)
├── format (string)
├── type (enum: 'release', 'mix')
├── image_url (string)
├── link (string, nullable)
├── order (integer, default: 0)
├── created_at
└── updated_at

about_profiles
├── id (bigint, primary)
├── headline (text)
├── subheading (text)
├── image_url (string)
├── created_at
└── updated_at

about_stories
├── id (bigint, primary)
├── title (string)
├── body (text)
├── image_primary_url (string)
├── image_secondary_url (string)
├── created_at
└── updated_at

about_values
├── id (bigint, primary)
├── title (string)
├── description (text)
├── icon_name (string)
├── number (string) -- e.g., "01"
├── order (integer, default: 0)
├── created_at
└── updated_at

team_members
├── id (bigint, primary)
├── name (string)
├── role (string)
├── background (text)
├── bio (text)
├── image_url (string)
├── order (integer, default: 0)
├── created_at
└── updated_at

partners
├── id (bigint, primary)
├── name (string)
├── order (integer, default: 0)
├── created_at
└── updated_at

-- Client Data Management
inquiries
├── id (bigint, primary)
├── name (string)
├── email (string, index)
├── company (string, nullable)
├── phone (string, nullable)
├── interest_type (enum: 'event', 'music', 'other')
├── project_type (string, nullable)
├── event_date (date, nullable)
├── budget (string, nullable)
├── message (text)
├── source (enum: 'express', 'full_form') -- from InquiryModal or Contact page
├── status (enum: 'new', 'contacted', 'qualified', 'closed')
├── metadata (json, nullable) -- store additional form data
├── created_at
└── updated_at

-- Authentication (for Admin Panel)
users
├── id (bigint, primary)
├── email (string, unique)
├── password_hash (string)
├── api_token (string, nullable, unique, index)
├── last_login_at (timestamp, nullable)
├── created_at
└── updated_at
```

#### Indexing Strategy

```sql
-- Performance indexes
CREATE INDEX idx_inquiries_email ON inquiries(email);
CREATE INDEX idx_inquiries_status ON inquiries(status);
CREATE INDEX idx_inquiries_created ON inquiries(created_at DESC);
CREATE INDEX idx_works_order ON works(order);
CREATE INDEX idx_cultural_items_type ON cultural_items(type);
CREATE INDEX idx_users_api_token ON users(api_token);
```

---

### 3.3 API Design: RESTful & Efficient

#### Endpoint Structure

```
GET    /api/content                    # Get all content (aggregated)
GET    /api/content/hero               # Get hero section
GET    /api/content/services           # Get services list
GET    /api/content/work               # Get portfolio items
GET    /api/content/music              # Get cultural/music items
GET    /api/content/about              # Get about section (nested)
GET    /api/content/contact            # Get contact info

PUT    /api/content/hero               # Update hero (admin)
PUT    /api/content/services           # Update services (admin)
POST   /api/content/services           # Create service (admin)
DELETE /api/content/services/{id}      # Delete service (admin)
# ... similar for other content types

POST   /api/inquiries                  # Submit inquiry (public)
GET    /api/admin/inquiries            # List inquiries (admin)
GET    /api/admin/inquiries/{id}       # Get inquiry details (admin)
PUT    /api/admin/inquiries/{id}/status # Update inquiry status (admin)

POST   /api/auth/login                 # Admin login
POST   /api/auth/logout                # Admin logout
GET    /api/auth/me                    # Get current admin user
```

#### Response Format (Consistent)

```json
{
  "data": { ... },
  "meta": {
    "timestamp": 1234567890,
    "version": "1.0"
  }
}
```

#### Content Aggregation Endpoint

**GET /api/content** - Single endpoint for frontend initialization:

```json
{
  "data": {
    "hero": { ... },
    "services": [ ... ],
    "work": [ ... ],
    "music": [ ... ],
    "cultural": { ... },
    "about": { ... },
    "contact": { ... }
  },
  "meta": { ... }
}
```

**Performance**: Use Laravel's `with()` eager loading, cache for 5 minutes.

---

### 3.4 Laravel Implementation Strategy

#### Project Setup

1. **Laravel API Installation**
   ```bash
   composer create-project laravel/laravel backend --prefer-dist
   cd backend
   php artisan install:api
   ```

2. **Disable Unnecessary Features**
   - Remove session middleware from API routes
   - Disable CSRF for API routes
   - Use `sanctum` for API authentication (lightweight)

3. **Optimization Configuration**
   ```php
   // config/app.php
   'providers' => [
       // Remove unused service providers
   ],
   
   // Use Redis for caching (if available)
   'cache' => env('CACHE_DRIVER', 'file'), // or 'redis'
   ```

#### Model Structure

```php
// app/Models/Service.php
class Service extends Model
{
    protected $fillable = ['title', 'description', 'icon_name', 'order'];
    
    protected $casts = [
        'order' => 'integer',
    ];
    
    // Scopes for ordering
    public function scopeOrdered($query)
    {
        return $query->orderBy('order');
    }
}

// Similar for Work, CulturalItem, TeamMember, etc.
```

#### Service Layer Pattern

```php
// app/Services/ContentService.php
class ContentService
{
    public function getAllContent(): array
    {
        return Cache::remember('content:all', 300, function () {
            return [
                'hero' => $this->getHero(),
                'services' => Service::ordered()->get(),
                'work' => Work::ordered()->get(),
                'music' => CulturalItem::ordered()->get(),
                'cultural' => $this->getCultural(),
                'about' => $this->getAbout(),
                'contact' => $this->getContact(),
            ];
        });
    }
    
    private function getHero(): array
    {
        $blocks = ContentBlock::where('type', 'hero')->get();
        return [
            'headline' => $blocks->firstWhere('key', 'headline')?->value ?? '',
            // ... map other keys
        ];
    }
    
    // ... other methods
}
```

#### Controller Implementation

```php
// app/Http/Controllers/Api/ContentController.php
class ContentController extends Controller
{
    public function __construct(
        private ContentService $contentService
    ) {}
    
    public function index(): JsonResponse
    {
        return response()->json([
            'data' => $this->contentService->getAllContent(),
            'meta' => [
                'timestamp' => now()->timestamp,
                'version' => '1.0'
            ]
        ]);
    }
    
    // Individual endpoints for granular access
    public function hero(): JsonResponse { ... }
    public function services(): JsonResponse { ... }
    // ... etc
}
```

#### Inquiry Management

```php
// app/Http/Controllers/Api/InquiryController.php
class InquiryController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|max:255',
            'message' => 'required|string',
            // ... other fields
        ]);
        
        $inquiry = Inquiry::create($validated);
        
        // Dispatch job for email notification (async)
        ProcessInquiryJob::dispatch($inquiry);
        
        return response()->json([
            'data' => $inquiry,
            'message' => 'Inquiry submitted successfully'
        ], 201);
    }
}
```

---

## 4. Security Considerations

### 4.1 Authentication Strategy

**For Admin Panel (CMS Access)**

1. **Token-Based Authentication**
   - Use Laravel Sanctum (lightweight)
   - Generate API tokens on login
   - Store tokens in database (not JWT to avoid refresh complexity)

2. **Login Endpoint**
   ```php
   POST /api/auth/login
   {
     "email": "admin@berilio.com",
     "password": "..."
   }
   
   Response:
   {
     "token": "1|...",
     "user": { ... }
   }
   ```

3. **Middleware Protection**
   ```php
   Route::middleware('auth:sanctum')->group(function () {
       Route::put('/api/content/*', [ContentController::class, 'update']);
       Route::get('/api/admin/inquiries', [InquiryController::class, 'index']);
   });
   ```

### 4.2 API Security

1. **Rate Limiting**
   ```php
   // routes/api.php
   Route::middleware(['throttle:60,1'])->group(function () {
       Route::get('/api/content', ...);
   });
   
   Route::middleware(['throttle:10,1'])->group(function () {
       Route::post('/api/inquiries', ...);
   });
   ```

2. **CORS Configuration**
   ```php
   // config/cors.php
   'allowed_origins' => [env('FRONTEND_URL', 'http://localhost:3000')],
   'allowed_methods' => ['GET', 'POST', 'PUT', 'DELETE'],
   ```

3. **Input Validation**
   - Use Laravel Form Requests for complex validation
   - Sanitize all user inputs
   - Validate file uploads (if implementing image upload)

### 4.3 Data Protection

1. **Inquiry Data**
   - Encrypt sensitive fields (PII) at rest
   - Implement GDPR compliance (data export, deletion)
   - Log access to inquiry data

2. **Content Updates**
   - Version history (optional, for rollback)
   - Audit logging for admin actions

---

## 5. Performance Optimizations

### 5.1 Caching Strategy

```php
// Aggressive caching for read-heavy content
Cache::remember('content:all', 300, function () {
    // 5-minute cache
});

Cache::remember('content:hero', 600, function () {
    // 10-minute cache for static content
});

// Cache invalidation on update
public function updateHero(Request $request)
{
    // Update database
    // ...
    
    // Clear cache
    Cache::forget('content:all');
    Cache::forget('content:hero');
}
```

### 5.2 Database Optimization

1. **Query Optimization**
   - Use eager loading (`with()`) to prevent N+1 queries
   - Add database indexes on frequently queried columns
   - Use `select()` to limit columns when possible

2. **Connection Pooling**
   - Configure database connection pool
   - Use read replicas if scale requires

### 5.3 Response Optimization

1. **JSON Compression**
   ```php
   // Enable gzip compression in .htaccess or nginx
   ```

2. **Pagination**
   - For inquiries list: paginate results
   - Default: 20 items per page

3. **Lazy Loading**
   - Load images via CDN (not stored in DB)
   - Use image optimization service (Cloudinary, Imgix)

---

## 6. Image/Asset Management

### 6.1 Storage Strategy

**Option A: Cloud Storage (Recommended)**
- Use AWS S3, Cloudinary, or similar
- Store image URLs in database
- Frontend uploads directly to cloud (presigned URLs)

**Option B: Local Storage**
- Store in `storage/app/public/uploads`
- Serve via Laravel's public disk
- Use `php artisan storage:link`

### 6.2 Upload Flow

```php
// Admin uploads image
POST /api/admin/upload
{
  "file": <binary>
}

Response:
{
  "url": "https://cdn.berilio.com/images/abc123.jpg"
}

// Store URL in content model
```

---

## 7. Frontend Integration Points

### 7.1 ContentContext Updates

**Current (Mock)**:
```typescript
const loadContent = async () => {
  const storedData = localStorage.getItem('berilio_db_mock');
  // ...
};
```

**Updated (Real API)**:
```typescript
const loadContent = async () => {
  try {
    const response = await fetch('http://api.berilio.com/api/content');
    const { data } = await response.json();
    setContent(data);
  } catch (error) {
    // Fallback to defaults
    setContent(defaultContent);
  }
};
```

### 7.2 Admin Panel Integration

**Current**: Updates localStorage  
**Updated**: 
```typescript
const updateContent = async (newContent: ContentState) => {
  // Optimistic update
  setContent(newContent);
  
  try {
    const token = localStorage.getItem('admin_token');
    await fetch('http://api.berilio.com/api/content', {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(newContent)
    });
  } catch (error) {
    // Rollback on error
    loadContent();
  }
};
```

### 7.3 Inquiry Submission

**Current**: Console.log  
**Updated**:
```typescript
const handleSubmit = async (formData) => {
  await fetch('http://api.berilio.com/api/inquiries', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(formData)
  });
};
```

---

## 8. Implementation Roadmap

### Phase 1: Core Backend Setup (Week 1)
- [ ] Initialize Laravel API project
- [ ] Configure database (MySQL/PostgreSQL)
- [ ] Create migrations for all tables
- [ ] Set up models with relationships
- [ ] Implement ContentService
- [ ] Create basic API endpoints (GET only)

### Phase 2: Content Management (Week 2)
- [ ] Implement ContentController with CRUD
- [ ] Add authentication (Sanctum)
- [ ] Create admin endpoints for content updates
- [ ] Implement caching
- [ ] Add validation and error handling

### Phase 3: Inquiry Management (Week 3)
- [ ] Create Inquiry model and migration
- [ ] Implement InquiryController
- [ ] Set up email notifications (ProcessInquiryJob)
- [ ] Create admin inquiry management endpoints
- [ ] Add inquiry status tracking

### Phase 4: Frontend Integration (Week 4)
- [ ] Update ContentContext to use real API
- [ ] Implement authentication flow in AdminPanel
- [ ] Update InquiryModal to submit to API
- [ ] Update Contact page form submission
- [ ] Add error handling and loading states
- [ ] Test end-to-end flows

### Phase 5: Optimization & Polish (Week 5)
- [ ] Performance testing and optimization
- [ ] Add rate limiting
- [ ] Implement image upload (if needed)
- [ ] Add monitoring/logging
- [ ] Security audit
- [ ] Documentation

---

## 9. Recommended File Structure

```
backend/
├── app/
│   ├── Http/
│   │   ├── Controllers/
│   │   │   ├── Api/
│   │   │   │   ├── AuthController.php
│   │   │   │   ├── ContentController.php
│   │   │   │   └── InquiryController.php
│   │   │   └── Admin/
│   │   │       └── InquiryManagementController.php
│   │   ├── Requests/
│   │   │   ├── StoreInquiryRequest.php
│   │   │   └── UpdateContentRequest.php
│   │   └── Resources/
│   │       ├── ContentResource.php
│   │       └── InquiryResource.php
│   ├── Jobs/
│   │   └── ProcessInquiryJob.php
│   ├── Models/
│   │   ├── ContentBlock.php
│   │   ├── CulturalItem.php
│   │   ├── Inquiry.php
│   │   ├── Service.php
│   │   ├── TeamMember.php
│   │   └── Work.php
│   └── Services/
│       └── ContentService.php
├── database/
│   ├── migrations/
│   │   └── (all migration files)
│   └── seeders/
│       └── ContentSeeder.php
├── routes/
│   └── api.php
└── config/
    ├── cors.php
    └── cache.php
```

---

## 10. Key Design Principles

### 10.1 Lightweight Philosophy

1. **Minimal Dependencies**
   - Use Laravel's built-in features
   - Avoid heavy packages
   - Prefer native PHP solutions

2. **Efficient Queries**
   - Single aggregated endpoint for initial load
   - Eager loading to prevent N+1
   - Strategic caching

3. **Lean Responses**
   - Return only necessary data
   - Use API Resources for transformation
   - Compress responses

### 10.2 Elegant Architecture

1. **Service Layer Pattern**
   - Business logic in services
   - Controllers are thin (routing only)
   - Models handle data access

2. **Consistent API Design**
   - RESTful conventions
   - Standardized response format
   - Clear error handling

3. **Separation of Concerns**
   - Content management separate from inquiries
   - Admin endpoints separate from public
   - Clear boundaries

### 10.3 Fast Performance

1. **Caching Strategy**
   - Aggressive caching for read-heavy content
   - Cache invalidation on updates
   - Redis for production

2. **Database Optimization**
   - Proper indexing
   - Query optimization
   - Connection pooling

3. **Response Time Targets**
   - Content endpoint: < 100ms (cached)
   - Inquiry submission: < 200ms
   - Admin operations: < 300ms

---

## 11. Environment Configuration

### 11.1 Required Environment Variables

```env
APP_NAME=Berilio
APP_ENV=production
APP_DEBUG=false
APP_URL=http://api.berilio.com

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=berilio
DB_USERNAME=...
DB_PASSWORD=...

CACHE_DRIVER=redis
REDIS_HOST=127.0.0.1
REDIS_PASSWORD=null
REDIS_PORT=6379

FRONTEND_URL=http://berilio.com

SANCTUM_STATEFUL_DOMAINS=berilio.com
SESSION_DOMAIN=.berilio.com
```

---

## 12. Testing Strategy

### 12.1 Backend Tests

```php
// tests/Feature/Api/ContentTest.php
class ContentTest extends TestCase
{
    public function test_can_fetch_all_content()
    {
        $response = $this->getJson('/api/content');
        $response->assertStatus(200)
                 ->assertJsonStructure([
                     'data' => [
                         'hero',
                         'services',
                         'work',
                         // ...
                     ]
                 ]);
    }
    
    public function test_admin_can_update_content()
    {
        $user = User::factory()->create();
        $token = $user->createToken('test')->plainTextToken;
        
        $response = $this->withHeader('Authorization', "Bearer $token")
                        ->putJson('/api/content/hero', [
                            'headline' => 'New Headline'
                        ]);
        
        $response->assertStatus(200);
    }
}
```

---

## 13. Monitoring & Logging

### 13.1 Recommended Tools

1. **Application Logging**
   - Laravel's built-in logging
   - Log all admin actions
   - Log inquiry submissions

2. **Performance Monitoring**
   - Laravel Telescope (dev)
   - APM tool (New Relic, DataDog) for production

3. **Error Tracking**
   - Sentry or similar
   - Track API errors
   - Alert on critical failures

---

## 14. Conclusion

### Current State Summary
- ✅ Frontend is production-ready with excellent UX
- ✅ Admin panel fully functional (UI-wise)
- ❌ Backend is empty (stub files only)
- ❌ No real data persistence
- ❌ No API integration

### Recommended Approach
1. **Laravel API** with aggressive optimization
2. **Single aggregated endpoint** for initial content load
3. **Token-based authentication** for admin access
4. **Caching strategy** for performance
5. **Clean service layer** for maintainability

### Success Metrics
- API response time < 100ms (cached)
- Zero frontend design changes
- Seamless integration with existing AdminPanel
- Scalable architecture for future growth

---

## Appendix: Quick Reference

### API Endpoints Summary

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/content` | No | Get all content |
| GET | `/api/content/{section}` | No | Get specific section |
| PUT | `/api/content/{section}` | Yes | Update content |
| POST | `/api/inquiries` | No | Submit inquiry |
| GET | `/api/admin/inquiries` | Yes | List inquiries |
| POST | `/api/auth/login` | No | Admin login |
| GET | `/api/auth/me` | Yes | Get current user |

### Database Tables Summary

- `content_blocks` - Key-value content storage
- `services` - Service offerings
- `works` - Portfolio items
- `cultural_items` - Music/releases
- `about_*` - About page content (profile, story, values, team, partners)
- `inquiries` - Client submissions
- `users` - Admin users

---

**Document Version**: 1.0  
**Last Updated**: 2024  
**Author**: Architecture Analysis




