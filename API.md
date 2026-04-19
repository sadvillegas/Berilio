# API Reference

Comprehensive reference for the Berilio Laravel API.

## Base URL
- Production: `https://berilio.au/api`
- Local: usually `http://localhost:8000/api`

## Authentication Flow
1. `POST /auth/login` with admin credentials.
2. Read `data.token` from the response.
3. Send token on protected routes:
   - `Authorization: Bearer <token>`
4. Optionally validate session with `GET /auth/me`.
5. Revoke token with `POST /auth/logout`.

## Rate Limits
- Public content endpoints: `60 requests/minute`
- Public inquiry endpoint: `10 requests/minute`
- Authenticated admin endpoints: `60 requests/minute`

## Request/Response Conventions

### Common headers
- `Accept: application/json`
- `Content-Type: application/json`
- `Authorization: Bearer <token>` (protected routes only)

### Success envelope
Most endpoints return:

```json
{
  "data": {},
  "message": "Optional success message",
  "meta": {}
}
```

### Validation errors (Laravel)

```json
{
  "message": "The given data was invalid.",
  "errors": {
    "field": ["Validation message"]
  }
}
```

### Controller/runtime errors
Some handlers return:

```json
{
  "error": "Short error summary",
  "message": "Detailed reason"
}
```

## Authentication

### `POST /auth/login`
- Description: Admin login and token issuance.
- Auth: Public
- Body:

```json
{
  "email": "admin@berilio.au",
  "password": "string"
}
```

- Validation:
  - `email`: required, valid email, max 255
  - `password`: required, string, min 3, max 255
- Response `200`:

```json
{
  "data": {
    "token": "1|sanctum-token",
    "user": {
      "id": 1,
      "email": "admin@berilio.au"
    }
  },
  "message": "Login successful"
}
```

### `GET /auth/me`
- Description: Get current authenticated user.
- Auth: Bearer token required
- Body: none
- Response `200`:

```json
{
  "data": {
    "id": 1,
    "email": "admin@berilio.au",
    "last_login_at": "2026-03-05T08:20:00.000000Z"
  }
}
```

### `POST /auth/logout`
- Description: Revoke current token.
- Auth: Bearer token required
- Body: none
- Response `200`:

```json
{
  "message": "Logged out successfully"
}
```

## Public Content

### `GET /content`
- Description: Aggregated content payload (cached 5 minutes).
- Auth: Public
- Body: none
- Response `200`:

```json
{
  "data": {
    "hero": {
      "headline": "",
      "subheading": "",
      "primaryCta": "",
      "secondaryCta": ""
    },
    "services": [
      {
        "id": 1,
        "title": "",
        "description": "",
        "type": "events",
        "iconName": "",
        "packages": [],
        "order": 0
      }
    ],
    "work": [
      {
        "id": 1,
        "title": "",
        "category": "",
        "description": "",
        "image": ""
      }
    ],
    "eventCategories": ["Festival", "Venue"],
    "events": {
      "headline": "",
      "subheading": ""
    },
    "music": [
      {
        "id": 1,
        "title": "",
        "artist": "",
        "catalogNumber": "",
        "format": "",
        "image": "",
        "provider": "soundcloud",
        "embedUrl": "https://w.soundcloud.com/player/?url=...",
        "externalUrl": "https://soundcloud.com/...",
        "type": "release"
      }
    ],
    "spotlight": {
      "events": [1, 2],
      "recordings": [10, 11],
      "sessions": [20, 21]
    },
    "cultural": {
      "headline": "",
      "subheading": ""
    },
    "about": {
      "profile": {
        "headline": "",
        "subheading": "",
        "image": ""
      },
      "story": {
        "title": "",
        "body": "",
        "imagePrimary": "",
        "imageSecondary": ""
      },
      "values": [
        {
          "id": 1,
          "title": "",
          "desc": "",
          "iconName": "",
          "num": ""
        }
      ],
      "team": [
        {
          "id": 1,
          "name": "",
          "role": "",
          "bg": "",
          "bio": "",
          "image": ""
        }
      ],
      "partners": [
        {
          "id": 1,
          "name": ""
        }
      ]
    },
    "contact": {
      "email": "",
      "phone": "",
      "address": "",
      "status": "OPEN"
    }
  },
  "meta": {
    "timestamp": 1700000000,
    "version": "1.0"
  }
}
```

### `GET /content/hero`
- Description: Hero section content.
- Auth: Public
- Body: none
- Response `200`: `data` is `{ headline, subheading, primaryCta, secondaryCta }`

### `GET /content/services`
- Description: Services list.
- Auth: Public
- Body: none
- Response `200`: `data` is `ServiceResource[]`

