import { useState } from "react";
import Table from "../components/Table";
import {
  createNode, getNodes, getNodeById,
  updateNodeProps, bulkUpdateNodes,
  deleteNodeProps, bulkDeleteNodeProps,
  deleteNode, bulkDeleteNodes,
} from "../api/client";

const ALL_LABELS = ["User", "Post", "Comment", "Hashtag", "Group", "Moderator", "Admin", "Influencer", "Brand", "VIPUser"];
const BASE_LABELS = ["User", "Post", "Comment", "Hashtag", "Group"];
const TABS = ["Crear (1 Label)", "Crear (2+ Labels)", "Ver / Filtrar", "Actualizar Props", "Eliminar Props", "Eliminar Nodos"];

function Msg({ msg }) {
  if (!msg) return null;
  const ok = !msg.startsWith("Error");
  return (
    <div className={`mt-3 px-3 py-2 rounded-lg text-sm ${ok ? "bg-green-900/50 text-green-300" : "bg-red-900/50 text-red-300"}`}>
      {msg}
    </div>
  );
}

// ── Crear nodo con 1 label ────────────────────────────────────────────────────
function Tab1() {
  const [label, setLabel] = useState("User");
  const [fields, setFields] = useState([
    { k: "username", v: "" }, { k: "email", v: "" }, { k: "bio", v: "" },
    { k: "followersCount", v: "0" }, { k: "isVerified", v: "false" },
  ]);
  const [msg, setMsg] = useState("");

  const setField = (i, key, val) => setFields((f) => f.map((x, j) => j === i ? { ...x, [key]: val } : x));
  const addField = () => setFields((f) => [...f, { k: "", v: "" }]);

  const submit = async () => {
    try {
      const props = Object.fromEntries(fields.filter((f) => f.k).map((f) => [f.k, f.v]));
      const res = await createNode([label], props);
      setMsg(`✓ Nodo ${label} creado (id: ${res.data._id})`);
    } catch (e) {
      setMsg("Error: " + (e.response?.data?.error ?? e.message));
    }
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-400">Crea un nodo con <span className="text-sky-400 font-semibold">exactamente 1 label</span> y al menos 5 propiedades.</p>
      <div>
        <label className="block text-xs text-gray-400 mb-1">Label</label>
        <select className="select w-48" value={label} onChange={(e) => setLabel(e.target.value)}>
          {BASE_LABELS.map((l) => <option key={l}>{l}</option>)}
        </select>
      </div>
      <div className="space-y-2">
        <p className="text-xs text-gray-400">Propiedades (mínimo 5)</p>
        {fields.map((f, i) => (
          <div key={i} className="flex gap-2">
            <input className="input w-40" placeholder="clave" value={f.k} onChange={(e) => setField(i, "k", e.target.value)} />
            <input className="input flex-1"  placeholder="valor" value={f.v} onChange={(e) => setField(i, "v", e.target.value)} />
          </div>
        ))}
        <button className="btn-secondary text-xs" onClick={addField}>+ Agregar campo</button>
      </div>
      <button className="btn-primary" onClick={submit}>Crear Nodo</button>
      <Msg msg={msg} />
    </div>
  );
}

