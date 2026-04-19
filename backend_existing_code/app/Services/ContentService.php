<?php

namespace App\Services;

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
                'music' => $this->getMusic(),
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
        return Service::ordered()->get()->map(function ($service) {
            return [
                'id' => $service->id,
                'title' => $service->title,
                'description' => $service->description,
                'iconName' => $service->icon_name,
            ];
        })->toArray();
    }

    /**
     * Get work/portfolio items.
     */
    public function getWork(): array
    {
        return Work::ordered()->get()->map(function ($work) {
            return [
                'id' => $work->id,
                'title' => $work->title,
                'category' => $work->category,
                'description' => $work->description,
                'image' => $work->image_url,
            ];
        })->toArray();
    }

    /**
     * Get music/cultural items.
     */
    public function getMusic(): array
    {
        return CulturalItem::ordered()->get()->map(function ($item) {
            return [
                'id' => $item->id,
                'title' => $item->title,
                'artist' => $item->artist,
                'catalogNumber' => $item->catalog_number,
                'format' => $item->format,
                'image' => $item->image_url,
                'link' => $item->link,
                'type' => $item->type,
            ];
        })->toArray();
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
     * Get about section content (nested structure).
     */
    public function getAbout(): array
    {
        $profile = AboutProfile::getProfile();
        $story = AboutStory::getStory();
        $values = AboutValue::ordered()->get()->map(function ($value) {
            return [
                'id' => $value->id,
                'title' => $value->title,
                'desc' => $value->description,
                'iconName' => $value->icon_name,
                'num' => $value->number,
            ];
        })->toArray();

        $team = TeamMember::ordered()->get()->map(function ($member) {
            return [
                'id' => $member->id,
                'name' => $member->name,
                'role' => $member->role,
                'bg' => $member->background,
                'bio' => $member->bio,
                'image' => $member->image_url,
            ];
        })->toArray();

        $partners = Partner::ordered()->get()->map(function ($partner) {
            return [
                'id' => $partner->id,
                'name' => $partner->name,
            ];
        })->toArray();

        return [
            'profile' => [
                'headline' => $profile->headline ?? '',
                'subheading' => $profile->subheading ?? '',
                'image' => $profile->image_url ?? '',
            ],
            'story' => [
                'title' => $story->title ?? '',
                'body' => $story->body ?? '',
                'imagePrimary' => $story->image_primary_url ?? '',
                'imageSecondary' => $story->image_secondary_url ?? '',
            ],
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
     * Clear all content-related cache.
     */
    public function clearContentCache(): void
    {
        Cache::forget('content:all');
        Cache::forget('content:hero');
        Cache::forget('content:cultural');
        Cache::forget('content:contact');
    }
}

