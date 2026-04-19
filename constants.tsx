import React from 'react';
import { ServiceItem, WorkItem, MusicItem, AboutContent, ContactContent } from './types';

export const HERO_COPY = {
  headline: "Sensory Architecture.",
  subheading: "We engineer immersive environments at the intersection of technology and human perception.",
  primaryCta: "Start a Project",
  secondaryCta: "Explore the Archive"
};

export const SERVICES: ServiceItem[] = [
  // Event Production (Left Column)
  {
    id: 'technical',
    title: 'Technical Production',
    description: 'Rigorous audio, visual, and lighting engineering. We ensure flawless execution for high-stakes environments.',
    iconName: 'Settings',
    type: 'events',
    packages: []
  },
  {
    id: 'bespoke',
    title: 'Spatial Design',
    description: 'Custom stage design and atmospheric integration. We translate brand identity into physical space.',
    iconName: 'Layers',
    type: 'events',
    packages: []
  },
  {
    id: 'delivery',
    title: 'Logistics & Ops',
    description: 'Comprehensive planning and on-site management. From initial concept to final load-out.',
    iconName: 'Box',
    type: 'events',
    packages: []
  },
  // Music Production (Right Column)
  {
    id: 'sonic',
    title: 'Sonic Branding',
    description: 'Auditory identity systems for brands and spaces. We design the sound of your environment.',
    iconName: 'Activity',
    type: 'music',
    packages: []
  },
  {
    id: 'studio',
    title: 'Mix & Mastering',
    description: 'High-fidelity audio post-production. Ensuring clarity and impact across all playback systems.',
    iconName: 'Speaker',
    type: 'music',
    packages: []
  },
  {
    id: 'curation',
    title: 'Artist Curation',
    description: 'Talent booking and musical direction. Connecting underground culture with corporate precision.',
    iconName: 'Radio',
    type: 'music',
    packages: []
  }
];

export const WORK_ITEMS: WorkItem[] = [
  {
    id: '1',
    title: 'Apex Summit 2024',
    category: 'Corporate Conference',
    image: 'https://picsum.photos/800/600?random=1',
    description: 'Atmospheric design for 500+ attendees.'
  },
  {
    id: '2',
    title: 'Lumina Launch',
    category: 'Product Reveal',
    image: 'https://picsum.photos/800/600?random=2',
    description: 'Technical direction and immersive lighting.'
  },
  {
    id: '3',
    title: 'Vanguard Gala',
    category: 'Awards Ceremony',
    image: 'https://picsum.photos/800/600?random=3',
    description: 'Bespoke spatial audio and projection mapping.'
  },
  {
    id: '4',
    title: 'Synthetix Night',
    category: 'Cultural Event',
    image: 'https://picsum.photos/800/600?random=4',
    description: 'Label showcase and experimental visuals.'
  }
];

export const MUSIC_ITEMS: MusicItem[] = [
  {
    id: 'ber-004',
    title: 'Kinetic EP',
    artist: 'Mylk & Hny',
    catalogNumber: 'BER-004',
    format: 'Digital / 12"',
    image: 'https://picsum.photos/800/800?grayscale&random=10',
    type: 'release'
  },
  {
    id: 'mix-002',
    title: 'Warehouse Session II',
    artist: 'Various Artists',
    catalogNumber: 'MIX-002',
    format: 'Live Recording',
    image: 'https://picsum.photos/800/800?grayscale&random=11',
    type: 'mix'
  },
  {
    id: 'ber-002',
    title: 'Structures',
    artist: 'Solenoid',
    catalogNumber: 'BER-002',
    format: 'Digital',
    image: 'https://picsum.photos/800/800?grayscale&random=12',
    type: 'release'
  },
  {
    id: 'mix-001',
    title: 'Signal Broadcast 01',
    artist: 'Berilio Soundsystem',
    catalogNumber: 'MIX-001',
    format: 'Radio Stream',
    image: 'https://picsum.photos/800/800?grayscale&random=13',
    type: 'mix'
  }
];

export const EVENTS_COPY = {
  headline: "Immersive Environments",
  subheading: "Highlights from recent productions, activations, and experiential builds."
};

export const CULTURAL_COPY = {
  headline: "Berilio Recordings",
  subheading: "A platform for electronic sound. Bringing forward the underground frequencies."
};

export const ABOUT_COPY: AboutContent = {
  profile: {
    headline: "Precision at\nEvery Frequency.",
    subheading: "Berilio is a production house operating at the intersection of technical rigor and atmospheric design. We don't just organize events; we engineer environments.",
    image: "https://picsum.photos/1000/600?grayscale&random=50"
  },
  story: {
    title: "Who\nAre\nWe.",
    body: "Founded in 2024, Berilio emerged from a need for production partners who understood both the corporate requirement for reliability and the cultural demand for authenticity.\n\nWe saw a gap between technical suppliers and creative agencies. One had the gear, the other had the vision. We built Berilio to embody both.\n\nOur methodology involves 'Sensory Architecture'—a planning phase where sound, light, and space are mapped with the same precision as logistics and safety.",
    imagePrimary: "https://picsum.photos/800/1000?grayscale&random=51",
    imageSecondary: "https://picsum.photos/600/800?grayscale&random=92"
  },
  values: [
    { 
      id: 1,
      iconName: 'Zap',
      title: "Technical Rigor", 
      desc: "No compromise on signal flow or structural integrity. Every cable matters.",
      num: "01"
    },
    { 
      id: 2,
      iconName: 'Layers',
      title: "Atmospheric Design", 
      desc: "Lighting and sound are architectural elements, not decorations.",
      num: "02"
    },
    { 
      id: 3,
      iconName: 'Heart',
      title: "Cultural Integrity", 
      desc: "Respecting the roots of the sounds and scenes we amplify.",
      num: "03"
    },
    {
      id: 4,
      iconName: 'Target',
      title: "Precision",
      desc: "Exact execution from load-in to load-out. Zero latency.",
      num: "04"
    }
  ],
  team: [
    { 
      id: 1,
      name: "Oscar C", 
      role: "Technical Director", 
      bg: "Sound Engineer / Producer / Logistics / DJ (Kallp)",
      bio: "With over 15 years in acoustic engineering and large-scale event logistics, Oscar ensures that every sonic element is delivered with physical impact and clarity.",
      image: "https://picsum.photos/600/800?random=20&grayscale"
    },
    { 
      id: 2,
      name: "Oscar G", 
      role: "Creative Director", 
      bg: "Music Producer / Visual Artist / Designer / DJ (Gapa)",
      bio: "A multidisciplinary creative operating across visual arts and music production, Oscar defines the aesthetic language that makes a Berilio production instantly recognizable.",
      image: "https://picsum.photos/600/800?random=21&grayscale"
    }
  ],
  partners: [
    { id: 1, name: "Red Bull Music" },
    { id: 2, name: "Sónar Festival" },
    { id: 3, name: "Boiler Room" },
    { id: 4, name: "Resident Advisor" },
    { id: 5, name: "Ableton" },
    { id: 6, name: "Funktion-One" },
    { id: 7, name: "Pioneer DJ" },
    { id: 8, name: "Mutek" }
  ]
};

export const CONTACT_COPY: ContactContent = {
  email: "hello@berilio.com",
  phone: "+61 (0) 3 9123 4567",
  address: "152 Sturt Street\nSouthbank, VIC 3006\nAustralia",
  status: "OPEN"
};
