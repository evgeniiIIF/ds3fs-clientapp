import { PaginationResult } from "@core/api";
import { useEffect, useRef, useState, useCallback } from "react";

interface UseInfiniteScrollProps<T> {
  loadMore: (page: number) => Promise<PaginationResult<T>>; 
  threshold?: number; 
  resetTrigger?: any; 
}

export function useInfiniteScroll<T>({
  loadMore,
  threshold = 50,
  resetTrigger,
}: UseInfiniteScrollProps<T>) {
  const [items, setItems] = useState<T[]>([]);
  const [loading, setLoading] = useState(false);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [error, setError] = useState(false);

  const pageRef = useRef(1);
  const totalPagesRef = useRef(Infinity);
  const loadingRef = useRef(false);
  const errorRef = useRef(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const fetchPage = useCallback(async () => {
    if (loadingRef.current || pageRef.current > totalPagesRef.current || errorRef.current) return;

    loadingRef.current = true;
    setLoading(true);
    errorRef.current = false;
    setError(false);

    try {
      const response = await loadMore(pageRef.current);
      const newItems = response.items;

      if (newItems.length) {
        setItems(prev => [...prev, ...newItems]);
      }

      totalPagesRef.current = response.totalPages;
      pageRef.current += 1;
    } catch (e) {
      errorRef.current = true;
      setError(true);
    } finally {
      loadingRef.current = false;
      setLoading(false);
      setIsInitialLoad(false);
    }
  }, [loadMore]);

  const handleScroll = useCallback(() => {
    if (!containerRef.current || loadingRef.current || errorRef.current || pageRef.current > totalPagesRef.current) return;

    const { scrollTop, scrollHeight, clientHeight } = containerRef.current;

    if (scrollHeight - scrollTop - clientHeight <= threshold) {
      fetchPage();
    }
  }, [fetchPage, threshold]);

  const retry = useCallback(() => {
    if (loadingRef.current) return;

    errorRef.current = false;
    setError(false);
    fetchPage();
  }, [fetchPage]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    container.addEventListener("scroll", handleScroll);
    return () => container.removeEventListener("scroll", handleScroll);
  }, [handleScroll]);

  useEffect(() => {
    setItems([]);
    pageRef.current = 1;
    totalPagesRef.current = Infinity;
    setIsInitialLoad(true);
    setError(false);
    errorRef.current = false;

    fetchPage();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetTrigger]);

  return { items, loading, isInitialLoad, hasMore: pageRef.current <= totalPagesRef.current, containerRef, error, retry };
}