// ── Crear nodo con 2+ labels ──────────────────────────────────────────────────
function Tab2() {
  const [selectedLabels, setSelectedLabels] = useState({ User: true, Moderator: true });
  const [fields, setFields] = useState([
    { k: "username", v: "" }, { k: "email", v: "" }, { k: "role", v: "moderator" },
    { k: "bio", v: "" }, { k: "isVerified", v: "true" },
  ]);
  const [msg, setMsg] = useState("");

  const toggleLabel = (l) => setSelectedLabels((prev) => ({ ...prev, [l]: !prev[l] }));
  const setField = (i, key, val) => setFields((f) => f.map((x, j) => j === i ? { ...x, [key]: val } : x));
  const addField = () => setFields((f) => [...f, { k: "", v: "" }]);

  const chosen = Object.entries(selectedLabels).filter(([, v]) => v).map(([k]) => k);

  const submit = async () => {
    if (chosen.length < 2) return setMsg("Error: selecciona al menos 2 labels");
    try {
      const props = Object.fromEntries(fields.filter((f) => f.k).map((f) => [f.k, f.v]));
      const res = await createNode(chosen, props);
      setMsg(`✓ Nodo [${chosen.join(":")}] creado (id: ${res.data._id})`);
    } catch (e) {
      setMsg("Error: " + (e.response?.data?.error ?? e.message));
    }
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-400">Crea un nodo con <span className="text-sky-400 font-semibold">2 o más labels</span> (ej. User:Moderator).</p>
      <div>
        <p className="text-xs text-gray-400 mb-2">Selecciona labels (mínimo 2)</p>
        <div className="flex flex-wrap gap-2">
          {ALL_LABELS.map((l) => (
            <label key={l} className="flex items-center gap-1 cursor-pointer">
              <input type="checkbox" checked={!!selectedLabels[l]} onChange={() => toggleLabel(l)} className="accent-sky-500" />
              <span className="text-sm">{l}</span>
            </label>
          ))}
        </div>
        {chosen.length >= 2 && (
          <p className="mt-2 text-xs text-sky-400">Labels seleccionadas: <strong>{chosen.join(" : ")}</strong></p>
        )}
      </div>
      <div className="space-y-2">
        <p className="text-xs text-gray-400">Propiedades</p>
        {fields.map((f, i) => (
          <div key={i} className="flex gap-2">
            <input className="input w-40" placeholder="clave" value={f.k} onChange={(e) => setField(i, "k", e.target.value)} />
            <input className="input flex-1"  placeholder="valor" value={f.v} onChange={(e) => setField(i, "v", e.target.value)} />
          </div>
        ))}
        <button className="btn-secondary text-xs" onClick={addField}>+ Agregar campo</button>
      </div>
      <button className="btn-primary" onClick={submit}>Crear Nodo con {chosen.length} Labels</button>
      <Msg msg={msg} />
    </div>
  );
}

// ── Ver / Filtrar nodos ───────────────────────────────────────────────────────
function Tab3() {
  const [label, setLabel] = useState("User");
  const [searchProp, setSearchProp] = useState("username");
  const [searchVal, setSearchVal] = useState("");
  const [singleId, setSingleId] = useState("");
  const [aggType, setAggType] = useState("count");
  const [aggProp, setAggProp] = useState("followersCount");
  const [rows, setRows] = useState(null);
  const [msg, setMsg] = useState("");

  const fetchMany = async () => {
    try {
      const params = { label, limit: 30 };
      if (searchVal) { params.search = searchVal; params.prop = searchProp; }
      const res = await getNodes(params);
      setRows(res.data); setMsg("");
    } catch (e) { setMsg("Error: " + (e.response?.data?.error ?? e.message)); }
  };

  const fetchOne = async () => {
    try {
      const res = await getNodeById(singleId);
      setRows([res.data]); setMsg("");
    } catch (e) { setMsg("Error: " + (e.response?.data?.error ?? e.message)); }
  };

  const fetchAgg = async () => {
    try {
      const params = { label, aggregate: aggType };
      if (aggType !== "count") params.prop = aggProp;
      const res = await getNodes(params);
      setRows([res.data]); setMsg("");
    } catch (e) { setMsg("Error: " + (e.response?.data?.error ?? e.message)); }
  };

  return (
    <div className="space-y-5">
      {/* Consultar 1 nodo */}
      <div className="card space-y-3">
        <p className="text-sm font-semibold text-gray-200">Consultar 1 nodo por ID interno</p>
        <div className="flex gap-2">
          <input className="input w-40" placeholder="ID neo4j (ej. 42)" value={singleId} onChange={(e) => setSingleId(e.target.value)} />
          <button className="btn-primary" onClick={fetchOne}>Buscar</button>
        </div>
      </div>

      {/* Consultar muchos nodos */}
      <div className="card space-y-3">
        <p className="text-sm font-semibold text-gray-200">Consultar muchos nodos (filtrado)</p>
        <div className="flex flex-wrap gap-2">
          <select className="select w-36" value={label} onChange={(e) => setLabel(e.target.value)}>
            {BASE_LABELS.map((l) => <option key={l}>{l}</option>)}
          </select>
          <input className="input w-36" placeholder="propiedad (ej. username)" value={searchProp} onChange={(e) => setSearchProp(e.target.value)} />
          <input className="input flex-1"  placeholder="valor a buscar" value={searchVal} onChange={(e) => setSearchVal(e.target.value)} />
          <button className="btn-primary" onClick={fetchMany}>Buscar</button>
        </div>
      </div>

      {/* Consultas agregadas */}
      <div className="card space-y-3">
        <p className="text-sm font-semibold text-gray-200">Consulta agregada</p>
        <div className="flex flex-wrap gap-2">
          <select className="select w-36" value={label} onChange={(e) => setLabel(e.target.value)}>
            {BASE_LABELS.map((l) => <option key={l}>{l}</option>)}
          </select>
          <select className="select w-28" value={aggType} onChange={(e) => setAggType(e.target.value)}>
            <option value="count">COUNT</option>
            <option value="avg">AVG</option>
            <option value="max">MAX</option>
          </select>
          {aggType !== "count" && (
            <input className="input w-40" placeholder="propiedad numérica" value={aggProp} onChange={(e) => setAggProp(e.target.value)} />
          )}
          <button className="btn-primary" onClick={fetchAgg}>Agregar</button>
        </div>
      </div>

      <Msg msg={msg} />
      {rows && <Table rows={rows} />}
    </div>
  );
}

