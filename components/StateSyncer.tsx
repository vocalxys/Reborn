'use client';

import { useEffect } from 'react';
import { useStore } from '@/lib/store';

export function StateSyncer() {
  const { fetchState } = useStore();

  useEffect(() => {
    // Initial fetch
    fetchState();

    // Poll every 3 seconds to keep state fresh
    const interval = setInterval(() => {
      fetchState();
    }, 3000);

    return () => clearInterval(interval);
  }, [fetchState]);

  return null;
}
