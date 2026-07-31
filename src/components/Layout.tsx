import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { Leaf, Map, Upload, BarChart3, Home as HomeIcon } from "lucide-react";

const navItems = [
  { to: "/", label: "Home", icon: HomeIcon, end: true },
  { to: "/upload", label: "Add Plant", icon: Upload, end: false },
  { to: "/map", label: "Map", icon: Map, end: false },
  { to: "/dashboard", label: "Dashboard", icon: BarChart3, end: false },
];

export default function Layout() {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-sand-50 flex flex-col">
      <header className="sticky top-0 z-50 bg-forest-800/95 backdrop-blur-sm border-b border-forest-700 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="flex items-center gap-2 group">
              <div className="w-9 h-9 rounded-lg bg-forest-500 flex items-center justify-center group-hover:bg-forest-400 transition-colors">
                <Leaf className="w-5 h-5 text-white" />
              </div>
              <span className="font-display text-lg font-semibold text-white tracking-tight">
                Campus Biodiversity
              </span>
            </Link>

            <nav className="hidden sm:flex items-center gap-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      `flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                        isActive
                          ? "bg-forest-500 text-white"
                          : "text-forest-100 hover:bg-forest-700 hover:text-white"
                      }`
                    }
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </NavLink>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Mobile nav */}
        <nav className="sm:hidden flex items-center justify-around border-t border-forest-700 px-2 py-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active =
              item.end
                ? location.pathname === item.to
                : location.pathname.startsWith(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex flex-col items-center gap-1 px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                  active ? "text-forest-300" : "text-forest-100"
                }`}
              >
                <Icon className="w-5 h-5" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="bg-forest-900 text-forest-200 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-sm">
          <p className="flex items-center justify-center gap-2">
            <Leaf className="w-4 h-4" />
            Campus Biodiversity Mapper
          </p>
          <p className="mt-1 text-forest-400 text-xs">
            Documenting campus flora, one photo at a time.
          </p>
        </div>
      </footer>
    </div>
  );
}
