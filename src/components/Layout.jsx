import { NavLink, Outlet } from 'react-router-dom';
import { LayoutDashboard, Radar, BarChart3, ShieldCheck, Bot, Anchor } from 'lucide-react';

const links = [
  { to: '/', icon: <LayoutDashboard className="w-5 h-5" />, label: 'Dashboard' },
  { to: '/live-tracking', icon: <Radar className="w-5 h-5" />, label: 'Live Tracking' },
  { to: '/analytics', icon: <BarChart3 className="w-5 h-5" />, label: 'Analytics' },
  { to: '/compliance', icon: <ShieldCheck className="w-5 h-5" />, label: 'Compliance' },
  { to: '/ai-guide', icon: <Bot className="w-5 h-5" />, label: 'AI Guide' },
];

export default function Layout() {
  return (
    <div className="flex min-h-screen bg-slate-900 text-white">
      {/* Sidebar */}
      <aside className="w-64 shrink-0 bg-slate-950 border-r border-slate-800 flex flex-col">
        {/* Logo */}
        <div className="px-6 py-5 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-cyan-500 rounded-xl flex items-center justify-center shadow-lg shadow-cyan-500/30">
              <Anchor className="w-5 h-5 text-slate-900" />
            </div>
            <div>
              <p className="text-white font-bold text-sm leading-tight">VGC Marine</p>
              <p className="text-cyan-400 text-xs font-semibold tracking-wider">CYBER</p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          <p className="text-slate-500 text-xs font-semibold uppercase tracking-widest px-3 mb-3">Navigation</p>
          {links.map(({ to, icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                  isActive
                    ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/30'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`
              }
            >
              {icon}
              {label}
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        <div className="px-4 py-4 border-t border-slate-800">
          <div className="bg-slate-800 rounded-xl p-3">
            <div className="flex items-center gap-2 mb-1.5">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
              <span className="text-green-400 text-xs font-semibold">System Online</span>
            </div>
            <p className="text-slate-500 text-xs">All sensors nominal</p>
            <p className="text-slate-600 text-xs mt-0.5">v2.4.1 — VGC Marine Cyber</p>
          </div>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}
