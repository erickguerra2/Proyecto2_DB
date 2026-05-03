import { useState } from "react";
import Table from "../components/Table";
import { getInfluence, getCommunities } from "../api/client";
import { Zap, Network } from "lucide-react";

export default function DataScience() {
  const [activeAlgo, setActiveAlgo] = useState(null);
  const [result,     setResult]     = useState(null);
  const [loading,    setLoading]    = useState(false);
  const [msg,        setMsg]        = useState("");

  const run = async (algo) => {
    setActiveAlgo(algo); setLoading(true); setResult(null); setMsg("");
    try {
      const res = algo === "influence" ? await getInfluence() : await getCommunities();
      setResult(res.data);
    } catch (e) {
      setMsg("Error: " + (e.response?.data?.error ?? e.message));
    } finally { setLoading(false); }
  };

  return (
    <div className="px-8 py-6 w-full">
      <div className="sticky top-0 z-10 bg-white/80 backdrop-blur-md border-b border-pin-fog/60 -mx-1 px-1 py-4 mb-6">
        <h1 className="text-pin-plum font-bold text-xl">Data Science</h1>
        <p className="text-pin-border text-sm">Algoritmos de análisis de grafos implementados en Cypher nativo</p>
      </div>

      <div className="grid md:grid-cols-2 gap-4 mb-6">
        {/* Influence Score */}
        <div className="bg-white border border-pin-fog rounded-2xl p-5 space-y-4">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <div className="w-8 h-8 bg-pin-red/20 rounded-xl flex items-center justify-center">
                  <Zap size={15} className="text-pin-focus" />
                </div>
                <h2 className="text-pin-plum font-semibold text-sm">Influence Score</h2>
              </div>
              <p className="text-xs text-pin-focus">Análisis de Centralidad Ponderada</p>
            </div>
            <span className="text-xs bg-pin-red/20 text-pin-focus border border-pin-red/20 px-2 py-0.5 rounded-full">DS</span>
          </div>
          <p className="text-pin-olive text-sm leading-relaxed">
            Calcula el score de influencia de cada usuario combinando seguidores recibidos,
            likes en sus posts, publicaciones y grupos.
          </p>
          <div className="bg-pin-fog rounded-xl p-3 text-xs text-pin-olive font-mono">
            Score = seguidores×3 + likes×2 + posts×1.5 + grupos×0.5
          </div>
          <button
            className="btn-primary w-full flex items-center justify-center gap-2"
            onClick={() => run("influence")}
            disabled={loading && activeAlgo === "influence"}
          >
            <Zap size={14} />
            {loading && activeAlgo === "influence" ? "Calculando..." : "Ejecutar Influence Score"}
          </button>
        </div>

        {/* Community Detection */}
        <div className="bg-white border border-pin-fog rounded-2xl p-5 space-y-4">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <div className="w-8 h-8 bg-cyan-600/20 rounded-xl flex items-center justify-center">
                  <Network size={15} className="text-cyan-400" />
                </div>
                <h2 className="text-pin-plum font-semibold text-sm">Detección de Comunidades</h2>
              </div>
              <p className="text-xs text-cyan-400">Clustering por Intereses Comunes</p>
            </div>
            <span className="text-xs bg-cyan-600/20 text-cyan-400 border border-cyan-500/20 px-2 py-0.5 rounded-full">DS</span>
          </div>
          <p className="text-pin-olive text-sm leading-relaxed">
            Agrupa usuarios en comunidades según sus intereses compartidos, identificando
            los clusters más grandes en la red social.
          </p>
          <div className="bg-pin-fog rounded-xl p-3 text-xs text-pin-olive font-mono">
            UNWIND interests → GROUP BY → COUNT usuarios
          </div>
          <button
            className="btn-ghost w-full flex items-center justify-center gap-2"
            onClick={() => run("communities")}
            disabled={loading && activeAlgo === "communities"}
          >
            <Network size={14} />
            {loading && activeAlgo === "communities" ? "Calculando..." : "Detectar Comunidades"}
          </button>
        </div>
      </div>

      {msg && (
        <div className="bg-red-900/30 text-red-300 border border-red-700/30 px-4 py-3 rounded-xl text-sm mb-4">{msg}</div>
      )}

      {result && (
        <div className="bg-white border border-pin-fog rounded-2xl p-5 space-y-3">
          <h2 className="text-pin-plum font-semibold">{result.nombre}</h2>
          <p className="text-xs text-pin-border">{result.filas.length} resultado(s)</p>

          {/* Visual bars for influence score */}
          {result.filas[0]?.influenceScore !== undefined ? (() => {
            const max = Math.max(...result.filas.map(r => Number(r.influenceScore) || 0));
            return (
              <div className="space-y-2">
                {result.filas.map((r, i) => {
                  const pct = max > 0 ? Math.round((Number(r.influenceScore) / max) * 100) : 0;
                  return (
                    <div key={i} className="flex items-center gap-3">
                      <span className="text-xs text-pin-plum font-semibold w-32 truncate">
                        {r.usuario}
                        {r.verificado && <span className="ml-1 text-pin-focus">✓</span>}
                      </span>
                      <div className="flex-1 bg-pin-fog rounded-full h-3">
                        <div className="bg-pin-red h-3 rounded-full transition-all" style={{ width: `${pct}%` }} />
                      </div>
                      <span className="text-xs font-bold text-pin-plum w-14 text-right">{r.influenceScore}</span>
                    </div>
                  );
                })}
              </div>
            );
          })() : <Table rows={result.filas} />}
        </div>
      )}

      {/* Descripción técnica */}
      <div className="bg-white border border-pin-fog rounded-2xl p-5 mt-4 space-y-3">
        <h2 className="text-pin-plum font-semibold text-sm">Base teórica</h2>
        <div className="text-sm text-pin-olive space-y-2 leading-relaxed">
          <p>
            El <span className="text-pin-focus font-medium">Influence Score</span> es un algoritmo de
            centralidad ponderada — variante del <span className="text-pin-plum">Degree Centrality</span> que
            combina múltiples dimensiones de interacción del grafo.
          </p>
          <p>
            La <span className="text-cyan-400 font-medium">Detección de Comunidades</span> agrupa nodos por
            atributos compartidos (intereses), equivalente conceptualmente a
            <span className="text-pin-plum"> Label Propagation</span> basado en propiedades del nodo.
          </p>
          <p>
            Ambos algoritmos se ejecutan directamente en Cypher sin necesidad de la librería GDS de Neo4j.
          </p>
        </div>
      </div>
    </div>
  );
}
