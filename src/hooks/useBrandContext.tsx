import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { brands, getBrand, type Brand, type BrandId, type ModuleId } from '../data';

const BRAND_KEY = 'gmd-active-brand';
const MODULE_KEY = 'gmd-active-module';

interface BrandContextValue {
  brand: Brand;
  brandId: BrandId;
  setBrandId: (id: BrandId) => void;
  module: ModuleId;
  setModule: (id: ModuleId) => void;
  allBrands: Brand[];
}

const BrandContext = createContext<BrandContextValue | null>(null);

function readStoredBrand(): BrandId {
  try {
    const stored = localStorage.getItem(BRAND_KEY) as BrandId | null;
    if (stored && brands.some((b) => b.id === stored)) return stored;
  } catch {
    /* ignore */
  }
  return 'grand-strand-digital';
}

function readStoredModule(): ModuleId {
  try {
    const stored = localStorage.getItem(MODULE_KEY) as ModuleId | null;
    if (
      stored &&
      ['overview', 'creatives', 'campaigns', 'claims'].includes(stored)
    ) {
      return stored;
    }
  } catch {
    /* ignore */
  }
  return 'overview';
}

export function BrandProvider({ children }: { children: ReactNode }) {
  const [brandId, setBrandIdState] = useState<BrandId>(readStoredBrand);
  const [module, setModuleState] = useState<ModuleId>(readStoredModule);

  const setBrandId = useCallback((id: BrandId) => {
    setBrandIdState(id);
    try {
      localStorage.setItem(BRAND_KEY, id);
    } catch {
      /* ignore */
    }
  }, []);

  const setModule = useCallback((id: ModuleId) => {
    setModuleState(id);
    try {
      localStorage.setItem(MODULE_KEY, id);
    } catch {
      /* ignore */
    }
  }, []);

  const brand = useMemo(() => getBrand(brandId), [brandId]);

  useEffect(() => {
    const t = brand.theme;
    const root = document.documentElement;
    root.style.setProperty('--brand-bg', t.bg);
    root.style.setProperty('--brand-surface', t.surface);
    root.style.setProperty('--brand-surface-alt', t.surfaceAlt);
    root.style.setProperty('--brand-ink', t.ink);
    root.style.setProperty('--brand-muted', t.muted);
    root.style.setProperty('--brand-primary', t.primary);
    root.style.setProperty('--brand-secondary', t.secondary);
    root.style.setProperty('--brand-accent', t.accent);
    root.style.setProperty('--brand-accent-alt', t.accentAlt);
    root.style.setProperty('--brand-border', t.border);
    root.style.setProperty('--brand-font-display', t.fontDisplay);
    root.style.setProperty('--brand-font-body', t.fontBody);
    root.style.setProperty('--brand-font-mono', t.fontMono ?? t.fontBody);
    root.style.setProperty('--brand-radius', t.radius);
    root.style.setProperty('--brand-pattern', t.pattern);
    document.body.dataset.brand = brand.id;
  }, [brand]);

  const value = useMemo(
    () => ({
      brand,
      brandId,
      setBrandId,
      module,
      setModule,
      allBrands: brands,
    }),
    [brand, brandId, setBrandId, module, setModule],
  );

  return <BrandContext.Provider value={value}>{children}</BrandContext.Provider>;
}

export function useBrandContext(): BrandContextValue {
  const ctx = useContext(BrandContext);
  if (!ctx) throw new Error('useBrandContext must be used within BrandProvider');
  return ctx;
}
