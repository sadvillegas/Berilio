import { Linkedin, Instagram, Facebook, Youtube } from 'lucide-react';
import React from 'react';

// Custom icons for SoundCloud and Bandcamp
const SoundCloudIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
    <path d="M19.5 17h-11c-1.9 0-3.5-1.6-3.5-3.5 0-1.7 1.2-3.1 2.8-3.4-.1-.4-.1-.7-.1-1.1 0-2.8 2.3-5 5.1-5 2.5 0 4.6 1.8 5 4.2.3-.1.7-.1 1-.1 2.2 0 4 1.8 4 4s-1.8 4-4 4z" transform="scale(1.1) translate(-1.2 -1)" />
  </svg>
);

const BandcampIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
    <path d="M22 17.5L12.5 6.5H2L11.5 17.5H22Z" transform="scale(1.2) translate(-2 -2)" />
  </svg>
);

export interface SocialLink {
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  label: string;
  href: string;
}

/**
 * Social media links configuration
 * Centralized to avoid duplication across components
 */
export const socialLinks: SocialLink[] = [
  { icon: Linkedin, label: 'LinkedIn', href: '#' },
  { icon: Instagram, label: 'Instagram', href: '#' },
  { icon: Youtube, label: 'YouTube', href: '#' },
  { icon: Facebook, label: 'Facebook', href: '#' },
  { icon: SoundCloudIcon, label: 'SoundCloud', href: '#' },
  { icon: BandcampIcon, label: 'Bandcamp', href: '#' },
];

