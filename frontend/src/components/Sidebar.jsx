import { Link, useLocation } from "react-router-dom";
import {
  Home, Compass, Users, Search, Zap, Settings, Upload, Sparkles, LayoutDashboard, CircleDot, GitBranch
} from "lucide-react";

const navItems = [
  { path: "/",          icon: Home,            label: "Inicio"       },
  { path: "/dashboard", icon: LayoutDashboard, label: "Dashboard"    },
  { path: "/explore",   icon: Compass,         label: "Explorar"     },
  { path: "/groups",  icon: Users,    label: "Grupos"       },
  { path: "/queries", icon: Search,   label: "Consultas"    },
  { path: "/nodes",   icon: CircleDot, label: "Nodos"        },
  { path: "/relationships", icon: GitBranch, label: "Relaciones" },
  { path: "/datasci", icon: Zap,      label: "Data Science" },
  { path: "/admin",   icon: Settings, label: "Admin CRUD"   },
  { path: "/csv",     icon: Upload,   label: "Cargar CSV"   },
];

export default function Sidebar() {
  const { pathname } = useLocation();

  return (
    <aside className="fixed left-0 top-0 h-full w-64 bg-white border-r border-pin-border/30 flex flex-col z-20">
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-6">
        <div className="w-10 h-10 bg-pin-red rounded-full flex items-center justify-center shadow-sm">
          <Sparkles size={20} className="text-white" />
        </div>
        <div>
          <p className="text-pin-plum font-bold text-lg leading-tight tracking-tight">GraphSocial</p>
          <p className="text-pin-olive text-xs">Neo4j Network</p>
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
              className={`flex items-center gap-3 px-4 py-3 text-sm font-semibold transition-all rounded-pin ${
                active
                  ? "bg-pin-plum text-white"
                  : "text-pin-plum hover:bg-pin-sand"
              }`}
            >
              <Icon size={20} strokeWidth={active ? 2.5 : 2} />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-4 py-4">
        <div className="flex items-center gap-3 px-2 py-2 rounded-pin hover:bg-pin-sand transition-all cursor-pointer border border-transparent hover:border-pin-border/20">
          <div className="w-10 h-10 rounded-full bg-pin-light flex items-center justify-center text-pin-plum text-sm font-bold">
            GS
          </div>
          <div className="min-w-0">
            <p className="text-pin-plum text-sm font-bold truncate">AuraDB</p>
            <p className="text-pin-olive text-xs flex items-center gap-1 font-medium">
              <span className="w-2 h-2 rounded-full bg-pin-green inline-block" />
              Conectado
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}
