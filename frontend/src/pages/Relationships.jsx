import { useState } from "react";
import Table from "../components/Table";
import {
  createRelationship, getRelationships,
  updateRelProps, bulkUpdateRelProps,
  deleteRelProps, bulkDeleteRelProps,
  deleteRelationship, bulkDeleteRelationships,
} from "../api/client";

const REL_TYPES = [
  "FOLLOWS","POSTED","LIKED_POST","COMMENTED_ON","REPLIED_TO",
  "TAGGED_WITH","SHARED","MEMBER_OF","BELONGS_TO","BLOCKED","SAVED_POST","LIKED_COMMENT",
];
const TABS = ["Crear Relación","Ver Relaciones","Actualizar Props","Eliminar Props","Eliminar Relaciones"];

function Msg({ msg }) {
  if (!msg) return null;
  const ok = !msg.startsWith("Error");
  return (
    <div className={`mt-3 px-3 py-2 rounded-lg text-sm ${ok ? "bg-green-50 text-green-700 border border-green-200" : "bg-red-50 text-red-700 border border-red-200"}`}>
      {msg}
    </div>
  );
}

// ── Crear relación ────────────────────────────────────────────────────────────
function Tab1() {
  const [fromId, setFromId] = useState("");
  const [toId, setToId] = useState("");
  const [type, setType] = useState("FOLLOWS");
  const [fields, setFields] = useState([
    { k: "since", v: "2026-01-01" }, { k: "notificationsEnabled", v: "true" }, { k: "closeFriend", v: "false" },
  ]);
  const [msg, setMsg] = useState("");

  const setField = (i, key, val) => setFields((f) => f.map((x, j) => j === i ? { ...x, [key]: val } : x));

  const submit = async () => {
    try {
      const properties = Object.fromEntries(fields.filter((f) => f.k).map((f) => [f.k, f.v]));
      const res = await createRelationship({ fromId, toId, type, properties });
      setMsg(`Relación ${type} creada (id: ${res.data.r?._id})`);
    } catch (e) { setMsg("Error: " + (e.response?.data?.error ?? e.message)); }
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-pin-olive">Crea una relación entre 2 nodos existentes con tipo y mínimo 3 propiedades.</p>
      <div className="flex gap-3 flex-wrap">
        <div>
          <label className="text-xs text-pin-olive">ID Nodo Origen</label>
          <input className="input w-36 mt-1" placeholder="ej. 0" value={fromId} onChange={(e) => setFromId(e.target.value)} />
        </div>
        <div>
          <label className="text-xs text-pin-olive">Tipo de Relación</label>
          <select className="select w-44 mt-1" value={type} onChange={(e) => {
            setType(e.target.value);
            const defaults = {
              FOLLOWS: [{ k:"since",v:"2026-01-01"},{k:"notificationsEnabled",v:"true"},{k:"closeFriend",v:"false"}],
              LIKED_POST: [{k:"likedAt",v:"2026-01-01"},{k:"reactionType",v:"like"},{k:"isActive",v:"true"}],
              TAGGED_WITH: [{k:"taggedAt",v:"2026-01-01"},{k:"isPrimary",v:"true"},{k:"relevanceScore",v:"0.9"}],
              MEMBER_OF: [{k:"joinedAt",v:"2026-01-01"},{k:"role",v:"member"},{k:"isActive",v:"true"}],
            };
            setFields(defaults[e.target.value] || [{k:"",v:""},{k:"",v:""},{k:"",v:""}]);
          }}>
            {REL_TYPES.map((t) => <option key={t}>{t}</option>)}
          </select>
        </div>
        <div>
          <label className="text-xs text-pin-olive">ID Nodo Destino</label>
          <input className="input w-36 mt-1" placeholder="ej. 5" value={toId} onChange={(e) => setToId(e.target.value)} />
        </div>
      </div>
      <div className="space-y-2">
        <p className="text-xs text-pin-olive">Propiedades (mínimo 3)</p>
        {fields.map((f, i) => (
          <div key={i} className="flex gap-2">
            <input className="input w-40" placeholder="clave" value={f.k} onChange={(e) => setField(i, "k", e.target.value)} />
            <input className="input flex-1"  placeholder="valor" value={f.v} onChange={(e) => setField(i, "v", e.target.value)} />
          </div>
        ))}
        <button className="btn-secondary text-xs" onClick={() => setFields([...fields, { k: "", v: "" }])}>+ Prop</button>
      </div>
      <button className="btn-primary" onClick={submit}>Crear Relación</button>
      <Msg msg={msg} />
    </div>
  );
}

