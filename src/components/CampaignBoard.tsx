import { useMemo, useState } from 'react';
import {
  buildUtmUrl,
  campaignsForBrand,
  type CampaignChannel,
} from '../data';
import { useBrandContext } from '../hooks/useBrandContext';

const CHANNEL_LABEL: Record<CampaignChannel, string> = {
  paid_search: 'Paid search',
  paid_social: 'Paid social',
  organic: 'Organic',
};

const COLUMNS: CampaignChannel[] = ['paid_search', 'paid_social', 'organic'];

type CopyState = { id: string; ok: boolean } | null;

export function CampaignBoard() {
  const { brand, brandId } = useBrandContext();
  const items = useMemo(() => campaignsForBrand(brandId), [brandId]);
  const [copyState, setCopyState] = useState<CopyState>(null);

  const copyUrl = async (id: string, full: string) => {
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error('Clipboard unavailable');
      }
      await navigator.clipboard.writeText(full);
      setCopyState({ id, ok: true });
    } catch {
      setCopyState({ id, ok: false });
    }
    window.setTimeout(() => {
      setCopyState((prev) => (prev?.id === id ? null : prev));
    }, 2200);
  };

  return (
    <section className="panel campaigns" aria-labelledby="campaigns-title">
      <header className="panel__header">
        <p className="eyebrow">Campaign board</p>
        <h2 id="campaigns-title">UTM stubs</h2>
        <p className="lede">
          Shared naming across brands. Copy a full URL with UTMs for launch notes.
        </p>
      </header>

      <div className="campaign-board">
        {COLUMNS.map((channel) => {
          const column = items.filter((c) => c.channel === channel);
          return (
            <div key={channel} className="campaign-column">
              <h3>
                {CHANNEL_LABEL[channel]}
                <span className="count">{column.length}</span>
              </h3>
              <ul>
                {column.map((c) => {
                  const full = buildUtmUrl(brand.overview.liveSite, c);
                  const feedback = copyState?.id === c.id ? copyState : null;
                  return (
                    <li key={c.id} className="campaign-card">
                      <p className="campaign-card__name">{c.name}</p>
                      <p className="campaign-card__offer">{c.offer}</p>
                      <dl className="utm-dl">
                        <div>
                          <dt>source</dt>
                          <dd>{c.utmSource}</dd>
                        </div>
                        <div>
                          <dt>medium</dt>
                          <dd>{c.utmMedium}</dd>
                        </div>
                        <div>
                          <dt>campaign</dt>
                          <dd>{c.utmCampaign}</dd>
                        </div>
                        <div>
                          <dt>path</dt>
                          <dd>{c.landingPath}</dd>
                        </div>
                      </dl>
                      <div className="copy-row">
                        <button
                          type="button"
                          className="btn btn--ghost btn--small"
                          onClick={() => void copyUrl(c.id, full)}
                        >
                          Copy UTM URL
                        </button>
                        {feedback ? (
                          <span
                            className={`copy-toast${feedback.ok ? ' is-ok' : ' is-error'}`}
                            role="status"
                            aria-live="polite"
                          >
                            {feedback.ok ? 'Copied ✓' : 'Copy failed'}
                          </span>
                        ) : null}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}
