"use client";

import { useEffect, useState, useRef } from "react";
import type { Pulse } from "@/lib/types";
import { Heart, MessageCircle, Share2, X, Send } from "lucide-react";

interface PulseStoriesProps {
  pulses: Pulse[];
  onClose: () => void;
}

export function PulseStories({ pulses, onClose }: PulseStoriesProps) {
  const [index, setIndex] = useState(0);
  const pulse = pulses[index];
  const videoRef = useRef<HTMLVideoElement>(null);
  
  // Swipe detection
  const touchStartY = useRef(0);
  const touchEndY = useRef(0);

  // Auto-advance logic
  useEffect(() => {
    if (!pulse) return;
    
    const isVideo = pulse.mediaUrl?.match(/\.(mp4|webm|mov)/i);
    let timer: NodeJS.Timeout;

    if (!isVideo) {
      // 5 seconds for images
      timer = setTimeout(() => {
        if (index < pulses.length - 1) {
          setIndex(index + 1);
        } else {
          onClose(); // Close if it's the last one
        }
      }, 5000);
    }

    return () => clearTimeout(timer);
  }, [index, pulse, pulses.length, onClose]);

  const handleVideoEnd = () => {
    if (index < pulses.length - 1) {
      setIndex(index + 1);
    } else {
      onClose();
    }
  };

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowDown" || e.key === "ArrowRight") setIndex((i) => Math.min(i + 1, pulses.length - 1));
      if (e.key === "ArrowUp" || e.key === "ArrowLeft") setIndex((i) => Math.max(i - 1, 0));
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, pulses.length]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = () => {
    const diff = touchStartY.current - touchEndY.current;
    if (diff > 50) {
      // Swipe up
      setIndex((i) => Math.min(i + 1, pulses.length - 1));
    } else if (diff < -50) {
      // Swipe down
      setIndex((i) => Math.max(i - 1, 0));
    }
  };

  const handleWheel = (e: React.WheelEvent) => {
    if (e.deltaY > 50) setIndex((i) => Math.min(i + 1, pulses.length - 1));
    if (e.deltaY < -50) setIndex((i) => Math.max(i - 1, 0));
  };

  if (!pulse) return null;

  return (
    <div 
      className="fixed inset-0 z-[9999] bg-black text-white flex justify-center items-center overflow-hidden"
      role="dialog" 
      aria-label="Pulse stories"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onWheel={handleWheel}
    >
      {/* Background Blur matching TikTok Web */}
      {pulse.mediaUrl && (
        <div 
          className="absolute inset-0 opacity-40 blur-2xl scale-110 pointer-events-none bg-cover bg-center"
          style={{ backgroundImage: `url(${pulse.mediaUrl})` }}
        />
      )}

      {/* Main Content Container (Phone Ratio) */}
      <div className="relative w-full h-[100dvh] md:h-[90vh] md:w-[400px] md:rounded-2xl bg-black overflow-hidden shadow-2xl flex flex-col">
        
        {/* Progress Bar (TikTok Stories style) */}
        <div className="absolute top-0 left-0 right-0 z-50 flex gap-1 p-2">
          {pulses.map((_, i) => (
            <div key={i} className="h-1 flex-1 bg-white/30 rounded-full overflow-hidden">
              <div 
                className="h-full bg-white transition-all duration-300"
                style={{ width: i < index ? "100%" : i === index ? "100%" : "0%" }}
              />
            </div>
          ))}
        </div>

        {/* Header */}
        <div className="absolute top-4 left-4 right-4 z-40 flex justify-between items-center drop-shadow-md pt-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-green-400 to-emerald-600 flex items-center justify-center font-bold text-xs text-white">
              {pulse.id.slice(0,2).toUpperCase()}
            </div>
            <span className="font-semibold text-sm">@{pulse.id.slice(0,8)}</span>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors">
            <X size={24} />
          </button>
        </div>

        {/* Media Layer */}
        <div className="flex-1 w-full bg-black flex items-center justify-center relative">
          {pulse.mediaUrl && pulse.mediaUrl.match(/\.(mp4|webm|mov)/i) ? (
            <video 
              ref={videoRef}
              src={pulse.mediaUrl} 
              autoPlay 
              playsInline
              onEnded={handleVideoEnd}
              className="w-full h-full object-cover" 
            />
          ) : pulse.mediaUrl ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img 
              src={pulse.mediaUrl} 
              alt="" 
              className="w-full h-full object-cover" 
            />
          ) : (
            <div className="p-8 text-center bg-zinc-900 w-full h-full flex flex-col items-center justify-center">
              <span className="text-xl font-bold">{pulse.title}</span>
              <p className="mt-4 text-white/70">{pulse.description}</p>
            </div>
          )}
          
          {/* Bottom Gradient for Text Readability */}
          <div className="absolute bottom-0 left-0 right-0 h-1/3 bg-gradient-to-t from-black/80 to-transparent pointer-events-none" />
        </div>

        {/* Right Action Bar (TikTok Style) */}
        <div className="absolute bottom-24 right-4 z-40 flex flex-col items-center gap-4">
          <div className="flex flex-col items-center">
            <button className="w-12 h-12 rounded-full bg-black/20 backdrop-blur-md flex items-center justify-center text-white hover:text-red-500 transition-colors">
              <Heart size={28} fill="transparent" />
            </button>
            <span className="text-xs font-semibold mt-1 drop-shadow-md">0</span>
          </div>
          
          <div className="flex flex-col items-center">
            <button className="w-12 h-12 rounded-full bg-black/20 backdrop-blur-md flex items-center justify-center text-white transition-colors">
              <MessageCircle size={28} fill="transparent" />
            </button>
            <span className="text-xs font-semibold mt-1 drop-shadow-md">0</span>
          </div>

          <div className="flex flex-col items-center">
            <button className="w-12 h-12 rounded-full bg-black/20 backdrop-blur-md flex items-center justify-center text-white transition-colors">
              <Share2 size={28} />
            </button>
            <span className="text-xs font-semibold mt-1 drop-shadow-md">Share</span>
          </div>
        </div>

        {/* Bottom Info HUD */}
        <div className="absolute bottom-[80px] left-4 right-20 z-40">
          <h2 className="text-base font-bold text-white mb-1 drop-shadow-md">
            {pulse.title}
          </h2>
          <p className="text-sm text-white/90 drop-shadow-md line-clamp-2">
            {pulse.description}
          </p>
        </div>

        {/* Reply / Comment Input (TikTok Style) */}
        <div className="h-[72px] bg-black/40 backdrop-blur-lg border-t border-white/10 px-4 py-3 flex items-center gap-3 z-50">
          <input 
            type="text" 
            placeholder="Add comment..." 
            className="flex-1 bg-white/10 border border-white/10 rounded-full h-10 px-4 text-sm text-white placeholder-white/50 focus:outline-none focus:border-white/30 transition-colors"
          />
          <button className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white hover:bg-white/20 transition-colors">
            <Send size={18} />
          </button>
        </div>

      </div>
    </div>
  );
}
