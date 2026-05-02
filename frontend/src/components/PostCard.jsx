import { useState } from "react";
import { Heart, MessageCircle, Eye, Bookmark, Share2, BadgeCheck } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { likePost } from "../api/client";

const COLORS = ["#7c3aed","#0891b2","#059669","#d97706","#dc2626","#db2777","#2563eb","#ea580c"];

export function avatarColor(str = "") {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = str.charCodeAt(i) + ((h << 5) - h);
  return COLORS[Math.abs(h) % COLORS.length];
}

const mediaIcon = { image: "📷", video: "🎬", text: "📝" };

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
    <article className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 hover:border-zinc-700 transition-all group">
      <div className="flex items-start gap-3">
        {/* Avatar */}
        <button
          onClick={() => navigate(`/profile/${post.username}`)}
          className="w-10 h-10 rounded-full flex-shrink-0 flex items-center justify-center text-white font-bold text-sm ring-2 ring-transparent group-hover:ring-violet-500/30 transition-all"
          style={{ backgroundColor: color }}
        >
          {initials}
        </button>

        <div className="flex-1 min-w-0">
          {/* Header */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              onClick={() => navigate(`/profile/${post.username}`)}
              className="text-white font-semibold text-sm hover:underline"
            >
              @{post.username}
            </button>
            {post.isVerified && (
              <BadgeCheck size={14} className="text-violet-400 flex-shrink-0" />
            )}
            <span className="text-zinc-600 text-xs">·</span>
            <span className="text-zinc-500 text-xs">{post.createdAt}</span>
            <span className="ml-auto text-lg leading-none">{mediaIcon[post.mediaType] || "📝"}</span>
          </div>

          {/* Content */}
          <p className="text-zinc-200 text-sm mt-2 leading-relaxed line-clamp-4">
            {post.content}
          </p>

          {/* Hashtags */}
          {post.hashtags?.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-2.5">
              {post.hashtags.map(tag => (
                <span
                  key={tag}
                  className="text-violet-400 text-xs hover:text-violet-300 cursor-pointer"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center gap-4 mt-4 text-zinc-500">
            <button
              onClick={handleLike}
              className={`flex items-center gap-1.5 text-xs transition-colors hover:text-red-400 ${liked ? "text-red-400" : ""}`}
            >
              <Heart size={15} fill={liked ? "currentColor" : "none"} />
              <span>{fmt(likes)}</span>
            </button>

            <div className="flex items-center gap-1.5 text-xs">
              <MessageCircle size={15} />
              <span>{fmt(post.commentCount || 0)}</span>
            </div>

            <div className="flex items-center gap-1.5 text-xs">
              <Eye size={15} />
              <span>{fmt(Math.round(post.viewCount || 0))}</span>
            </div>

            <div className="flex items-center gap-3 ml-auto">
              <button
                onClick={() => setSaved(s => !s)}
                className={`transition-colors hover:text-yellow-400 ${saved ? "text-yellow-400" : ""}`}
              >
                <Bookmark size={15} fill={saved ? "currentColor" : "none"} />
              </button>
              <button className="transition-colors hover:text-cyan-400">
                <Share2 size={15} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
