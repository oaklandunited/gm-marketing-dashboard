import { useCallback, useState } from 'react';
import type { ClaimItem } from '../data';

const STORAGE_KEY = 'gmd-claim-checks';

type CheckMap = Record<string, boolean>;

function loadMap(): CheckMap {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as CheckMap;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function saveMap(map: CheckMap) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
  } catch {
    /* ignore */
  }
}

export function useClaimChecks(items: ClaimItem[]) {
  const [map, setMap] = useState<CheckMap>(() => loadMap());

  const isCleared = useCallback(
    (item: ClaimItem) => (item.id in map ? map[item.id] : item.cleared),
    [map],
  );

  const toggle = useCallback((id: string) => {
    setMap((prev) => {
      const current = id in prev ? prev[id] : false;
      const next = { ...prev, [id]: !current };
      saveMap(next);
      return next;
    });
  }, []);

  const clearedCount = items.filter((i) => isCleared(i)).length;

  return { isCleared, toggle, clearedCount, total: items.length };
}
