import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getProfile, followUser } from "../api/client";
import { BadgeCheck, ArrowLeft, Calendar, FileText } from "lucide-react";
import { avatarColor } from "../components/PostCard";

const mediaIcon = { image: "📷", video: "🎬", text: "📝" };

export default function UserProfile() {
  const { username } = useParams();
  const navigate     = useNavigate();
  const [profile,   setProfile]   = useState(null);
  const [loading,   setLoading]   = useState(true);
  const [following, setFollowing] = useState(false);
  const [error,     setError]     = useState(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    getProfile(username)
      .then(setProfile)
      .catch(e => setError(e.response?.data?.error || "Error al cargar perfil"))
      .finally(() => setLoading(false));
  }, [username]);

  const handleFollow = async () => {
    setFollowing(f => !f);
    try { await followUser("user-0001", profile.userId); } catch (_) {}
  };

  if (loading) return (
    <div className="px-8 py-6 max-w-2xl mx-auto animate-pulse space-y-4">
      <div className="h-32 bg-zinc-800 rounded-2xl" />
      <div className="h-6 bg-zinc-800 rounded w-1/3" />
      <div className="h-4 bg-zinc-800 rounded w-2/3" />
    </div>
  );

  if (error) return (
    <div className="px-8 py-6 max-w-2xl mx-auto text-center">
      <p className="text-zinc-500 text-sm">{error}</p>
      <button onClick={() => navigate(-1)} className="mt-4 btn-primary btn">Volver</button>
    </div>
  );

  if (!profile) return null;

  const color    = avatarColor(profile.username);
  const initials = (profile.username || "U").slice(0, 2).toUpperCase();

  return (
    <div className="px-8 py-6 max-w-2xl mx-auto">
      {/* Back */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-zinc-400 hover:text-white text-sm mb-4 transition-colors"
      >
        <ArrowLeft size={16} /> Volver
      </button>

      {/* Cover */}
      <div
        className="h-36 rounded-2xl mb-0 relative"
        style={{ background: `linear-gradient(135deg, ${color}66, ${color}22, #09090b)` }}
      />

      {/* Avatar + follow */}
      <div className="flex items-end justify-between -mt-8 px-4 mb-4">
        <div
          className="w-20 h-20 rounded-2xl border-4 border-zinc-950 flex items-center justify-center text-white font-bold text-2xl shadow-xl"
          style={{ backgroundColor: color }}
        >
          {initials}
        </div>
        <button
          onClick={handleFollow}
          className={`mb-2 px-5 py-2 rounded-xl font-semibold text-sm transition-all ${
            following
              ? "bg-zinc-700 text-zinc-200 border border-zinc-600"
              : "bg-violet-600 hover:bg-violet-500 text-white"
          }`}
        >
          {following ? "Siguiendo ✓" : "Seguir"}
        </button>
      </div>

      {/* Info */}
      <div className="px-2 mb-6">
        <h1 className="text-white font-bold text-xl flex items-center gap-2">
          @{profile.username}
          {profile.isVerified && <BadgeCheck size={18} className="text-violet-400" />}
        </h1>
        {profile.bio && (
          <p className="text-zinc-300 text-sm mt-1 leading-relaxed">{profile.bio}</p>
        )}
        {profile.birthDate && (
          <p className="text-zinc-500 text-xs mt-2 flex items-center gap-1">
            <Calendar size={12} /> Nacido el {profile.birthDate}
          </p>
        )}

        {/* Stats */}
        <div className="flex items-center gap-6 mt-4">
          {[
            { label: "Posts",      value: profile.postCount },
            { label: "Seguidores", value: profile.followers },
            { label: "Siguiendo",  value: profile.followingCount },
          ].map(s => (
            <div key={s.label} className="text-center">
              <p className="text-white font-bold text-lg">{s.value?.toLocaleString()}</p>
              <p className="text-zinc-500 text-xs">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Interests */}
        {profile.interests?.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-4">
            {profile.interests.map(tag => (
              <span
                key={tag}
                className="text-xs px-3 py-1 rounded-full bg-zinc-800 border border-zinc-700 text-zinc-300"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Recent posts */}
      {profile.recentPosts?.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-3 border-t border-zinc-800 pt-4">
            <FileText size={14} className="text-violet-400" />
            <h2 className="text-white font-semibold text-sm">Posts recientes</h2>
          </div>
          <div className="space-y-3">
            {profile.recentPosts.map(p => p && (
              <div
                key={p.postId}
                className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 hover:border-zinc-700 transition-all"
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-lg">{mediaIcon[p.mediaType] || "📝"}</span>
                  <span className="text-zinc-500 text-xs">{p.createdAt}</span>
                  <span className="ml-auto text-xs text-zinc-500">❤️ {p.likesCount?.toLocaleString()}</span>
                </div>
                <p className="text-zinc-200 text-sm line-clamp-2">{p.content}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
