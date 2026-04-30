import { NavLink } from "react-router-dom";

const links = [
  { to: "/",             label: "Dashboard" },
  { to: "/nodes",        label: "Nodos" },
  { to: "/relationships",label: "Relaciones" },
  { to: "/queries",      label: "Consultas" },
  { to: "/csv",          label: "Cargar CSV" },
  { to: "/datasci",      label: "Data Science" },
];

export default function Navbar() {
  return (
    <nav className="bg-gray-900 border-b border-gray-800 px-6 py-3 flex items-center gap-6">
      <span className="text-sky-400 font-bold text-lg mr-4">🌐 SocialGraph</span>
      {links.map((l) => (
        <NavLink
          key={l.to}
          to={l.to}
          end={l.to === "/"}
          className={({ isActive }) =>
            `text-sm font-medium transition-colors ${isActive ? "text-sky-400" : "text-gray-400 hover:text-gray-100"}`
          }
        >
          {l.label}
        </NavLink>
      ))}
    </nav>
  );
}
