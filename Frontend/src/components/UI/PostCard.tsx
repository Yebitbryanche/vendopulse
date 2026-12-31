import {
  HeartIcon,
  ShareIcon,
  PlayIcon,
  SpeakerWaveIcon,
  SpeakerXMarkIcon,
} from "@heroicons/react/20/solid";
import { ChatBubbleLeftEllipsisIcon } from "@heroicons/react/24/solid";
import { LucideEllipsis } from "lucide-react";
import React, { useRef, useState } from "react";

const R2_BASE_URL = "https://pub-2f3570f8b7c14ffea70def1701b113ec.r2.dev";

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
  imageUrl: string; // Can be either an image or video R2 key / path
  mimeType?: string; // e.g. "video/mp4" or "image/jpeg"
  mediaType?: "image" | "video"; // Optional explicit override
  posterUrl?: string; // Optional thumbnail for videos
  comments?: PostComment[];
  onLike?: () => void;
  onComment?: () => void;
  onShare?: () => void;
  onMenuClick?: () => void;
}

const isVideoAsset = (
  url: string,
  mimeType?: string,
  mediaType?: "image" | "video"
) => {
  if (mediaType) return mediaType === "video";
  if (mimeType) return mimeType.startsWith("video/");
  return /\.(mp4|webm|mov|m4v|ogg)(\?.*)?$/i.test(url);
};

const resolveR2Url = (path?: string) => {
  if (!path) return "";
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  return `${R2_BASE_URL}/${path.replace(/^\/+/, "")}`;
};

export const PostCard: React.FC<PostCardProps> = ({
  storeName,
  avatarUrl,
  caption,
  imageUrl,
  mimeType,
  mediaType,
  posterUrl,
  comments = [],
  onLike,
  onComment,
  onShare,
  onMenuClick,
}) => {
  const [liked, setLiked] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const isVideo = isVideoAsset(imageUrl, mimeType, mediaType);
  const fullMediaUrl = resolveR2Url(imageUrl);
  const fullAvatarUrl = resolveR2Url(avatarUrl);
  const fullPosterUrl = posterUrl ? resolveR2Url(posterUrl) : undefined;

  const handleLike = () => {
    setLiked((prev) => !prev);
    onLike?.();
  };

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;

    if (video.paused) {
      video.play();
      setIsPlaying(true);
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation(); // Don't trigger play/pause when toggling mute
    const video = videoRef.current;
    if (!video) return;

    video.muted = !video.muted;
    setIsMuted(video.muted);
  };

  const firstComment = comments.length > 0 ? comments[0] : null;

  return (
    <article className="w-full max-w-full bg-white rounded-3xl p-3 sm:p-4 border border-accent">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <img
            src={fullAvatarUrl}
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

      {/* Media (Image or Video) + Floating Bottom-Left Action Cutout */}
      <div className="relative w-full aspect-[4/3] sm:aspect-square rounded-[24px] overflow-hidden bg-neutral-100">
        {isVideo ? (
          <div
            onClick={togglePlay}
            className="relative w-full h-full cursor-pointer bg-black"
          >
            <video
              ref={videoRef}
              src={fullMediaUrl}
              poster={fullPosterUrl}
              muted={isMuted}
              loop
              playsInline
              preload="metadata"
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              className="w-full h-full object-cover"
            />

            {/* Center Play Overlay (shown when paused) */}
            {!isPlaying && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/20 transition-opacity">
                <div className="w-14 h-14 rounded-full bg-black/60 backdrop-blur-xs flex items-center justify-center text-white shadow-lg">
                  <PlayIcon className="w-7 h-7 translate-x-0.5" />
                </div>
              </div>
            )}

            {/* Top-Right Mute/Unmute Toggle */}
            <button
              type="button"
              onClick={toggleMute}
              aria-label={isMuted ? "Unmute video" : "Mute video"}
              className="absolute top-3 right-3 p-2 rounded-full bg-black/55 hover:bg-black/75 text-white backdrop-blur-xs transition-colors cursor-pointer"
            >
              {isMuted ? (
                <SpeakerXMarkIcon className="w-4 h-4" />
              ) : (
                <SpeakerWaveIcon className="w-4 h-4" />
              )}
            </button>
          </div>
        ) : (
          <img
            src={fullMediaUrl}
            alt={caption || storeName}
            className="w-full h-full object-cover"
          />
        )}

        {/* White notched action bar */}
        <div className="absolute bottom-0 left-0 z-10 flex items-center gap-5 sm:gap-7 bg-white pt-3 pb-2.5 pl-4 pr-6 rounded-tr-[28px]">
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
              liked ? "text-rose-500" : "text-text hover:text-neutral-950"
            }`}
          >
            <HeartIcon width={24} />
          </button>

          {/* Comment */}
          <button
            type="button"
            onClick={onComment}
            aria-label="Comment on post"
            className="text-text hover:text-neutral-950 transition-transform active:scale-90 cursor-pointer"
          >
            <ChatBubbleLeftEllipsisIcon width={24} height={24} />
          </button>

          {/* Share */}
          <button
            type="button"
            onClick={onShare}
            aria-label="Share post"
            className="text-text hover:text-neutral-950 transition-transform active:scale-90 cursor-pointer"
          >
            <ShareIcon width={24} />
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