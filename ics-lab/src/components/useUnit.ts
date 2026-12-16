import { useEffect, useState } from 'react';
import { loadAllUnits, loadUnit, type Unit } from '../content';

export function useUnit(unitId: string): { unit: Unit | null; loading: boolean; error: string | null } {
  const [unit, setUnit] = useState<Unit | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError(null);
    loadUnit(unitId)
      .then((loaded) => {
        if (!alive) return;
        setUnit(loaded);
        setLoading(false);
      })
      .catch((e: unknown) => {
        if (!alive) return;
        setError(e instanceof Error ? e.message : String(e));
        setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [unitId]);

  return { unit, loading, error };
}

export function useAllUnits(): { units: Unit[]; loading: boolean; error: string | null } {
  const [units, setUnits] = useState<Unit[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    loadAllUnits()
      .then((loaded) => {
        if (!alive) return;
        setUnits(loaded);
        setLoading(false);
      })
      .catch((e: unknown) => {
        if (!alive) return;
        setError(e instanceof Error ? e.message : String(e));
        setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, []);

  return { units, loading, error };
}
