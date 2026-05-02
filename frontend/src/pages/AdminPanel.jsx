import { useState } from "react";
import Table from "../components/Table";
import {
  createNode, getNodes, getNodeById,
  updateNodeProps, bulkUpdateNodes,
  deleteNodeProps, bulkDeleteNodeProps,
  deleteNode, bulkDeleteNodes,
  createRelationship, getRelationships,
  updateRelProps, bulkUpdateRelProps,
  deleteRelProps, bulkDeleteRelProps,
  deleteRelationship, bulkDeleteRelationships,
} from "../api/client";

const LABELS  = ["User","Post","Comment","Hashtag","Group","Moderator","Admin","Influencer","Brand"];
const REL_TYPES = ["FOLLOWS","POSTED","LIKED_POST","COMMENTED_ON","REPLIED_TO","TAGGED_WITH","SHARED","MEMBER_OF","BELONGS_TO","BLOCKED","SAVED_POST","LIKED_COMMENT"];

function Msg({ msg }) {
  if (!msg) return null;
  const ok = !msg.startsWith("Error");
  return (
    <div className={`px-4 py-2 rounded-xl text-sm mt-2 ${ok ? "bg-emerald-900/40 text-emerald-300 border border-emerald-700/30" : "bg-red-900/40 text-red-300 border border-red-700/30"}`}>
      {msg}
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-4">
      <h3 className="text-white font-semibold text-sm border-b border-zinc-800 pb-3">{title}</h3>
      {children}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// NODES
// ─────────────────────────────────────────────────────────────────────────────

function CreateNode1Label() {
  const [label, setLabel] = useState("User");
  const [props, setProps] = useState('{"userId":"u-test","username":"test_user"}');
  const [msg,   setMsg]   = useState("");
  const submit = async () => {
    try {
      await createNode([label], JSON.parse(props));
      setMsg(`✓ Nodo :${label} creado`);
    } catch (e) { setMsg("Error: " + (e.response?.data?.error ?? e.message)); }
  };
  return (
    <Section title="📌 Crear nodo con 1 label">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs text-zinc-400 block mb-1">Label</label>
          <select className="input" value={label} onChange={e => setLabel(e.target.value)}>
            {LABELS.map(l => <option key={l}>{l}</option>)}
          </select>
        </div>
        <div>
          <label className="text-xs text-zinc-400 block mb-1">Propiedades (JSON)</label>
          <input className="input" value={props} onChange={e => setProps(e.target.value)} />
        </div>
      </div>
      <button className="btn-primary" onClick={submit}>Crear</button>
      <Msg msg={msg} />
    </Section>
  );
}

function CreateNode2Labels() {
  const [l1,   setL1]   = useState("User");
  const [l2,   setL2]   = useState("Moderator");
  const [props, setProps] = useState('{"userId":"u-mod-01","username":"mod_user","email":"mod@test.com","birthDate":"1995-01-01","isVerified":true,"followersCount":500,"interests":["comunidad"],"bio":"Soy moderador"}');
  const [msg,   setMsg]  = useState("");
  const submit = async () => {
    try {
      await createNode([l1, l2], JSON.parse(props));
      setMsg(`✓ Nodo :${l1}:${l2} creado`);
    } catch (e) { setMsg("Error: " + (e.response?.data?.error ?? e.message)); }
  };
  return (
    <Section title="🏷️ Crear nodo con 2+ labels">
      <p className="text-zinc-500 text-xs">Los nodos multi-label permiten que un usuario sea también Moderator, Admin o Influencer.</p>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs text-zinc-400 block mb-1">Label 1</label>
          <select className="input" value={l1} onChange={e => setL1(e.target.value)}>
            {LABELS.map(l => <option key={l}>{l}</option>)}
          </select>
        </div>
        <div>
          <label className="text-xs text-zinc-400 block mb-1">Label 2</label>
          <select className="input" value={l2} onChange={e => setL2(e.target.value)}>
            {LABELS.map(l => <option key={l}>{l}</option>)}
          </select>
        </div>
      </div>
      <div>
        <label className="text-xs text-zinc-400 block mb-1">Propiedades (JSON con 5+ props)</label>
        <textarea className="input h-24 resize-none font-mono text-xs" value={props} onChange={e => setProps(e.target.value)} />
      </div>
      <button className="btn-primary" onClick={submit}>Crear nodo multi-label</button>
      <Msg msg={msg} />
    </Section>
  );
}

function ReadNodes() {
  const [label,  setLabel]  = useState("User");
  const [filter, setFilter] = useState("");
  const [nodeId, setNodeId] = useState("");
  const [aggr,   setAggr]   = useState(false);
  const [result, setResult] = useState(null);
  const [msg,    setMsg]    = useState("");

  const search = async () => {
    try {
      const params = { label, limit: 20 };
      if (filter) params.filter = filter;
      if (aggr)   params.aggregate = "true";
      const res = await getNodes(params);
      setResult(res.data); setMsg("");
    } catch (e) { setMsg("Error: " + (e.response?.data?.error ?? e.message)); }
  };

  const byId = async () => {
    try {
      const res = await getNodeById(nodeId);
      setResult({ filas: [res.data] }); setMsg("");
    } catch (e) { setMsg("Error: " + (e.response?.data?.error ?? e.message)); }
  };

  return (
    <Section title="🔍 Ver / Filtrar nodos">
      <div className="grid grid-cols-3 gap-3">
        <div>
          <label className="text-xs text-zinc-400 block mb-1">Label</label>
          <select className="input" value={label} onChange={e => setLabel(e.target.value)}>
            {LABELS.slice(0,5).map(l => <option key={l}>{l}</option>)}
          </select>
        </div>
        <div>
          <label className="text-xs text-zinc-400 block mb-1">Filtro (ej: username=juan)</label>
          <input className="input" value={filter} onChange={e => setFilter(e.target.value)} placeholder="prop=valor" />
        </div>
        <div className="flex items-end gap-2">
          <label className="flex items-center gap-2 text-xs text-zinc-400 mb-2 cursor-pointer">
            <input type="checkbox" checked={aggr} onChange={e => setAggr(e.target.checked)} className="accent-violet-600" />
            Agregar datos
          </label>
        </div>
      </div>
      <div className="flex gap-2 flex-wrap">
        <button className="btn-primary" onClick={search}>Consultar muchos</button>
        <div className="flex gap-2">
          <input className="input w-32" placeholder="ID interno" value={nodeId} onChange={e => setNodeId(e.target.value)} />
          <button className="btn-ghost" onClick={byId}>Consultar 1</button>
        </div>
      </div>
      <Msg msg={msg} />
      {result && <Table rows={result.filas ?? [result]} />}
    </Section>
  );
}

function UpdateNodeProps() {
  const [nodeId,  setNodeId]  = useState("");
  const [props,   setProps]   = useState('{"bio":"Bio actualizada"}');
  const [bLabel,  setBLabel]  = useState("User");
  const [bFilter, setBFilter] = useState("");
  const [bProps,  setBProps]  = useState('{"isVerified":true}');
  const [msg,     setMsg]     = useState("");

  const single = async () => {
    try {
      await updateNodeProps(nodeId, JSON.parse(props));
      setMsg("✓ Propiedades actualizadas en nodo " + nodeId);
    } catch (e) { setMsg("Error: " + (e.response?.data?.error ?? e.message)); }
  };

  const bulk = async () => {
    try {
      const res = await bulkUpdateNodes({ label: bLabel, filter: bFilter, properties: JSON.parse(bProps) });
      setMsg(`✓ ${res.data.actualizados} nodo(s) actualizados`);
    } catch (e) { setMsg("Error: " + (e.response?.data?.error ?? e.message)); }
  };

  return (
    <Section title="✏️ Actualizar propiedades de nodos">
      <div className="space-y-4">
        <div>
          <p className="text-xs text-violet-400 font-medium mb-2">Un solo nodo</p>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-zinc-400 block mb-1">ID interno del nodo</label>
              <input className="input" value={nodeId} onChange={e => setNodeId(e.target.value)} placeholder="Ej: 42" />
            </div>
            <div>
              <label className="text-xs text-zinc-400 block mb-1">Propiedades (JSON)</label>
              <input className="input" value={props} onChange={e => setProps(e.target.value)} />
            </div>
          </div>
          <button className="btn-primary mt-2" onClick={single}>Actualizar 1 nodo</button>
        </div>
        <div className="border-t border-zinc-800 pt-4">
          <p className="text-xs text-cyan-400 font-medium mb-2">Múltiples nodos</p>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-xs text-zinc-400 block mb-1">Label</label>
              <select className="input" value={bLabel} onChange={e => setBLabel(e.target.value)}>
                {LABELS.slice(0,5).map(l => <option key={l}>{l}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-zinc-400 block mb-1">Filtro (opcional)</label>
              <input className="input" value={bFilter} onChange={e => setBFilter(e.target.value)} placeholder="prop=valor" />
            </div>
            <div>
              <label className="text-xs text-zinc-400 block mb-1">Nuevas props (JSON)</label>
              <input className="input" value={bProps} onChange={e => setBProps(e.target.value)} />
            </div>
          </div>
          <button className="btn-ghost mt-2" onClick={bulk}>Actualizar múltiples</button>
        </div>
      </div>
      <Msg msg={msg} />
    </Section>
  );
}

function DeleteNodeProps() {
  const [nodeId, setNodeId] = useState("");
  const [props,  setProps]  = useState("bio");
  const [bLabel, setBLabel] = useState("User");
  const [bProps, setBProps] = useState("bio");
  const [bFilter,setBFilter]= useState("");
  const [msg,    setMsg]    = useState("");

  const single = async () => {
    try {
      await deleteNodeProps(nodeId, props.split(",").map(s => s.trim()));
      setMsg("✓ Propiedad(es) eliminadas del nodo " + nodeId);
    } catch (e) { setMsg("Error: " + (e.response?.data?.error ?? e.message)); }
  };

  const bulk = async () => {
    try {
      const res = await bulkDeleteNodeProps({ label: bLabel, filter: bFilter, propNames: bProps.split(",").map(s => s.trim()) });
      setMsg(`✓ Props eliminadas de ${res.data.actualizados} nodo(s)`);
    } catch (e) { setMsg("Error: " + (e.response?.data?.error ?? e.message)); }
  };

  return (
    <Section title="🗑️ Eliminar propiedades de nodos">
      <div className="space-y-4">
        <div>
          <p className="text-xs text-violet-400 font-medium mb-2">Un solo nodo</p>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-zinc-400 block mb-1">ID del nodo</label>
              <input className="input" value={nodeId} onChange={e => setNodeId(e.target.value)} placeholder="Ej: 42" />
            </div>
            <div>
              <label className="text-xs text-zinc-400 block mb-1">Props a eliminar (separadas por coma)</label>
              <input className="input" value={props} onChange={e => setProps(e.target.value)} placeholder="bio,email" />
            </div>
          </div>
          <button className="btn-danger mt-2" onClick={single}>Eliminar props de 1 nodo</button>
        </div>
        <div className="border-t border-zinc-800 pt-4">
          <p className="text-xs text-red-400 font-medium mb-2">Múltiples nodos</p>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-xs text-zinc-400 block mb-1">Label</label>
              <select className="input" value={bLabel} onChange={e => setBLabel(e.target.value)}>
                {LABELS.slice(0,5).map(l => <option key={l}>{l}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-zinc-400 block mb-1">Filtro (opcional)</label>
              <input className="input" value={bFilter} onChange={e => setBFilter(e.target.value)} placeholder="prop=valor" />
            </div>
            <div>
              <label className="text-xs text-zinc-400 block mb-1">Props a eliminar</label>
              <input className="input" value={bProps} onChange={e => setBProps(e.target.value)} placeholder="bio" />
            </div>
          </div>
          <button className="btn-danger mt-2" onClick={bulk}>Eliminar props de múltiples</button>
        </div>
      </div>
      <Msg msg={msg} />
    </Section>
  );
}

function DeleteNodes() {
  const [nodeId,  setNodeId]  = useState("");
  const [bLabel,  setBLabel]  = useState("User");
  const [bFilter, setBFilter] = useState("");
  const [msg,     setMsg]     = useState("");

  const single = async () => {
    try {
      await deleteNode(nodeId);
      setMsg("✓ Nodo " + nodeId + " eliminado");
    } catch (e) { setMsg("Error: " + (e.response?.data?.error ?? e.message)); }
  };

  const bulk = async () => {
    try {
      const res = await bulkDeleteNodes({ label: bLabel, filter: bFilter });
      setMsg(`✓ ${res.data.eliminados} nodo(s) eliminados`);
    } catch (e) { setMsg("Error: " + (e.response?.data?.error ?? e.message)); }
  };

  return (
    <Section title="❌ Eliminar nodos">
      <div className="space-y-4">
        <div>
          <p className="text-xs text-violet-400 font-medium mb-2">Un solo nodo</p>
          <div className="flex gap-3">
            <input className="input" value={nodeId} onChange={e => setNodeId(e.target.value)} placeholder="ID interno del nodo" />
            <button className="btn-danger" onClick={single}>Eliminar 1</button>
          </div>
        </div>
        <div className="border-t border-zinc-800 pt-4">
          <p className="text-xs text-red-400 font-medium mb-2">Múltiples nodos</p>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-zinc-400 block mb-1">Label</label>
              <select className="input" value={bLabel} onChange={e => setBLabel(e.target.value)}>
                {LABELS.slice(0,5).map(l => <option key={l}>{l}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-zinc-400 block mb-1">Filtro (ej: isPublic=false)</label>
              <input className="input" value={bFilter} onChange={e => setBFilter(e.target.value)} />
            </div>
          </div>
          <button className="btn-danger mt-2" onClick={bulk}>Eliminar múltiples</button>
        </div>
      </div>
      <Msg msg={msg} />
    </Section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// RELATIONSHIPS
// ─────────────────────────────────────────────────────────────────────────────

function CreateRel() {
  const [type,   setType]   = useState("FOLLOWS");
  const [fromId, setFromId] = useState("");
  const [toId,   setToId]   = useState("");
  const [props,  setProps]  = useState('{"since":"2026-01-01","notificationsEnabled":true,"closeFriend":false}');
  const [msg,    setMsg]    = useState("");

  const submit = async () => {
    try {
      await createRelationship({ fromId: Number(fromId), toId: Number(toId), type, properties: JSON.parse(props) });
      setMsg(`✓ Relación :${type} creada`);
    } catch (e) { setMsg("Error: " + (e.response?.data?.error ?? e.message)); }
  };

  return (
    <Section title="🔗 Crear relación con propiedades">
      <div className="grid grid-cols-3 gap-3">
        <div>
          <label className="text-xs text-zinc-400 block mb-1">Tipo de relación</label>
          <select className="input" value={type} onChange={e => setType(e.target.value)}>
            {REL_TYPES.map(r => <option key={r}>{r}</option>)}
          </select>
        </div>
        <div>
          <label className="text-xs text-zinc-400 block mb-1">ID nodo origen</label>
          <input className="input" value={fromId} onChange={e => setFromId(e.target.value)} placeholder="Ej: 5" />
        </div>
        <div>
          <label className="text-xs text-zinc-400 block mb-1">ID nodo destino</label>
          <input className="input" value={toId} onChange={e => setToId(e.target.value)} placeholder="Ej: 12" />
        </div>
      </div>
      <div>
        <label className="text-xs text-zinc-400 block mb-1">Propiedades (JSON — mínimo 3)</label>
        <textarea className="input h-16 resize-none font-mono text-xs" value={props} onChange={e => setProps(e.target.value)} />
      </div>
      <button className="btn-primary" onClick={submit}>Crear relación</button>
      <Msg msg={msg} />
    </Section>
  );
}

function ReadRels() {
  const [type,   setType]   = useState("FOLLOWS");
  const [result, setResult] = useState(null);
  const [msg,    setMsg]    = useState("");

  const search = async () => {
    try {
      const res = await getRelationships({ type, limit: 20 });
      setResult(res.data); setMsg("");
    } catch (e) { setMsg("Error: " + (e.response?.data?.error ?? e.message)); }
  };

  return (
    <Section title="🔍 Ver relaciones">
      <div className="flex gap-3">
        <select className="input" value={type} onChange={e => setType(e.target.value)}>
          {REL_TYPES.map(r => <option key={r}>{r}</option>)}
        </select>
        <button className="btn-primary" onClick={search}>Consultar</button>
      </div>
      <Msg msg={msg} />
      {result && <Table rows={result.filas ?? []} />}
    </Section>
  );
}

function ManageRelProps() {
  const [relId,   setRelId]   = useState("");
  const [props,   setProps]   = useState('{"notificationsEnabled":false}');
  const [bType,   setBType]   = useState("FOLLOWS");
  const [bProps,  setBProps]  = useState('{"closeFriend":true}');
  const [dRelId,  setDRelId]  = useState("");
  const [dProps,  setDProps]  = useState("closeFriend");
  const [bdType,  setBdType]  = useState("FOLLOWS");
  const [bdProps, setBdProps] = useState("closeFriend");
  const [msg,     setMsg]     = useState("");

  const updateSingle = async () => {
    try {
      await updateRelProps(relId, JSON.parse(props));
      setMsg("✓ Propiedades de relación " + relId + " actualizadas");
    } catch (e) { setMsg("Error: " + (e.response?.data?.error ?? e.message)); }
  };

  const updateBulk = async () => {
    try {
      const res = await bulkUpdateRelProps({ type: bType, properties: JSON.parse(bProps) });
      setMsg(`✓ ${res.data.actualizados} relaciones actualizadas`);
    } catch (e) { setMsg("Error: " + (e.response?.data?.error ?? e.message)); }
  };

  const deleteSingle = async () => {
    try {
      await deleteRelProps(dRelId, dProps.split(",").map(s => s.trim()));
      setMsg("✓ Props eliminadas de relación " + dRelId);
    } catch (e) { setMsg("Error: " + (e.response?.data?.error ?? e.message)); }
  };

  const deleteBulk = async () => {
    try {
      const res = await bulkDeleteRelProps({ type: bdType, propNames: bdProps.split(",").map(s => s.trim()) });
      setMsg(`✓ Props eliminadas de ${res.data.actualizados} relaciones`);
    } catch (e) { setMsg("Error: " + (e.response?.data?.error ?? e.message)); }
  };

  return (
    <Section title="⚙️ Gestión de propiedades de relaciones">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Update single */}
        <div className="space-y-2">
          <p className="text-xs text-violet-400 font-medium">Actualizar 1 relación</p>
          <input className="input" placeholder="ID relación" value={relId} onChange={e => setRelId(e.target.value)} />
          <input className="input" placeholder='{"prop":"valor"}' value={props} onChange={e => setProps(e.target.value)} />
          <button className="btn-primary w-full text-xs" onClick={updateSingle}>Actualizar</button>
        </div>
        {/* Update bulk */}
        <div className="space-y-2">
          <p className="text-xs text-cyan-400 font-medium">Actualizar múltiples relaciones</p>
          <select className="input" value={bType} onChange={e => setBType(e.target.value)}>
            {REL_TYPES.map(r => <option key={r}>{r}</option>)}
          </select>
          <input className="input" placeholder='{"prop":"valor"}' value={bProps} onChange={e => setBProps(e.target.value)} />
          <button className="btn-ghost w-full text-xs" onClick={updateBulk}>Actualizar todas</button>
        </div>
        {/* Delete single */}
        <div className="space-y-2">
          <p className="text-xs text-orange-400 font-medium">Eliminar props de 1 relación</p>
          <input className="input" placeholder="ID relación" value={dRelId} onChange={e => setDRelId(e.target.value)} />
          <input className="input" placeholder="prop1,prop2" value={dProps} onChange={e => setDProps(e.target.value)} />
          <button className="btn-danger w-full text-xs" onClick={deleteSingle}>Eliminar props</button>
        </div>
        {/* Delete bulk */}
        <div className="space-y-2">
          <p className="text-xs text-red-400 font-medium">Eliminar props de múltiples relaciones</p>
          <select className="input" value={bdType} onChange={e => setBdType(e.target.value)}>
            {REL_TYPES.map(r => <option key={r}>{r}</option>)}
          </select>
          <input className="input" placeholder="prop1,prop2" value={bdProps} onChange={e => setBdProps(e.target.value)} />
          <button className="btn-danger w-full text-xs" onClick={deleteBulk}>Eliminar de todas</button>
        </div>
      </div>
      <Msg msg={msg} />
    </Section>
  );
}

function DeleteRels() {
  const [relId,  setRelId]  = useState("");
  const [bType,  setBType]  = useState("FOLLOWS");
  const [bFilter,setBFilter]= useState("");
  const [msg,    setMsg]    = useState("");

  const single = async () => {
    try {
      await deleteRelationship(relId);
      setMsg("✓ Relación " + relId + " eliminada");
    } catch (e) { setMsg("Error: " + (e.response?.data?.error ?? e.message)); }
  };

  const bulk = async () => {
    try {
      const res = await bulkDeleteRelationships({ type: bType, filter: bFilter });
      setMsg(`✓ ${res.data.eliminados} relaciones eliminadas`);
    } catch (e) { setMsg("Error: " + (e.response?.data?.error ?? e.message)); }
  };

  return (
    <Section title="❌ Eliminar relaciones">
      <div className="space-y-4">
        <div>
          <p className="text-xs text-violet-400 font-medium mb-2">Una relación</p>
          <div className="flex gap-3">
            <input className="input" value={relId} onChange={e => setRelId(e.target.value)} placeholder="ID interno de la relación" />
            <button className="btn-danger" onClick={single}>Eliminar 1</button>
          </div>
        </div>
        <div className="border-t border-zinc-800 pt-4">
          <p className="text-xs text-red-400 font-medium mb-2">Múltiples relaciones</p>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-zinc-400 block mb-1">Tipo</label>
              <select className="input" value={bType} onChange={e => setBType(e.target.value)}>
                {REL_TYPES.map(r => <option key={r}>{r}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-zinc-400 block mb-1">Filtro (opcional)</label>
              <input className="input" value={bFilter} onChange={e => setBFilter(e.target.value)} placeholder="prop=valor" />
            </div>
          </div>
          <button className="btn-danger mt-2" onClick={bulk}>Eliminar múltiples</button>
        </div>
      </div>
      <Msg msg={msg} />
    </Section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN
// ─────────────────────────────────────────────────────────────────────────────

const TABS = ["Nodos", "Relaciones"];

export default function AdminPanel() {
  const [tab, setTab] = useState(0);

  return (
    <div className="px-8 py-6 max-w-4xl mx-auto">
      <div className="sticky top-0 z-10 bg-zinc-950/80 backdrop-blur-md border-b border-zinc-800/60 -mx-1 px-1 py-4 mb-6">
        <h1 className="text-white font-bold text-xl">Panel de Administración</h1>
        <p className="text-zinc-500 text-sm">Operaciones CRUD completas sobre Neo4j</p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-zinc-800 mb-6">
        {TABS.map((t, i) => (
          <button key={t} onClick={() => setTab(i)} className={i === tab ? "tab-active" : "tab-inactive"}>
            {t}
          </button>
        ))}
      </div>

      {tab === 0 && (
        <div className="space-y-4">
          <CreateNode1Label />
          <CreateNode2Labels />
          <ReadNodes />
          <UpdateNodeProps />
          <DeleteNodeProps />
          <DeleteNodes />
        </div>
      )}

      {tab === 1 && (
        <div className="space-y-4">
          <CreateRel />
          <ReadRels />
          <ManageRelProps />
          <DeleteRels />
        </div>
      )}
    </div>
  );
}
