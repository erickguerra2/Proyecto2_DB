import { useEffect, useState } from "react";
import Table from "../components/Table";
import { getQueryList, runQuery } from "../api/client";
import { PlayCircle, User, ChevronDown, ChevronUp, Code } from "lucide-react";

export default function Queries() {
  const [queries,  setQueries]  = useState([]);
  const [selected, setSelected] = useState(null);
  const [params,   setParams]   = useState({});
  const [result,   setResult]   = useState(null);
  const [loading,  setLoading]  = useState(false);
  const [msg,      setMsg]      = useState("");
  const [showCode, setShowCode] = useState(false);

  useEffect(() => {
    getQueryList().then(r => {
      setQueries(r.data);
      setSelected(r.data[0]);
    });
  }, []);

  const select = (q) => { setSelected(q); setParams({}); setResult(null); setMsg(""); setShowCode(false); };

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
    <div className="px-6 py-6 w-full mx-auto">
      <div className="bg-pin-surface/10 rounded-pin-card px-6 py-8 mb-6">
        <h1 className="text-pin-plum font-bold text-2xl tracking-tight">Consultas Cypher</h1>
        <p className="text-pin-border text-sm mt-1">6 consultas predefinidas — 2 por integrante del grupo</p>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Lista */}
        <div className="space-y-3">
          {queries.map(q => (
            <button
              key={q.id}
              onClick={() => select(q)}
              className={`w-full text-left rounded-pin px-4 py-3 border-[2px] transition-all ${
                selected?.id === q.id
                  ? "border-pin-red bg-pin-red/5"
                  : "border-pin-fog bg-white hover:border-pin-sand hover:bg-pin-fog/50"
              }`}
            >
              <p className={`text-sm font-bold leading-tight ${selected?.id === q.id ? "text-pin-red" : "text-pin-plum"}`}>{q.nombre}</p>
              <p className="text-xs text-pin-focus mt-1.5 flex items-center gap-1 font-medium">
                <User size={12} /> {q.autor}
              </p>
            </button>
          ))}
        </div>

        {/* Detalle */}
        <div className="md:col-span-2 space-y-4">
          {selected && (
            <div className="bg-white border border-pin-fog shadow-sm rounded-pin-card p-6 space-y-5">
              <div>
                <h2 className="text-pin-plum font-bold text-lg">{selected.nombre}</h2>
                <p className="text-xs text-pin-focus mt-1 flex items-center gap-1 font-semibold">
                  <User size={12} /> {selected.autor}
                </p>
                <p className="text-sm text-pin-olive mt-3 font-medium bg-pin-fog/50 px-3 py-2 rounded-pin border border-pin-fog">{selected.descripcion}</p>
              </div>

              {/* Cypher code toggle */}
              {selected.cypher && (
                <div>
                  <button
                    onClick={() => setShowCode(v => !v)}
                    className="flex items-center gap-2 text-xs text-pin-focus font-semibold hover:text-pin-plum transition-colors"
                  >
                    <Code size={13} />
                    {showCode ? "Ocultar Cypher" : "Ver Cypher"}
                    {showCode ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                  </button>
                  {showCode && (
                    <pre className="mt-2 bg-pin-plum text-emerald-300 text-xs font-mono rounded-pin p-4 overflow-x-auto whitespace-pre leading-relaxed">
                      {selected.cypher}
                    </pre>
                  )}
                </div>
              )}

              {selected.paramFields?.map(pf => (
                <div key={pf.key}>
                  <label className="text-xs font-semibold text-pin-plum ml-1 mb-1 block">{pf.label}</label>
                  <input
                    className="input"
                    placeholder={pf.placeholder}
                    value={params[pf.key] ?? ""}
                    onChange={e => setParams({ ...params, [pf.key]: e.target.value })}
                  />
                </div>
              ))}

              <button className="btn-primary flex items-center gap-2 mt-2" onClick={execute} disabled={loading}>
                <PlayCircle size={18} />
                {loading ? "Ejecutando..." : "Ejecutar consulta"}
              </button>

              {msg && <p className="text-sm text-pin-red bg-pin-red/10 px-4 py-3 rounded-pin border border-pin-red/20 font-semibold">{msg}</p>}

              {result && (
                <div className="mt-8 border-t border-pin-fog pt-6">
                  <p className="text-xs text-pin-olive font-semibold mb-3">{result.filas.length} resultado(s)</p>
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
