<?php

namespace Database\Seeders;

class SeedData
{
    public static function contentBlocks(): array
    {
        return [
            ['group' => 'hero', 'key' => 'headline', 'value' => 'Sensory Architecture.'],
            ['group' => 'hero', 'key' => 'subheading', 'value' => 'We engineer immersive environments at the intersection of technology and human perception.'],
            ['group' => 'hero', 'key' => 'primaryCta', 'value' => 'Start a Project'],
            ['group' => 'hero', 'key' => 'secondaryCta', 'value' => 'Explore the Archive'],
            ['group' => 'cultural', 'key' => 'headline', 'value' => 'Berilio Recordings'],
            ['group' => 'cultural', 'key' => 'subheading', 'value' => 'A platform for electronic sound. Bringing forward the underground frequencies.'],
            ['group' => 'contact', 'key' => 'email', 'value' => 'hello@berilio.com'],
            ['group' => 'contact', 'key' => 'phone', 'value' => '+61 (0) 3 9123 4567'],
            ['group' => 'contact', 'key' => 'address', 'value' => "152 Sturt Street\nSouthbank, VIC 3006\nAustralia"],
            ['group' => 'contact', 'key' => 'status', 'value' => 'OPEN'],
        ];
    }

    public static function services(): array
    {
        return [
            [
                'title' => 'Technical Production',
                'description' => 'Rigorous audio, visual, and lighting engineering. We ensure flawless execution for high-stakes environments.',
                'type' => 'events',
                'icon_name' => 'Settings',
                'packages' => [
                    [
                        'id' => 'tech-core',
                        'name' => 'Core Production',
                        'description' => 'Technical planning, system design, and on-site execution for single-day builds.',
                        'bullets' => [
                            'Site assessment + signal plan',
                            'Crew + gear coordination',
                            'Show-day technical lead'
                        ],
                        'image' => 'https://picsum.photos/900/600?grayscale&random=201',
                        'duration' => '1 day',
                        'price' => 'Quoted',
                        'ctaLabel' => 'Request Quote',
                        'ctaUrl' => 'inquiry:event',
                        'notes' => 'Ideal for <200 guests.'
                    ]
                ],
                'order' => 0,
            ],
            [
                'title' => 'Spatial Design',
                'description' => 'Custom stage design and atmospheric integration. We translate brand identity into physical space.',
                'type' => 'events',
                'icon_name' => 'Layers',
                'packages' => [
                    [
                        'id' => 'spatial-concept',
                        'name' => 'Concept + Layout',
                        'description' => 'Atmospheric planning with lighting, scenic, and spatial layout guidance.',
                        'bullets' => [
                            'Mood board + lighting plan',
                            'Spatial layout + flow',
                            'Render-ready deck'
                        ],
                        'image' => 'https://picsum.photos/900/600?grayscale&random=202',
                        'duration' => '2-3 weeks',
                        'price' => 'Quoted',
                        'ctaLabel' => 'Start a Concept',
                        'ctaUrl' => 'inquiry:event',
                        'notes' => 'Best for brand activations.'
                    ]
                ],
                'order' => 1,
            ],
            [
                'title' => 'Logistics & Ops',
                'description' => 'Comprehensive planning and on-site management. From initial concept to final load-out.',
                'type' => 'events',
                'icon_name' => 'Box',
                'packages' => [
                    [
                        'id' => 'ops-coverage',
                        'name' => 'Ops Coverage',
                        'description' => 'End-to-end run-of-show logistics and vendor coordination.',
                        'bullets' => [
                            'Timeline + run-of-show',
                            'Vendor coordination',
                            'On-site ops management'
                        ],
                        'image' => 'https://picsum.photos/900/600?grayscale&random=203',
                        'duration' => 'Project-based',
                        'price' => 'Quoted',
                        'ctaLabel' => 'Plan My Event',
                        'ctaUrl' => 'inquiry:event',
                        'notes' => 'Scales for multi-day programs.'
                    ]
                ],
                'order' => 2,
            ],
            [
                'title' => 'Sonic Branding',
                'description' => 'Auditory identity systems for brands and spaces. We design the sound of your environment.',
                'type' => 'music',
                'icon_name' => 'Activity',
                'packages' => [
                    [
                        'id' => 'sonic-identity',
                        'name' => 'Sonic Identity',
                        'description' => 'Custom sound palette, audio logo, and brand system.',
                        'bullets' => [
                            'Audio logo + stingers',
                            'Brand sound palette',
                            'Usage guidelines'
                        ],
                        'image' => 'https://picsum.photos/900/600?grayscale&random=204',
                        'duration' => '3-4 weeks',
                        'price' => 'Quoted',
                        'ctaLabel' => 'Build Identity',
                        'ctaUrl' => 'inquiry:music',
                        'notes' => 'Licensing included.'
                    ]
                ],
                'order' => 3,
            ],
            [
                'title' => 'Mix & Mastering',
                'description' => 'High-fidelity audio post-production. Ensuring clarity and impact across all playback systems.',
                'type' => 'music',
                'icon_name' => 'Speaker',
                'packages' => [
                    [
                        'id' => 'mix-master',
                        'name' => 'Mix + Master',
                        'description' => 'Full mixdown and mastering with delivery for streaming + club systems.',
                        'bullets' => [
                            'Mix revision cycle',
                            'Streaming-optimized master',
                            'Club-ready version'
                        ],
                        'image' => 'https://picsum.photos/900/600?grayscale&random=205',
                        'duration' => '1-2 weeks',
                        'price' => 'Quoted',
                        'ctaLabel' => 'Request Mix',
                        'ctaUrl' => 'inquiry:music',
                        'notes' => 'Turnaround varies by stems.'
                    ]
                ],
                'order' => 4,
            ],
            [
                'title' => 'Artist Curation',
                'description' => 'Talent booking and musical direction. Connecting underground culture with corporate precision.',
                'type' => 'music',
                'icon_name' => 'Radio',
                'packages' => [
                    [
                        'id' => 'curation-lineup',
                        'name' => 'Lineup Curation',
                        'description' => 'Artist sourcing, booking, and programming for event lineups.',
                        'bullets' => [
                            'Artist shortlist + availability',
                            'Budget alignment',
                            'Booking + coordination'
                        ],
                        'image' => 'https://picsum.photos/900/600?grayscale&random=206',
                        'duration' => '2-6 weeks',
                        'price' => 'Quoted',
                        'ctaLabel' => 'Curate Lineup',
                        'ctaUrl' => 'inquiry:music',
                        'notes' => 'Talent fees not included.'
                    ]
                ],
                'order' => 5,
            ],
        ];
    }

