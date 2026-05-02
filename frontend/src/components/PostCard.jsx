import { useState } from "react";
import { Heart, MessageCircle, Eye, Bookmark, Share2, BadgeCheck, Image as ImageIcon, Film, FileText } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { likePost } from "../api/client";

const COLORS = ["#7c3aed","#0891b2","#059669","#d97706","#dc2626","#db2777","#2563eb","#ea580c"];

export function avatarColor(str = "") {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = str.charCodeAt(i) + ((h << 5) - h);
  return COLORS[Math.abs(h) % COLORS.length];
}

const mediaIcon = { 
  image: <ImageIcon size={18} className="text-pin-olive" />, 
  video: <Film size={18} className="text-pin-olive" />, 
  text: <FileText size={18} className="text-pin-olive" /> 
};

function fmt(n = 0) {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + "M";
  if (n >= 1_000)     return (n / 1_000).toFixed(1) + "K";
  return String(n);
}

export default function PostCard({ post }) {
  const navigate = useNavigate();
  const [liked,  setLiked]  = useState(false);
  const [saved,  setSaved]  = useState(false);
  const [likes,  setLikes]  = useState(post.likesCount || 0);

  const color    = avatarColor(post.username);
  const initials = (post.username || "U").slice(0, 2).toUpperCase();

  const handleLike = async () => {
    if (liked) return;
    setLiked(true);
    setLikes(l => l + 1);
    try { await likePost("user-0001", post.postId); } catch (_) {}
  };

  return (
    <article className="bg-white rounded-pin-card p-4 hover:shadow-md transition-shadow group mb-6 overflow-hidden">
      <div className="flex flex-col gap-3">
        {/* Author Header */}
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => navigate(`/profile/${post.username}`)}
            className="w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center text-white font-bold text-xs ring-2 ring-transparent group-hover:ring-pin-focus/30 transition-all"
            style={{ backgroundColor: color }}
          >
            {initials}
          </button>

          <div className="flex-1 min-w-0 flex flex-col justify-center">
            <div className="flex items-center gap-1">
              <button
                onClick={() => navigate(`/profile/${post.username}`)}
                className="text-pin-plum font-bold text-xs hover:underline truncate"
              >
                {post.username}
              </button>
              {post.isVerified && (
                <BadgeCheck size={12} className="text-pin-focus flex-shrink-0" />
              )}
            </div>
            <span className="text-pin-olive text-[11px] leading-tight">{post.createdAt}</span>
          </div>

          <span className="text-lg leading-none bg-pin-light w-8 h-8 flex items-center justify-center rounded-full ml-auto">{mediaIcon[post.mediaType] || <FileText size={18} className="text-pin-olive" />}</span>
        </div>

        {/* Content Image Placeholder (if image style) */}
        {post.mediaType === "image" && (
           <div className="w-full aspect-[4/5] bg-pin-fog rounded-pin mt-1" />
        )}

        {/* Content Text */}
        <p className="text-pin-plum text-sm mt-1 leading-relaxed line-clamp-4 font-medium">
          {post.content}
        </p>

        {/* Hashtags */}
        {post.hashtags?.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-1">
            {post.hashtags.map(tag => (
              <span
                key={tag}
                className="text-pin-focus text-xs font-semibold hover:underline cursor-pointer"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        {/* Actions - Now in 1 line spaced */}
        <div className="flex items-center gap-4 mt-3 text-pin-olive border-t border-pin-border/20 pt-3">
          <button
            onClick={handleLike}
            className={`flex items-center gap-1.5 text-xs font-semibold transition-colors hover:text-pin-red ${liked ? "text-pin-red" : ""}`}
          >
            <Heart size={16} fill={liked ? "currentColor" : "none"} strokeWidth={2.5} />
            <span>{fmt(likes)}</span>
          </button>

          <div className="flex items-center gap-1.5 text-xs font-semibold">
            <MessageCircle size={16} strokeWidth={2.5} />
            <span>{fmt(post.commentCount || 0)}</span>
          </div>

          <div className="flex items-center gap-3 ml-auto">
            <button
              onClick={() => setSaved(s => !s)}
              className={`transition-colors hover:text-pin-focus ${saved ? "text-pin-focus" : ""}`}
            >
              <Bookmark size={16} fill={saved ? "currentColor" : "none"} strokeWidth={2.5} />
            </button>
            <button className="transition-colors hover:text-pin-plum">
              <Share2 size={16} strokeWidth={2.5} />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