// ── Actualizar propiedades ────────────────────────────────────────────────────
function Tab4() {
  const [nodeId, setNodeId] = useState("");
  const [fields, setFields] = useState([{ k: "", v: "" }]);
  const [bulkLabel, setBulkLabel] = useState("User");
  const [bulkFilter, setBulkFilter] = useState({ prop: "", val: "" });
  const [bulkFields, setBulkFields] = useState([{ k: "", v: "" }]);
  const [msg, setMsg] = useState("");

  const setField = (arr, setArr, i, key, val) =>
    setArr(arr.map((x, j) => j === i ? { ...x, [key]: val } : x));

  const submitSingle = async () => {
    try {
      const props = Object.fromEntries(fields.filter((f) => f.k).map((f) => [f.k, f.v]));
      await updateNodeProps(nodeId, props);
      setMsg(`✓ Propiedades actualizadas en nodo ${nodeId}`);
    } catch (e) { setMsg("Error: " + (e.response?.data?.error ?? e.message)); }
  };

  const submitBulk = async () => {
    try {
      const properties = Object.fromEntries(bulkFields.filter((f) => f.k).map((f) => [f.k, f.v]));
      const body = { label: bulkLabel, properties };
      if (bulkFilter.prop) { body.filterProp = bulkFilter.prop; body.filterValue = bulkFilter.val; }
      const res = await bulkUpdateNodes(body);
      setMsg(`✓ ${res.data.actualizados} nodos actualizados`);
    } catch (e) { setMsg("Error: " + (e.response?.data?.error ?? e.message)); }
  };

  return (
    <div className="space-y-5">
      {/* Single */}
      <div className="card space-y-3">
        <p className="text-sm font-semibold text-gray-200">Agregar / actualizar props en 1 nodo</p>
        <input className="input w-40" placeholder="ID del nodo" value={nodeId} onChange={(e) => setNodeId(e.target.value)} />
        {fields.map((f, i) => (
          <div key={i} className="flex gap-2">
            <input className="input w-40" placeholder="clave" value={f.k} onChange={(e) => setField(fields, setFields, i, "k", e.target.value)} />
            <input className="input flex-1"  placeholder="valor" value={f.v} onChange={(e) => setField(fields, setFields, i, "v", e.target.value)} />
          </div>
        ))}
        <button className="btn-secondary text-xs" onClick={() => setFields([...fields, { k: "", v: "" }])}>+ Campo</button>
        <button className="btn-primary" onClick={submitSingle}>Actualizar Nodo</button>
      </div>

      {/* Bulk */}
      <div className="card space-y-3">
        <p className="text-sm font-semibold text-gray-200">Agregar / actualizar props en múltiples nodos</p>
        <div className="flex gap-2 flex-wrap">
          <select className="select w-36" value={bulkLabel} onChange={(e) => setBulkLabel(e.target.value)}>
            {BASE_LABELS.map((l) => <option key={l}>{l}</option>)}
          </select>
          <input className="input w-36" placeholder="filtrar por propiedad" value={bulkFilter.prop} onChange={(e) => setBulkFilter({ ...bulkFilter, prop: e.target.value })} />
          <input className="input w-36" placeholder="valor del filtro" value={bulkFilter.val} onChange={(e) => setBulkFilter({ ...bulkFilter, val: e.target.value })} />
        </div>
        {bulkFields.map((f, i) => (
          <div key={i} className="flex gap-2">
            <input className="input w-40" placeholder="clave" value={f.k} onChange={(e) => setField(bulkFields, setBulkFields, i, "k", e.target.value)} />
            <input className="input flex-1"  placeholder="valor" value={f.v} onChange={(e) => setField(bulkFields, setBulkFields, i, "v", e.target.value)} />
          </div>
        ))}
        <button className="btn-secondary text-xs" onClick={() => setBulkFields([...bulkFields, { k: "", v: "" }])}>+ Campo</button>
        <button className="btn-primary" onClick={submitBulk}>Actualizar Múltiples Nodos</button>
      </div>
      <Msg msg={msg} />
    </div>
  );
}

