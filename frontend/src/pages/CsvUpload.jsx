import { useState, useRef } from "react";
import { uploadCsv } from "../api/client";
import { Upload, Download, FileText, CheckCircle, User, FileText as PostIcon, MessageSquare, Hash, Users } from "lucide-react";

const NODE_TYPES = ["User","Post","Comment","Hashtag","Group"];

const TEMPLATE_HEADERS = {
  User:    "userId,username,email,birthDate,isVerified,followersCount,interests,bio",
  Post:    "postId,content,mediaType,createdAt,likesCount,isPublic,tags,viewCount",
  Comment: "commentId,text,createdAt,likesCount,isEdited,mentions",
  Hashtag: "tagId,name,postCount,createdAt,isTrending,relatedTopics",
  Group:   "groupId,name,description,createdAt,memberCount,isPrivate,topics,rating",
};

const TEMPLATE_EXAMPLE = {
  User:    "user-9001,nuevo_user,nuevo@email.com,2000-05-10,True,0,música|tecnología,Hola soy nuevo",
  Post:    "post-9001,¡Mi primer post!,text,2026-04-30,0,True,tecnología,0.0",
  Comment: "cmt-9001,¡Muy buen post!,2026-04-30,0,False,",
  Hashtag: "tag-9001,neotech,0,2026-04-30,False,tecnología",
  Group:   "grp-9001,Mi Grupo,Descripción del grupo,2026-04-30,1,False,tecnología,5.0",
};

const TYPE_ICON = { 
  User: <User size={16} className="inline mr-1" />, 
  Post: <PostIcon size={16} className="inline mr-1" />, 
  Comment: <MessageSquare size={16} className="inline mr-1" />, 
  Hashtag: <Hash size={16} className="inline mr-1" />, 
  Group: <Users size={16} className="inline mr-1" /> 
};

