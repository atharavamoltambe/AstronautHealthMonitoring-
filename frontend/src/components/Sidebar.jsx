import React from 'react';
import {
  LayoutDashboard,
  Activity,
  Cpu,
  BriefcaseMedical,
  LogOut,
} from 'lucide-react';

export default function Sidebar({ activeTab, onSelectTab, currentUser, onLogout }) {
  const navItems = [
    { id: 'dashboard', label: 'Mission Dashboard', icon: LayoutDashboard },
    { id: 'scanner', label: 'Human Body & Vitals', icon: Activity },
    { id: 'ai', label: 'AI Clinical Assessment', icon: Cpu },
    { id: 'playbooks', label: 'Emergency Playbooks', icon: BriefcaseMedical },
  ];

  const displayName = currentUser?.name || 'Dr. Elena Rostova';
  const displayRole = currentUser?.role || 'Flight Surgeon';
  const displayCallSign = currentUser?.callSign || 'SURG';

  const initials = displayName
    .replace(/^(Dr\.|Cmdr\.|Lt\.)\s+/i, '')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <aside className="w-56 bg-zinc-950 border-r border-zinc-800 flex flex-col justify-between shrink-0 h-screen sticky top-0 select-none">
      {/* Top Wordmark & Navigation */}
      <div>
        <div className="h-11 px-4 border-b border-zinc-800 flex items-center">
          <div className="font-mono text-xs tracking-wider uppercase flex items-center space-x-1.5 truncate">
            <span className="font-bold text-zinc-100">NovaGuard</span>
            <span className="text-zinc-600">//</span>
            <span className="text-zinc-400 text-[11px]">NASA-STD-3001</span>
          </div>
        </div>

        <div className="px-4 pt-4 pb-2">
          <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-500">
            Console Modules
          </span>
        </div>

        <nav className="divide-y divide-zinc-800/50 border-t border-b border-zinc-800/60">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id)}
                className={`w-full flex items-center space-x-2.5 px-4 py-2.5 text-xs font-medium transition-colors cursor-pointer text-left border-l-2 ${
                  isActive
                    ? 'border-zinc-100 bg-zinc-900 text-zinc-100'
                    : 'border-transparent text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/50'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-zinc-100' : 'text-zinc-500'}`} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Docked Crew & Network Block */}
      <div className="border-t border-zinc-800 bg-zinc-950">
        <div className="px-4 py-2 border-b border-zinc-800/80 flex items-center justify-between text-[11px] font-mono">
          <span className="text-zinc-500 uppercase tracking-wider">NETWORK</span>
          <span className="text-zinc-400 flex items-center space-x-1.5">
            <span className="w-1.5 h-1.5 bg-emerald-500/70 inline-block"></span>
            <span>JSC-MCC ONLINE</span>
          </span>
        </div>

        <div className="p-3 flex items-center justify-between">
          <div className="flex items-center space-x-2.5 min-w-0">
            <div className="w-7 h-7 rounded-[2px] bg-zinc-900 border border-zinc-700 flex items-center justify-center text-zinc-200 font-mono text-[11px] font-semibold shrink-0">
              {initials || 'ER'}
            </div>
            <div className="min-w-0">
              <span className="block text-xs font-medium text-zinc-100 truncate">
                {displayName}
              </span>
              <span className="block text-[10px] font-mono text-zinc-500 truncate">
                {displayRole} // {displayCallSign}
              </span>
            </div>
          </div>

          <button
            onClick={onLogout}
            title="Disconnect Session"
            className="p-1.5 rounded-[2px] border border-transparent text-zinc-500 hover:text-zinc-200 hover:border-zinc-700 hover:bg-zinc-900 transition-colors shrink-0 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </aside>
  );
}
