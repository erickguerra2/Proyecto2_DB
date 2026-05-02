import { useState, useEffect } from "react";
import { getGroups } from "../api/client";
import { Users, Lock, Globe, Star, FileText } from "lucide-react";

const topicColors = {
  fotografía:"bg-pink-600/20 text-pink-400",
  arte:"bg-purple-600/20 text-purple-400",
  deportes:"bg-green-600/20 text-green-400",
  tecnología:"bg-cyan-600/20 text-cyan-400",
  viajes:"bg-yellow-600/20 text-yellow-400",
  música:"bg-orange-600/20 text-orange-400",
  cocina:"bg-red-600/20 text-red-400",
  gaming:"bg-blue-600/20 text-blue-400",
  moda:"bg-fuchsia-600/20 text-fuchsia-400",
  naturaleza:"bg-emerald-600/20 text-emerald-400",
};

function topicClass(t) {
  return topicColors[t] || "bg-zinc-700/40 text-zinc-400";
}

function StarRating({ rating }) {
  return (
    <div className="flex items-center gap-1">
      {[1,2,3,4,5].map(i => (
        <Star
          key={i}
          size={11}
          className={i <= Math.round(rating) ? "text-yellow-400" : "text-zinc-700"}
          fill={i <= Math.round(rating) ? "currentColor" : "none"}
        />
      ))}
      <span className="text-zinc-500 text-xs ml-1">{rating?.toFixed(1)}</span>
    </div>
  );
}

export default function Groups() {
  const [groups,  setGroups]  = useState([]);
  const [loading, setLoading] = useState(true);
  const [search,  setSearch]  = useState("");
  const [joined,  setJoined]  = useState({});

  useEffect(() => {
    getGroups()
      .then(setGroups)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const filtered = groups.filter(g =>
    g.name.toLowerCase().includes(search.toLowerCase()) ||
    (g.description || "").toLowerCase().includes(search.toLowerCase())
  );

  const toggleJoin = (id) => setJoined(j => ({ ...j, [id]: !j[id] }));

  return (
    <div className="px-8 py-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-zinc-950/80 backdrop-blur-md border-b border-zinc-800/60 -mx-1 px-1 py-4 mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-white font-bold text-xl">Grupos</h1>
          <p className="text-zinc-500 text-sm">{groups.length} comunidades disponibles</p>
        </div>
      </div>

      {/* Search */}
      <input
        className="input mb-6"
        placeholder="Buscar grupos..."
        value={search}
        onChange={e => setSearch(e.target.value)}
      />

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 animate-pulse h-44" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map(g => (
            <div
              key={g.groupId}
              className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 hover:border-zinc-700 transition-all flex flex-col gap-3"
            >
              {/* Top row */}
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    {g.isPrivate
                      ? <Lock size={13} className="text-zinc-500 flex-shrink-0" />
                      : <Globe size={13} className="text-emerald-400 flex-shrink-0" />
                    }
                    <h3 className="text-white font-semibold text-sm truncate">{g.name}</h3>
                  </div>
                  <p className="text-zinc-500 text-xs mt-1 line-clamp-2">{g.description}</p>
                </div>
                <button
                  onClick={() => toggleJoin(g.groupId)}
                  className={`text-xs px-3 py-1.5 rounded-xl font-semibold flex-shrink-0 transition-all ${
                    joined[g.groupId]
                      ? "bg-zinc-700 text-zinc-300"
                      : "bg-violet-600 hover:bg-violet-500 text-white"
                  }`}
                >
                  {joined[g.groupId] ? "Unido ✓" : "Unirse"}
                </button>
              </div>

              {/* Topics */}
              {g.topics?.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {g.topics.map(t => (
                    <span key={t} className={`text-xs px-2 py-0.5 rounded-full font-medium ${topicClass(t)}`}>
                      {t}
                    </span>
                  ))}
                </div>
              )}

              {/* Stats + rating */}
              <div className="flex items-center justify-between border-t border-zinc-800 pt-3">
                <div className="flex items-center gap-3 text-xs text-zinc-500">
                  <span className="flex items-center gap-1">
                    <Users size={12} /> {g.memberCount?.toLocaleString()} miembros
                  </span>
                  <span className="flex items-center gap-1">
                    <FileText size={12} /> {g.postCount} posts
                  </span>
                </div>
                <StarRating rating={g.rating} />
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && filtered.length === 0 && (
        <div className="text-center py-16">
          <p className="text-zinc-500 text-sm">No se encontraron grupos para "{search}"</p>
        </div>
      )}
    </div>
  );
}
