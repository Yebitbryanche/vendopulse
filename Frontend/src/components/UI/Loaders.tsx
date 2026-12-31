import React from "react";

interface PostCardSkeletonProps {
  /** Optional: set to false if you want to hide the comment skeleton */
  showComment?: boolean;
}

export const PostCardSkeleton = ({
  showComment = true,
}:PostCardSkeletonProps) => {
  return (
    <article
      aria-busy="true"
      aria-label="Loading post"
      className="w-full max-w-md mx-auto bg-white rounded-3xl p-3 sm:p-4 shadow-sm border border-neutral-100"
    >
      {/* Header Skeleton */}
      <div className="flex items-center justify-between gap-3 animate-pulse">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          {/* Avatar */}
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-neutral-200 shrink-0" />
          {/* Store Name */}
          <div className="h-4 sm:h-5 w-32 sm:w-40 rounded-md bg-neutral-200" />
        </div>

        {/* Menu Dots */}
        <div className="flex items-center gap-1 pr-1.5">
          <div className="w-1 h-1 rounded-full bg-neutral-200" />
          <div className="w-1 h-1 rounded-full bg-neutral-200" />
          <div className="w-1 h-1 rounded-full bg-neutral-200" />
        </div>
      </div>

      {/* Caption Skeleton */}
      <div className="mt-2.5 mb-2.5 animate-pulse">
        <div className="h-3.5 w-2/5 rounded bg-neutral-200" />
      </div>

      {/* Image + Floating Bottom-Left Action Cutout */}
      <div className="relative w-full aspect-[4/3] sm:aspect-square rounded-[24px] overflow-hidden bg-neutral-200 animate-pulse">
        {/* White notched action bar */}
        <div className="absolute bottom-0 left-0 flex items-center gap-5 sm:gap-7 bg-white pt-3 pb-2.5 pl-4 pr-6 rounded-tr-[28px]">
          {/* Inverted corner curve - Top */}
          <svg
            className="pointer-events-none absolute -top-5 left-0 w-5 h-5 text-white"
            viewBox="0 0 20 20"
            fill="none"
          >
            <path d="M0 0V20H20C8.954 20 0 11.046 0 0Z" fill="currentColor" />
          </svg>

          {/* Inverted corner curve - Right */}
          <svg
            className="pointer-events-none absolute bottom-0 -right-5 w-5 h-5 text-white"
            viewBox="0 0 20 20"
            fill="none"
          >
            <path d="M0 0V20H20C8.954 20 0 11.046 0 0Z" fill="currentColor" />
          </svg>

          {/* Like / Comment / Share icon placeholders */}
          <div className="w-5 h-5 rounded-full bg-neutral-200" />
          <div className="w-5 h-5 rounded-md bg-neutral-200" />
          <div className="w-5 h-5 rounded-full bg-neutral-200" />
        </div>
      </div>

      {/* First Comment Skeleton */}
      {showComment && (
        <div className="mt-3 pt-2.5 border-t border-neutral-100 px-1 animate-pulse">
          <div className="flex items-start gap-2.5">
            {/* Commenter avatar */}
            <div className="w-6 h-6 rounded-full bg-neutral-200 shrink-0 mt-0.5" />
            {/* Comment author + text */}
            <div className="flex-1 space-y-1.5 pt-1">
              <div className="h-3 w-4/5 rounded bg-neutral-200" />
              <div className="h-3 w-1/2 rounded bg-neutral-200" />
            </div>
          </div>
        </div>
      )}
    </article>
  );
};