```json
{
  "id": 1,
  "title": "",
  "description": "",
  "type": "events",
  "iconName": "",
  "packages": [],
  "order": 0
}
```

### `GET /content/work`
- Description: Work/portfolio items.
- Auth: Public
- Body: none
- Response `200`: `data` is `WorkResource[]`

```json
{
  "id": 1,
  "title": "",
  "category": "",
  "description": "",
  "image": ""
}
```

### `GET /content/work/categories`
- Description: Event/work categories.
- Auth: Public
- Body: none
- Response `200`: `data` is `string[]`

### `GET /content/events`
- Description: Events section headers.
- Auth: Public
- Body: none
- Response `200`: `data` is `{ headline, subheading }`

### `GET /content/music`
- Description: Music/cultural items.
- Auth: Public
- Body: none
- Response `200`: `data` is `MusicResource[]`

```json
{
  "id": 1,
  "title": "",
  "artist": "",
  "catalogNumber": "",
  "format": "",
  "image": "",
  "provider": "soundcloud",
  "embedUrl": "https://w.soundcloud.com/player/?url=...",
  "externalUrl": "https://soundcloud.com/...",
  "type": "release"
}
```

### `GET /content/cultural`
- Description: Cultural section headers.
- Auth: Public
- Body: none
- Response `200`: `data` is `{ headline, subheading }`

### `GET /content/spotlight`
- Description: Spotlight IDs used on home sections.
- Auth: Public
- Body: none
- Response `200`:

```json
{
  "data": {
    "events": [1, 2, 3, 4],
    "recordings": [10, 11],
    "sessions": [20, 21]
  },
  "meta": {
    "timestamp": 1700000000
  }
}
```

### `GET /content/about`
- Description: About content bundle.
- Auth: Public
- Body: none
- Response `200`: `data` is `{ profile, story, values[], team[], partners[] }`

### `GET /content/contact`
- Description: Contact content block.
- Auth: Public
- Body: none
- Response `200`: `data` is `{ email, phone, address, status }`

## Public Inquiry

### `POST /inquiries`
- Description: Submit a public inquiry.
- Auth: Public
- Body:

```json
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "company": "Optional",
  "phone": "+61...",
  "interest": "event",
  "eventType": "Corporate",
  "date": "2026-05-20",
  "details": "Optional details",
  "message": "Project summary",
  "budget": "$5k-$10k",
  "source": "full_form"
}
```

- Validation:
  - `name`: required string max 255
  - `email`: required email max 255
  - `company`: nullable string max 255
  - `phone`: nullable string max 50
  - `interest`: required, one of `event | music | other`
  - `eventType`: nullable string max 255
  - `date`: nullable date
  - `details`: nullable string max 5000
  - `message`: required string max 5000
  - `budget`: nullable string max 100
  - `source`: required, one of `express | full_form`
- Response `201`:

```json
{
  "data": {
    "id": 123,
    "status": "new"
  },
  "message": "Inquiry submitted successfully"
}
```

## Admin Content

All endpoints below require Bearer auth.

### `PUT /content/hero`
- Description: Update hero block.
- Body (all optional):

```json
{
  "headline": "string <= 500",
  "subheading": "string <= 1000",
  "primaryCta": "string <= 100",
  "secondaryCta": "string <= 100"
}
```

- Response `200`: updated hero object in `data`.

### `PUT /content/services`
- Description: Bulk update existing services.
- Body:

```json
{
  "services": [
    {
      "id": 1,
      "title": "required",
      "description": "required",
      "type": "events",
      "iconName": "required",
      "packages": [],
      "order": 0
    }
  ]
}
```

- Validation highlights:
  - `services` required array
  - `services.*.id` must exist
  - `type` in `events|music`
  - package fields support: `id,name,description,bullets[],image,duration,price,ctaLabel,ctaUrl,notes`
- Business rule: max 3 services per type; returns `422` if exceeded.
- Response `200`: full updated services list in `data`.

### `POST /content/services`
- Description: Create a service.
- Body:

```json
{
  "title": "required",
  "description": "required",
  "type": "events",
  "iconName": "required",
  "packages": [],
  "order": 0
}
```

- Validation: same service/package shape as above (`title/description/type/iconName` required).
- Business rule: max 3 services per type.
- Response `201`: created service object.

### `DELETE /content/services/{id}`
- Description: Delete service by ID.
- Body: none
- Response `200`:

```json
{
  "message": "Service deleted successfully"
}
```

### `PUT /content/cultural`
- Description: Update cultural headers.
- Body (optional fields):

```json
{
  "headline": "string <= 500",
  "subheading": "string <= 1000"
}
```

- Response `200`: updated cultural object.

