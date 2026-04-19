<?php

namespace App\Services;

use App\Http\Resources\AboutProfileResource;
use App\Http\Resources\AboutStoryResource;
use App\Http\Resources\AboutValueResource;
use App\Http\Resources\MusicResource;
use App\Http\Resources\PartnerResource;
use App\Http\Resources\ServiceResource;
use App\Http\Resources\TeamMemberResource;
use App\Http\Resources\WorkResource;
use App\Models\AboutProfile;
use App\Models\AboutStory;
use App\Models\AboutValue;
use App\Models\ContentBlock;
use App\Models\CulturalItem;
use App\Models\Partner;
use App\Models\Service;
use App\Models\TeamMember;
use App\Models\Work;
use Illuminate\Support\Facades\Cache;

class ContentService
{
    /**
     * Get all content aggregated in a single response.
     * Cached for 5 minutes.
     */
    public function getAllContent(): array
    {
        return Cache::remember('content:all', 300, function () {
            return [
                'hero' => $this->getHero(),
                'services' => $this->getServices(),
                'work' => $this->getWork(),
                'eventCategories' => $this->getEventCategories(),
                'events' => $this->getEventsSection(),
                'music' => $this->getMusic(),
                'spotlight' => $this->getSpotlight(),
                'cultural' => $this->getCultural(),
                'about' => $this->getAbout(),
                'contact' => $this->getContact(),
            ];
        });
    }

    /**
     * Get hero section content.
     */
    public function getHero(): array
    {
        return Cache::remember('content:hero', 600, function () {
            return [
                'headline' => ContentBlock::getValue('hero', 'headline', ''),
                'subheading' => ContentBlock::getValue('hero', 'subheading', ''),
                'primaryCta' => ContentBlock::getValue('hero', 'primaryCta', ''),
                'secondaryCta' => ContentBlock::getValue('hero', 'secondaryCta', ''),
            ];
        });
    }

    /**
     * Get services list.
     */
    public function getServices(): array
    {
        return ServiceResource::collection(Service::ordered()->get())->resolve();
    }

    /**
     * Get work/portfolio items.
     */
    public function getWork(): array
    {
        return WorkResource::collection(Work::ordered()->get())->resolve();
    }

    /**
     * Get event categories.
     */
    public function getEventCategories(): array
    {
        return Cache::remember('content:events', 600, function () {
            $stored = $this->decodeJsonList(ContentBlock::getValue('events', 'categories', null));
            if (count($stored)) {
                return $stored;
            }

            return Work::query()
                ->whereNotNull('category')
                ->where('category', '!=', '')
                ->distinct()
                ->orderBy('category')
                ->pluck('category')
                ->values()
                ->toArray();
        });
    }

    /**
     * Get events section headers.
     */
    public function getEventsSection(): array
    {
        return Cache::remember('content:events-section', 600, function () {
            return [
                'headline' => ContentBlock::getValue('events', 'headline', 'Immersive Environments'),
                'subheading' => ContentBlock::getValue('events', 'subheading', ''),
            ];
        });
    }

    /**
     * Get music/cultural items.
     */
    public function getMusic(): array
    {
        return MusicResource::collection(CulturalItem::ordered()->get())->resolve();
    }

    /**
     * Get cultural section headers.
     */
    public function getCultural(): array
    {
        return Cache::remember('content:cultural', 600, function () {
            return [
                'headline' => ContentBlock::getValue('cultural', 'headline', ''),
                'subheading' => ContentBlock::getValue('cultural', 'subheading', ''),
            ];
        });
    }

    /**
     * Get spotlight selections for home sections.
     */
    public function getSpotlight(): array
    {
        return Cache::remember('content:spotlight', 600, function () {
            return [
                'events' => $this->decodeSpotlightList('events'),
                'recordings' => $this->decodeSpotlightList('recordings'),
                'sessions' => $this->decodeSpotlightList('sessions'),
            ];
        });
    }

    /**
     * Get about section content (nested structure).
     */
    public function getAbout(): array
    {
        $profile = AboutProfile::getProfile();
        $story = AboutStory::getStory();
        $values = AboutValueResource::collection(AboutValue::ordered()->get())->resolve();
        $team = TeamMemberResource::collection(TeamMember::ordered()->get())->resolve();
        $partners = PartnerResource::collection(Partner::ordered()->get())->resolve();

        return [
            'profile' => (new AboutProfileResource($profile))->resolve(),
            'story' => (new AboutStoryResource($story))->resolve(),
            'values' => $values,
            'team' => $team,
            'partners' => $partners,
        ];
    }

