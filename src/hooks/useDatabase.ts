import { useEffect, useState } from 'react';

import { getDatabase } from '../services/dbService';

export function useDatabase() {
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function initialize() {
      try {
        await getDatabase();
        setIsReady(true);
      } catch (dbError) {
        setError(dbError instanceof Error ? dbError.message : 'DATABASE_INIT_ERROR');
      }
    }

    void initialize();
  }, []);

  return {
    isReady,
    error,
  };
}
