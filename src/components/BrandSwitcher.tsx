import { useCallback, useRef, type CSSProperties, type KeyboardEvent } from 'react';
import type { BrandId } from '../data';
import { useBrandContext } from '../hooks/useBrandContext';

export function BrandSwitcher() {
  const { brandId, setBrandId, allBrands } = useBrandContext();
  const chipRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const selectAt = useCallback(
    (index: number) => {
      const next = allBrands[index];
      if (!next) return;
      setBrandId(next.id);
      chipRefs.current[index]?.focus();
    },
    [allBrands, setBrandId],
  );

  const onChipKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    const delta = event.key === 'ArrowRight' ? 1 : -1;
    const next = (index + delta + allBrands.length) % allBrands.length;
    selectAt(next);
  };

  const onSelectChange = (id: string) => {
    if (allBrands.some((b) => b.id === id)) {
      setBrandId(id as BrandId);
    }
  };

  return (
    <div className="brand-switcher-wrap">
      <label className="brand-select-label" htmlFor="brand-select">
        Brand
      </label>
      <select
        id="brand-select"
        className="brand-select"
        value={brandId}
        aria-label="Select brand"
        onChange={(e) => onSelectChange(e.target.value)}
      >
        {allBrands.map((b) => (
          <option key={b.id} value={b.id}>
            {b.shortName} — {b.name}
          </option>
        ))}
      </select>

      <div
        className="brand-switcher"
        role="tablist"
        aria-label="Brand switcher"
        onKeyDown={(e) => {
          if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
          const current = allBrands.findIndex((b) => b.id === brandId);
          if (current < 0) return;
          e.preventDefault();
          const delta = e.key === 'ArrowRight' ? 1 : -1;
          selectAt((current + delta + allBrands.length) % allBrands.length);
        }}
      >
        {allBrands.map((b, index) => {
          const selected = brandId === b.id;
          return (
            <button
              key={b.id}
              ref={(el) => {
                chipRefs.current[index] = el;
              }}
              type="button"
              role="tab"
              aria-selected={selected}
              tabIndex={selected ? 0 : -1}
              className={`brand-chip${selected ? ' is-active' : ''}`}
              onClick={() => setBrandId(b.id)}
              onKeyDown={(e) => onChipKeyDown(e, index)}
              title={b.name}
              style={
                {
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
    </div>
  );
}
