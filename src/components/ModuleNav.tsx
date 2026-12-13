import type { ModuleId } from '../data';
import { useBrandContext } from '../hooks/useBrandContext';

const MODULES: { id: ModuleId; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'creatives', label: 'Creatives' },
  { id: 'campaigns', label: 'Campaigns' },
  { id: 'claims', label: 'Claims' },
  { id: 'profile', label: 'Profile' },
];

export function ModuleNav() {
  const { module, setModule } = useBrandContext();

  return (
    <nav className="module-nav" aria-label="Dashboard modules">
      {MODULES.map((m) => (
        <button
          key={m.id}
          type="button"
          className={`module-nav__btn${module === m.id ? ' is-active' : ''}`}
          aria-current={module === m.id ? 'page' : undefined}
          onClick={() => setModule(m.id)}
        >
          {m.label}
        </button>
      ))}
    </nav>
  );
}
