export const BUSINESS_PROFILE_SCHEMA_VERSION: 1;
export const BUSINESS_PROFILE_SITE_PATH: string;
export const DEFAULT_SITE_REPOS: Record<string, string>;
export const BUSINESS_PROFILE_BRAND_IDS: string[];

export function resolveSiteRepo(brandId: string, env?: NodeJS.ProcessEnv): string;
export function emptyAddress(input?: Partial<{
  street: string;
  city: string;
  region: string;
  postalCode: string;
  country: string;
}> | null): {
  street: string;
  city: string;
  region: string;
  postalCode: string;
  country: string;
};
export function createEmptyProfile(brandId: string, overrides?: object): object;
export function isValidEmail(email: string): boolean;
export function isValidHttpUrl(url: string): boolean;
export function hasStreetAddress(address: {
  street?: string;
  city?: string;
  region?: string;
}): boolean;
export function validateBusinessProfile(
  profile: unknown,
): { ok: true; profile: object } | { ok: false; errors: string[] };
export function toPublishableProfile(profile: object): object;
export function bumpPublishedProfile(
  profile: object,
  publishMeta: { repo: string; branch: string; prUrl: string; prNumber: number },
): object;
export function newItemId(): string;
