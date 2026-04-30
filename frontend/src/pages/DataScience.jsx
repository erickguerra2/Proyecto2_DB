import { useState } from "react";
import Table from "../components/Table";
import { getInfluence, getCommunities } from "../api/client";

export default function DataScience() {
  const [activeAlgo, setActiveAlgo] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");

  const run = async (algo) => {
    setActiveAlgo(algo);
    setLoading(true);
    setResult(null);
    setMsg("");
    try {
      const res = algo === "influence" ? await getInfluence() : await getCommunities();
      setResult(res.data);
    } catch (e) {
      setMsg("Error: " + (e.response?.data?.error ?? e.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1>Data Science — Algoritmos de Grafo</h1>
        <p className="text-gray-400 text-sm mt-1">
          Análisis avanzado sobre el grafo social usando Cypher nativo.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {/* Algoritmo 1: Influence Score */}
        <div className="card space-y-3">
          <div className="flex items-start justify-between">
            <div>
              <h2>Influence Score</h2>
              <p className="text-xs text-sky-400 mt-0.5">Análisis de Centralidad</p>
            </div>
            <span className="badge bg-purple-900 text-purple-300">DS</span>
          </div>
          <p className="text-sm text-gray-400">
            Calcula el score de influencia de cada usuario combinando seguidores recibidos,
            likes obtenidos en sus posts, posts publicados y grupos a los que pertenece.
          </p>
          <div className="bg-gray-800 rounded-lg p-3 text-xs text-gray-400 font-mono">
            Score = seguidores×3 + likes×2 + posts×1.5 + grupos×0.5
          </div>
          <button
            className="btn-primary w-full"
            onClick={() => run("influence")}
            disabled={loading && activeAlgo === "influence"}
          >
            {loading && activeAlgo === "influence" ? "Calculando..." : "▶ Ejecutar Influence Score"}
          </button>
        </div>

        {/* Algoritmo 2: Community Detection */}
        <div className="card space-y-3">
          <div className="flex items-start justify-between">
            <div>
              <h2>Detección de Comunidades</h2>
              <p className="text-xs text-sky-400 mt-0.5">Análisis de Clusters por Interés</p>
            </div>
            <span className="badge bg-green-900 text-green-300">DS</span>
          </div>
          <p className="text-sm text-gray-400">
            Agrupa usuarios en comunidades según sus intereses comunes, identificando los
            grupos de interés más grandes dentro de la red social.
          </p>
          <div className="bg-gray-800 rounded-lg p-3 text-xs text-gray-400 font-mono">
            UNWIND interests → GROUP BY interés → COUNT usuarios
          </div>
          <button
            className="btn-primary w-full"
            onClick={() => run("communities")}
            disabled={loading && activeAlgo === "communities"}
          >
            {loading && activeAlgo === "communities" ? "Calculando..." : "▶ Detectar Comunidades"}
          </button>
        </div>
      </div>

      {msg && (
        <div className="bg-red-900/50 text-red-300 px-3 py-2 rounded-lg text-sm">{msg}</div>
      )}

      {result && (
        <div className="card space-y-3">
          <h2>{result.nombre}</h2>
          <p className="text-xs text-gray-500">{result.filas.length} resultado(s)</p>
          <Table rows={result.filas} />
        </div>
      )}

      {/* Descripción técnica */}
      <div className="card">
        <h2 className="mb-3">¿Qué es el Influence Score?</h2>
        <div className="text-sm text-gray-400 space-y-2">
          <p>
            El <span className="text-sky-300">Influence Score</span> es un algoritmo de centralidad ponderada que mide el impacto
            de un usuario en la red social. Es una variante del <strong className="text-gray-200">Degree Centrality</strong> que pondera
            múltiples dimensiones de interacción.
          </p>
          <p>
            A diferencia del PageRank clásico (que requiere GDS de Neo4j), este algoritmo se ejecuta
            directamente en Cypher y produce resultados equivalentes para detectar nodos influyentes en el grafo.
          </p>
          <p>
            La <span className="text-green-300">Detección de Comunidades</span> agrupa nodos por atributos compartidos,
            equivalente a un <strong className="text-gray-200">Label Propagation</strong> basado en propiedades.
          </p>
        </div>
      </div>
    </div>
  );
}