// ── Eliminar propiedades ──────────────────────────────────────────────────────
function Tab5() {
  const [nodeId, setNodeId] = useState("");
  const [propsStr, setPropsStr] = useState("");
  const [bulkLabel, setBulkLabel] = useState("User");
  const [bulkProps, setBulkProps] = useState("");
  const [bulkFilter, setBulkFilter] = useState({ prop: "", val: "" });
  const [msg, setMsg] = useState("");

  const submitSingle = async () => {
    try {
      const names = propsStr.split(",").map((s) => s.trim()).filter(Boolean);
      await deleteNodeProps(nodeId, names);
      setMsg(`✓ Props eliminadas de nodo ${nodeId}`);
    } catch (e) { setMsg("Error: " + (e.response?.data?.error ?? e.message)); }
  };

  const submitBulk = async () => {
    try {
      const propNames = bulkProps.split(",").map((s) => s.trim()).filter(Boolean);
      const body = { label: bulkLabel, propNames };
      if (bulkFilter.prop) { body.filterProp = bulkFilter.prop; body.filterValue = bulkFilter.val; }
      const res = await bulkDeleteNodeProps(body);
      setMsg(`✓ Props eliminadas de ${res.data.modificados} nodos`);
    } catch (e) { setMsg("Error: " + (e.response?.data?.error ?? e.message)); }
  };

  return (
    <div className="space-y-5">
      <div className="card space-y-3">
        <p className="text-sm font-semibold text-gray-200">Eliminar props de 1 nodo</p>
        <div className="flex gap-2">
          <input className="input w-36" placeholder="ID del nodo" value={nodeId} onChange={(e) => setNodeId(e.target.value)} />
          <input className="input flex-1" placeholder="props a eliminar (ej. bio,email)" value={propsStr} onChange={(e) => setPropsStr(e.target.value)} />
        </div>
        <button className="btn-danger" onClick={submitSingle}>Eliminar Props</button>
      </div>

      <div className="card space-y-3">
        <p className="text-sm font-semibold text-gray-200">Eliminar props de múltiples nodos</p>
        <div className="flex gap-2 flex-wrap">
          <select className="select w-36" value={bulkLabel} onChange={(e) => setBulkLabel(e.target.value)}>
            {BASE_LABELS.map((l) => <option key={l}>{l}</option>)}
          </select>
          <input className="input w-36" placeholder="filtrar propiedad" value={bulkFilter.prop} onChange={(e) => setBulkFilter({ ...bulkFilter, prop: e.target.value })} />
          <input className="input w-36" placeholder="valor filtro" value={bulkFilter.val} onChange={(e) => setBulkFilter({ ...bulkFilter, val: e.target.value })} />
        </div>
        <input className="input" placeholder="props a eliminar (ej. bio,email)" value={bulkProps} onChange={(e) => setBulkProps(e.target.value)} />
        <button className="btn-danger" onClick={submitBulk}>Eliminar Props de Múltiples</button>
      </div>
      <Msg msg={msg} />
    </div>
  );
}