// ── Ver relaciones ────────────────────────────────────────────────────────────
function Tab2() {
  const [type, setType] = useState("");
  const [limit, setLimit] = useState(20);
  const [rows, setRows] = useState(null);
  const [msg, setMsg] = useState("");

  const fetch = async () => {
    try {
      const res = await getRelationships({ type: type || undefined, limit });
      setRows(res.data); setMsg("");
    } catch (e) { setMsg("Error: " + (e.response?.data?.error ?? e.message)); }
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-3 flex-wrap items-end">
        <div>
          <label className="text-xs text-pin-olive">Tipo (vacío = todos)</label>
          <select className="select w-44 mt-1" value={type} onChange={(e) => setType(e.target.value)}>
            <option value="">— Todos —</option>
            {REL_TYPES.map((t) => <option key={t}>{t}</option>)}
          </select>
        </div>
        <div>
          <label className="text-xs text-pin-olive">Límite</label>
          <input className="input w-20 mt-1" type="number" value={limit} onChange={(e) => setLimit(parseInt(e.target.value) || 0)} />
        </div>
        <button className="btn-primary" onClick={fetch}>Consultar</button>
      </div>
      <Msg msg={msg} />
      {rows && <Table rows={rows} />}
    </div>
  );
}

// ── Actualizar props de relación ──────────────────────────────────────────────
function Tab3() {
  const [relId, setRelId] = useState("");
  const [fields, setFields] = useState([{ k: "", v: "" }]);
  const [bulkType, setBulkType] = useState("FOLLOWS");
  const [bulkFields, setBulkFields] = useState([{ k: "", v: "" }]);
  const [msg, setMsg] = useState("");

  const setField = (arr, setArr, i, key, val) =>
    setArr(arr.map((x, j) => j === i ? { ...x, [key]: val } : x));

  const submitSingle = async () => {
    try {
      const properties = Object.fromEntries(fields.filter((f) => f.k).map((f) => [f.k, f.v]));
      await updateRelProps(relId, properties);
      setMsg(`Props de relación ${relId} actualizadas`);
    } catch (e) { setMsg("Error: " + (e.response?.data?.error ?? e.message)); }
  };

  const submitBulk = async () => {
    try {
      const properties = Object.fromEntries(bulkFields.filter((f) => f.k).map((f) => [f.k, f.v]));
      const res = await bulkUpdateRelProps({ type: bulkType, properties });
      setMsg(`${res.data.actualizados} relaciones actualizadas`);
    } catch (e) { setMsg("Error: " + (e.response?.data?.error ?? e.message)); }
  };

  return (
    <div className="space-y-5">
      <div className="card space-y-3">
        <p className="text-sm font-semibold text-pin-plum">Actualizar props en 1 relación</p>
        <input className="input w-40" placeholder="ID de la relación" value={relId} onChange={(e) => setRelId(e.target.value)} />
        {fields.map((f, i) => (
          <div key={i} className="flex gap-2">
            <input className="input w-40" placeholder="clave" value={f.k} onChange={(e) => setField(fields, setFields, i, "k", e.target.value)} />
            <input className="input flex-1"  placeholder="valor" value={f.v} onChange={(e) => setField(fields, setFields, i, "v", e.target.value)} />
          </div>
        ))}
        <button className="btn-secondary text-xs" onClick={() => setFields([...fields, { k: "", v: "" }])}>+ Campo</button>
        <button className="btn-primary" onClick={submitSingle}>Actualizar</button>
      </div>

      <div className="card space-y-3">
        <p className="text-sm font-semibold text-pin-plum">Actualizar props en múltiples relaciones (por tipo)</p>
        <select className="select w-44" value={bulkType} onChange={(e) => setBulkType(e.target.value)}>
          {REL_TYPES.map((t) => <option key={t}>{t}</option>)}
        </select>
        {bulkFields.map((f, i) => (
          <div key={i} className="flex gap-2">
            <input className="input w-40" placeholder="clave" value={f.k} onChange={(e) => setField(bulkFields, setBulkFields, i, "k", e.target.value)} />
            <input className="input flex-1"  placeholder="valor" value={f.v} onChange={(e) => setField(bulkFields, setBulkFields, i, "v", e.target.value)} />
          </div>
        ))}
        <button className="btn-secondary text-xs" onClick={() => setBulkFields([...bulkFields, { k: "", v: "" }])}>+ Campo</button>
        <button className="btn-primary" onClick={submitBulk}>Actualizar Múltiples</button>
      </div>
      <Msg msg={msg} />
    </div>
  );
}

