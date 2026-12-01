import { useMemo, useState } from 'react';
import { claimsForBrand } from '../data';
import { useBrandContext } from '../hooks/useBrandContext';
import { useClaimChecks } from '../hooks/useClaimChecks';

export function ClaimsChecklist() {
  const { brandId } = useBrandContext();
  const items = useMemo(() => claimsForBrand(brandId), [brandId]);
  const { isCleared, toggle, clearedCount, total } = useClaimChecks(items);
  const [remainingOnly, setRemainingOnly] = useState(false);

  const progress = total === 0 ? 0 : Math.round((clearedCount / total) * 100);
  const visible = remainingOnly ? items.filter((item) => !isCleared(item)) : items;

  return (
    <section className="panel claims" aria-labelledby="claims-title">
      <header className="panel__header">
        <p className="eyebrow">Claims checklist</p>
        <h2 id="claims-title">Clear before launch</h2>
        <p className="lede">
          Brand-specific proof and compliance items from each creative pack. Checks stay in
          localStorage only.
        </p>
        <div className="claims-progress" aria-label="Claims progress">
          <div className="stat-row claims-progress__meta">
            <span>
              <strong>
                {clearedCount}/{total}
              </strong>{' '}
              cleared
            </span>
            <span className="claims-progress__pct">{progress}%</span>
          </div>
          <div
            className="progress-bar"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
            aria-label={`${clearedCount} of ${total} claims cleared`}
          >
            <span className="progress-bar__fill" style={{ width: `${progress}%` }} />
          </div>
          <label className="toggle-remaining">
            <input
              type="checkbox"
              checked={remainingOnly}
              onChange={(e) => setRemainingOnly(e.target.checked)}
            />
            Show remaining only
          </label>
        </div>
      </header>

      {visible.length === 0 ? (
        <p className="empty-state">
          {remainingOnly ? 'All claims cleared for this brand.' : 'No claims seeded for this brand.'}
        </p>
      ) : (
        <ul className="claims-list">
          {visible.map((item) => {
            const checked = isCleared(item);
            return (
              <li key={item.id} className={`claim-row${checked ? ' is-cleared' : ''}`}>
                <label>
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggle(item.id)}
                  />
                  <span className="claim-row__text">
                    <strong>{item.claim}</strong>
                    <span className="meta">{item.why}</span>
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
