/**
 * Structured Data (JSON-LD) for SEO
 */

export interface OrganizationSchema {
  '@context': string;
  '@type': string;
  name: string;
  url: string;
  logo?: string;
  contactPoint?: {
    '@type': string;
    telephone: string;
    contactType: string;
    email: string;
  };
  address?: {
    '@type': string;
    streetAddress: string;
    addressLocality: string;
    addressRegion: string;
    postalCode: string;
    addressCountry: string;
  };
  sameAs?: string[];
}

export const getOrganizationSchema = (): OrganizationSchema => ({
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'Berilio Production',
  url: 'https://berilio.com',
  logo: 'https://berilio.com/logo.png',
  contactPoint: {
    '@type': 'ContactPoint',
    telephone: '+61-3-9123-4567',
    contactType: 'Customer Service',
    email: 'hello@berilio.com',
  },
  address: {
    '@type': 'PostalAddress',
    streetAddress: '152 Sturt Street',
    addressLocality: 'Southbank',
    addressRegion: 'VIC',
    postalCode: '3006',
    addressCountry: 'AU',
  },
  sameAs: [
    'https://www.linkedin.com/company/berilio',
    'https://www.instagram.com/berilio',
    'https://www.youtube.com/@berilio',
  ],
});

export const getServiceSchema = (service: { name: string; description: string }) => ({
  '@context': 'https://schema.org',
  '@type': 'Service',
  name: service.name,
  description: service.description,
  provider: {
    '@type': 'Organization',
    name: 'Berilio Production',
  },
});




