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

const MODULES: ModuleId[] = ['overview', 'creatives', 'campaigns', 'claims', 'profile'];

/** Short aliases for shareable URLs (?brand=tpb). */
const BRAND_ALIASES: Record<string, BrandId> = {
  gsd: 'grand-strand-digital',
  'grand-strand-digital': 'grand-strand-digital',
  capitol: 'capitol-codesign',
  'capitol-codesign': 'capitol-codesign',
  wpb: 'web-palm-beaches',
  'web-palm-beaches': 'web-palm-beaches',
  tpb: 'tech-palm-beaches',
  'tech-palm-beaches': 'tech-palm-beaches',
};

const BRAND_SHORT: Record<BrandId, string> = {
  'grand-strand-digital': 'gsd',
  'capitol-codesign': 'capitol',
  'web-palm-beaches': 'wpb',
  'tech-palm-beaches': 'tpb',
};

interface BrandContextValue {
  brand: Brand;
  brandId: BrandId;
  setBrandId: (id: BrandId) => void;
  module: ModuleId;
  setModule: (id: ModuleId) => void;
  allBrands: Brand[];
}

const BrandContext = createContext<BrandContextValue | null>(null);

function isModule(value: string | null | undefined): value is ModuleId {
  return !!value && MODULES.includes(value as ModuleId);
}

function parseBrandParam(value: string | null | undefined): BrandId | null {
  if (!value) return null;
  return BRAND_ALIASES[value.toLowerCase()] ?? null;
}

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
    const stored = localStorage.getItem(MODULE_KEY);
    if (isModule(stored)) return stored;
  } catch {
    /* ignore */
  }
  return 'overview';
}

function readUrlSelection(): { brandId: BrandId | null; module: ModuleId | null } {
  try {
    const params = new URLSearchParams(window.location.search);
    return {
      brandId: parseBrandParam(params.get('brand')),
      module: isModule(params.get('module')) ? (params.get('module') as ModuleId) : null,
    };
  } catch {
    return { brandId: null, module: null };
  }
}

function initialBrand(): BrandId {
  return readUrlSelection().brandId ?? readStoredBrand();
}

function initialModule(): ModuleId {
  return readUrlSelection().module ?? readStoredModule();
}

function writeUrl(brandId: BrandId, module: ModuleId, mode: 'push' | 'replace') {
  const url = new URL(window.location.href);
  url.searchParams.set('brand', BRAND_SHORT[brandId]);
  url.searchParams.set('module', module);
  const next = `${url.pathname}${url.search}${url.hash}`;
  if (mode === 'replace') {
    window.history.replaceState({ brandId, module }, '', next);
  } else {
    window.history.pushState({ brandId, module }, '', next);
  }
}

function persist(brandId: BrandId, module: ModuleId) {
  try {
    localStorage.setItem(BRAND_KEY, brandId);
    localStorage.setItem(MODULE_KEY, module);
  } catch {
    /* ignore */
  }
}

export function BrandProvider({ children }: { children: ReactNode }) {
  const [brandId, setBrandIdState] = useState<BrandId>(initialBrand);
  const [module, setModuleState] = useState<ModuleId>(initialModule);

  // Seed URL from current selection when params are missing (localStorage fallback).
  useEffect(() => {
    const fromUrl = readUrlSelection();
    if (!fromUrl.brandId || !fromUrl.module) {
      writeUrl(initialBrand(), initialModule(), 'replace');
    }
  }, []);

  useEffect(() => {
    const onPopState = () => {
      const fromUrl = readUrlSelection();
      const nextBrand = fromUrl.brandId ?? readStoredBrand();
      const nextModule = fromUrl.module ?? readStoredModule();
      setBrandIdState(nextBrand);
      setModuleState(nextModule);
      persist(nextBrand, nextModule);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const setBrandId = useCallback(
    (id: BrandId) => {
      setBrandIdState(id);
      persist(id, module);
      writeUrl(id, module, 'push');
    },
    [module],
  );

  const setModule = useCallback(
    (id: ModuleId) => {
      setModuleState(id);
      persist(brandId, id);
      writeUrl(brandId, id, 'push');
    },
    [brandId],
  );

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
