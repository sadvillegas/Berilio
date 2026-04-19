import React from 'react';

export interface WorkItem {
  id?: string | number; // Database IDs can be numbers
  title: string;
  category: string;
  image: string;
  description: string;
}

export interface ServicePackage {
  id: string;
  name: string;
  description: string;
  bullets: string[];
  image: string;
  duration: string;
  price: string;
  ctaLabel: string;
  ctaUrl: string;
  notes: string;
}

export interface ServiceItem {
  id?: string | number;
  title: string;
  description: string;
  iconName: string;
  type: 'events' | 'music';
  packages: ServicePackage[];
}

export interface MusicItem {
  id?: string | number;
  title: string;
  artist: string;
  catalogNumber: string;
  format: string;
  image: string;
  provider?: 'soundcloud' | 'bandcamp';
  embedUrl?: string;
  externalUrl?: string;
  link?: string;
  type: 'release' | 'mix';
}

export interface SpotlightContent {
  events: Array<string | number>;
  recordings: Array<string | number>;
  sessions: Array<string | number>;
}

export interface TeamMember {
  id: string | number;
  name: string;
  role: string;
  bg: string;
  bio: string;
  image: string;
}

export interface PartnerItem {
  id: string | number;
  name: string;
}

export interface ValueItem {
    id: string | number;
    title: string;
    desc: string;
    iconName: string;
    num: string;
}

export interface AboutContent {
  profile: {
    headline: string;
    subheading: string;
    image: string;
  };
  story: {
    title: string;
    body: string; 
    imagePrimary: string;
    imageSecondary: string;
  };
  values: ValueItem[];
  team: TeamMember[];
  partners: PartnerItem[];
}

export interface ContactContent {
  email: string;
  phone: string;
  address: string;
  status: string;
}

export interface ContentState {
  hero: {
    headline: string;
    subheading: string;
    primaryCta: string;
    secondaryCta: string;
  };
  services: ServiceItem[];
  work: WorkItem[];
  eventCategories: string[];
  events: {
    headline: string;
    subheading: string;
  };
  music: MusicItem[];
  spotlight: SpotlightContent;
  cultural: {
    headline: string;
    subheading: string;
  };
  about: AboutContent;
  contact: ContactContent;
}

export enum InquiryStep {
  CONTACT_INFO = 1,
  PROJECT_DETAILS = 2,
  SUCCESS = 3
}

export interface InquiryFormData {
  name: string;
  email: string;
  company: string;
  eventType: string;
  date: string;
  details: string;
}

// Aurora Architecture API Response Wrapper
export interface ApiResponse<T> {
  data: T;
  meta?: {
    timestamp: number;
    version: string;
  };
}
