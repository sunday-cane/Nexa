"use client";

import { useEffect, useState } from "react";
import type { Pulse } from "@/lib/types";

interface PulseStoriesProps {
  pulses: Pulse[];
  onClose: () => void;
}

export function PulseStories({ pulses, onClose }: PulseStoriesProps) {
  const [index, setIndex] = useState(0);
  const pulse = pulses[index];

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") setIndex((i) => Math.min(i + 1, pulses.length - 1));
      if (e.key === "ArrowLeft") setIndex((i) => Math.max(i - 1, 0));
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, pulses.length]);

  if (!pulse) return null;

  const progress = pulses.length > 1 ? ((index + 1) / pulses.length) * 100 : 100;

  return (
    <div className="pulse-stories-overlay" role="dialog" aria-label="Pulse stories">
      <div className="pulse-stories-progress">
        <div style={{ width: `${progress}%` }} />
      </div>
      <button type="button" className="pulse-stories-close" onClick={onClose} aria-label="Close">
        ×
      </button>
      <div className="pulse-stories-card">
        <p className="muted small">{pulse.id}</p>
        {pulse.mediaUrl && pulse.mediaUrl.match(/\.(mp4|webm|mov)/i) ? (
          <video src={pulse.mediaUrl} controls autoPlay className="pulse-stories-media" />
        ) : pulse.mediaUrl ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img src={pulse.mediaUrl} alt="" className="pulse-stories-media" />
        ) : null}
        <h2>{pulse.title}</h2>
        <p>{pulse.description}</p>
        <p className="muted small pulse-stories-hint">
          Arrow keys · Esc to close · Expires in 24h
        </p>
      </div>
      <button
        type="button"
        className="pulse-stories-nav pulse-stories-nav-prev"
        aria-label="Previous"
        disabled={index === 0}
        onClick={() => setIndex((i) => Math.max(0, i - 1))}
      />
      <button
        type="button"
        className="pulse-stories-nav pulse-stories-nav-next"
        aria-label="Next"
        disabled={index >= pulses.length - 1}
        onClick={() => setIndex((i) => Math.min(pulses.length - 1, i + 1))}
      />
    </div>
  );
}
