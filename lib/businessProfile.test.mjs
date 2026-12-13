import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  createEmptyProfile,
  resolveSiteRepo,
  toPublishableProfile,
  validateBusinessProfile,
} from './businessProfile.mjs';

describe('validateBusinessProfile', () => {
  it('requires legal name and contact', () => {
    const result = validateBusinessProfile(
      createEmptyProfile('web-palm-beaches', {
        legalName: '',
        serviceArea: 'Palm Beach County',
        phone: '',
        email: '',
      }),
    );
    assert.equal(result.ok, false);
    assert.ok(result.errors.some((e) => e.includes('legalName')));
    assert.ok(result.errors.some((e) => e.includes('phone') || e.includes('email')));
  });

  it('accepts a complete WPB-style profile', () => {
    const result = validateBusinessProfile(
      createEmptyProfile('web-palm-beaches', {
        legalName: 'Web Palm Beaches',
        streetAddress: {
          street: '700 S Rosemary Ave',
          city: 'West Palm Beach',
          region: 'FL',
          postalCode: '33401',
          country: 'US',
        },
        serviceArea: 'Palm Beach County',
        phone: '561-291-9001',
        email: 'hello@webpalmbeaches.com',
        googleBusinessProfileUrl: 'https://maps.google.com/?cid=example',
        reviews: [
          {
            id: 'r1',
            quote: 'Great work',
            author: 'Alex',
            source: 'Google',
            permissionGranted: true,
          },
        ],
        clients: [{ id: 'c1', name: 'Acme Dental', permissionGranted: false }],
      }),
    );
    assert.equal(result.ok, true);
    assert.equal(result.profile.legalName, 'Web Palm Beaches');
  });

  it('rejects invalid email and GBP URL', () => {
    const result = validateBusinessProfile(
      createEmptyProfile('grand-strand-digital', {
        legalName: 'GSD',
        serviceArea: 'Myrtle Beach',
        email: 'not-an-email',
        googleBusinessProfileUrl: 'ftp://bad.example',
      }),
    );
    assert.equal(result.ok, false);
    assert.ok(result.errors.some((e) => e.includes('email')));
    assert.ok(result.errors.some((e) => e.includes('googleBusinessProfileUrl')));
  });

  it('rejects oversized email without hanging', () => {
    const huge = `a@${'.'.repeat(400)}@example.com`;
    const started = Date.now();
    const result = validateBusinessProfile(
      createEmptyProfile('grand-strand-digital', {
        legalName: 'GSD',
        serviceArea: 'Myrtle Beach',
        email: huge,
      }),
    );
    assert.ok(Date.now() - started < 200);
    assert.equal(result.ok, false);
    assert.ok(result.errors.some((e) => e.includes('email')));
  });

  it('rejects non-string award URLs', () => {
    const result = validateBusinessProfile(
      createEmptyProfile('web-palm-beaches', {
        legalName: 'Web Palm Beaches',
        serviceArea: 'Palm Beach County',
        email: 'hello@webpalmbeaches.com',
        awards: [{ id: 'a1', title: 'Award', url: /** @type {any} */ (123) }],
      }),
    );
    assert.equal(result.ok, false);
    assert.ok(result.errors.some((e) => e.includes('awards[0].url')));
  });
});

describe('toPublishableProfile', () => {
  it('drops unpermissioned reviews and clients', () => {
    const base = createEmptyProfile('capitol-codesign', {
      legalName: 'Capitol CoDesign',
      serviceArea: 'Sacramento',
      email: 'agency@capitolcodesign.com',
      reviews: [
        {
          id: 'r1',
          quote: 'Yes',
          author: 'Pat',
          source: 'Email',
          permissionGranted: true,
        },
        {
          id: 'r2',
          quote: 'No',
          author: 'Sam',
          source: 'Slack',
          permissionGranted: false,
        },
      ],
      clients: [
        { id: 'c1', name: 'Public Co', permissionGranted: true },
        { id: 'c2', name: 'Private Co', permissionGranted: false },
      ],
    });
    const published = toPublishableProfile(base);
    assert.equal(published.reviews.length, 1);
    assert.equal(published.reviews[0].id, 'r1');
    assert.equal(published.clients.length, 1);
    assert.equal(published.clients[0].name, 'Public Co');
  });
});

describe('resolveSiteRepo', () => {
  it('uses defaults and env overrides', () => {
    assert.equal(resolveSiteRepo('web-palm-beaches', {}), 'oaklandunited/Web-Palm-Beaches');
    assert.equal(
      resolveSiteRepo('web-palm-beaches', { GITHUB_REPO_WPB: 'oaklandunited/wpb-fork' }),
      'oaklandunited/wpb-fork',
    );
  });
});
