import type { BrandId } from './types';
import {
  BUSINESS_PROFILE_SCHEMA_VERSION,
  createEmptyProfile,
  type BusinessProfile,
} from '../lib/businessProfile';

/** Seed facts from brand briefs — owner fills GBP, awards, reviews, clients, street where missing. */
export const businessProfileSeeds: Record<BrandId, BusinessProfile> = {
  'grand-strand-digital': createEmptyProfile('grand-strand-digital', {
    legalName: 'Grand Strand Digital',
    streetAddress: {
      street: '',
      city: 'Myrtle Beach',
      region: 'SC',
      postalCode: '',
      country: 'US',
    },
    serviceArea:
      'Myrtle Beach / Grand Strand (Horry + Georgetown); Wilmington / Brunswick as expansion; nationwide when fit.',
    phone: '843-900-1976',
    email: 'hello@grandstranddigital.com',
    googleBusinessProfileUrl: '',
    awards: [],
    reviews: [],
    clients: [],
    version: 0,
    updatedAt: '2026-12-13T00:00:00.000Z',
    publishedAt: null,
    lastPublish: null,
  }),
  'capitol-codesign': createEmptyProfile('capitol-codesign', {
    legalName: 'Capitol CoDesign',
    streetAddress: {
      street: '',
      city: 'Sacramento',
      region: 'CA',
      postalCode: '',
      country: 'US',
    },
    serviceArea:
      'Sacramento / Northern California local-first; Roseville, Folsom, Davis, Elk Grove, Bay Area; nationwide remote.',
    phone: '916-616-8102',
    email: 'agency@capitolcodesign.com',
    googleBusinessProfileUrl: '',
    awards: [],
    reviews: [],
    clients: [],
    version: 0,
    updatedAt: '2026-12-13T00:00:00.000Z',
    publishedAt: null,
    lastPublish: null,
  }),
  'web-palm-beaches': createEmptyProfile('web-palm-beaches', {
    legalName: 'Web Palm Beaches',
    streetAddress: {
      // Owner-confirm: Boca/SEO notes cite 700 S Rosemary Ave — left blank until confirmed for NAP.
      street: '',
      city: 'West Palm Beach',
      region: 'FL',
      postalCode: '',
      country: 'US',
    },
    serviceArea:
      'West Palm Beach, Boca Raton, Delray Beach, Jupiter, Wellington; Palm Beach County / South Florida; remote nationwide when fit.',
    phone: '561-291-9001',
    email: 'hello@webpalmbeaches.com',
    googleBusinessProfileUrl: '',
    awards: [],
    reviews: [],
    clients: [],
    version: 0,
    updatedAt: '2026-12-13T00:00:00.000Z',
    publishedAt: null,
    lastPublish: null,
  }),
  'tech-palm-beaches': createEmptyProfile('tech-palm-beaches', {
    legalName: 'Tech Palm Beaches',
    streetAddress: {
      street: '',
      city: '',
      region: '',
      postalCode: '',
      country: 'US',
    },
    serviceArea:
      'South Florida (Palm Beach–Miami) · Northern California (Bay Area / East Bay / Sacramento) · remote worldwide.',
    phone: '',
    email: 'hello@techpalmbeaches.com',
    googleBusinessProfileUrl: '',
    awards: [],
    reviews: [],
    clients: [],
    version: 0,
    updatedAt: '2026-12-13T00:00:00.000Z',
    publishedAt: null,
    lastPublish: null,
  }),
};

export function seedProfileFor(brandId: BrandId): BusinessProfile {
  const seed = businessProfileSeeds[brandId];
  return {
    ...seed,
    schemaVersion: BUSINESS_PROFILE_SCHEMA_VERSION,
    streetAddress: { ...seed.streetAddress },
    awards: seed.awards.map((a) => ({ ...a })),
    reviews: seed.reviews.map((r) => ({ ...r })),
    clients: seed.clients.map((c) => ({ ...c })),
    lastPublish: seed.lastPublish ? { ...seed.lastPublish } : null,
  };
}
