import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getTrending, getExploreUsers, followUser } from "../api/client";
import { TrendingUp, Users, BadgeCheck, Hash } from "lucide-react";
import { avatarColor } from "../components/PostCard";

export default function Explore() {
  const [trending,  setTrending]  = useState([]);
  const [users,     setUsers]     = useState([]);
  const [loading,   setLoading]   = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([
      getTrending().then(setTrending),
      getExploreUsers().then(setUsers),
    ]).finally(() => setLoading(false));
  }, []);

  return (
    <div className="px-8 py-6 w-full">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white/80 backdrop-blur-md border-b border-pin-fog/60 -mx-1 px-1 py-4 mb-6">
        <h1 className="text-pin-plum font-bold text-xl">Explorar</h1>
        <p className="text-pin-border text-sm mt-0.5">Descubre tendencias y personas</p>
      </div>

      {/* Trending Hashtags */}
      <section className="mb-8">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp size={16} className="text-pin-focus" />
          <h2 className="text-pin-plum font-semibold">Hashtags en tendencia</h2>
        </div>
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white border border-pin-fog rounded-2xl p-4 animate-pulse h-24" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {trending.map((tag, i) => (
              <div
                key={tag.name}
                className="bg-white border border-pin-fog rounded-2xl p-4 hover:border-pin-red/40 hover:bg-pin-fog/60 transition-all cursor-pointer group"
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="w-8 h-8 rounded-xl bg-pin-red/20 flex items-center justify-center">
                    <Hash size={14} className="text-pin-focus" />
                  </div>
                  {tag.isTrending && (
                    <span className="text-xs bg-rose-500/20 text-rose-400 border border-rose-500/20 px-2 py-0.5 rounded-full">
                       Hot
                    </span>
                  )}
                </div>
                <p className="text-pin-border text-xs">#{i + 1} tendencia</p>
                <p className="text-pin-plum font-bold text-base group-hover:text-violet-300 transition-colors">
                  #{tag.name}
                </p>
                <p className="text-pin-border text-xs mt-1">
                  {tag.postCount?.toLocaleString()} publicaciones
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Top Users */}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <Users size={16} className="text-cyan-400" />
          <h2 className="text-pin-plum font-semibold">Personas populares</h2>
        </div>
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white border border-pin-fog rounded-2xl p-4 animate-pulse h-20" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {users.map(u => (
              <UserCard key={u.userId} user={u} onNavigate={() => navigate(`/profile/${u.username}`)} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function UserCard({ user, onNavigate }) {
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
      onClick={onNavigate}
      className="bg-white border border-pin-fog rounded-2xl p-4 hover:border-pin-sand cursor-pointer transition-all flex items-center gap-3 group"
    >
      <div
        className="w-12 h-12 rounded-2xl flex-shrink-0 flex items-center justify-center text-pin-plum font-bold"
        style={{ backgroundColor: color }}
      >
        {initials}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-pin-plum font-semibold text-sm flex items-center gap-1 group-hover:text-violet-300 transition-colors">
          @{user.username}
          {user.isVerified && <BadgeCheck size={13} className="text-pin-focus" />}
        </p>
        <p className="text-pin-border text-xs truncate">{user.bio || "Sin bio"}</p>
        <div className="flex items-center gap-3 mt-1 text-xs text-pin-border">
          <span>{user.followers?.toLocaleString()} seguidores</span>
          <span>·</span>
          <span>{user.posts} posts</span>
        </div>
      </div>
      <button
        onClick={handleFollow}
        className={`text-xs px-3 py-1.5 rounded-xl font-semibold flex-shrink-0 transition-all ${
          following
            ? "bg-pin-sand text-pin-plum"
            : "bg-pin-red hover:bg-pin-red text-white"
        }`}
      >
        {following ? "Siguiendo" : "Seguir"}
      </button>
    </div>
  );
}
