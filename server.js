import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { publishBusinessProfileToSite } from './lib/githubPublish.mjs';
import { BUSINESS_PROFILE_BRAND_IDS, resolveSiteRepo } from './lib/businessProfile.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;
const distDir = path.join(__dirname, 'dist');

app.use(express.json({ limit: '1mb' }));

function requirePublishSecret(req, res, next) {
  const expected = process.env.DASHBOARD_PUBLISH_SECRET;
  if (!expected) {
    res.status(503).json({
      error:
        'DASHBOARD_PUBLISH_SECRET is not configured. Set it in SiteGround Node.js env before publishing.',
    });
    return;
  }
  const provided = req.get('X-Publish-Secret') || '';
  if (provided !== expected) {
    res.status(401).json({ error: 'Invalid or missing X-Publish-Secret' });
    return;
  }
  next();
}

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    githubConfigured: Boolean(process.env.GITHUB_TOKEN),
    publishSecretConfigured: Boolean(process.env.DASHBOARD_PUBLISH_SECRET),
    publishReady: Boolean(process.env.GITHUB_TOKEN && process.env.DASHBOARD_PUBLISH_SECRET),
  });
});

app.get('/api/business-profile/targets', (_req, res) => {
  const targets = Object.fromEntries(
    BUSINESS_PROFILE_BRAND_IDS.map((id) => [id, resolveSiteRepo(id, process.env)]),
  );
  res.json({
    targets,
    defaultBranch: process.env.GITHUB_DEFAULT_BRANCH || 'main',
    path: 'data/business-profile.json',
  });
});

app.post('/api/business-profile/publish', requirePublishSecret, async (req, res) => {
  try {
    const { brandId, profile } = req.body || {};
    if (!brandId || !BUSINESS_PROFILE_BRAND_IDS.includes(brandId)) {
      res.status(400).json({ error: 'brandId is required and must be a known brand' });
      return;
    }
    if (!process.env.GITHUB_TOKEN) {
      res.status(503).json({
        error:
          'GITHUB_TOKEN is not configured. Set it in SiteGround Node.js env (never commit the token).',
      });
      return;
    }

    const result = await publishBusinessProfileToSite(
      { brandId, profile },
      {
        token: process.env.GITHUB_TOKEN,
        defaultBranch: process.env.GITHUB_DEFAULT_BRANCH || undefined,
        env: process.env,
      },
    );
    res.json(result);
  } catch (err) {
    const status = err?.status && Number.isInteger(err.status) ? err.status : 500;
    const message = err instanceof Error ? err.message : 'Publish failed';
    console.error('[business-profile/publish]', message);
    res.status(status).json({ error: message });
  }
});

app.use(express.static(distDir));

app.get('*', (_req, res) => {
  res.sendFile(path.join(distDir, 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Marketing dashboard listening on 0.0.0.0:${PORT}`);
});
