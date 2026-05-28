"use client";

import React, { useEffect, useState, useRef, useCallback } from "react";
import { createPortal } from "react-dom";
import { CommentsSection } from "./CommentsSection";
import { X, ChevronDown } from "lucide-react";

interface CommentsModalProps {
  isOpen: boolean;
  onClose: () => void;
  postId: string;
  opGhostId?: string;
}

export function CommentsModal({ isOpen, onClose, postId, opGhostId }: CommentsModalProps) {
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const sheetRef = useRef<HTMLDivElement>(null);
  const startYRef = useRef<number | null>(null);
  const currentYRef = useRef<number>(0);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Animate in/out when isOpen changes
  useEffect(() => {
    if (isOpen) {
      setVisible(true);
      // Lock body scroll
      document.body.style.overflow = "hidden";
      document.body.style.touchAction = "none";
    } else {
      // Animate out first, then hide
      document.body.style.overflow = "";
      document.body.style.touchAction = "";
      const timer = setTimeout(() => setVisible(false), 380);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  // Swipe-to-close gesture on the drag handle
  const onTouchStart = useCallback((e: React.TouchEvent) => {
    startYRef.current = e.touches[0].clientY;
    currentYRef.current = 0;
    if (sheetRef.current) {
      sheetRef.current.style.transition = "none";
    }
  }, []);

  const onTouchMove = useCallback((e: React.TouchEvent) => {
    if (startYRef.current === null) return;
    const delta = e.touches[0].clientY - startYRef.current;
    if (delta < 0) return; // Don't allow dragging up
    currentYRef.current = delta;
    if (sheetRef.current) {
      sheetRef.current.style.transform = `translateY(${delta}px)`;
    }
  }, []);

  const onTouchEnd = useCallback(() => {
    if (sheetRef.current) {
      sheetRef.current.style.transition = "transform 0.38s cubic-bezier(0.32, 0.72, 0, 1)";
      if (currentYRef.current > 120) {
        // Dragged far enough — close
        onClose();
      } else {
        // Snap back
        sheetRef.current.style.transform = "translateY(0%)";
      }
    }
    startYRef.current = null;
    currentYRef.current = 0;
  }, [onClose]);

  if (!mounted || !visible) return null;

  return createPortal(
    <div
      className="comments-sheet-portal"
      aria-modal="true"
      role="dialog"
      aria-label="Comments"
    >
      {/* Dark overlay — click to close */}
      <div
        className={`comments-overlay${isOpen ? " comments-overlay--show" : ""}`}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Bottom Sheet */}
      <div
        ref={sheetRef}
        className={`comments-sheet${isOpen ? " comments-sheet--show" : ""}`}
      >
        {/* Drag Handle */}
        <div
          className="comments-sheet__drag-zone"
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={onTouchEnd}
        >
          <span className="comments-sheet__handle" aria-hidden="true" />
        </div>

        {/* Header */}
        <div className="comments-sheet__header" style={{ justifyContent: "center", position: "relative" }}>
          <h2 className="comments-sheet__title" style={{ letterSpacing: "0.05em", fontSize: "0.95rem" }}>
            Comments
          </h2>
          <button
            className="comments-sheet__close"
            onClick={onClose}
            aria-label="Close comments"
            style={{ position: "absolute", right: "16px" }}
          >
            <X size={18} strokeWidth={2.5} />
          </button>
        </div>

        {/* Scrollable content */}
        <div className="comments-sheet__body">
          <CommentsSection postId={postId} opGhostId={opGhostId} />
        </div>
      </div>
    </div>,
    document.body
  );
}
