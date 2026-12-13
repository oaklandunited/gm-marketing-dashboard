/** @typedef {'grand-strand-digital' | 'capitol-codesign' | 'web-palm-beaches' | 'tech-palm-beaches'} BrandId */

/**
 * @typedef {object} StreetAddress
 * @property {string} street
 * @property {string} city
 * @property {string} region
 * @property {string} postalCode
 * @property {string} country
 */

/**
 * @typedef {object} AwardItem
 * @property {string} id
 * @property {string} title
 * @property {string} [issuer]
 * @property {string} [url]
 * @property {string} [date]
 */

/**
 * @typedef {object} ReviewItem
 * @property {string} id
 * @property {string} quote
 * @property {string} author
 * @property {string} source
 * @property {boolean} permissionGranted
 */

/**
 * @typedef {object} ClientItem
 * @property {string} id
 * @property {string} name
 * @property {string} [url]
 * @property {boolean} permissionGranted
 */

/**
 * @typedef {object} LastPublish
 * @property {string} repo
 * @property {string} branch
 * @property {string} prUrl
 * @property {number} prNumber
 */

/**
 * @typedef {object} BusinessProfile
 * @property {1} schemaVersion
 * @property {BrandId} brandId
 * @property {string} legalName
 * @property {StreetAddress} streetAddress
 * @property {string} serviceArea
 * @property {string} phone
 * @property {string} email
 * @property {string} googleBusinessProfileUrl
 * @property {AwardItem[]} awards
 * @property {ReviewItem[]} reviews
 * @property {ClientItem[]} clients
 * @property {number} version
 * @property {string} updatedAt
 * @property {string | null} publishedAt
 * @property {LastPublish | null} lastPublish
 */

export const BUSINESS_PROFILE_SCHEMA_VERSION = 1;
export const BUSINESS_PROFILE_SITE_PATH = 'data/business-profile.json';

/** @type {Record<BrandId, string>} */
export const DEFAULT_SITE_REPOS = {
  'capitol-codesign': 'oaklandunited/capitol-codesign-site',
  'grand-strand-digital': 'oaklandunited/Grand-Strand-Digital',
  'tech-palm-beaches': 'oaklandunited/tech-palm-beaches',
  'web-palm-beaches': 'oaklandunited/Web-Palm-Beaches',
};

/** @type {BrandId[]} */
export const BUSINESS_PROFILE_BRAND_IDS = [
  'grand-strand-digital',
  'capitol-codesign',
  'web-palm-beaches',
  'tech-palm-beaches',
];

/**
 * @param {string} brandId
 * @param {NodeJS.ProcessEnv} [env]
 * @returns {string}
 */
export function resolveSiteRepo(brandId, env = process.env) {
  const overrides = {
    'capitol-codesign': env.GITHUB_REPO_CAPITOL,
    'grand-strand-digital': env.GITHUB_REPO_GSD,
    'tech-palm-beaches': env.GITHUB_REPO_TPB,
    'web-palm-beaches': env.GITHUB_REPO_WPB,
  };
  const override = overrides[/** @type {BrandId} */ (brandId)];
  if (override && String(override).includes('/')) return String(override).trim();
  const fallback = DEFAULT_SITE_REPOS[/** @type {BrandId} */ (brandId)];
  if (!fallback) throw new Error(`Unknown brandId: ${brandId}`);
  return fallback;
}

/**
 * @param {Partial<StreetAddress> | null | undefined} input
 * @returns {StreetAddress}
 */
export function emptyAddress(input) {
  return {
    street: input?.street ?? '',
    city: input?.city ?? '',
    region: input?.region ?? '',
    postalCode: input?.postalCode ?? '',
    country: input?.country ?? 'US',
  };
}

/**
 * @param {BrandId} brandId
 * @param {Partial<BusinessProfile>} [overrides]
 * @returns {BusinessProfile}
 */
