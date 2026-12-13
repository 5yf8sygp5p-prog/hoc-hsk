import { useEffect, useMemo, useState } from 'react';

import {
  getMonthKey,
  isFirestoreConfigured,
  subscribeLeaderboard,
} from './firestoreService';

const HERO_NAMES = {
  swordsman: 'Blossom',
  archer: 'Bubbles',
  mage: 'Bliss',
  monk: 'Buttercup',
};

/**
 * Real-time monthly leaderboard. Falls back to the sample list when Firebase is not configured.
 * Returns { players, isLive, error, loading, monthKey }.
 */
export default function useLeaderboard(sample = []) {
  const configured = isFirestoreConfigured();
  const [live, setLive] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(configured);
  const monthKey = getMonthKey();

  useEffect(() => {
    if (!configured) return undefined;
    setLoading(true);
    const off = subscribeLeaderboard(
      (rows) => {
        setLive(rows);
        setError(null);
        setLoading(false);
      },
      (err) => {
        setError(err);
        setLoading(false);
      },
      monthKey
    );
    return off;
  }, [configured, monthKey]);

  const players = useMemo(() => {
    if (!configured || error || live === null) return sample;
    return live.map((p, idx) => ({
      rank: idx + 1,
      name: p.nickname,
      className: HERO_NAMES[p.heroId] || 'Blossom',
      classId: p.heroId,
      wins: p.wins,
      matches: p.matches,
      score: p.elo,
    }));
  }, [configured, error, live, sample]);

  return {
    players,
    isLive: configured && !error && live !== null,
    isEmptyLive: configured && !error && live !== null && live.length === 0,
    loading,
    error,
    monthKey,
  };
}
