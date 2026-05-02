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
    <aside className="w-80 flex-shrink-0 space-y-5 sticky top-6 self-start">
      {/* Trending */}
      <div className="bg-pin-fog rounded-pin-card p-5">
        <div className="flex items-center justify-center mb-4">
          <h3 className="text-pin-plum font-bold text-sm tracking-tight text-center">Tendencias para ti</h3>
        </div>
        <div className="space-y-4">
          {trending.length === 0
            ? [...Array(5)].map((_, i) => (
                <div key={i} className="space-y-1 skeleton">
                  <div className="h-2 bg-pin-sand rounded w-1/3" />
                  <div className="h-3 bg-pin-sand rounded w-1/2" />
                  <div className="h-2 bg-pin-sand rounded w-1/4" />
                </div>
              ))
            : trending.slice(0, 6).map((tag, i) => (
                <div key={tag.name} className="flex items-start justify-between group cursor-pointer hover:bg-pin-sand -mx-2 px-2 py-1.5 rounded-xl transition-colors">
                  <div>
                    <p className="text-pin-olive text-[11px] font-medium leading-tight">#{i + 1} tendencia</p>
                    <p className="text-pin-plum text-sm font-bold group-hover:underline transition-colors mt-0.5">
                      #{tag.name}
                    </p>
                    <p className="text-pin-olive text-[11px] leading-tight mt-0.5">{tag.postCount?.toLocaleString()} posts</p>
                  </div>
                  {tag.isTrending && (
                    <span className="text-[10px] bg-pin-wash text-pin-plum border border-pin-border/20 px-2 py-0.5 rounded-full font-bold ml-2">
                      HOT
                    </span>
                  )}
                </div>
              ))}
        </div>
      </div>

      {/* Suggestions */}
      <div className="bg-pin-fog rounded-pin-card p-5">
        <div className="flex items-center justify-center mb-4">
          <h3 className="text-pin-plum font-bold text-sm tracking-tight text-center">A quién seguir</h3>
        </div>
        <div className="space-y-4">
          {suggestions.length === 0
            ? [...Array(4)].map((_, i) => (
                <div key={i} className="flex items-center gap-2 skeleton">
                  <div className="w-10 h-10 bg-pin-sand rounded-full flex-shrink-0" />
                  <div className="flex-1 space-y-1">
                    <div className="h-3 bg-pin-sand rounded w-3/4" />
                    <div className="h-2 bg-pin-sand rounded w-1/2" />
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
        className="w-10 h-10 rounded-full flex-shrink-0 flex items-center justify-center text-white text-xs font-bold ring-2 ring-transparent group-hover:ring-pin-focus/30 transition-all"
        style={{ backgroundColor: color }}
      >
        {initials}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-pin-plum text-[13px] font-bold truncate group-hover:underline transition-colors flex items-center gap-1">
          {user.username}
          {user.isVerified && <BadgeCheck size={11} className="text-pin-focus" />}
        </p>
        <p className="text-pin-olive text-[11px] mt-0.5">{user.followers?.toLocaleString()} seguidores</p>
      </div>
      <button
        onClick={handleFollow}
        className={`text-sm px-4 py-2 rounded-pin font-semibold flex-shrink-0 transition-all ${
          following
            ? "bg-pin-plum text-white hover:bg-pin-plum/90"
            : "bg-pin-sand hover:bg-pin-border/40 text-pin-plum"
        }`}
      >
        {following ? "Siguiendo" : "Seguir"}
      </button>
    </div>
  );
}
