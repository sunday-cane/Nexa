import React from "react";

export function PostSkeleton() {
  return (
    <div className="w-full bg-black border border-neutral-900 rounded-lg p-4 animate-pulse">
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 bg-neutral-900 rounded-sm" />
        <div className="flex-1 space-y-2">
          <div className="h-3 bg-neutral-900 rounded w-1/3" />
          <div className="h-2 bg-neutral-900 rounded w-1/4 opacity-50" />
        </div>
      </div>
      
      {/* Body */}
      <div className="space-y-3 mb-4">
        <div className="h-3 bg-neutral-900 rounded w-full" />
        <div className="h-3 bg-neutral-900 rounded w-5/6" />
        <div className="h-3 bg-neutral-900 rounded w-4/6" />
      </div>
      
      {/* Media placeholder (optional) */}
      <div className="w-full h-40 bg-neutral-900/50 rounded-md mb-4" />
      
      {/* Footer / Actions */}
      <div className="flex gap-4 border-t border-neutral-900 pt-4">
        <div className="h-4 bg-neutral-900 rounded w-12" />
        <div className="h-4 bg-neutral-900 rounded w-12" />
        <div className="h-4 bg-neutral-900 rounded w-12" />
      </div>
    </div>
  );
}

export function ProfileSkeleton() {
  return (
    <div className="w-full bg-black animate-pulse flex flex-col items-center py-8">
      <div className="w-24 h-24 bg-neutral-900 rounded-sm mb-4" />
      <div className="h-4 bg-neutral-900 rounded w-32 mb-2" />
      <div className="h-3 bg-neutral-900 rounded w-48 opacity-50" />
    </div>
  );
}