export default function CsvUpload() {
  const [nodeType, setNodeType] = useState("User");
  const [file,     setFile]     = useState(null);
  const [result,   setResult]   = useState(null);
  const [loading,  setLoading]  = useState(false);
  const [msg,      setMsg]      = useState("");
  const fileRef = useRef();

  const submit = async () => {
    if (!file) return setMsg("Error: selecciona un archivo CSV primero");
    setLoading(true); setMsg("");
    try {
      const res = await uploadCsv(file, nodeType);
      setResult(res.data);
      setMsg(`${res.data.mensaje}`);
      setFile(null);
      if (fileRef.current) fileRef.current.value = "";
    } catch (e) {
      setMsg("Error: " + (e.response?.data?.error ?? e.message));
    } finally { setLoading(false); }
  };

  const downloadTemplate = () => {
    const content = `${TEMPLATE_HEADERS[nodeType]}\n${TEMPLATE_EXAMPLE[nodeType]}`;
    const blob = new Blob([content], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `template_${nodeType.toLowerCase()}.csv`;
    a.click();
  };

  const isOk = msg && !msg.startsWith("Error");

  return (
    <div className="px-8 py-6 w-full">
      <div className="sticky top-0 z-10 bg-white/80 backdrop-blur-md border-b border-pin-fog/60 -mx-1 px-1 py-4 mb-6">
        <h1 className="text-pin-plum font-bold text-xl">Cargar CSV</h1>
        <p className="text-pin-border text-sm">Importa nodos nuevos a Neo4j desde un archivo CSV</p>
      </div>

      <div className="bg-white border border-pin-fog rounded-2xl p-6 space-y-6">
        {/* Node type selector */}
        <div>
          <label className="text-xs text-pin-olive font-medium block mb-2">Tipo de nodo</label>
          <div className="flex gap-2 flex-wrap">
            {NODE_TYPES.map(t => (
              <button
                key={t}
                onClick={() => { setNodeType(t); setResult(null); setMsg(""); }}
                className={`px-4 py-2 rounded-xl text-sm font-medium border transition-all flex items-center gap-1.5 ${
                  nodeType === t
                    ? "bg-pin-red border-pin-red text-white"
                    : "bg-pin-fog border-pin-sand text-pin-plum hover:border-pin-olive"
                }`}
              >
                <span>{TYPE_ICON[t]}</span> {t}
              </button>
            ))}
          </div>
        </div>

        {/* Format info */}
        <div className="bg-pin-fog/60 border border-pin-sand/50 rounded-xl p-4">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs text-pin-olive">
              Columnas para <span className="text-pin-focus font-semibold">{nodeType}</span>
            </p>
            <button
              onClick={downloadTemplate}
              className="flex items-center gap-1 text-xs text-cyan-400 hover:text-cyan-300 transition-colors"
            >
              <Download size={12} /> Plantilla
            </button>
          </div>
          <code className="text-xs text-emerald-400 break-all block">{TEMPLATE_HEADERS[nodeType]}</code>
          <p className="text-xs text-pin-border mt-2">
            Listas separadas con <code className="text-yellow-400">|</code> · Booleanos: <code className="text-yellow-400">True/False</code>
          </p>
        </div>

        {/* File upload */}
        <div>
          <label className="text-xs text-pin-olive font-medium block mb-2">Archivo CSV</label>
          <div className={`border-2 border-dashed rounded-xl p-8 text-center transition-all ${
            file ? "border-pin-red/50 bg-pin-red/5" : "border-pin-sand hover:border-pin-olive"
          }`}>
            <input
              ref={fileRef}
              type="file"
              accept=".csv"
              onChange={e => setFile(e.target.files[0])}
              className="hidden"
              id="csv-file"
            />
            <label htmlFor="csv-file" className="cursor-pointer">
              {file ? (
                <div className="flex items-center justify-center gap-2 text-pin-focus">
                  <FileText size={20} />
                  <div className="text-left">
                    <p className="text-sm font-medium">{file.name}</p>
                    <p className="text-xs text-pin-border">{(file.size / 1024).toFixed(1)} KB</p>
                  </div>
                </div>
              ) : (
                <div>
                  <Upload size={24} className="mx-auto text-pin-olive mb-2" />
                  <p className="text-sm text-pin-olive">Haz clic para seleccionar un CSV</p>
                  <p className="text-xs text-pin-olive mt-1">o arrastra el archivo aquí</p>
                </div>
              )}
            </label>
          </div>
        </div>

        <button
          className="btn-primary w-full flex items-center justify-center gap-2"
          onClick={submit}
          disabled={loading || !file}
        >
          {loading ? (
            <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Cargando...</>
          ) : (
            <><Upload size={15} /> Cargar {nodeType}s a Neo4j</>
          )}
        </button>

        {msg && (
          <div className={`px-4 py-3 rounded-xl text-sm flex items-center gap-2 ${
            isOk
              ? "bg-emerald-900/30 text-emerald-300 border border-emerald-700/30"
              : "bg-red-900/30 text-red-300 border border-red-700/30"
          }`}>
            {isOk && <CheckCircle size={15} />}
            {msg}
          </div>
        )}

        {result && (
          <div className="bg-pin-fog rounded-xl p-4">
            <p className="text-pin-olive text-sm">
              Nodos cargados: <span className="text-pin-focus font-bold text-base">{result.total}</span>
            </p>
          </div>
        )}
      </div>

      {/* Carga masiva */}
      <div className="bg-white border border-pin-fog rounded-2xl p-5 mt-4 space-y-3">
        <h2 className="text-pin-plum font-semibold text-sm">Carga masiva inicial (5,000+ nodos)</h2>
        <p className="text-sm text-pin-olive">Ejecutar una vez para cargar todos los datos a AuraDB:</p>
        <div className="bg-pin-fog rounded-xl p-4 space-y-1.5">
          {["cd data/", "pip install -r requirements.txt", "python generate_data.py", "python load_data.py"].map(cmd => (
            <code key={cmd} className="text-xs text-emerald-400 block">$ {cmd}</code>
          ))}
        </div>
      </div>
    </div>
  );
}
