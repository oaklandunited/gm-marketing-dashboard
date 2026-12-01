import { useMemo } from 'react';
import { claimsForBrand } from '../data';
import { useBrandContext } from '../hooks/useBrandContext';
import { useClaimChecks } from '../hooks/useClaimChecks';

export function ClaimsChecklist() {
  const { brandId } = useBrandContext();
  const items = useMemo(() => claimsForBrand(brandId), [brandId]);
  const { isCleared, toggle, clearedCount, total } = useClaimChecks(items);

  return (
    <section className="panel claims" aria-labelledby="claims-title">
      <header className="panel__header">
        <p className="eyebrow">Claims checklist</p>
        <h2 id="claims-title">Clear before launch</h2>
        <p className="lede">
          Brand-specific proof and compliance items from each creative pack. Checks stay in
          localStorage only.
        </p>
        <div className="stat-row">
          <span>
            <strong>
              {clearedCount}/{total}
            </strong>{' '}
            cleared
          </span>
        </div>
      </header>

      <ul className="claims-list">
        {items.map((item) => {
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
    </section>
  );
}
