'use client'
import React, { useEffect, useRef, useCallback } from "react";

interface InfiniteScrollProps {
  children?: React.ReactNode;
  next?: () => void;
  hasMore: boolean;
  dataLength: number;
  loader?: React.ReactNode;
  endMessage?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  scrollThreshold?: number;
  rootMargin?: string;
}

const InfiniteScroll: React.FC<InfiniteScrollProps> = ({
  children,
  next,
  hasMore,
  dataLength,
  loader,
  endMessage,
  className,
  style,
  scrollThreshold = 0.1,
  rootMargin = "0px",
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const [showFooterLoader, setShowFooterLoader] = React.useState(false);
  const loadingRef = useRef(false);
  const prevDataLengthRef = useRef<number>(dataLength);

  // Reset loading when data length changes
  useEffect(() => {
    if (dataLength !== prevDataLengthRef.current) {
      loadingRef.current = false;
      prevDataLengthRef.current = dataLength;
    }
  }, [dataLength]);

  const handleObserver = useCallback(
    (entries: IntersectionObserverEntry[]) => {
      const entry = entries[0];
      const container = containerRef.current;

      if (!entry.isIntersecting || !hasMore || loadingRef.current) return;
      if (!container) return;

      const isScrollable =
        container.scrollHeight > container.clientHeight;

      // ✅ allow first fetch even if not scrollable
      if (!isScrollable && dataLength > 0) return;

      setShowFooterLoader(true);
      loadingRef.current = true;
      next?.();
      setTimeout(() => {
        setShowFooterLoader(false);
      }, 2000);
    },
    [next, hasMore, dataLength]
  );

  useEffect(() => {
    const root = containerRef.current;
    const target = sentinelRef.current;
    if (!root || !target) return;

    const observer = new IntersectionObserver(handleObserver, {
      root,
      threshold: scrollThreshold,
      rootMargin,
    });

    observer.observe(target);
    return () => observer.disconnect();
  }, [handleObserver, scrollThreshold, rootMargin]);

  return (
    <div
      ref={containerRef}
      className={className}
      style={{
        overflowY: "auto",
        position: "relative",
        ...style,
      }}
    >
      {children}

      {/* ✅ taller sentinel so it can intersect */}
      <div ref={sentinelRef} style={{ height: 10 }} />

      {showFooterLoader && <div className="footer-loader">{loader}</div>}
      {!hasMore && endMessage}
    </div>
  );
};

export default InfiniteScroll;