// ── Eliminar nodos ────────────────────────────────────────────────────────────
function Tab6() {
  const [nodeId, setNodeId] = useState("");
  const [bulkLabel, setBulkLabel] = useState("Post");
  const [bulkFilter, setBulkFilter] = useState({ prop: "", val: "" });
  const [msg, setMsg] = useState("");

  const submitSingle = async () => {
    if (!window.confirm(`¿Eliminar nodo ${nodeId}?`)) return;
    try {
      await deleteNode(nodeId);
      setMsg(`✓ Nodo ${nodeId} eliminado`);
    } catch (e) { setMsg("Error: " + (e.response?.data?.error ?? e.message)); }
  };

  const submitBulk = async () => {
    if (!window.confirm(`¿Eliminar múltiples nodos ${bulkLabel}?`)) return;
    try {
      const body = { label: bulkLabel };
      if (bulkFilter.prop) { body.filterProp = bulkFilter.prop; body.filterValue = bulkFilter.val; }
      const res = await bulkDeleteNodes(body);
      setMsg(`✓ ${res.data.eliminados} nodos eliminados`);
    } catch (e) { setMsg("Error: " + (e.response?.data?.error ?? e.message)); }
  };

  return (
    <div className="space-y-5">
      <div className="card space-y-3">
        <p className="text-sm font-semibold text-gray-200">Eliminar 1 nodo</p>
        <div className="flex gap-2">
          <input className="input w-40" placeholder="ID del nodo" value={nodeId} onChange={(e) => setNodeId(e.target.value)} />
          <button className="btn-danger" onClick={submitSingle}>Eliminar</button>
        </div>
      </div>

      <div className="card space-y-3">
        <p className="text-sm font-semibold text-gray-200">Eliminar múltiples nodos</p>
        <div className="flex gap-2 flex-wrap">
          <select className="select w-36" value={bulkLabel} onChange={(e) => setBulkLabel(e.target.value)}>
            {BASE_LABELS.map((l) => <option key={l}>{l}</option>)}
          </select>
          <input className="input w-36" placeholder="filtrar propiedad" value={bulkFilter.prop} onChange={(e) => setBulkFilter({ ...bulkFilter, prop: e.target.value })} />
          <input className="input w-36" placeholder="valor filtro" value={bulkFilter.val} onChange={(e) => setBulkFilter({ ...bulkFilter, val: e.target.value })} />
          <button className="btn-danger" onClick={submitBulk}>Eliminar Múltiples</button>
        </div>
        <p className="text-xs text-yellow-400">⚠ Si no ponés filtro, se eliminarán TODOS los nodos de ese label.</p>
      </div>
      <Msg msg={msg} />
    </div>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────
export default function Nodes() {
  const [tab, setTab] = useState(0);
  const tabComponents = [Tab1, Tab2, Tab3, Tab4, Tab5, Tab6];
  const TabComp = tabComponents[tab];

  return (
    <div className="space-y-4">
      <h1>Gestión de Nodos</h1>
      <div className="flex gap-1 border-b border-gray-800 overflow-x-auto">
        {TABS.map((t, i) => (
          <button key={i} onClick={() => setTab(i)} className={tab === i ? "tab-active" : "tab-inactive"}>
            {t}
          </button>
        ))}
      </div>
      <TabComp />
    </div>
  );
}