export function createEmptyProfile(brandId, overrides = {}) {
  const now = new Date().toISOString();
  return {
    schemaVersion: BUSINESS_PROFILE_SCHEMA_VERSION,
    brandId,
    legalName: '',
    streetAddress: emptyAddress(overrides.streetAddress),
    serviceArea: '',
    phone: '',
    email: '',
    googleBusinessProfileUrl: '',
    awards: [],
    reviews: [],
    clients: [],
    version: 0,
    updatedAt: now,
    publishedAt: null,
    lastPublish: null,
    ...overrides,
    brandId,
    schemaVersion: BUSINESS_PROFILE_SCHEMA_VERSION,
    streetAddress: emptyAddress(overrides.streetAddress ?? {}),
  };
}

/**
 * @param {string} value
 * @returns {boolean}
 */
function isNonEmpty(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

/**
 * @param {unknown} email
 * @returns {boolean}
 */
export function isValidEmail(email) {
  if (typeof email !== 'string') return false;
  const trimmed = email.trim();
  if (!trimmed || trimmed.length > 254) return false;
  const at = trimmed.indexOf('@');
  if (at <= 0 || at !== trimmed.lastIndexOf('@')) return false;
  const local = trimmed.slice(0, at);
  const domain = trimmed.slice(at + 1);
  if (!local || !domain || domain.includes(' ') || !domain.includes('.')) return false;
  if (domain.startsWith('.') || domain.endsWith('.') || domain.includes('..')) return false;
  return true;
}

/**
 * Empty string is allowed (optional field). Non-strings are invalid.
 * @param {unknown} url
 * @returns {boolean}
 */
export function isValidHttpUrl(url) {
  if (url == null) return true;
  if (typeof url !== 'string') return false;
  if (!url.trim()) return true;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * @param {StreetAddress} address
 * @returns {boolean}
 */
export function hasStreetAddress(address) {
  return (
    isNonEmpty(address?.street) &&
    isNonEmpty(address?.city) &&
    isNonEmpty(address?.region)
  );
}

/**
 * @param {unknown} profile
 * @returns {{ ok: true, profile: BusinessProfile } | { ok: false, errors: string[] }}
 */
export function validateBusinessProfile(profile) {
  /** @type {string[]} */
  const errors = [];
  if (!profile || typeof profile !== 'object') {
    return { ok: false, errors: ['Profile must be an object'] };
  }

  const p = /** @type {Record<string, unknown>} */ (profile);

  if (!BUSINESS_PROFILE_BRAND_IDS.includes(/** @type {BrandId} */ (p.brandId))) {
    errors.push('brandId is required and must be a known brand');
  }
  if (!isNonEmpty(/** @type {string} */ (p.legalName))) {
    errors.push('legalName is required');
  }

  const address = emptyAddress(/** @type {StreetAddress} */ (p.streetAddress || {}));
  const hasAddress = hasStreetAddress(address);
  const hasServiceArea = isNonEmpty(/** @type {string} */ (p.serviceArea || ''));
  if (!hasAddress && !hasServiceArea) {
    errors.push('Provide a street address (street, city, region) or a service area');
  }

  const phone = String(p.phone ?? '').trim();
  const email = String(p.email ?? '').trim();
  if (!phone && !email) {
    errors.push('Provide at least a phone or an email');
  }
  if (email && !isValidEmail(email)) {
    errors.push('email is invalid');
  }

  const gbp = String(p.googleBusinessProfileUrl ?? '').trim();
  if (gbp && !isValidHttpUrl(gbp)) {
    errors.push('googleBusinessProfileUrl must be an http(s) URL');
  }

  if (!Array.isArray(p.awards)) errors.push('awards must be an array');
  if (!Array.isArray(p.reviews)) errors.push('reviews must be an array');
  if (!Array.isArray(p.clients)) errors.push('clients must be an array');

  if (Array.isArray(p.awards)) {
    p.awards.forEach((item, i) => {
      const award = /** @type {AwardItem} */ (item || {});
      if (!isNonEmpty(award.title)) errors.push(`awards[${i}].title is required`);
      if (award.url && !isValidHttpUrl(award.url)) {
        errors.push(`awards[${i}].url must be an http(s) URL`);
      }
    });
  }

  if (Array.isArray(p.reviews)) {
    p.reviews.forEach((item, i) => {
      const review = /** @type {ReviewItem} */ (item || {});
      if (!isNonEmpty(review.quote)) errors.push(`reviews[${i}].quote is required`);
      if (!isNonEmpty(review.author)) errors.push(`reviews[${i}].author is required`);
      if (!isNonEmpty(review.source)) errors.push(`reviews[${i}].source is required`);
      if (typeof review.permissionGranted !== 'boolean') {
        errors.push(`reviews[${i}].permissionGranted must be boolean`);
      }
    });
  }

  if (Array.isArray(p.clients)) {
    p.clients.forEach((item, i) => {
      const client = /** @type {ClientItem} */ (item || {});
      if (!isNonEmpty(client.name)) errors.push(`clients[${i}].name is required`);
      if (client.url && !isValidHttpUrl(client.url)) {
        errors.push(`clients[${i}].url must be an http(s) URL`);
      }
      if (typeof client.permissionGranted !== 'boolean') {
        errors.push(`clients[${i}].permissionGranted must be boolean`);
      }
    });
  }

  if (errors.length) return { ok: false, errors };

  /** @type {BusinessProfile} */
  const normalized = {
    schemaVersion: BUSINESS_PROFILE_SCHEMA_VERSION,
    brandId: /** @type {BrandId} */ (p.brandId),
    legalName: String(p.legalName).trim(),
    streetAddress: address,
    serviceArea: String(p.serviceArea ?? '').trim(),
    phone,
    email,
    googleBusinessProfileUrl: gbp,
    awards: /** @type {AwardItem[]} */ (p.awards).map((a, i) => ({
      id: a.id || `award-${i + 1}`,
      title: String(a.title).trim(),
      issuer: a.issuer ? String(a.issuer).trim() : '',
      url: a.url ? String(a.url).trim() : '',
      date: a.date ? String(a.date).trim() : '',
    })),
    reviews: /** @type {ReviewItem[]} */ (p.reviews).map((r, i) => ({
      id: r.id || `review-${i + 1}`,
      quote: String(r.quote).trim(),
      author: String(r.author).trim(),
      source: String(r.source).trim(),
      permissionGranted: Boolean(r.permissionGranted),
    })),
    clients: /** @type {ClientItem[]} */ (p.clients).map((c, i) => ({
      id: c.id || `client-${i + 1}`,
      name: String(c.name).trim(),
      url: c.url ? String(c.url).trim() : '',
      permissionGranted: Boolean(c.permissionGranted),
    })),
    version: typeof p.version === 'number' && p.version >= 0 ? p.version : 0,
    updatedAt: typeof p.updatedAt === 'string' ? p.updatedAt : new Date().toISOString(),
    publishedAt: typeof p.publishedAt === 'string' || p.publishedAt === null ? p.publishedAt : null,
    lastPublish:
      p.lastPublish && typeof p.lastPublish === 'object'
        ? /** @type {LastPublish} */ (p.lastPublish)
        : null,
  };

  return { ok: true, profile: normalized };
}

/**
 * Site-facing payload: only permissioned proof rows.
 * @param {BusinessProfile} profile
 * @returns {BusinessProfile}
 */
export function toPublishableProfile(profile) {
  return {
    ...profile,
    schemaVersion: BUSINESS_PROFILE_SCHEMA_VERSION,
    reviews: profile.reviews.filter((r) => r.permissionGranted),
    clients: profile.clients.filter((c) => c.permissionGranted),
  };
}

/**
 * Updates publish metadata on the dashboard draft without dropping
 * unpermissioned reviews/clients (those stay for local editing).
 * @param {BusinessProfile} profile
 * @param {{ repo: string, branch: string, prUrl: string, prNumber: number }} publishMeta
 * @param {number} [nextVersion]
 * @returns {BusinessProfile}
 */
export function bumpPublishedProfile(profile, publishMeta, nextVersion) {
  const now = new Date().toISOString();
  return {
    ...profile,
    schemaVersion: BUSINESS_PROFILE_SCHEMA_VERSION,
    version: typeof nextVersion === 'number' ? nextVersion : (profile.version || 0) + 1,
    updatedAt: now,
    publishedAt: now,
    lastPublish: publishMeta,
  };
}

/**
 * @returns {string}
 */
export function newItemId() {
  return `id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}
