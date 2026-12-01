import type { CSSProperties } from 'react';
import { useBrandContext } from '../hooks/useBrandContext';

export function BrandSwitcher() {
  const { brandId, setBrandId, allBrands } = useBrandContext();

  return (
    <div className="brand-switcher" role="tablist" aria-label="Brand switcher">
      {allBrands.map((b) => {
        const selected = brandId === b.id;
        return (
          <button
            key={b.id}
            type="button"
            role="tab"
            aria-selected={selected}
            className={`brand-chip${selected ? ' is-active' : ''}`}
            onClick={() => setBrandId(b.id)}
            title={b.name}
            style={
              {
                /* Accent only — rail/text colors are fixed chrome, not brand theme */
                '--chip-accent': b.theme.accent,
              } as CSSProperties
            }
          >
            <span className="brand-chip__short">{b.shortName}</span>
            <span className="brand-chip__name">{b.name}</span>
          </button>
        );
      })}
    </div>
  );
}
