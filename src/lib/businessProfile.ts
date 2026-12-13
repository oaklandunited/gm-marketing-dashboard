import type { BrandId } from '../data/types';
import {
  BUSINESS_PROFILE_SCHEMA_VERSION as SCHEMA_VERSION,
  createEmptyProfile as createEmptyProfileJs,
  isValidEmail as isValidEmailJs,
  isValidHttpUrl as isValidHttpUrlJs,
  newItemId as newItemIdJs,
  toPublishableProfile as toPublishableProfileJs,
  validateBusinessProfile as validateBusinessProfileJs,
} from '../../lib/businessProfile.mjs';

export const BUSINESS_PROFILE_SCHEMA_VERSION = SCHEMA_VERSION as 1;

export interface StreetAddress {
  street: string;
  city: string;
  region: string;
  postalCode: string;
  country: string;
}

export interface AwardItem {
  id: string;
  title: string;
  issuer?: string;
  url?: string;
  date?: string;
}

export interface ReviewItem {
  id: string;
  quote: string;
  author: string;
  source: string;
  permissionGranted: boolean;
}

export interface ClientItem {
  id: string;
  name: string;
  url?: string;
  permissionGranted: boolean;
}

export interface LastPublish {
  repo: string;
  branch: string;
  prUrl: string;
  prNumber: number;
}

export interface BusinessProfile {
  schemaVersion: 1;
  brandId: BrandId;
  legalName: string;
  streetAddress: StreetAddress;
  serviceArea: string;
  phone: string;
  email: string;
  googleBusinessProfileUrl: string;
  awards: AwardItem[];
  reviews: ReviewItem[];
  clients: ClientItem[];
  version: number;
  updatedAt: string;
  publishedAt: string | null;
  lastPublish: LastPublish | null;
}

export function createEmptyProfile(
  brandId: BrandId,
  overrides: Partial<BusinessProfile> = {},
): BusinessProfile {
  return createEmptyProfileJs(brandId, overrides) as BusinessProfile;
}

export function validateBusinessProfile(
  profile: unknown,
): { ok: true; profile: BusinessProfile } | { ok: false; errors: string[] } {
  return validateBusinessProfileJs(profile) as
    | { ok: true; profile: BusinessProfile }
    | { ok: false; errors: string[] };
}

export function toPublishableProfile(profile: BusinessProfile): BusinessProfile {
  return toPublishableProfileJs(profile) as BusinessProfile;
}

export function isValidEmail(email: string): boolean {
  return isValidEmailJs(email);
}

export function isValidHttpUrl(url: string): boolean {
  return isValidHttpUrlJs(url);
}

export function newItemId(): string {
  return newItemIdJs();
}
