import { useCallback, useEffect, useState } from 'react';
import type { BrandId } from '../data';
import { seedProfileFor } from '../data/businessProfiles';
import type { BusinessProfile } from '../lib/businessProfile';

const STORAGE_KEY = 'gmd-business-profiles';
const SECRET_KEY = 'gmd-publish-secret';

type ProfileMap = Partial<Record<BrandId, BusinessProfile>>;

function loadMap(): ProfileMap {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as ProfileMap;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function saveMap(map: ProfileMap) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
  } catch {
    /* ignore quota */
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
  const [map, setMap] = useState<ProfileMap>(() => loadMap());
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    setMap(loadMap());
    setDirty(false);
  }, []);

  const profile: BusinessProfile = map[brandId] ?? seedProfileFor(brandId);

  const setProfile = useCallback(
    (next: BusinessProfile | ((prev: BusinessProfile) => BusinessProfile)) => {
      setMap((prev) => {
        const current = prev[brandId] ?? seedProfileFor(brandId);
        const resolved = typeof next === 'function' ? next(current) : next;
        const updated: BusinessProfile = {
          ...resolved,
          brandId,
          updatedAt: new Date().toISOString(),
        };
        const nextMap = { ...prev, [brandId]: updated };
        saveMap(nextMap);
        return nextMap;
      });
      setDirty(true);
    },
    [brandId],
  );

  const saveDraft = useCallback(() => {
    setMap((prev) => {
      const current = prev[brandId] ?? seedProfileFor(brandId);
      const nextMap = {
        ...prev,
        [brandId]: { ...current, updatedAt: new Date().toISOString() },
      };
      saveMap(nextMap);
      return nextMap;
    });
    setDirty(false);
  }, [brandId]);

  const resetToSeed = useCallback(() => {
    setMap((prev) => {
      const nextMap = { ...prev, [brandId]: seedProfileFor(brandId) };
      saveMap(nextMap);
      return nextMap;
    });
    setDirty(false);
  }, [brandId]);

  const applyPublished = useCallback(
    (published: BusinessProfile) => {
      setMap((prev) => {
        const nextMap = { ...prev, [brandId]: published };
        saveMap(nextMap);
        return nextMap;
      });
      setDirty(false);
    },
    [brandId],
  );

  return {
    profile,
    setProfile,
    saveDraft,
    resetToSeed,
    applyPublished,
    dirty,
    setDirty,
  };
}
