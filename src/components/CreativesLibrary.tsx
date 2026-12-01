import { useMemo, useState } from 'react';
import { creativesForBrand, type CreativeChannel, type CreativeStatus } from '../data';
import { useBrandContext } from '../hooks/useBrandContext';
import { useCreativeStatus } from '../hooks/useCreativeStatus';

const CHANNELS: { id: CreativeChannel | 'all'; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'paid_search', label: 'Paid search' },
  { id: 'paid_social', label: 'Paid social' },
  { id: 'organic', label: 'Organic' },
];

const STATUS_LABEL: Record<CreativeStatus, string> = {
  draft: 'Draft',
  approved: 'Approved',
  live: 'Live',
};

export function CreativesLibrary() {
  const { brandId } = useBrandContext();
  const items = useMemo(() => creativesForBrand(brandId), [brandId]);
  const { getStatus, setStatus, counts } = useCreativeStatus(items);
  const [channel, setChannel] = useState<CreativeChannel | 'all'>('all');

  const filtered = items.filter((i) => channel === 'all' || i.channel === channel);

  return (
    <section className="panel creatives" aria-labelledby="creatives-title">
      <header className="panel__header">
        <p className="eyebrow">Creatives library</p>
        <h2 id="creatives-title">Seeded packs</h2>
        <p className="lede">
          Status lives in this browser only (localStorage). Cycle draft → approved → live before
          launch.
        </p>
        <div className="stat-row" aria-label="Status counts">
          <span>
            <strong>{counts.draft}</strong> draft
          </span>
          <span>
            <strong>{counts.approved}</strong> approved
          </span>
          <span>
            <strong>{counts.live}</strong> live
          </span>
        </div>
      </header>

      <div className="filter-row" role="tablist" aria-label="Creative channel">
        {CHANNELS.map((c) => (
          <button
            key={c.id}
            type="button"
            role="tab"
            aria-selected={channel === c.id}
            className={`filter-chip${channel === c.id ? ' is-active' : ''}`}
            onClick={() => setChannel(c.id)}
          >
            {c.label}
          </button>
        ))}
      </div>

      <ul className="creative-list">
        {filtered.map((item) => {
          const status = getStatus(item);
          return (
            <li key={item.id} className={`creative-card status-${status}`}>
              <div className="creative-card__top">
                <span className="channel-tag">{item.channel.replace('_', ' ')}</span>
                <span className="group-tag">{item.group}</span>
              </div>
              <h3>{item.title}</h3>
              <pre className="creative-body">{item.body}</pre>
              {item.notes ? <p className="meta">{item.notes}</p> : null}
              <div className="status-controls" role="group" aria-label={`Status for ${item.title}`}>
                {(['draft', 'approved', 'live'] as CreativeStatus[]).map((s) => (
                  <button
                    key={s}
                    type="button"
                    className={`status-btn${status === s ? ' is-active' : ''}`}
                    aria-pressed={status === s}
                    onClick={() => setStatus(item.id, s)}
                  >
                    {STATUS_LABEL[s]}
                  </button>
                ))}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
