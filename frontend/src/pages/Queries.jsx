import { useEffect, useState } from "react";
import Table from "../components/Table";
import { getQueryList, runQuery } from "../api/client";

export default function Queries() {
  const [queries, setQueries] = useState([]);
  const [selected, setSelected] = useState(null);
  const [params, setParams] = useState({});
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    getQueryList().then((r) => {
      setQueries(r.data);
      setSelected(r.data[0]);
    });
  }, []);

  const selectQuery = (q) => {
    setSelected(q);
    setParams({});
    setResult(null);
    setMsg("");
  };

  const execute = async () => {
    setLoading(true);
    setMsg("");
    try {
      const res = await runQuery(selected.id, params);
      setResult(res.data);
    } catch (e) {
      setMsg("Error: " + (e.response?.data?.error ?? e.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1>Consultas Cypher</h1>
        <p className="text-gray-400 text-sm mt-1">6 consultas predefinidas — 2 por integrante del grupo</p>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        {/* Lista de consultas */}
        <div className="space-y-2">
          {queries.map((q) => (
            <button
              key={q.id}
              onClick={() => selectQuery(q)}
              className={`w-full text-left rounded-lg px-4 py-3 border transition-colors ${
                selected?.id === q.id
                  ? "border-sky-500 bg-sky-900/30"
                  : "border-gray-800 bg-gray-900 hover:border-gray-600"
              }`}
            >
              <p className="text-sm font-medium text-gray-100">{q.nombre}</p>
              <p className="text-xs text-sky-400 mt-0.5">{q.autor}</p>
            </button>
          ))}
        </div>

        {/* Detalle y ejecución */}
        <div className="md:col-span-2 space-y-4">
          {selected && (
            <div className="card space-y-4">
              <div>
                <h2>{selected.nombre}</h2>
                <p className="text-xs text-sky-400 mt-0.5">{selected.autor}</p>
                <p className="text-sm text-gray-400 mt-2">{selected.descripcion}</p>
              </div>

              {/* Parámetros dinámicos si los tiene */}
              {selected.paramFields?.map((pf) => (
                <div key={pf.key}>
                  <label className="text-xs text-gray-400">{pf.label}</label>
                  <input
                    className="input mt-1"
                    placeholder={pf.placeholder}
                    value={params[pf.key] ?? ""}
                    onChange={(e) => setParams({ ...params, [pf.key]: e.target.value })}
                  />
                </div>
              ))}

              <button
                className="btn-primary"
                onClick={execute}
                disabled={loading}
              >
                {loading ? "Ejecutando..." : "▶ Ejecutar Consulta"}
              </button>

              {msg && (
                <p className="text-sm text-red-400">{msg}</p>
              )}

              {result && (
                <div>
                  <p className="text-xs text-gray-500 mb-1">{result.filas.length} resultado(s)</p>
                  <Table rows={result.filas} />
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
