import { useMemo, useState, type FormEvent } from 'react';
import { useBrandContext } from '../hooks/useBrandContext';
import {
  loadPublishSecret,
  savePublishSecret,
  useBusinessProfiles,
} from '../hooks/useBusinessProfiles';
import {
  newItemId,
  validateBusinessProfile,
  type AwardItem,
  type ClientItem,
  type ReviewItem,
} from '../lib/businessProfile';

type PublishState =
  | { status: 'idle' }
  | { status: 'publishing' }
  | { status: 'success'; prUrl: string; version: number }
  | { status: 'error'; message: string };

export function BusinessProfileEditor() {
  const { brand, brandId } = useBrandContext();
  const {
    profile,
    setProfile,
    saveDraft,
    resetToSeed,
    beginPublish,
    applyPublished,
    dirty,
    saveError,
    setSaveError,
  } = useBusinessProfiles(brandId);
  const [secret, setSecret] = useState(() => loadPublishSecret());
  const [publishState, setPublishState] = useState<PublishState>({ status: 'idle' });
  const publishing = publishState.status === 'publishing';

  const validation = useMemo(() => validateBusinessProfile(profile), [profile]);
  const unpermissionedReviews = profile.reviews.filter((r) => !r.permissionGranted).length;
  const unpermissionedClients = profile.clients.filter((c) => !c.permissionGranted).length;

  function updateField<K extends keyof typeof profile>(key: K, value: (typeof profile)[K]) {
    setProfile({ ...profile, [key]: value });
  }

  function updateAddress(key: keyof typeof profile.streetAddress, value: string) {
    setProfile({
      ...profile,
      streetAddress: { ...profile.streetAddress, [key]: value },
    });
  }

  async function onPublish(e: FormEvent) {
    e.preventDefault();
    if (publishing) return;
    savePublishSecret(secret);
    if (!secret.trim()) {
      setPublishState({
        status: 'error',
        message: 'Publish secret is required (must match DASHBOARD_PUBLISH_SECRET).',
      });
      return;
    }
    if (!validation.ok) {
      setPublishState({ status: 'error', message: validation.errors.join('; ') });
      return;
    }
    beginPublish();
    setPublishState({ status: 'publishing' });
    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'X-Publish-Secret': secret.trim(),
      };
      const res = await fetch('/api/business-profile/publish', {
        method: 'POST',
        headers,
        body: JSON.stringify({ brandId, profile: validation.profile }),
      });
      const body = (await res.json().catch(() => ({}))) as {
        error?: string;
        prUrl?: string;
        version?: number;
        profile?: typeof profile;
      };
      if (!res.ok) {
        throw new Error(body.error || `Publish failed (${res.status})`);
      }
      if (body.profile) applyPublished(body.profile);
      setPublishState({
        status: 'success',
        prUrl: body.prUrl || '',
        version: body.version || validation.profile.version + 1,
      });
    } catch (err) {
      setPublishState({
        status: 'error',
        message: err instanceof Error ? err.message : 'Publish failed',
      });
    }
  }

  return (
    <section className="panel profile-editor" aria-labelledby="profile-title">
      <header className="panel__header">
        <p className="eyebrow">Business profile</p>
        <h2 id="profile-title">Shared facts for {brand.name}</h2>
        <p className="lede">
          Edit NAP, GBP, awards, permissioned reviews, and client names once. Publish opens a PR
          that updates <code>data/business-profile.json</code> on the brand site repo so values can
          render in HTML and JSON-LD (no client-side fetch for SEO).
        </p>
        {dirty ? <p className="profile-banner profile-banner--warn">Unsaved draft changes</p> : null}
        {saveError ? (
          <p className="profile-banner profile-banner--err" role="alert">
            {saveError}
          </p>
        ) : null}
        {profile.lastPublish?.prUrl ? (
          <p className="meta">
            Last publish:{' '}
            <a href={profile.lastPublish.prUrl} target="_blank" rel="noreferrer">
              PR #{profile.lastPublish.prNumber}
            </a>{' '}
            · v{profile.version}
          </p>
        ) : (
          <p className="meta">Not published from this browser yet · draft v{profile.version}</p>
        )}
      </header>

      <form className="profile-form" onSubmit={onPublish}>
        <fieldset className="profile-fieldset">
          <legend>Identity &amp; NAP</legend>
          <label className="field">
            <span>Legal name</span>
            <input
              value={profile.legalName}
              onChange={(e) => updateField('legalName', e.target.value)}
              required
              autoComplete="organization"
            />
          </label>
          <div className="field-grid">
            <label className="field field--wide">
              <span>Street</span>
              <input
                value={profile.streetAddress.street}
                onChange={(e) => updateAddress('street', e.target.value)}
                placeholder="e.g. 700 S Rosemary Ave"
              />
            </label>
            <label className="field">
              <span>City</span>
              <input
                value={profile.streetAddress.city}
                onChange={(e) => updateAddress('city', e.target.value)}
              />
            </label>
            <label className="field">
              <span>Region / state</span>
              <input
                value={profile.streetAddress.region}
                onChange={(e) => updateAddress('region', e.target.value)}
              />
            </label>
            <label className="field">
              <span>Postal code</span>
              <input
                value={profile.streetAddress.postalCode}
                onChange={(e) => updateAddress('postalCode', e.target.value)}
              />
            </label>
            <label className="field">
              <span>Country</span>
              <input
                value={profile.streetAddress.country}
                onChange={(e) => updateAddress('country', e.target.value)}
              />
            </label>
          </div>
          <label className="field">
            <span>Service area</span>
            <textarea
              rows={2}
              value={profile.serviceArea}
              onChange={(e) => updateField('serviceArea', e.target.value)}
            />
          </label>
          <div className="field-grid">
            <label className="field">
              <span>Phone</span>
              <input
                value={profile.phone}
                onChange={(e) => updateField('phone', e.target.value)}
                autoComplete="tel"
              />
            </label>
            <label className="field">
              <span>Email</span>
              <input
                type="email"
                value={profile.email}
                onChange={(e) => updateField('email', e.target.value)}
                autoComplete="email"
              />
            </label>
          </div>
          <label className="field">
            <span>Google Business Profile URL</span>
            <input
              type="url"
              value={profile.googleBusinessProfileUrl}
              onChange={(e) => updateField('googleBusinessProfileUrl', e.target.value)}
              placeholder="https://maps.google.com/..."
            />
          </label>
        </fieldset>

        <fieldset className="profile-fieldset">
          <legend>Awards / press</legend>
          {profile.awards.length === 0 ? (
            <p className="empty-state">No awards yet.</p>
          ) : (
            <ul className="profile-list">
              {profile.awards.map((award, index) => (
                <li key={award.id} className="profile-list__item">
                  <label className="field">
                    <span>Title</span>
                    <input
                      value={award.title}
                      onChange={(e) => {
                        const awards = profile.awards.map((a, i) =>
                          i === index ? { ...a, title: e.target.value } : a,
                        );
                        updateField('awards', awards);
                      }}
                    />
                  </label>
                  <div className="field-grid">
                    <label className="field">
                      <span>Issuer</span>
                      <input
                        value={award.issuer ?? ''}
                        onChange={(e) => {
                          const awards = profile.awards.map((a, i) =>
                            i === index ? { ...a, issuer: e.target.value } : a,
                          );
                          updateField('awards', awards);
                        }}
                      />
                    </label>
                    <label className="field">
                      <span>URL</span>
                      <input
                        value={award.url ?? ''}
                        onChange={(e) => {
                          const awards = profile.awards.map((a, i) =>
                            i === index ? { ...a, url: e.target.value } : a,
                          );
                          updateField('awards', awards);
                        }}
                      />
                    </label>
                    <label className="field">
                      <span>Date</span>
                      <input
                        value={award.date ?? ''}
                        onChange={(e) => {
                          const awards = profile.awards.map((a, i) =>
                            i === index ? { ...a, date: e.target.value } : a,
                          );
                          updateField('awards', awards);
                        }}
                      />
                    </label>
                  </div>
                  <button
                    type="button"
                    className="btn btn--ghost"
                    onClick={() =>
                      updateField(
                        'awards',
                        profile.awards.filter((_, i) => i !== index),
                      )
                    }
                  >
                    Remove award
                  </button>
                </li>
              ))}
            </ul>
          )}
          <button
            type="button"
            className="btn btn--secondary"
            onClick={() => {
              const next: AwardItem = {
                id: newItemId(),
                title: '',
                issuer: '',
                url: '',
                date: '',
              };
              updateField('awards', [...profile.awards, next]);
            }}
          >
            Add award
          </button>
        </fieldset>

        <fieldset className="profile-fieldset">
          <legend>Reviews / testimonials</legend>
          <p className="meta">
            Only rows with permission checked are written to the site JSON for schema/HTML.
            {unpermissionedReviews
              ? ` ${unpermissionedReviews} draft row(s) will stay dashboard-only.`
              : null}
          </p>
          {profile.reviews.length === 0 ? (
            <p className="empty-state">No reviews yet.</p>
          ) : (
            <ul className="profile-list">
              {profile.reviews.map((review, index) => (
                <li key={review.id} className="profile-list__item">
                  <label className="field">
                    <span>Quote</span>
                    <textarea
                      rows={3}
                      value={review.quote}
                      onChange={(e) => {
                        const reviews = profile.reviews.map((r, i) =>
                          i === index ? { ...r, quote: e.target.value } : r,
                        );
                        updateField('reviews', reviews);
                      }}
                    />
                  </label>
                  <div className="field-grid">
                    <label className="field">
                      <span>Author</span>
                      <input
                        value={review.author}
                        onChange={(e) => {
                          const reviews = profile.reviews.map((r, i) =>
                            i === index ? { ...r, author: e.target.value } : r,
                          );
                          updateField('reviews', reviews);
                        }}
                      />
                    </label>
                    <label className="field">
                      <span>Source</span>
                      <input
                        value={review.source}
                        onChange={(e) => {
                          const reviews = profile.reviews.map((r, i) =>
                            i === index ? { ...r, source: e.target.value } : r,
                          );
                          updateField('reviews', reviews);
                        }}
                        placeholder="Google, Clutch, client email…"
                      />
                    </label>
                  </div>
                  <label className="toggle-remaining">
                    <input
                      type="checkbox"
                      checked={review.permissionGranted}
                      onChange={(e) => {
                        const reviews = profile.reviews.map((r, i) =>
                          i === index ? { ...r, permissionGranted: e.target.checked } : r,
                        );
                        updateField('reviews', reviews);
                      }}
                    />
                    Permission to publish on site / schema
                  </label>
                  <button
                    type="button"
                    className="btn btn--ghost"
                    onClick={() =>
                      updateField(
                        'reviews',
                        profile.reviews.filter((_, i) => i !== index),
                      )
                    }
                  >
                    Remove review
                  </button>
                </li>
              ))}
            </ul>
          )}
          <button
            type="button"
            className="btn btn--secondary"
            onClick={() => {
              const next: ReviewItem = {
                id: newItemId(),
                quote: '',
                author: '',
                source: '',
                permissionGranted: false,
              };
              updateField('reviews', [...profile.reviews, next]);
            }}
          >
            Add review
          </button>
        </fieldset>

        <fieldset className="profile-fieldset">
          <legend>Publishable client names</legend>
          <p className="meta">
            Naming permission required before city pages / case proof can show the name.
            {unpermissionedClients
              ? ` ${unpermissionedClients} name(s) held back from site publish.`
              : null}
          </p>
          {profile.clients.length === 0 ? (
            <p className="empty-state">No clients listed yet.</p>
          ) : (
            <ul className="profile-list">
              {profile.clients.map((client, index) => (
                <li key={client.id} className="profile-list__item">
                  <div className="field-grid">
                    <label className="field">
                      <span>Client name</span>
                      <input
                        value={client.name}
                        onChange={(e) => {
                          const clients = profile.clients.map((c, i) =>
                            i === index ? { ...c, name: e.target.value } : c,
                          );
                          updateField('clients', clients);
                        }}
                      />
                    </label>
                    <label className="field">
                      <span>URL (optional)</span>
                      <input
                        value={client.url ?? ''}
                        onChange={(e) => {
                          const clients = profile.clients.map((c, i) =>
                            i === index ? { ...c, url: e.target.value } : c,
                          );
                          updateField('clients', clients);
                        }}
                      />
                    </label>
                  </div>
                  <label className="toggle-remaining">
                    <input
                      type="checkbox"
                      checked={client.permissionGranted}
                      onChange={(e) => {
                        const clients = profile.clients.map((c, i) =>
                          i === index ? { ...c, permissionGranted: e.target.checked } : c,
                        );
                        updateField('clients', clients);
                      }}
                    />
                    Permission to name publicly
                  </label>
                  <button
                    type="button"
                    className="btn btn--ghost"
                    onClick={() =>
                      updateField(
                        'clients',
                        profile.clients.filter((_, i) => i !== index),
                      )
                    }
                  >
                    Remove client
                  </button>
                </li>
              ))}
            </ul>
          )}
          <button
            type="button"
            className="btn btn--secondary"
            onClick={() => {
              const next: ClientItem = {
                id: newItemId(),
                name: '',
                url: '',
                permissionGranted: false,
              };
              updateField('clients', [...profile.clients, next]);
            }}
          >
            Add client
          </button>
        </fieldset>

        <fieldset className="profile-fieldset">
          <legend>Publish</legend>
          <label className="field">
            <span>Publish secret (session only — must match DASHBOARD_PUBLISH_SECRET)</span>
            <input
              type="password"
              value={secret}
              onChange={(e) => setSecret(e.target.value)}
              autoComplete="off"
              required
              disabled={publishing}
            />
          </label>
          {!validation.ok ? (
            <ul className="profile-errors" aria-live="polite">
              {validation.errors.map((err) => (
                <li key={err}>{err}</li>
              ))}
            </ul>
          ) : null}
          {publishState.status === 'success' ? (
            <p className="profile-banner profile-banner--ok">
              Opened site PR v{publishState.version}:{' '}
              <a href={publishState.prUrl} target="_blank" rel="noreferrer">
                {publishState.prUrl}
              </a>
            </p>
          ) : null}
          {publishState.status === 'error' ? (
            <p className="profile-banner profile-banner--err" role="alert">
              {publishState.message}
            </p>
          ) : null}
          <div className="profile-actions">
            <button
              type="button"
              className="btn btn--secondary"
              disabled={publishing}
              onClick={() => {
                const ok = saveDraft();
                if (ok) {
                  setSaveError(null);
                  if (publishState.status !== 'publishing') {
                    setPublishState({ status: 'idle' });
                  }
                }
              }}
            >
              Save draft
            </button>
            <button
              type="button"
              className="btn btn--ghost"
              disabled={publishing}
              onClick={() => {
                if (resetToSeed()) {
                  setPublishState({ status: 'idle' });
                }
              }}
            >
              Reset to seed
            </button>
            <button
              type="submit"
              className="btn btn--primary"
              disabled={!validation.ok || publishing || !secret.trim()}
            >
              {publishing ? 'Publishing…' : 'Publish to site'}
            </button>
          </div>
        </fieldset>
      </form>
    </section>
  );
}
