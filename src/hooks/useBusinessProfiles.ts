import { useCallback, useEffect, useRef, useState } from 'react';
import type { BrandId } from '../data';
import { seedProfileFor } from '../data/businessProfiles';
import type { BusinessProfile, LastPublish } from '../lib/businessProfile';

const STORAGE_PREFIX = 'gmd-business-profile:';
const LEGACY_MAP_KEY = 'gmd-business-profiles';
const SECRET_KEY = 'gmd-publish-secret';

function brandKey(brandId: BrandId): string {
  return `${STORAGE_PREFIX}${brandId}`;
}

function migrateLegacyIfNeeded(brandId: BrandId): BusinessProfile | null {
  try {
    const raw = localStorage.getItem(LEGACY_MAP_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<Record<BrandId, BusinessProfile>>;
    const legacy = parsed?.[brandId];
    if (!legacy || typeof legacy !== 'object') return null;
    localStorage.setItem(brandKey(brandId), JSON.stringify(legacy));
    return legacy;
  } catch {
    return null;
  }
}

function loadBrand(brandId: BrandId): BusinessProfile | null {
  try {
    const raw = localStorage.getItem(brandKey(brandId));
    if (raw) {
      const parsed = JSON.parse(raw) as BusinessProfile;
      return parsed && typeof parsed === 'object' ? parsed : null;
    }
    return migrateLegacyIfNeeded(brandId);
  } catch {
    return null;
  }
}

function persistBrand(brandId: BrandId, profile: BusinessProfile): boolean {
  try {
    localStorage.setItem(brandKey(brandId), JSON.stringify(profile));
    return true;
  } catch {
    return false;
  }
}

export function loadPublishSecret(): string {
  try {
    return sessionStorage.getItem(SECRET_KEY) ?? '';
  } catch {
    return '';
  }
}

export function savePublishSecret(secret: string) {
  try {
    if (secret) sessionStorage.setItem(SECRET_KEY, secret);
    else sessionStorage.removeItem(SECRET_KEY);
  } catch {
    /* ignore */
  }
}

export function useBusinessProfiles(brandId: BrandId) {
  const [profile, setProfileState] = useState<BusinessProfile>(
    () => loadBrand(brandId) ?? seedProfileFor(brandId),
  );
  const [dirty, setDirty] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const revisionRef = useRef(0);
  const publishedRevisionRef = useRef<number | null>(null);

  useEffect(() => {
    setProfileState(loadBrand(brandId) ?? seedProfileFor(brandId));
    setDirty(false);
    setSaveError(null);
    revisionRef.current = 0;
    publishedRevisionRef.current = null;
  }, [brandId]);

  const setProfile = useCallback(
    (next: BusinessProfile | ((prev: BusinessProfile) => BusinessProfile)) => {
      setProfileState((current) => {
        const resolved = typeof next === 'function' ? next(current) : next;
        const updated: BusinessProfile = {
          ...resolved,
          brandId,
          updatedAt: new Date().toISOString(),
        };
        revisionRef.current += 1;
        const ok = persistBrand(brandId, updated);
        if (!ok) {
          setSaveError('Could not save draft to browser storage (quota or privacy mode).');
        } else {
          setSaveError(null);
        }
        return updated;
      });
      setDirty(true);
    },
    [brandId],
  );

  const saveDraft = useCallback((): boolean => {
    const updated: BusinessProfile = {
      ...profile,
      brandId,
      updatedAt: new Date().toISOString(),
    };
    const ok = persistBrand(brandId, updated);
    if (!ok) {
      setSaveError('Could not save draft to browser storage (quota or privacy mode).');
      return false;
    }
    setProfileState(updated);
    setDirty(false);
    setSaveError(null);
    return true;
  }, [brandId, profile]);

  const resetToSeed = useCallback(() => {
    const seeded = seedProfileFor(brandId);
    const ok = persistBrand(brandId, seeded);
    if (!ok) {
      setSaveError('Could not reset draft in browser storage.');
      return false;
    }
    setProfileState(seeded);
    setDirty(false);
    setSaveError(null);
    revisionRef.current += 1;
    return true;
  }, [brandId]);

  const beginPublish = useCallback(() => {
    publishedRevisionRef.current = revisionRef.current;
  }, []);

  const applyPublished = useCallback(
    (published: BusinessProfile) => {
      const submittedAt = publishedRevisionRef.current;
      const newerEdits =
        submittedAt != null && revisionRef.current !== submittedAt;

      if (newerEdits) {
        setProfileState((current) => {
          const merged: BusinessProfile = {
            ...current,
            version: published.version,
            publishedAt: published.publishedAt,
            lastPublish: published.lastPublish
              ? ({ ...published.lastPublish } as LastPublish)
              : null,
          };
          persistBrand(brandId, merged);
          return merged;
        });
        setDirty(true);
        return;
      }

      const ok = persistBrand(brandId, published);
      if (!ok) {
        setSaveError('Published, but could not update local draft storage.');
        return;
      }
      setProfileState(published);
      setDirty(false);
      setSaveError(null);
    },
    [brandId],
  );

  return {
    profile,
    setProfile,
    saveDraft,
    resetToSeed,
    beginPublish,
    applyPublished,
    dirty,
    saveError,
    setSaveError,
  };
}
