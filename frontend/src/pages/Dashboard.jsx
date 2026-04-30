import { useEffect, useState } from "react";
import { getStats } from "../api/client";

const LABEL_COLORS = {
  User: "bg-sky-900 text-sky-300",
  Post: "bg-purple-900 text-purple-300",
  Comment: "bg-green-900 text-green-300",
  Hashtag: "bg-yellow-900 text-yellow-300",
  Group: "bg-pink-900 text-pink-300",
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
    <div className="space-y-6">
      <div>
        <h1>Dashboard — SocialGraph</h1>
        <p className="text-gray-400 mt-1">Red social modelada en Neo4j AuraDB</p>
      </div>

      {loading ? (
        <p className="text-gray-500 animate-pulse">Cargando estadísticas...</p>
      ) : (
        <>
          {/* Totales */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: "Total Nodos",     value: totalNodes.toLocaleString(), color: "text-sky-400" },
              { label: "Total Relaciones",value: totalRels.toLocaleString(),  color: "text-purple-400" },
              { label: "Labels",          value: stats?.nodos.length ?? 0,    color: "text-green-400" },
              { label: "Tipos Relación",  value: stats?.relaciones.length ?? 0, color: "text-yellow-400" },
            ].map((c) => (
              <div key={c.label} className="card text-center">
                <p className={`text-3xl font-bold ${c.color}`}>{c.value}</p>
                <p className="text-gray-400 text-sm mt-1">{c.label}</p>
              </div>
            ))}
          </div>

          {/* Nodos por label */}
          <div className="card">
            <h2 className="mb-4">Nodos por Label</h2>
            <div className="space-y-2">
              {stats?.nodos.map((n) => {
                const pct = totalNodes ? Math.round((n.total / totalNodes) * 100) : 0;
                const color = LABEL_COLORS[n.label] ?? "bg-gray-700 text-gray-300";
                return (
                  <div key={n.label} className="flex items-center gap-3">
                    <span className={`badge ${color} w-24 text-center`}>{n.label}</span>
                    <div className="flex-1 bg-gray-800 rounded-full h-3">
                      <div
                        className="bg-sky-600 h-3 rounded-full transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-sm text-gray-300 w-16 text-right">
                      {n.total.toLocaleString()}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Relaciones */}
          <div className="card">
            <h2 className="mb-4">Relaciones por Tipo</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {stats?.relaciones.map((r) => (
                <div key={r.tipo} className="bg-gray-800 rounded-lg px-3 py-2 flex justify-between items-center">
                  <span className="text-xs text-sky-300 font-mono">{r.tipo}</span>
                  <span className="text-sm font-semibold text-gray-200">{r.total.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Info del modelo */}
          <div className="card">
            <h2 className="mb-3">Modelo de Datos — Red Social</h2>
            <div className="grid md:grid-cols-2 gap-4 text-sm text-gray-300">
              <div>
                <p className="font-semibold text-gray-100 mb-1">Labels (5)</p>
                <ul className="list-disc list-inside space-y-1 text-gray-400">
                  <li>User — perfil de usuario</li>
                  <li>Post — publicaciones</li>
                  <li>Comment — comentarios</li>
                  <li>Hashtag — etiquetas temáticas</li>
                  <li>Group — comunidades</li>
                </ul>
              </div>
              <div>
                <p className="font-semibold text-gray-100 mb-1">Tipos de Relación (12)</p>
                <ul className="list-disc list-inside space-y-1 text-gray-400">
                  <li>FOLLOWS, POSTED, LIKED_POST</li>
                  <li>COMMENTED_ON, REPLIED_TO</li>
                  <li>TAGGED_WITH, SHARED</li>
                  <li>MEMBER_OF, BELONGS_TO</li>
                  <li>BLOCKED, SAVED_POST, LIKED_COMMENT</li>
                </ul>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
