import { useState, useEffect, useRef } from "react";
import { getFeed } from "../api/client";
import PostCard from "../components/PostCard";
import RightSidebar from "../components/RightSidebar";
import { RefreshCw, Image as ImageIcon, Film, FileText } from "lucide-react";

function SkeletonPost() {
  return (
    <div className="bg-white rounded-pin-card p-5 animate-pulse border border-pin-border/20 mb-6">
      <div className="flex gap-3">
        <div className="w-8 h-8 bg-pin-fog rounded-full flex-shrink-0" />
        <div className="flex-1 space-y-3 mt-1">
          <div className="h-3 bg-pin-fog rounded w-1/3" />
          <div className="h-3 bg-pin-fog rounded w-full" />
          <div className="h-3 bg-pin-fog rounded w-3/4" />
          <div className="h-3 bg-pin-fog rounded w-1/2" />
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
    <div className="flex gap-8 px-6 py-6 w-full mx-auto relative pt-0">
      {/* Feed */}
      <div className="flex-1 min-w-0">
        {/* Header */}
        <div className="sticky top-0 z-10 bg-white/90 backdrop-blur-md pb-4 pt-6 flex items-center justify-between mb-2">
          <h1 className="text-pin-plum font-bold tracking-tight text-[28px]">Inicio</h1>
          <button
            onClick={refresh}
            className="w-10 h-10 rounded-full text-pin-plum hover:bg-pin-sand transition-all flex items-center justify-center cursor-pointer"
          >
            <RefreshCw size={20} strokeWidth={2.5} />
          </button>
        </div>

        {/* Compose box (visual) */}
        <div className="bg-white rounded-pin-card p-4 mb-6 border border-pin-border/20 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-pin-light flex items-center justify-center text-pin-plum font-bold text-sm flex-shrink-0">
              YO
            </div>
            <div className="flex-1 bg-pin-fog hover:bg-pin-sand transition-colors rounded-[24px] px-4 py-3 text-pin-olive text-sm font-medium cursor-text">
              ¿Qué está pasando?
            </div>
          </div>
          <div className="flex justify-around mt-4 pt-3 border-t border-pin-border/20">
            <button className="text-sm text-pin-plum hover:text-pin-red font-semibold transition-colors flex gap-2 items-center px-4 py-1.5 rounded-pin hover:bg-pin-light cursor-pointer">
              <ImageIcon size={18} className="text-pin-olive" /> Foto
            </button>
            <button className="text-sm text-pin-plum hover:text-pin-red font-semibold transition-colors flex gap-2 items-center px-4 py-1.5 rounded-pin hover:bg-pin-light cursor-pointer">
              <Film size={18} className="text-pin-olive" /> Video
            </button>
            <button className="text-sm text-pin-plum hover:text-pin-red font-semibold transition-colors flex gap-2 items-center px-4 py-1.5 rounded-pin hover:bg-pin-light cursor-pointer">
              <FileText size={18} className="text-pin-olive" /> Texto
            </button>
          </div>
        </div>

        {/* Posts */}
        <div className="columns-1 gap-6">
          {loading && posts.length === 0
            ? [...Array(6)].map((_, i) => <SkeletonPost key={i} />)
            : posts.map(post => <PostCard key={post.postId} post={post} />)
          }
        </div>

        {/* Load more */}
        {!loading && posts.length > 0 && more && (
          <button
            onClick={() => load(false)}
            className="w-full mt-5 py-3 text-pin-plum hover:bg-pin-sand bg-pin-light rounded-pin text-sm font-bold transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <RefreshCw size={16} strokeWidth={2.5}/> Cargar más
          </button>
        )}

        {loading && posts.length > 0 && (
          <div className="flex justify-center mt-5">
            <div className="w-6 h-6 border-[3px] border-pin-red border-t-transparent rounded-full animate-spin" />
          </div>
        )}

        {!more && posts.length > 0 && (
          <p className="text-center text-pin-olive font-medium text-xs mt-6 pb-8">Has llegado al final del feed</p>
        )}
      </div>

      <RightSidebar />
    </div>
  );
}