    public static function works(): array
    {
        return [
            [
                'title' => 'Apex Summit 2024',
                'category' => 'Corporate Conference',
                'description' => 'Atmospheric design for 500+ attendees.',
                'image_url' => 'https://picsum.photos/800/600?random=1',
                'order' => 0,
            ],
            [
                'title' => 'Lumina Launch',
                'category' => 'Product Reveal',
                'description' => 'Technical direction and immersive lighting.',
                'image_url' => 'https://picsum.photos/800/600?random=2',
                'order' => 1,
            ],
            [
                'title' => 'Vanguard Gala',
                'category' => 'Awards Ceremony',
                'description' => 'Bespoke spatial audio and projection mapping.',
                'image_url' => 'https://picsum.photos/800/600?random=3',
                'order' => 2,
            ],
            [
                'title' => 'Synthetix Night',
                'category' => 'Cultural Event',
                'description' => 'Label showcase and experimental visuals.',
                'image_url' => 'https://picsum.photos/800/600?random=4',
                'order' => 3,
            ],
        ];
    }

    public static function culturalItems(): array
    {
        return [
            [
                'title' => 'Kinetic EP',
                'artist' => 'Mylk & Hny',
                'catalog_number' => 'BER-004',
                'format' => 'Digital / 12"',
                'type' => 'release',
                'provider' => 'soundcloud',
                'image_url' => 'https://picsum.photos/800/800?grayscale&random=10',
                'link' => null,
                'order' => 0,
            ],
            [
                'title' => 'Warehouse Session II',
                'artist' => 'Various Artists',
                'catalog_number' => 'MIX-002',
                'format' => 'Live Recording',
                'type' => 'mix',
                'provider' => 'soundcloud',
                'image_url' => 'https://picsum.photos/800/800?grayscale&random=11',
                'link' => null,
                'order' => 1,
            ],
            [
                'title' => 'Structures',
                'artist' => 'Solenoid',
                'catalog_number' => 'BER-002',
                'format' => 'Digital',
                'type' => 'release',
                'provider' => 'soundcloud',
                'image_url' => 'https://picsum.photos/800/800?grayscale&random=12',
                'link' => null,
                'order' => 2,
            ],
            [
                'title' => 'Signal Broadcast 01',
                'artist' => 'Berilio Soundsystem',
                'catalog_number' => 'MIX-001',
                'format' => 'Radio Stream',
                'type' => 'mix',
                'provider' => 'soundcloud',
                'image_url' => 'https://picsum.photos/800/800?grayscale&random=13',
                'link' => null,
                'order' => 3,
            ],
        ];
    }