### `PUT /content/events`
- Description: Update events headers.
- Body (optional fields):

```json
{
  "headline": "string <= 500",
  "subheading": "string <= 1000"
}
```

- Response `200`: updated events object.

### `PUT /content/contact`
- Description: Update contact block.
- Body (optional fields):

```json
{
  "email": "valid email <=255",
  "phone": "string <=50",
  "address": "string <=500",
  "status": "OPEN|CLOSED|LIMITED|WAITLIST"
}
```

- Response `200`: updated contact object.

### `PUT /content/about/profile`
- Description: Upsert about profile block.
- Body (partial update allowed):

```json
{
  "headline": "string <= 1000",
  "subheading": "string <= 2000",
  "image": "string <= 2048"
}
```

- Response `200`: `AboutProfileResource`

```json
{
  "headline": "",
  "subheading": "",
  "image": ""
}
```

### `PUT /content/about/story`
- Description: Upsert about story block.
- Body (partial update allowed):

```json
{
  "title": "string <= 255",
  "body": "string <= 10000",
  "imagePrimary": "string <= 2048",
  "imageSecondary": "string <= 2048"
}
```

- Response `200`: `AboutStoryResource`

```json
{
  "title": "",
  "body": "",
  "imagePrimary": "",
  "imageSecondary": ""
}
```

### `PUT /content/work/categories`
- Description: Replace event category list.
- Body:

```json
{
  "categories": ["Category A", "Category B"]
}
```

- Validation:
  - `categories`: required array, min 1
  - `categories.*`: string max 80
- Response `200`: updated `string[]` categories.

### `PUT /content/spotlight`
- Description: Update spotlight selections.
- Body (all optional):

```json
{
  "events": [1, 2, 3, 4],
  "recordings": [10, 11],
  "sessions": [20, 21]
}
```

- Validation:
  - `events`: array max 4, each exists in `works`
  - `recordings`: array max 2, each exists in `cultural_items`
  - `sessions`: array max 2, each exists in `cultural_items`
- Controller behavior: deduplicates IDs per list.
- Response `200`: updated spotlight object.

## Admin Work

### `POST /admin/work`
- Description: Create work item.
- Auth: Bearer token required
- Body:

```json
{
  "title": "required",
  "category": "required",
  "description": "optional",
  "image": "required",
  "order": 0
}
```

- Validation:
  - `title` required string max 255
  - `category` required string max 255
  - `description` nullable string max 5000
  - `image` required string max 2048
  - `order` optional integer >= 0
- Response `201`: `WorkResource`

### `PUT /admin/work/{id}`
- Description: Update work item.
- Auth: Bearer token required
- Body: same fields as create, all optional.
- Response `200`: updated `WorkResource`.

### `DELETE /admin/work/{id}`
- Description: Delete work item.
- Auth: Bearer token required
- Body: none
- Response `200`: `{ "message": "Work item deleted successfully" }`

### `PUT /admin/work/order`
- Description: Reorder work items.
- Auth: Bearer token required
- Body:

```json
{
  "order": [3, 1, 2]
}
```

- Validation: each ID must exist in `works`.
- Response `200`: `{ "message": "Work order updated successfully" }`

## Admin Music

### `POST /admin/music`
- Description: Create music item.
- Auth: Bearer token required
- Body:

```json
{
  "title": "required",
  "artist": "required",
  "catalogNumber": "required, unique",
  "format": "required",
  "type": "release",
  "image": "required",
  "provider": "soundcloud",
  "embedUrl": "optional for soundcloud, required for bandcamp",
  "externalUrl": "required URL",
  "order": 0
}
```

- Validation/business rules:
  - `type` in `release|mix`
  - `provider` in `soundcloud|bandcamp`
  - `embedUrl` must match provider domain rules when present
  - `externalUrl` must match provider domain rules
  - SoundCloud embed URL can be auto-generated from `externalUrl` when omitted
- Response `201`: `MusicResource`

### `PUT /admin/music/{id}`
- Description: Update music item.
- Auth: Bearer token required
- Body: same shape as create, all optional.
- Additional runtime checks:
  - `externalUrl` must remain present after merge
  - Bandcamp provider requires embed URL after merge
- Response `200`: updated `MusicResource`.

### `DELETE /admin/music/{id}`
- Description: Delete music item.
- Auth: Bearer token required
- Body: none
- Response `200`: `{ "message": "Music item deleted successfully" }`

### `PUT /admin/music/order`
- Description: Reorder music items.
- Auth: Bearer token required
- Body:

```json
{
  "order": [8, 4, 7]
}
```

- Validation: each ID must exist in `cultural_items`.
- Response `200`: `{ "message": "Music order updated successfully" }`

