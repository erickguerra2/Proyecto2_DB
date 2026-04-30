export default function Table({ rows }) {
  if (!rows || rows.length === 0)
    return <p className="text-gray-500 text-sm mt-2">Sin resultados.</p>;

  const keys = Object.keys(rows[0]);

  const fmt = (v) => {
    if (v === null || v === undefined) return <span className="text-gray-600">—</span>;
    if (typeof v === "boolean") return <span className={v ? "text-green-400" : "text-red-400"}>{String(v)}</span>;
    if (Array.isArray(v)) return <span className="text-yellow-300">[{v.join(", ")}]</span>;
    if (typeof v === "object") return <span className="text-purple-300">{JSON.stringify(v)}</span>;
    return String(v);
  };

  return (
    <div className="overflow-x-auto mt-3">
      <table className="w-full text-sm border-collapse">
        <thead>
          <tr className="border-b border-gray-700">
            {keys.map((k) => (
              <th key={k} className="text-left px-3 py-2 text-gray-400 font-semibold whitespace-nowrap">
                {k}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="border-b border-gray-800 hover:bg-gray-800/50">
              {keys.map((k) => (
                <td key={k} className="px-3 py-2 whitespace-nowrap max-w-xs truncate">
                  {fmt(row[k])}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="text-xs text-gray-600 mt-2">{rows.length} fila(s)</p>
    </div>
  );
}
