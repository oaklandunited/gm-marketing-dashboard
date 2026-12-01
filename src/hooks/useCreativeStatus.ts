import { useCallback, useEffect, useState } from 'react';
import type { CreativeItem, CreativeStatus } from '../data';

const STORAGE_KEY = 'gmd-creative-status';

type StatusMap = Record<string, CreativeStatus>;

function loadMap(): StatusMap {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as StatusMap;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function saveMap(map: StatusMap) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
  } catch {
    /* ignore quota */
  }
}

export function useCreativeStatus(items: CreativeItem[]) {
  const [map, setMap] = useState<StatusMap>(() => loadMap());

  useEffect(() => {
    setMap(loadMap());
  }, []);

  const getStatus = useCallback(
    (item: CreativeItem): CreativeStatus => map[item.id] ?? item.defaultStatus,
    [map],
  );

  const setStatus = useCallback((id: string, status: CreativeStatus) => {
    setMap((prev) => {
      const next = { ...prev, [id]: status };
      saveMap(next);
      return next;
    });
  }, []);

  const cycleStatus = useCallback(
    (item: CreativeItem) => {
      const order: CreativeStatus[] = ['draft', 'approved', 'live'];
      const current = getStatus(item);
      const next = order[(order.indexOf(current) + 1) % order.length];
      setStatus(item.id, next);
    },
    [getStatus, setStatus],
  );

  const counts = items.reduce(
    (acc, item) => {
      const s = getStatus(item);
      acc[s] += 1;
      return acc;
    },
    { draft: 0, approved: 0, live: 0 } as Record<CreativeStatus, number>,
  );

  return { getStatus, setStatus, cycleStatus, counts };
}
