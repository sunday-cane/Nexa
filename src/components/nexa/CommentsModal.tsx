"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { CommentsSection } from "./CommentsSection";
import { X } from "lucide-react";

interface CommentsModalProps {
  isOpen: boolean;
  onClose: () => void;
  postId: string;
  opGhostId?: string;
}

export function CommentsModal({ isOpen, onClose, postId, opGhostId }: CommentsModalProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  // Lazy loading pattern: Modal returns null if not open, preventing CommentsSection from fetching data
  if (!mounted || !isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-[999] flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-sm transition-opacity">
      {/* Click outside overlay to close */}
      <div className="absolute inset-0" onClick={onClose} />
      
      {/* Modal Container: Pure Black & White */}
      <div 
        className="relative w-full max-w-2xl bg-black border border-white shadow-2xl rounded-lg flex flex-col overflow-hidden transform transition-all duration-300" 
        style={{ maxHeight: '85vh', animation: 'modalSlideUp 0.3s ease-out' }}
      >
        <style>{`
          @keyframes modalSlideUp {
            from { opacity: 0; transform: translateY(20px) scale(0.98); }
            to { opacity: 1; transform: translateY(0) scale(1); }
          }
        `}</style>

        {/* Modal Header */}
        <div className="flex items-center justify-between p-4 border-b border-white/20 bg-black">
          <h2 className="text-white font-mono font-bold tracking-widest text-sm uppercase">Secure Thread</h2>
          <button 
            onClick={onClose}
            className="text-neutral-500 hover:text-white transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Inject High-Performance Component */}
        <div className="flex-1 overflow-hidden">
          <CommentsSection postId={postId} opGhostId={opGhostId} />
        </div>
      </div>
    </div>,
    document.body
  );
}
