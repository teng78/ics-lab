import { useEffect, useState } from 'react';
import { loadAllPapers, loadPaper } from '../content/papers';
import type { Paper } from '../content/types';

export function usePapers(): { papers: Paper[]; loading: boolean; error: string | null } {
  const [papers, setPapers] = useState<Paper[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    loadAllPapers()
      .then((loaded) => {
        if (!alive) return;
        setPapers(loaded);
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

  return { papers, loading, error };
}

export function usePaper(paperId: string): { paper: Paper | null; loading: boolean; error: string | null } {
  const [paper, setPaper] = useState<Paper | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError(null);
    loadPaper(paperId)
      .then((loaded) => {
        if (!alive) return;
        setPaper(loaded);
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
  }, [paperId]);

  return { paper, loading, error };
}
