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
    <div className="px-8 py-6 max-w-4xl mx-auto">
      <div className="sticky top-0 z-10 bg-zinc-950/80 backdrop-blur-md border-b border-zinc-800/60 -mx-1 px-1 py-4 mb-6">
        <h1 className="text-white font-bold text-xl">Data Science</h1>
        <p className="text-zinc-500 text-sm">Algoritmos de análisis de grafos implementados en Cypher nativo</p>
      </div>

      <div className="grid md:grid-cols-2 gap-4 mb-6">
        {/* Influence Score */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <div className="w-8 h-8 bg-violet-600/20 rounded-xl flex items-center justify-center">
                  <Zap size={15} className="text-violet-400" />
                </div>
                <h2 className="text-white font-semibold text-sm">Influence Score</h2>
              </div>
              <p className="text-xs text-violet-400">Análisis de Centralidad Ponderada</p>
            </div>
            <span className="text-xs bg-violet-600/20 text-violet-400 border border-violet-500/20 px-2 py-0.5 rounded-full">DS</span>
          </div>
          <p className="text-zinc-400 text-sm leading-relaxed">
            Calcula el score de influencia de cada usuario combinando seguidores recibidos,
            likes en sus posts, publicaciones y grupos.
          </p>
          <div className="bg-zinc-800 rounded-xl p-3 text-xs text-zinc-400 font-mono">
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
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <div className="w-8 h-8 bg-cyan-600/20 rounded-xl flex items-center justify-center">
                  <Network size={15} className="text-cyan-400" />
                </div>
                <h2 className="text-white font-semibold text-sm">Detección de Comunidades</h2>
              </div>
              <p className="text-xs text-cyan-400">Clustering por Intereses Comunes</p>
            </div>
            <span className="text-xs bg-cyan-600/20 text-cyan-400 border border-cyan-500/20 px-2 py-0.5 rounded-full">DS</span>
          </div>
          <p className="text-zinc-400 text-sm leading-relaxed">
            Agrupa usuarios en comunidades según sus intereses compartidos, identificando
            los clusters más grandes en la red social.
          </p>
          <div className="bg-zinc-800 rounded-xl p-3 text-xs text-zinc-400 font-mono">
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
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-3">
          <h2 className="text-white font-semibold">{result.nombre}</h2>
          <p className="text-xs text-zinc-500">{result.filas.length} resultado(s)</p>
          <Table rows={result.filas} />
        </div>
      )}

      {/* Descripción técnica */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 mt-4 space-y-3">
        <h2 className="text-white font-semibold text-sm">Base teórica</h2>
        <div className="text-sm text-zinc-400 space-y-2 leading-relaxed">
          <p>
            El <span className="text-violet-400 font-medium">Influence Score</span> es un algoritmo de
            centralidad ponderada — variante del <span className="text-zinc-200">Degree Centrality</span> que
            combina múltiples dimensiones de interacción del grafo.
          </p>
          <p>
            La <span className="text-cyan-400 font-medium">Detección de Comunidades</span> agrupa nodos por
            atributos compartidos (intereses), equivalente conceptualmente a
            <span className="text-zinc-200"> Label Propagation</span> basado en propiedades del nodo.
          </p>
          <p>
            Ambos algoritmos se ejecutan directamente en Cypher sin necesidad de la librería GDS de Neo4j.
          </p>
        </div>
      </div>
    </div>
  );
}
