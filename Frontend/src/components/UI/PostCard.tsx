import { HeartIcon, ShareIcon, PhoneIcon } from "@heroicons/react/20/solid";
import { ChatBubbleLeftEllipsisIcon } from "@heroicons/react/24/solid";
import { LucideEllipsis } from "lucide-react";
import React, { useState } from "react";

export interface PostComment {
  id?: string | number;
  author: string;
  text: string;
  avatarUrl?: string;
}

interface PostCardProps {
  storeName: string;
  avatarUrl: string;
  caption: string;
  imageUrl: string;
  comments?: PostComment[];
  onLike?: () => void;
  onComment?: () => void;
  onShare?: () => void;
  onMenuClick?: () => void;
}

export const PostCard: React.FC<PostCardProps> = ({
  storeName,
  avatarUrl,
  caption,
  imageUrl,
  comments = [],
  onLike,
  onComment,
  onShare,
  onMenuClick,
}) => {
  const [liked, setLiked] = useState(false);

  const handleLike = () => {
    setLiked((prev) => !prev);
    onLike?.();
  };

  const firstComment = comments.length > 0 ? comments[0] : null;

  return (
    <article className="w-full max-w-full bg-white rounded-3xl p-3 sm:p-4 border border-accent">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <img
            src={avatarUrl}
            alt={storeName}
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full object-cover shrink-0 border border-neutral-200 cursor-pointer"
          />
          <h3 className="font-serif font-bold text-neutral-900 text-base sm:text-lg truncate cursor-pointer">
            {storeName}
          </h3>
        </div>

        <button
            type="button"
            onClick={onMenuClick}
            aria-label="More options"
            className="p-1.5 rounded-full text-neutral-700 hover:bg-neutral-100 transition-colors cursor-pointer"
            >
            <LucideEllipsis size={25} className="text-text" />
        </button>
      </div>

      {/* Caption */}
      {caption && (
        <p className="mt-2 mb-2.5 text-sm text-neutral-800 leading-snug">
          {caption}
        </p>
      )}

      {/* Image + Floating Bottom-Left Action Cutout */}
      <div className="relative w-full aspect-[4/3] sm:aspect-square rounded-[24px] overflow-hidden bg-neutral-100">
        <img
          src={imageUrl}
          alt={caption || storeName}
          className="w-full h-full object-cover"
        />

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

          {/* Like */}
          <button
            type="button"
            onClick={handleLike}
            aria-label="Like post"
            className={`transition-transform active:scale-90 cursor-pointer ${
              liked ? "text-rose-500" : "text-neutral-700 hover:text-neutral-950"
            }`}
          >
            <HeartIcon width={24} className="text-text"/>
          </button>

          {/* Comment */}
          <button
            type="button"
            onClick={onComment}
            aria-label="Comment on post"
            className="text-neutral-700 hover:text-neutral-950 transition-transform active:scale-90 cursor-pointer"
          >
            <ChatBubbleLeftEllipsisIcon width={24} height={24} className="text-text"/>
          </button>

          {/* Share */}
          <button
            type="button"
            onClick={onShare}
            aria-label="Share post"
            className="text-neutral-700 hover:text-neutral-950 transition-transform active:scale-90 cursor-pointer"
          >
            <ShareIcon width={24} className="text-text"/>
          </button>
        </div>
      </div>

      {/* First Comment Section (only shown if comments exist) */}
      {firstComment && (
        <div className="mt-3 pt-2.5 border-t border-neutral-100 space-y-1.5 px-1">
          <div className="flex items-start gap-2.5">
            {firstComment.avatarUrl ? (
              <img
                src={firstComment.avatarUrl}
                alt={firstComment.author}
                className="w-6 h-6 rounded-full object-cover shrink-0 mt-0.5 border border-neutral-200"
              />
            ) : (
              <div className="w-6 h-6 rounded-full bg-neutral-200 text-neutral-600 text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5">
                {firstComment.author.charAt(0).toUpperCase()}
              </div>
            )}

            <p className="text-sm text-neutral-700 leading-snug break-words">
              <span className="font-semibold text-neutral-900 mr-1.5">
                {firstComment.author}
              </span>
              {firstComment.text}
            </p>
          </div>

          {comments.length > 1 && (
            <button
              type="button"
              onClick={onComment}
              className="text-xs font-medium text-neutral-500 hover:text-neutral-800 transition-colors cursor-pointer pl-8.5"
            >
              View all {comments.length} comments
            </button>
          )}
        </div>
      )}
    </article>
  );
};