    public static function aboutProfile(): array
    {
        return [
            'headline' => "Precision at\nEvery Frequency.",
            'subheading' => "Berilio is a production house operating at the intersection of technical rigor and atmospheric design. We don't just organize events; we engineer environments.",
            'image_url' => 'https://picsum.photos/1000/600?grayscale&random=50',
        ];
    }

    public static function aboutStory(): array
    {
        return [
            'title' => "Who\nAre\nWe.",
            'body' => "Founded in 2024, Berilio emerged from a need for production partners who understood both the corporate requirement for reliability and the cultural demand for authenticity.\n\nWe saw a gap between technical suppliers and creative agencies. One had the gear, the other had the vision. We built Berilio to embody both.\n\nOur methodology involves 'Sensory Architecture'—a planning phase where sound, light, and space are mapped with the same precision as logistics and safety.",
            'image_primary_url' => 'https://picsum.photos/800/1000?grayscale&random=51',
            'image_secondary_url' => 'https://picsum.photos/600/800?grayscale&random=92',
        ];
    }

    public static function aboutValues(): array
    {
        return [
            [
                'title' => 'Technical Rigor',
                'description' => 'No compromise on signal flow or structural integrity. Every cable matters.',
                'icon_name' => 'Zap',
                'number' => '01',
                'order' => 0,
            ],
            [
                'title' => 'Atmospheric Design',
                'description' => 'Lighting and sound are architectural elements, not decorations.',
                'icon_name' => 'Layers',
                'number' => '02',
                'order' => 1,
            ],
            [
                'title' => 'Cultural Integrity',
                'description' => 'Respecting the roots of the sounds and scenes we amplify.',
                'icon_name' => 'Heart',
                'number' => '03',
                'order' => 2,
            ],
            [
                'title' => 'Precision',
                'description' => 'Exact execution from load-in to load-out. Zero latency.',
                'icon_name' => 'Target',
                'number' => '04',
                'order' => 3,
            ],
        ];
    }

    public static function teamMembers(): array
    {
        return [
            [
                'name' => 'Oscar C',
                'role' => 'Technical Director',
                'background' => 'Sound Engineer / Producer / Logistics / DJ (Kallp)',
                'bio' => 'With over 15 years in acoustic engineering and large-scale event logistics, Oscar ensures that every sonic element is delivered with physical impact and clarity.',
                'image_url' => 'https://picsum.photos/600/800?random=20&grayscale',
                'order' => 0,
            ],
            [
                'name' => 'Oscar G',
                'role' => 'Creative Director',
                'background' => 'Music Producer / Visual Artist / Designer / DJ (Gapa)',
                'bio' => 'A multidisciplinary creative operating across visual arts and music production, Oscar defines the aesthetic language that makes a Berilio production instantly recognizable.',
                'image_url' => 'https://picsum.photos/600/800?random=21&grayscale',
                'order' => 1,
            ],
        ];
    }

    public static function partners(): array
    {
        return [
            ['name' => 'Red Bull Music', 'order' => 0],
            ['name' => 'Sónar Festival', 'order' => 1],
            ['name' => 'Boiler Room', 'order' => 2],
            ['name' => 'Resident Advisor', 'order' => 3],
            ['name' => 'Ableton', 'order' => 4],
            ['name' => 'Funktion-One', 'order' => 5],
            ['name' => 'Pioneer DJ', 'order' => 6],
            ['name' => 'Mutek', 'order' => 7],
        ];
    }
}
