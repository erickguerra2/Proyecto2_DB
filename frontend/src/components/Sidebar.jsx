import { Link, useLocation } from "react-router-dom";
import {
  Home, Compass, Users, Search, Zap, Settings, Upload, Sparkles
} from "lucide-react";

const navItems = [
  { path: "/",        icon: Home,     label: "Inicio"       },
  { path: "/explore", icon: Compass,  label: "Explorar"     },
  { path: "/groups",  icon: Users,    label: "Grupos"       },
  { path: "/queries", icon: Search,   label: "Consultas"    },
  { path: "/datasci", icon: Zap,      label: "Data Science" },
  { path: "/admin",   icon: Settings, label: "Admin CRUD"   },
  { path: "/csv",     icon: Upload,   label: "Cargar CSV"   },
];

export default function Sidebar() {
  const { pathname } = useLocation();

  return (
    <aside className="fixed left-0 top-0 h-full w-64 bg-zinc-900 border-r border-zinc-800 flex flex-col z-20">
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-6 border-b border-zinc-800">
        <div className="w-9 h-9 bg-gradient-to-br from-violet-600 to-cyan-500 rounded-xl flex items-center justify-center shadow-lg">
          <Sparkles size={18} className="text-white" />
        </div>
        <div>
          <p className="text-white font-bold text-base leading-tight">GraphSocial</p>
          <p className="text-zinc-500 text-xs">Neo4j Network</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map(({ path, icon: Icon, label }) => {
          const active = pathname === path;
          return (
            <Link
              key={path}
              to={path}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all text-sm font-medium ${
                active
                  ? "bg-violet-600 text-white shadow-lg shadow-violet-900/40"
                  : "text-zinc-400 hover:bg-zinc-800 hover:text-white"
              }`}
            >
              <Icon size={18} />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-4 py-4 border-t border-zinc-800">
        <div className="flex items-center gap-3 px-2 py-2 rounded-xl hover:bg-zinc-800 transition-all cursor-pointer">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-cyan-400 flex items-center justify-center text-white text-xs font-bold">
            GS
          </div>
          <div className="min-w-0">
            <p className="text-zinc-200 text-sm font-medium truncate">AuraDB</p>
            <p className="text-zinc-500 text-xs flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" />
              Conectado
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}