// ── Eliminar props de relación ────────────────────────────────────────────────
function Tab4() {
  const [relId, setRelId] = useState("");
  const [propsStr, setPropsStr] = useState("");
  const [bulkType, setBulkType] = useState("FOLLOWS");
  const [bulkProps, setBulkProps] = useState("");
  const [msg, setMsg] = useState("");

  const submitSingle = async () => {
    try {
      const propNames = propsStr.split(",").map((s) => s.trim()).filter(Boolean);
      await deleteRelProps(relId, propNames);
      setMsg(`Props eliminadas de relación ${relId}`);
    } catch (e) { setMsg("Error: " + (e.response?.data?.error ?? e.message)); }
  };

  const submitBulk = async () => {
    try {
      const propNames = bulkProps.split(",").map((s) => s.trim()).filter(Boolean);
      const res = await bulkDeleteRelProps({ type: bulkType, propNames });
      setMsg(`Props eliminadas de ${res.data.modificados} relaciones`);
    } catch (e) { setMsg("Error: " + (e.response?.data?.error ?? e.message)); }
  };

  return (
    <div className="space-y-5">
      <div className="card space-y-3">
        <p className="text-sm font-semibold text-pin-plum">Eliminar props de 1 relación</p>
        <div className="flex gap-2">
          <input className="input w-36" placeholder="ID relación" value={relId} onChange={(e) => setRelId(e.target.value)} />
          <input className="input flex-1" placeholder="props (ej. closeFriend,isActive)" value={propsStr} onChange={(e) => setPropsStr(e.target.value)} />
        </div>
        <button className="btn-danger" onClick={submitSingle}>Eliminar Props</button>
      </div>

      <div className="card space-y-3">
        <p className="text-sm font-semibold text-pin-plum">Eliminar props de múltiples relaciones (por tipo)</p>
        <select className="select w-44" value={bulkType} onChange={(e) => setBulkType(e.target.value)}>
          {REL_TYPES.map((t) => <option key={t}>{t}</option>)}
        </select>
        <input className="input" placeholder="props a eliminar (ej. closeFriend,isActive)" value={bulkProps} onChange={(e) => setBulkProps(e.target.value)} />
        <button className="btn-danger" onClick={submitBulk}>Eliminar Props de Múltiples</button>
      </div>
      <Msg msg={msg} />
    </div>
  );
}

// ── Eliminar relaciones ───────────────────────────────────────────────────────
function Tab5() {
  const [relId, setRelId] = useState("");
  const [bulkType, setBulkType] = useState("LIKED_POST");
  const [bulkLimit, setBulkLimit] = useState(5);
  const [msg, setMsg] = useState("");

  const submitSingle = async () => {
    if (!window.confirm(`¿Eliminar relación ${relId}?`)) return;
    try {
      await deleteRelationship(relId);
      setMsg(`Relación ${relId} eliminada`);
    } catch (e) { setMsg("Error: " + (e.response?.data?.error ?? e.message)); }
  };

  const submitBulk = async () => {
    if (!window.confirm(`¿Eliminar ${bulkLimit} relaciones ${bulkType}?`)) return;
    try {
      const res = await bulkDeleteRelationships({ type: bulkType, limit: bulkLimit });
      setMsg(`${res.data.eliminados} relaciones eliminadas`);
    } catch (e) { setMsg("Error: " + (e.response?.data?.error ?? e.message)); }
  };

  return (
    <div className="space-y-5">
      <div className="card space-y-3">
        <p className="text-sm font-semibold text-pin-plum">Eliminar 1 relación</p>
        <div className="flex gap-2">
          <input className="input w-40" placeholder="ID de la relación" value={relId} onChange={(e) => setRelId(e.target.value)} />
          <button className="btn-danger" onClick={submitSingle}>Eliminar</button>
        </div>
      </div>

      <div className="card space-y-3">
        <p className="text-sm font-semibold text-pin-plum">Eliminar múltiples relaciones</p>
        <div className="flex gap-3 flex-wrap items-end">
          <div>
            <label className="text-xs text-pin-olive">Tipo</label>
            <select className="select w-44 mt-1" value={bulkType} onChange={(e) => setBulkType(e.target.value)}>
              {REL_TYPES.map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs text-pin-olive">Cantidad máxima</label>
            <input className="input w-24 mt-1" type="number" value={bulkLimit} onChange={(e) => setBulkLimit(parseInt(e.target.value) || 0)} />
          </div>
          <button className="btn-danger" onClick={submitBulk}>Eliminar Múltiples</button>
        </div>
      </div>
      <Msg msg={msg} />
    </div>
  );
}

export default function Relationships() {
  const [tab, setTab] = useState(0);
  const tabComponents = [Tab1, Tab2, Tab3, Tab4, Tab5];
  const TabComp = tabComponents[tab];

  return (
    <div className="px-8 py-6 w-full space-y-4">
      <div className="sticky top-0 z-10 bg-white/80 backdrop-blur-md border-b border-pin-fog/60 -mx-1 px-1 py-4 mb-2">
        <h1 className="text-pin-plum font-bold text-xl">Gestión de Relaciones</h1>
        <p className="text-pin-border text-sm">Crea, consulta, actualiza y elimina relaciones del grafo</p>
      </div>
      <div className="flex gap-1 border-b border-pin-fog overflow-x-auto">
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
