import {
  BUSINESS_PROFILE_SITE_PATH,
  bumpPublishedProfile,
  resolveSiteRepo,
  toPublishableProfile,
  validateBusinessProfile,
} from './businessProfile.mjs';

/**
 * @typedef {object} GitHubPublishDeps
 * @property {typeof fetch} [fetchImpl]
 * @property {string} token
 * @property {string} [apiBase]
 * @property {string} [defaultBranch]
 * @property {NodeJS.ProcessEnv} [env]
 */

/**
 * @param {string} message
 * @param {number} [status]
 */
function httpError(message, status = 500) {
  const err = new Error(message);
  // @ts-expect-error attach status for Express
  err.status = status;
  return err;
}

/**
 * @param {Response} res
 * @param {string} context
 */
async function readGitHubError(res, context) {
  let detail = res.statusText;
  try {
    const body = await res.json();
    if (body?.message) detail = body.message;
  } catch {
    /* ignore */
  }
  return httpError(`GitHub ${context} failed (${res.status}): ${detail}`, res.status >= 400 && res.status < 500 ? res.status : 502);
}

/**
 * @param {GitHubPublishDeps} deps
 * @param {string} path
 * @param {RequestInit} [init]
 */
async function gh(deps, path, init = {}) {
  const fetchImpl = deps.fetchImpl || fetch;
  const base = (deps.apiBase || 'https://api.github.com').replace(/\/$/, '');
  const res = await fetchImpl(`${base}${path}`, {
    ...init,
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${deps.token}`,
      'X-GitHub-Api-Version': '2022-11-28',
      'Content-Type': 'application/json',
      ...(init.headers || {}),
    },
  });
  return res;
}

/**
 * @param {string} repo
 * @returns {{ owner: string, name: string }}
 */
function splitRepo(repo) {
  const [owner, name] = repo.split('/');
  if (!owner || !name) throw httpError(`Invalid repo "${repo}"`, 400);
  return { owner, name };
}

/**
 * @param {GitHubPublishDeps} deps
 * @param {string} owner
 * @param {string} name
 */
async function getDefaultBranch(deps, owner, name) {
  if (deps.defaultBranch) return deps.defaultBranch;
  const res = await gh(deps, `/repos/${owner}/${name}`);
  if (!res.ok) throw await readGitHubError(res, 'get repository');
  const data = await res.json();
  return data.default_branch || 'main';
}

/**
 * @param {GitHubPublishDeps} deps
 * @param {string} owner
 * @param {string} name
 * @param {string} branch
 */
async function getBranchSha(deps, owner, name, branch) {
  const res = await gh(deps, `/repos/${owner}/${name}/git/ref/heads/${encodeURIComponent(branch)}`);
  if (!res.ok) throw await readGitHubError(res, `get ref ${branch}`);
  const data = await res.json();
  const sha = data?.object?.sha;
  if (!sha) throw httpError('Could not resolve base branch SHA', 502);
  return sha;
}

/**
 * @param {GitHubPublishDeps} deps
 * @param {string} owner
 * @param {string} name
 * @param {string} branch
 * @param {string} path
 */
async function getFileSha(deps, owner, name, branch, path) {
  const res = await gh(
    deps,
    `/repos/${owner}/${name}/contents/${path.split('/').map(encodeURIComponent).join('/')}?ref=${encodeURIComponent(branch)}`,
  );
  if (res.status === 404) return null;
  if (!res.ok) throw await readGitHubError(res, 'get file contents');
  const data = await res.json();
  return typeof data.sha === 'string' ? data.sha : null;
}

/**
 * @param {object} input
 * @param {unknown} input.profile
 * @param {string} input.brandId
 * @param {GitHubPublishDeps} deps
 */
export async function publishBusinessProfileToSite({ profile, brandId }, deps) {
  if (!deps.token) throw httpError('GITHUB_TOKEN is not configured', 503);

  const validated = validateBusinessProfile({ .../** @type {object} */ (profile), brandId });
  if (!validated.ok) {
    throw httpError(`Invalid profile: ${validated.errors.join('; ')}`, 400);
  }

  const repoFull = resolveSiteRepo(brandId, deps.env || process.env);
  const { owner, name } = splitRepo(repoFull);
  const baseBranch = await getDefaultBranch(deps, owner, name);
  const baseSha = await getBranchSha(deps, owner, name, baseBranch);

  const draftPublishable = toPublishableProfile(validated.profile);
  // version bump happens after we know PR succeeds — prepare content with +1 preview
  const nextVersion = (draftPublishable.version || 0) + 1;
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const branch = `business-profile/v${nextVersion}-${stamp}`.slice(0, 200);

  const createRef = await gh(deps, `/repos/${owner}/${name}/git/refs`, {
    method: 'POST',
    body: JSON.stringify({
      ref: `refs/heads/${branch}`,
      sha: baseSha,
    }),
  });
  if (!createRef.ok) throw await readGitHubError(createRef, 'create branch');

  const existingSha = await getFileSha(deps, owner, name, branch, BUSINESS_PROFILE_SITE_PATH);

  // Placeholder lastPublish filled after PR create; write file twice would be wasteful —
  // include version/publishedAt now; PR URL patched into localStorage by client from response.
  const now = new Date().toISOString();
  const fileProfile = {
    ...draftPublishable,
    version: nextVersion,
    updatedAt: now,
    publishedAt: now,
    lastPublish: null,
  };

  const content = Buffer.from(`${JSON.stringify(fileProfile, null, 2)}\n`, 'utf8').toString(
    'base64',
  );

  const putRes = await gh(deps, `/repos/${owner}/${name}/contents/${BUSINESS_PROFILE_SITE_PATH}`, {
    method: 'PUT',
    body: JSON.stringify({
      message: `chore: update business profile v${nextVersion}`,
      content,
      branch,
      ...(existingSha ? { sha: existingSha } : {}),
    }),
  });
  if (!putRes.ok) throw await readGitHubError(putRes, 'commit business-profile.json');

  const prRes = await gh(deps, `/repos/${owner}/${name}/pulls`, {
    method: 'POST',
    body: JSON.stringify({
      title: `chore: update business profile v${nextVersion}`,
      head: branch,
      base: baseBranch,
      body: [
        'Automated business-profile publish from the GM Marketing Dashboard.',
        '',
        `- **Brand:** \`${brandId}\``,
        `- **Version:** ${nextVersion}`,
        `- **Path:** \`${BUSINESS_PROFILE_SITE_PATH}\``,
        '',
        'Only permissioned reviews/clients are included. Merge after review; site template wiring is a separate follow-up if not already done.',
      ].join('\n'),
    }),
  });
  if (!prRes.ok) throw await readGitHubError(prRes, 'create pull request');
  const pr = await prRes.json();

  const lastPublish = {
    repo: repoFull,
    branch,
    prUrl: pr.html_url,
    prNumber: pr.number,
  };

  const resultProfile = bumpPublishedProfile(validated.profile, lastPublish);
  // Align version with file written
  resultProfile.version = nextVersion;
  resultProfile.publishedAt = now;
  resultProfile.updatedAt = now;

  // Best-effort: update file on branch to include lastPublish (optional second commit).
  // Skip to keep one commit per publish; client stores lastPublish locally.

  return {
    ok: true,
    repo: repoFull,
    branch,
    baseBranch,
    prUrl: pr.html_url,
    prNumber: pr.number,
    version: nextVersion,
    path: BUSINESS_PROFILE_SITE_PATH,
    profile: { ...resultProfile, lastPublish },
  };
}
