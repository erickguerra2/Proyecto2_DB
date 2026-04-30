import { useState, useRef } from "react";
import { uploadCsv } from "../api/client";

const NODE_TYPES = ["User", "Post", "Comment", "Hashtag", "Group"];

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

export default function CsvUpload() {
  const [nodeType, setNodeType] = useState("User");
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");
  const fileRef = useRef();

  const submit = async () => {
    if (!file) return setMsg("Error: selecciona un archivo CSV");
    setLoading(true);
    setMsg("");
    try {
      const res = await uploadCsv(file, nodeType);
      setResult(res.data);
      setMsg(`✓ ${res.data.mensaje}`);
      setFile(null);
      if (fileRef.current) fileRef.current.value = "";
    } catch (e) {
      setMsg("Error: " + (e.response?.data?.error ?? e.message));
    } finally {
      setLoading(false);
    }
  };

  const downloadTemplate = () => {
    const content = `${TEMPLATE_HEADERS[nodeType]}\n${TEMPLATE_EXAMPLE[nodeType]}`;
    const blob = new Blob([content], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `template_${nodeType.toLowerCase()}.csv`;
    a.click();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1>Carga de Datos — CSV</h1>
        <p className="text-gray-400 text-sm mt-1">
          Carga nodos nuevos a Neo4j desde un archivo CSV. Se crean/actualizan nodos con MERGE.
        </p>
      </div>

      <div className="card space-y-5">
        {/* Selección de tipo */}
        <div>
          <label className="block text-xs text-gray-400 mb-1">Tipo de nodo a cargar</label>
          <div className="flex gap-2 flex-wrap">
            {NODE_TYPES.map((t) => (
              <button
                key={t}
                onClick={() => setNodeType(t)}
                className={`px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${
                  nodeType === t ? "bg-sky-700 border-sky-500 text-white" : "bg-gray-800 border-gray-700 text-gray-300 hover:border-gray-500"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Formato esperado */}
        <div className="bg-gray-800 rounded-lg p-4">
          <p className="text-xs text-gray-400 mb-1">Columnas requeridas para <span className="text-sky-400 font-semibold">{nodeType}</span>:</p>
          <code className="text-xs text-green-300 break-all">{TEMPLATE_HEADERS[nodeType]}</code>
          <p className="text-xs text-gray-500 mt-2">Las listas se separan con <code className="text-yellow-400">|</code>. Los booleanos como <code className="text-yellow-400">True/False</code>.</p>
          <button className="btn-secondary text-xs mt-3" onClick={downloadTemplate}>
            ↓ Descargar plantilla CSV
          </button>
        </div>

        {/* Upload */}
        <div>
          <label className="block text-xs text-gray-400 mb-1">Archivo CSV</label>
          <input
            ref={fileRef}
            type="file"
            accept=".csv"
            onChange={(e) => setFile(e.target.files[0])}
            className="block w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:bg-sky-700 file:text-white hover:file:bg-sky-600 cursor-pointer"
          />
          {file && <p className="text-xs text-gray-400 mt-1">Archivo: {file.name} ({(file.size / 1024).toFixed(1)} KB)</p>}
        </div>

        <button className="btn-primary w-full" onClick={submit} disabled={loading}>
          {loading ? "Cargando..." : `Cargar ${nodeType}s desde CSV`}
        </button>

        {msg && (
          <div className={`px-3 py-2 rounded-lg text-sm ${msg.startsWith("Error") ? "bg-red-900/50 text-red-300" : "bg-green-900/50 text-green-300"}`}>
            {msg}
          </div>
        )}

        {result && (
          <div className="bg-gray-800 rounded-lg p-4 text-sm">
            <p className="text-gray-200 font-semibold">Resultado</p>
            <p className="text-gray-400 mt-1">Nodos cargados: <span className="text-sky-400 font-bold">{result.total}</span></p>
          </div>
        )}
      </div>

      {/* Info de carga masiva */}
      <div className="card">
        <h2 className="mb-3">Carga masiva inicial</h2>
        <p className="text-sm text-gray-400">
          Los datos iniciales (5,000+ nodos) se cargan con el script Python:
        </p>
        <div className="bg-gray-800 rounded-lg p-3 mt-3 space-y-1">
          <code className="text-xs text-green-300 block">cd data/</code>
          <code className="text-xs text-green-300 block">pip install -r requirements.txt</code>
          <code className="text-xs text-green-300 block">python generate_data.py</code>
          <code className="text-xs text-green-300 block">python load_data.py</code>
        </div>
      </div>
    </div>
  );
}