## Admin Inquiries

### `GET /admin/inquiries`
- Description: List inquiries (paginated).
- Auth: Bearer token required
- Query params:
  - `status`: filter (`new|contacted|qualified|closed` expected)
  - `from`: start date (`YYYY-MM-DD`)
  - `to`: end date (`YYYY-MM-DD`)
  - `per_page`: items per page (default `20`)
- Response `200`:

```json
{
  "data": [
    {
      "id": 123,
      "name": "",
      "email": "",
      "company": "",
      "phone": "",
      "interest_type": "event",
      "project_type": "Corporate",
      "event_date": "2026-05-20",
      "budget": "$5k-$10k",
      "message": "",
      "source": "full_form",
      "status": "new",
      "metadata": {
        "details": ""
      },
      "created_at": "2026-03-05T08:00:00.000000Z",
      "updated_at": "2026-03-05T08:00:00.000000Z"
    }
  ],
  "meta": {
    "current_page": 1,
    "last_page": 3,
    "per_page": 20,
    "total": 56
  }
}
```

### `GET /admin/inquiries/{id}`
- Description: Get one inquiry.
- Auth: Bearer token required
- Body: none
- Response `200`: one `InquiryResource` in `data`.
- Not found: `404` with `{ error, message }`.

### `PUT /admin/inquiries/{id}/status`
- Description: Update inquiry status.
- Auth: Bearer token required
- Body:

```json
{
  "status": "qualified"
}
```

- Validation: `status` required, one of `new|contacted|qualified|closed`
- Response `200`:

```json
{
  "data": {
    "id": 123,
    "status": "qualified"
  },
  "message": "Inquiry status updated successfully"
}
```

## Admin About

### Values

#### `POST /admin/about/values`
- Description: Create about value.
- Auth: Bearer token required
- Body:

```json
{
  "title": "required",
  "description": "required",
  "iconName": "required",
  "number": "required",
  "order": 0
}
```

- Response `201`: `AboutValueResource`

```json
{
  "id": 1,
  "title": "",
  "desc": "",
  "iconName": "",
  "num": ""
}
```

#### `PUT /admin/about/values/{id}`
- Description: Update about value.
- Body: same fields as create, all optional.
- Response `200`: updated `AboutValueResource`.

#### `DELETE /admin/about/values/{id}`
- Description: Delete value.
- Body: none
- Response `200`: `{ "message": "Value deleted successfully" }`

#### `PUT /admin/about/values/order`
- Description: Reorder values.
- Body:

```json
{
  "order": [5, 1, 2]
}
```

- Response `200`: `{ "message": "Values order updated successfully" }`

### Team

#### `POST /admin/about/team`
- Description: Create team member.
- Auth: Bearer token required
- Body:

```json
{
  "name": "required",
  "role": "required",
  "background": "required",
  "bio": "required",
  "image": "required",
  "order": 0
}
```

- Response `201`: `TeamMemberResource`

```json
{
  "id": 1,
  "name": "",
  "role": "",
  "bg": "",
  "bio": "",
  "image": ""
}
```

#### `PUT /admin/about/team/{id}`
- Description: Update team member.
- Body: same fields as create, all optional.
- Response `200`: updated `TeamMemberResource`.

#### `DELETE /admin/about/team/{id}`
- Description: Delete team member.
- Body: none
- Response `200`: `{ "message": "Team member deleted successfully" }`

#### `PUT /admin/about/team/order`
- Description: Reorder team members.
- Body:

```json
{
  "order": [7, 3, 4]
}
```

- Response `200`: `{ "message": "Team order updated successfully" }`

### Partners

#### `POST /admin/about/partners`
- Description: Create partner.
- Auth: Bearer token required
- Body:

```json
{
  "name": "required",
  "order": 0
}
```

- Response `201`: `PartnerResource`

```json
{
  "id": 1,
  "name": ""
}
```

#### `PUT /admin/about/partners/{id}`
- Description: Update partner.
- Body: same fields as create, all optional.
- Response `200`: updated `PartnerResource`.

#### `DELETE /admin/about/partners/{id}`
- Description: Delete partner.
- Body: none
- Response `200`: `{ "message": "Partner deleted successfully" }`

#### `PUT /admin/about/partners/order`
- Description: Reorder partners.
- Body:

```json
{
  "order": [9, 2, 1]
}
```

- Response `200`: `{ "message": "Partners order updated successfully" }`

## Source of Truth
- Routes: `backend/routes/api.php`
- Controllers: `backend/app/Http/Controllers/Api/`
- Validation: `backend/app/Http/Requests/`
- Response resources: `backend/app/Http/Resources/`
