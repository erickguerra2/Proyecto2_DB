import { useEffect, useState } from "react";
import Table from "../components/Table";
import { getQueryList, runQuery } from "../api/client";
import { PlayCircle, User } from "lucide-react";

export default function Queries() {
  const [queries,  setQueries]  = useState([]);
  const [selected, setSelected] = useState(null);
  const [params,   setParams]   = useState({});
  const [result,   setResult]   = useState(null);
  const [loading,  setLoading]  = useState(false);
  const [msg,      setMsg]      = useState("");

  useEffect(() => {
    getQueryList().then(r => {
      setQueries(r.data);
      setSelected(r.data[0]);
    });
  }, []);

  const select = (q) => { setSelected(q); setParams({}); setResult(null); setMsg(""); };

  const execute = async () => {
    setLoading(true); setMsg("");
    try {
      const res = await runQuery(selected.id, params);
      setResult(res.data);
    } catch (e) {
      setMsg("Error: " + (e.response?.data?.error ?? e.message));
    } finally { setLoading(false); }
  };

  return (
    <div className="px-8 py-6 max-w-4xl mx-auto">
      <div className="sticky top-0 z-10 bg-zinc-950/80 backdrop-blur-md border-b border-zinc-800/60 -mx-1 px-1 py-4 mb-6">
        <h1 className="text-white font-bold text-xl">Consultas Cypher</h1>
        <p className="text-zinc-500 text-sm">6 consultas predefinidas — 2 por integrante del grupo</p>
      </div>

      <div className="grid md:grid-cols-3 gap-5">
        {/* Lista */}
        <div className="space-y-2">
          {queries.map(q => (
            <button
              key={q.id}
              onClick={() => select(q)}
              className={`w-full text-left rounded-2xl px-4 py-3 border transition-all ${
                selected?.id === q.id
                  ? "border-violet-500 bg-violet-900/20"
                  : "border-zinc-800 bg-zinc-900 hover:border-zinc-700"
              }`}
            >
              <p className="text-sm font-medium text-zinc-100 leading-tight">{q.nombre}</p>
              <p className="text-xs text-violet-400 mt-1 flex items-center gap-1">
                <User size={10} /> {q.autor}
              </p>
            </button>
          ))}
        </div>

        {/* Detalle */}
        <div className="md:col-span-2 space-y-4">
          {selected && (
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-4">
              <div>
                <h2 className="text-white font-semibold">{selected.nombre}</h2>
                <p className="text-xs text-violet-400 mt-0.5 flex items-center gap-1">
                  <User size={11} /> {selected.autor}
                </p>
                <p className="text-sm text-zinc-400 mt-2">{selected.descripcion}</p>
              </div>

              {selected.paramFields?.map(pf => (
                <div key={pf.key}>
                  <label className="text-xs text-zinc-400">{pf.label}</label>
                  <input
                    className="input mt-1"
                    placeholder={pf.placeholder}
                    value={params[pf.key] ?? ""}
                    onChange={e => setParams({ ...params, [pf.key]: e.target.value })}
                  />
                </div>
              ))}

              <button className="btn-primary flex items-center gap-2" onClick={execute} disabled={loading}>
                <PlayCircle size={16} />
                {loading ? "Ejecutando..." : "Ejecutar consulta"}
              </button>

              {msg && <p className="text-sm text-red-400 bg-red-900/20 px-3 py-2 rounded-xl">{msg}</p>}

              {result && (
                <div>
                  <p className="text-xs text-zinc-500 mb-2">{result.filas.length} resultado(s)</p>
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
