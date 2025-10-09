import { useCallback, useRef } from "react";

export const useScrollToBottom = (callback: () => void) => {
  const observerRef = useRef<IntersectionObserver>();

  const bottomRef = useCallback((node: HTMLElement | null) => {
    if (observerRef.current) observerRef.current.disconnect();
    
    observerRef.current = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        callback();
      }
    });
    
    if (node) observerRef.current.observe(node);
  }, [callback]);

  return bottomRef;
};