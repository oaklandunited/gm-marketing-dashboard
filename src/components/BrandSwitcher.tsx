import type { CSSProperties } from 'react';
import { useBrandContext } from '../hooks/useBrandContext';

export function BrandSwitcher() {
  const { brandId, setBrandId, allBrands } = useBrandContext();

  return (
    <div className="brand-switcher" role="tablist" aria-label="Brand switcher">
      {allBrands.map((b) => (
        <button
          key={b.id}
          type="button"
          role="tab"
          aria-selected={brandId === b.id}
          className={`brand-chip${brandId === b.id ? ' is-active' : ''}`}
          onClick={() => setBrandId(b.id)}
          style={
            {
              '--chip-accent': b.theme.accent,
              '--chip-primary': b.theme.primary,
              '--chip-ink': b.theme.ink,
              '--chip-surface': b.theme.surface,
            } as CSSProperties
          }
        >
          <span className="brand-chip__short">{b.shortName}</span>
          <span className="brand-chip__name">{b.name}</span>
        </button>
      ))}
    </div>
  );
}