    /**
     * Get contact information.
     */
    public function getContact(): array
    {
        return Cache::remember('content:contact', 600, function () {
            return [
                'email' => ContentBlock::getValue('contact', 'email', ''),
                'phone' => ContentBlock::getValue('contact', 'phone', ''),
                'address' => ContentBlock::getValue('contact', 'address', ''),
                'status' => ContentBlock::getValue('contact', 'status', 'OPEN'),
            ];
        });
    }

    /**
     * Update hero section content.
     */
    public function updateHero(array $data): void
    {
        if (isset($data['headline'])) {
            ContentBlock::setValue('hero', 'headline', $data['headline']);
        }
        if (isset($data['subheading'])) {
            ContentBlock::setValue('hero', 'subheading', $data['subheading']);
        }
        if (isset($data['primaryCta'])) {
            ContentBlock::setValue('hero', 'primaryCta', $data['primaryCta']);
        }
        if (isset($data['secondaryCta'])) {
            ContentBlock::setValue('hero', 'secondaryCta', $data['secondaryCta']);
        }

        $this->clearContentCache();
    }

    /**
     * Update cultural section headers.
     */
    public function updateCultural(array $data): void
    {
        if (isset($data['headline'])) {
            ContentBlock::setValue('cultural', 'headline', $data['headline']);
        }
        if (isset($data['subheading'])) {
            ContentBlock::setValue('cultural', 'subheading', $data['subheading']);
        }

        $this->clearContentCache();
    }

    /**
     * Update events section headers.
     */
    public function updateEventsSection(array $data): void
    {
        if (isset($data['headline'])) {
            ContentBlock::setValue('events', 'headline', $data['headline']);
        }
        if (isset($data['subheading'])) {
            ContentBlock::setValue('events', 'subheading', $data['subheading']);
        }

        $this->clearContentCache();
    }

    /**
     * Update contact information.
     */
    public function updateContact(array $data): void
    {
        if (isset($data['email'])) {
            ContentBlock::setValue('contact', 'email', $data['email']);
        }
        if (isset($data['phone'])) {
            ContentBlock::setValue('contact', 'phone', $data['phone']);
        }
        if (isset($data['address'])) {
            ContentBlock::setValue('contact', 'address', $data['address']);
        }
        if (isset($data['status'])) {
            ContentBlock::setValue('contact', 'status', $data['status']);
        }

        $this->clearContentCache();
    }

    /**
     * Update spotlight selections.
     */
    public function updateSpotlight(array $data): void
    {
        if (array_key_exists('events', $data)) {
            ContentBlock::setValue('spotlight', 'events', json_encode(array_values($data['events'])));
        }
        if (array_key_exists('recordings', $data)) {
            ContentBlock::setValue('spotlight', 'recordings', json_encode(array_values($data['recordings'])));
        }
        if (array_key_exists('sessions', $data)) {
            ContentBlock::setValue('spotlight', 'sessions', json_encode(array_values($data['sessions'])));
        }

        $this->clearContentCache();
    }

    /**
     * Update event categories.
     */
    public function updateEventCategories(array $categories): void
    {
        ContentBlock::setValue('events', 'categories', json_encode(array_values($categories)));
        $this->clearContentCache();
    }

    /**
     * Clear all content-related cache.
     */
    public function clearContentCache(): void
    {
        Cache::forget('content:all');
        Cache::forget('content:hero');
        Cache::forget('content:cultural');
        Cache::forget('content:contact');
        Cache::forget('content:spotlight');
        Cache::forget('content:events');
        Cache::forget('content:events-section');
    }

    private function decodeSpotlightList(string $key): array
    {
        $value = ContentBlock::getValue('spotlight', $key, null);
        return $this->decodeIdList($value);
    }

    private function decodeIdList(?string $value): array
    {
        if (!$value) {
            return [];
        }

        $decoded = json_decode($value, true);
        if (!is_array($decoded)) {
            return [];
        }

        $normalized = [];
        foreach ($decoded as $id) {
            if (is_numeric($id)) {
                $normalized[] = (int) $id;
            }
        }

        return $normalized;
    }

    private function decodeJsonList(?string $value): array
    {
        if (!$value) {
            return [];
        }

        $decoded = json_decode($value, true);
        if (!is_array($decoded)) {
            return [];
        }

        $normalized = [];
        foreach ($decoded as $item) {
            if (!is_string($item)) {
                continue;
            }
            $trimmed = trim($item);
            if ($trimmed === '') {
                continue;
            }
            $normalized[] = $trimmed;
        }

        return array_values(array_unique($normalized));
    }
}
