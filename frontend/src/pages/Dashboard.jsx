import { useEffect, useState } from "react";
import { getStats } from "../api/client";

const LABEL_COLORS = {
  User:    "bg-pin-focus/10 text-pin-focus border border-pin-focus/20",
  Post:    "bg-pin-red/10 text-pin-red border border-pin-red/20",
  Comment: "bg-pin-plum/10 text-pin-plum border border-pin-plum/20",
  Hashtag: "bg-pin-sand text-pin-olive border border-pin-border/40",
  Group:   "bg-pin-fog text-pin-plum border border-pin-border/40",
};

const BAR_COLORS = {
  User:    "bg-pin-focus",
  Post:    "bg-pin-red",
  Comment: "bg-pin-plum",
  Hashtag: "bg-pin-olive",
  Group:   "bg-pin-border",
};

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getStats()
      .then((r) => setStats(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const totalNodes = stats?.nodos.reduce((s, n) => s + n.total, 0) ?? 0;
  const totalRels  = stats?.relaciones.reduce((s, r) => s + r.total, 0) ?? 0;

  return (
    <div className="px-8 py-6 w-full space-y-6">
      <div className="sticky top-0 z-10 bg-white/80 backdrop-blur-md border-b border-pin-fog/60 -mx-1 px-1 py-4 mb-2">
        <h1 className="text-pin-plum font-bold text-xl">Dashboard — SocialGraph</h1>
        <p className="text-pin-border text-sm">Red social modelada en Neo4j AuraDB</p>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-white border border-pin-fog rounded-2xl p-5 animate-pulse h-24" />
          ))}
        </div>
      ) : (
        <>
          {/* Totales */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: "Total Nodos",      value: totalNodes.toLocaleString(),       color: "text-pin-focus", bg: "bg-pin-focus/8"  },
              { label: "Total Relaciones", value: totalRels.toLocaleString(),        color: "text-pin-red",   bg: "bg-pin-red/8"    },
              { label: "Labels",           value: stats?.nodos.length ?? 0,          color: "text-pin-plum",  bg: "bg-pin-sand"     },
              { label: "Tipos Relación",   value: stats?.relaciones.length ?? 0,     color: "text-pin-plum",  bg: "bg-pin-fog"      },
            ].map((c) => (
              <div key={c.label} className={`${c.bg} border border-pin-fog rounded-2xl p-5 text-center`}>
                <p className={`text-3xl font-bold ${c.color}`}>{c.value}</p>
                <p className="text-pin-olive text-sm mt-1">{c.label}</p>
              </div>
            ))}
          </div>

          {/* Nodos por label */}
          <div className="bg-white border border-pin-fog rounded-2xl p-5">
            <h2 className="text-pin-plum font-semibold mb-4">Nodos por Label</h2>
            <div className="space-y-3">
              {stats?.nodos.map((n) => {
                const pct   = totalNodes ? Math.round((n.total / totalNodes) * 100) : 0;
                const badge = LABEL_COLORS[n.label] ?? "bg-pin-sand text-pin-olive border border-pin-fog";
                const bar   = BAR_COLORS[n.label]   ?? "bg-pin-olive";
                return (
                  <div key={n.label} className="flex items-center gap-3">
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full w-24 text-center ${badge}`}>{n.label}</span>
                    <div className="flex-1 bg-pin-fog rounded-full h-3">
                      <div className={`${bar} h-3 rounded-full transition-all`} style={{ width: `${pct}%` }} />
                    </div>
                    <span className="text-sm text-pin-plum font-semibold w-16 text-right">
                      {n.total.toLocaleString()}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Relaciones */}
          <div className="bg-white border border-pin-fog rounded-2xl p-5">
            <h2 className="text-pin-plum font-semibold mb-4">Relaciones por Tipo</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {stats?.relaciones.map((r) => (
                <div key={r.tipo} className="bg-pin-fog border border-pin-sand rounded-xl px-3 py-2 flex justify-between items-center">
                  <span className="text-xs text-pin-focus font-mono font-semibold">{r.tipo}</span>
                  <span className="text-sm font-bold text-pin-plum">{r.total.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Info del modelo */}
          <div className="bg-white border border-pin-fog rounded-2xl p-5">
            <h2 className="text-pin-plum font-semibold mb-4">Modelo de Datos — Red Social</h2>
            <div className="grid md:grid-cols-2 gap-6 text-sm">
              <div>
                <p className="font-bold text-pin-plum mb-2">Labels (5 base + 5 extendidos)</p>
                <ul className="space-y-1 text-pin-olive">
                  <li className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-pin-focus inline-block" />User — perfil de usuario</li>
                  <li className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-pin-red inline-block" />Post — publicaciones</li>
                  <li className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-pin-plum inline-block" />Comment — comentarios</li>
                  <li className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-pin-olive inline-block" />Hashtag — etiquetas temáticas</li>
                  <li className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-pin-border inline-block" />Group — comunidades</li>
                  <li className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-pin-sand border border-pin-border inline-block" />Moderator · Admin · Influencer · Brand · VIPUser</li>
                </ul>
              </div>
              <div>
                <p className="font-bold text-pin-plum mb-2">Tipos de Relación (12)</p>
                <ul className="space-y-1 text-pin-olive">
                  <li className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-pin-focus inline-block" />FOLLOWS, POSTED, LIKED_POST</li>
                  <li className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-pin-focus inline-block" />COMMENTED_ON, REPLIED_TO</li>
                  <li className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-pin-focus inline-block" />TAGGED_WITH, SHARED</li>
                  <li className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-pin-focus inline-block" />MEMBER_OF, BELONGS_TO</li>
                  <li className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-pin-focus inline-block" />BLOCKED, SAVED_POST, LIKED_COMMENT</li>
                </ul>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
