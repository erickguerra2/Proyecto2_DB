import { useState, useEffect, useRef } from "react";
import { getFeed } from "../api/client";
import PostCard from "../components/PostCard";
import RightSidebar from "../components/RightSidebar";
import { RefreshCw } from "lucide-react";

function SkeletonPost() {
  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 animate-pulse">
      <div className="flex gap-3">
        <div className="w-10 h-10 bg-zinc-800 rounded-full flex-shrink-0" />
        <div className="flex-1 space-y-2">
          <div className="h-3 bg-zinc-800 rounded w-1/3" />
          <div className="h-3 bg-zinc-800 rounded w-full" />
          <div className="h-3 bg-zinc-800 rounded w-3/4" />
          <div className="h-3 bg-zinc-800 rounded w-1/2" />
        </div>
      </div>
    </div>
  );
}

export default function Feed() {
  const [posts,   setPosts]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [more,    setMore]    = useState(true);
  const skipRef = useRef(0);

  const load = async (reset = false) => {
    setLoading(true);
    const skip = reset ? 0 : skipRef.current;
    try {
      const data = await getFeed(20, skip);
      if (reset) setPosts(data);
      else setPosts(p => [...p, ...data]);
      skipRef.current = skip + data.length;
      if (data.length < 20) setMore(false);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  useEffect(() => { load(true); }, []);

  const refresh = () => { skipRef.current = 0; setMore(true); load(true); };

  return (
    <div className="flex gap-8 px-8 py-6 max-w-5xl mx-auto">
      {/* Feed */}
      <div className="flex-1 min-w-0">
        {/* Header */}
        <div className="sticky top-0 z-10 bg-zinc-950/80 backdrop-blur-md border-b border-zinc-800/60 -mx-1 px-1 py-4 mb-5 flex items-center justify-between">
          <h1 className="text-white font-bold text-xl">Inicio</h1>
          <button
            onClick={refresh}
            className="p-2 rounded-xl text-zinc-400 hover:bg-zinc-800 hover:text-white transition-all"
          >
            <RefreshCw size={16} />
          </button>
        </div>

        {/* Compose box (visual) */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 mb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-cyan-400 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
              YO
            </div>
            <div className="flex-1 bg-zinc-800 hover:bg-zinc-700 transition-colors rounded-xl px-4 py-3 text-zinc-500 text-sm cursor-text">
              ¿Qué está pasando?
            </div>
          </div>
          <div className="flex gap-3 mt-3 pl-13">
            {["📷 Foto", "🎬 Video", "📝 Texto"].map(t => (
              <button key={t} className="text-xs text-violet-400 hover:text-violet-300 font-medium transition-colors">
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Posts */}
        <div className="space-y-3">
          {loading && posts.length === 0
            ? [...Array(6)].map((_, i) => <SkeletonPost key={i} />)
            : posts.map(post => <PostCard key={post.postId} post={post} />)
          }
        </div>

        {/* Load more */}
        {!loading && posts.length > 0 && more && (
          <button
            onClick={() => load(false)}
            className="w-full mt-5 py-3 text-violet-400 hover:text-violet-300 text-sm font-medium transition-colors flex items-center justify-center gap-2"
          >
            <RefreshCw size={14} /> Cargar más
          </button>
        )}

        {loading && posts.length > 0 && (
          <div className="flex justify-center mt-5">
            <div className="w-6 h-6 border-2 border-violet-600 border-t-transparent rounded-full animate-spin" />
          </div>
        )}

        {!more && posts.length > 0 && (
          <p className="text-center text-zinc-600 text-xs mt-6 pb-8">Has llegado al final del feed</p>
        )}
      </div>

      <RightSidebar />
    </div>
  );
}
