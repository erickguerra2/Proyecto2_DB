export default function Table({ rows }) {
  if (!rows || rows.length === 0)
    return <p className="text-pin-olive text-sm mt-2 font-medium">Sin resultados.</p>;

  const keys = Object.keys(rows[0]);

  const fmt = (v) => {
    if (v === null || v === undefined) return <span className="text-pin-border font-medium">—</span>;
    if (typeof v === "boolean") return <span className={`font-semibold ${v ? "text-pin-green" : "text-pin-red"}`}>{String(v)}</span>;
    if (Array.isArray(v)) return <span className="text-pin-focus font-medium">[{v.join(", ")}]</span>;
    if (typeof v === "object") return <span className="text-purple-600 font-medium">{JSON.stringify(v)}</span>;
    return <span className="text-pin-plum font-medium">{String(v)}</span>;
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm border-collapse">
        <thead>
          <tr className="border-b-2 border-pin-border/30">
            {keys.map((k) => (
              <th key={k} className="text-left px-4 py-3 text-pin-olive font-bold whitespace-nowrap bg-pin-fog/30">
                {k}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="border-b border-pin-fog hover:bg-pin-sand/50 transition-colors">
              {keys.map((k) => (
                <td key={k} className="px-4 py-3 whitespace-nowrap max-w-xs truncate">
                  {fmt(row[k])}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
