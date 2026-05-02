import { useState, useEffect } from "react";
import { TrendingUp, UserPlus, BadgeCheck } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { getTrending, getSuggestions, followUser } from "../api/client";
import { avatarColor } from "./PostCard";

export default function RightSidebar() {
  const [trending,    setTrending]    = useState([]);
  const [suggestions, setSuggestions] = useState([]);

  useEffect(() => {
    getTrending().then(setTrending).catch(() => {});
    getSuggestions().then(setSuggestions).catch(() => {});
  }, []);

  return (
    <aside className="w-72 flex-shrink-0 space-y-4 sticky top-6 self-start">
      {/* Trending */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp size={15} className="text-violet-400" />
          <h3 className="text-white font-semibold text-sm">Tendencias</h3>
        </div>
        <div className="space-y-4">
          {trending.length === 0
            ? [...Array(5)].map((_, i) => (
                <div key={i} className="space-y-1 skeleton">
                  <div className="h-2 bg-zinc-800 rounded w-1/3" />
                  <div className="h-3 bg-zinc-800 rounded w-1/2" />
                  <div className="h-2 bg-zinc-800 rounded w-1/4" />
                </div>
              ))
            : trending.slice(0, 6).map((tag, i) => (
                <div key={tag.name} className="flex items-start justify-between group cursor-pointer">
                  <div>
                    <p className="text-zinc-600 text-xs">#{i + 1} tendencia</p>
                    <p className="text-white text-sm font-semibold group-hover:text-violet-300 transition-colors">
                      #{tag.name}
                    </p>
                    <p className="text-zinc-500 text-xs">{tag.postCount?.toLocaleString()} posts</p>
                  </div>
                  {tag.isTrending && (
                    <span className="text-xs bg-violet-600/20 text-violet-400 border border-violet-500/20 px-2 py-0.5 rounded-full flex-shrink-0">
                      Hot
                    </span>
                  )}
                </div>
              ))}
        </div>
      </div>

      {/* Suggestions */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5">
        <div className="flex items-center gap-2 mb-4">
          <UserPlus size={15} className="text-violet-400" />
          <h3 className="text-white font-semibold text-sm">A quién seguir</h3>
        </div>
        <div className="space-y-4">
          {suggestions.length === 0
            ? [...Array(4)].map((_, i) => (
                <div key={i} className="flex items-center gap-2 skeleton">
                  <div className="w-9 h-9 bg-zinc-800 rounded-full flex-shrink-0" />
                  <div className="flex-1 space-y-1">
                    <div className="h-3 bg-zinc-800 rounded w-3/4" />
                    <div className="h-2 bg-zinc-800 rounded w-1/2" />
                  </div>
                </div>
              ))
            : suggestions.slice(0, 5).map(u => (
                <SuggestionRow key={u.userId} user={u} />
              ))}
        </div>
      </div>
    </aside>
  );
}

function SuggestionRow({ user }) {
  const navigate  = useNavigate();
  const [following, setFollowing] = useState(false);
  const color    = avatarColor(user.username);
  const initials = (user.username || "U").slice(0, 2).toUpperCase();

  const handleFollow = async (e) => {
    e.stopPropagation();
    setFollowing(f => !f);
    try { await followUser("user-0001", user.userId); } catch (_) {}
  };

  return (
    <div
      className="flex items-center gap-2 cursor-pointer group"
      onClick={() => navigate(`/profile/${user.username}`)}
    >
      <div
        className="w-9 h-9 rounded-full flex-shrink-0 flex items-center justify-center text-white text-xs font-bold"
        style={{ backgroundColor: color }}
      >
        {initials}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-white text-xs font-medium truncate group-hover:text-violet-300 transition-colors flex items-center gap-1">
          @{user.username}
          {user.isVerified && <BadgeCheck size={11} className="text-violet-400" />}
        </p>
        <p className="text-zinc-500 text-xs">{user.followers?.toLocaleString()} seguidores</p>
      </div>
      <button
        onClick={handleFollow}
        className={`text-xs px-3 py-1 rounded-full font-semibold flex-shrink-0 transition-all ${
          following
            ? "bg-zinc-700 text-zinc-300"
            : "bg-violet-600 hover:bg-violet-500 text-white"
        }`}
      >
        {following ? "✓" : "Seguir"}
      </button>
    </div>
  );
}
