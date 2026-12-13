import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { createEmptyProfile } from './businessProfile.mjs';
import { publishBusinessProfileToSite } from './githubPublish.mjs';

function jsonResponse(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

describe('publishBusinessProfileToSite', () => {
  it('creates a branch, commits the file, and opens a PR', async () => {
    /** @type {string[]} */
    const calls = [];
    const fetchImpl = async (url, init = {}) => {
      const method = (init.method || 'GET').toUpperCase();
      calls.push(`${method} ${url}`);
      if (url.endsWith('/repos/oaklandunited/Web-Palm-Beaches') && method === 'GET') {
        return jsonResponse(200, { default_branch: 'main' });
      }
      if (url.includes('/git/ref/heads/main') && method === 'GET') {
        return jsonResponse(200, { object: { sha: 'base-sha' } });
      }
      if (url.includes('/git/refs') && method === 'POST') {
        return jsonResponse(201, { ref: 'refs/heads/business-profile/v1' });
      }
      if (url.includes('/contents/data/business-profile.json') && method === 'GET') {
        return jsonResponse(404, { message: 'Not Found' });
      }
      if (url.includes('/contents/data/business-profile.json') && method === 'PUT') {
        const body = JSON.parse(init.body);
        assert.equal(body.message.includes('business profile'), true);
        assert.ok(body.content);
        return jsonResponse(201, { content: { path: 'data/business-profile.json' } });
      }
      if (url.endsWith('/pulls') && method === 'POST') {
        return jsonResponse(201, {
          number: 42,
          html_url: 'https://github.com/oaklandunited/Web-Palm-Beaches/pull/42',
        });
      }
      return jsonResponse(500, { message: `Unhandled ${method} ${url}` });
    };

    const profile = createEmptyProfile('web-palm-beaches', {
      legalName: 'Web Palm Beaches',
      serviceArea: 'Palm Beach County',
      email: 'hello@webpalmbeaches.com',
      phone: '561-291-9001',
      version: 0,
    });

    const result = await publishBusinessProfileToSite(
      { brandId: 'web-palm-beaches', profile },
      { token: 'test-token', fetchImpl, defaultBranch: 'main', env: {} },
    );

    assert.equal(result.ok, true);
    assert.equal(result.prNumber, 42);
    assert.equal(result.version, 1);
    assert.match(result.prUrl, /pull\/42/);
    assert.ok(calls.some((c) => c.startsWith('POST ') && c.includes('/git/refs')));
    assert.ok(calls.some((c) => c.startsWith('PUT ') && c.includes('business-profile.json')));
    assert.ok(calls.some((c) => c.startsWith('POST ') && c.includes('/pulls')));
  });

  it('rejects invalid profiles before calling GitHub', async () => {
    let called = false;
    await assert.rejects(
      () =>
        publishBusinessProfileToSite(
          {
            brandId: 'tech-palm-beaches',
            profile: createEmptyProfile('tech-palm-beaches', { legalName: '' }),
          },
          {
            token: 'test-token',
            fetchImpl: async () => {
              called = true;
              return jsonResponse(500, {});
            },
          },
        ),
      /Invalid profile/,
    );
    assert.equal(called, false);
  });
});
