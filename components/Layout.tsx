
import React from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Settings, 
  Menu, 
  Bell, 
  Search,
  ChevronRight,
  Shield,
  FileText,
  Map as MapIcon
} from 'lucide-react';
import { CATEGORY_ICONS, CATEGORY_LABELS } from '../constants';
import { ToolCategory } from '../types';

export const Layout: React.FC = () => {
  const location = useLocation();

  const getPageTitle = () => {
    if (location.pathname === '/') return 'Dashboard';
    if (location.pathname === '/reports') return 'Reports & Analysis';
    if (location.pathname === '/location') return 'Geospatial Intelligence';
    if (location.pathname === '/settings') return 'Settings';
    const match = location.pathname.match(/\/tools\/(.+)/);
    if (match) {
      const category = match[1] as ToolCategory;
      return CATEGORY_LABELS[category] || 'Tool Execution';
    }
    return 'Godeye';
  };

  return (
    <div className="flex h-screen bg-background text-zinc-100 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-surface border-r border-border flex flex-col hidden md:flex">
        <div className="p-6 flex items-center gap-3 border-b border-border/50">
          <div className="w-8 h-8 rounded bg-primary/20 flex items-center justify-center text-primary">
            <Shield size={20} />
          </div>
          <span className="font-bold text-xl tracking-tight">GODEYE</span>
        </div>

        <nav className="flex-1 overflow-y-auto py-6 px-3 space-y-1">
          <NavLink 
            to="/" 
            className={({ isActive }) => 
              `flex items-center gap-3 px-3 py-2 rounded-md transition-all ${
                isActive ? 'bg-primary/10 text-primary' : 'text-muted hover:text-zinc-100 hover:bg-zinc-800'
              }`
            }
          >
            <LayoutDashboard size={18} />
            <span className="font-medium">Dashboard</span>
          </NavLink>

          <NavLink 
            to="/location" 
            className={({ isActive }) => 
              `flex items-center gap-3 px-3 py-2 rounded-md transition-all ${
                isActive ? 'bg-primary/10 text-primary' : 'text-muted hover:text-zinc-100 hover:bg-zinc-800'
              }`
            }
          >
            <MapIcon size={18} />
            <span className="font-medium">Map & Location</span>
          </NavLink>

          <NavLink 
            to="/reports" 
            className={({ isActive }) => 
              `flex items-center gap-3 px-3 py-2 rounded-md transition-all ${
                isActive ? 'bg-primary/10 text-primary' : 'text-muted hover:text-zinc-100 hover:bg-zinc-800'
              }`
            }
          >
            <FileText size={18} />
            <span className="font-medium">Reports</span>
          </NavLink>

          <div className="pt-6 pb-2 px-3 text-xs font-semibold text-zinc-500 uppercase tracking-wider">
            Intelligence Modules
          </div>

          {(Object.keys(CATEGORY_ICONS) as ToolCategory[]).filter(c => c !== 'location').map((cat) => {
            const Icon = CATEGORY_ICONS[cat];
            return (
              <NavLink 
                key={cat}
                to={`/tools/${cat}`}
                className={({ isActive }) => 
                  `flex items-center gap-3 px-3 py-2 rounded-md transition-all group ${
                    isActive ? 'bg-primary/10 text-primary' : 'text-muted hover:text-zinc-100 hover:bg-zinc-800'
                  }`
                }
              >
                <Icon size={18} />
                <span className="font-medium">{CATEGORY_LABELS[cat]}</span>
                <ChevronRight size={14} className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-border/50">
          <NavLink 
            to="/settings"
            className={({ isActive }) => 
              `flex items-center gap-3 w-full px-3 py-2 rounded-md transition-colors ${
                isActive ? 'bg-zinc-800 text-zinc-100' : 'text-muted hover:text-zinc-100'
              }`
            }
          >
            <Settings size={18} />
            <span className="font-medium">Settings</span>
          </NavLink>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="h-16 border-b border-border bg-background/50 backdrop-blur-sm flex items-center justify-between px-6 sticky top-0 z-10 print:hidden">
          <div className="flex items-center gap-4">
            <button className="md:hidden p-2 -ml-2 text-muted hover:text-zinc-100">
              <Menu size={20} />
            </button>
            <h1 className="text-lg font-semibold">{getPageTitle()}</h1>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative hidden sm:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" size={16} />
              <input 
                type="text" 
                placeholder="Global search..." 
                className="bg-zinc-900 border border-border rounded-full py-1.5 pl-10 pr-4 text-sm focus:outline-none focus:border-primary w-64 transition-all"
              />
            </div>
            <button className="p-2 relative text-muted hover:text-zinc-100 transition-colors">
              <Bell size={20} />
              <span className="absolute top-2 right-2 w-2 h-2 bg-primary rounded-full animate-pulse"></span>
            </button>
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-primary to-blue-500 flex items-center justify-center text-xs font-bold text-white">
              OP
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-y-auto p-6 scroll-smooth print:p-0 print:overflow-visible">
          <Outlet />
        </div>
      </main>
    </div>
  );
};
