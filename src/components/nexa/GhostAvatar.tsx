import React, { useMemo } from "react";

interface GhostAvatarProps {
  ghostId: string;
  size?: number;
  className?: string;
}

export function GhostAvatar({ ghostId, size = 40, className = "" }: GhostAvatarProps) {
  // Generate a deterministic abstract identicon based on the ghostId string
  const svgData = useMemo(() => {
    let hash = 0;
    for (let i = 0; i < ghostId.length; i++) {
      hash = ghostId.charCodeAt(i) + ((hash << 5) - hash);
    }
    
    // Generate 4 shapes based on the hash
    const shapes = [];
    for (let i = 0; i < 4; i++) {
      const cx = 10 + Math.abs((hash >> (i * 2)) % 80);
      const cy = 10 + Math.abs((hash >> (i * 3)) % 80);
      const r = 5 + Math.abs((hash >> (i * 4)) % 25);
      shapes.push(<circle key={i} cx={cx} cy={cy} r={r} fill="#FFFFFF" fillOpacity={0.2 + (i * 0.1)} />);
    }
    
    return shapes;
  }, [ghostId]);

  return (
    <div 
      className={`relative rounded-sm overflow-hidden bg-black border border-white/30 flex items-center justify-center ${className}`}
      style={{ width: size, height: size, minWidth: size }}
      title={ghostId}
    >
      <svg width={size} height={size} viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
        <rect width="100" height="100" fill="#050505" />
        {svgData}
      </svg>
      {/* Glitch Overlay effect */}
      <div className="absolute inset-0 mix-blend-overlay opacity-30 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0IiBoZWlnaHQ9IjQiPgo8cmVjdCB3aWR0aD0iNCIgaGVpZ2h0PSI0IiBmaWxsPSIjZmZmIiBmaWxsLW9wYWNpdHk9IjAuMDUiLz4KPC9zdmc+')] pointer-events-none" />
    </div>
  );
}
