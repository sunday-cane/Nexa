"use client";

import { useVirtualizer } from "@tanstack/react-virtual";
import { useRef, type ReactNode } from "react";

interface VirtualFeedProps {
  count: number;
  estimateSize?: number;
  renderItem: (index: number) => ReactNode;
}

export function VirtualFeed({ count, estimateSize = 220, renderItem }: VirtualFeedProps) {
  const parentRef = useRef<HTMLDivElement>(null);

  // eslint-disable-next-line react-hooks/incompatible-library
  const virtualizer = useVirtualizer({
    count,
    getScrollElement: () => parentRef.current,
    estimateSize: () => estimateSize,
    overscan: 4,
  });

  if (count === 0) return null;

  return (
    <div
      ref={parentRef}
      className="virtual-feed-scroll"
      style={{ maxHeight: "min(70vh, 900px)", overflow: "auto" }}
    >
      <div
        style={{
          height: `${virtualizer.getTotalSize()}px`,
          width: "100%",
          position: "relative",
        }}
      >
        {virtualizer.getVirtualItems().map((item) => (
          <div
            key={item.key}
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "100%",
              transform: `translateY(${item.start}px)`,
            }}
          >
            <div style={{ paddingBottom: 10 }}>{renderItem(item.index)}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
