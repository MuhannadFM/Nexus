import React from 'react';
import { LayoutDashboard, Calendar, Layers, Bot, Settings, Zap, Database } from 'lucide-react';
import { ViewMode } from '../types';

interface SidebarProps {
  currentView: ViewMode;
  setView: (view: ViewMode) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, setView }) => {
  const navItems: { id: ViewMode; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
    { id: 'planner', label: 'Planner', icon: <Calendar size={20} /> },
    { id: 'projects', label: 'Hustles', icon: <Layers size={20} /> },
    { id: 'strategist', label: 'AI Strategist', icon: <Bot size={20} /> },
  ];

  return (
    <div className="w-20 md:w-24 lg:w-64 glass-panel border-r-0 md:border-r border-white/5 flex flex-col h-full transition-all duration-300 z-50">
      <div className="p-6 md:p-8 flex items-center justify-center lg:justify-start gap-3 text-cyan-400">
        <div className="relative">
          <Zap className="fill-current drop-shadow-[0_0_8px_rgba(34,211,238,0.8)]" size={28} />
          <div className="absolute inset-0 bg-cyan-400 blur-xl opacity-20"></div>
        </div>
        <h1 className="text-2xl font-bold tracking-tight hidden lg:block text-white text-glow font-mono">NEXUS</h1>
      </div>

      <nav className="flex-1 px-3 py-6 space-y-3">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setView(item.id)}
            className={`group relative w-full flex items-center justify-center lg:justify-start gap-4 px-4 py-3.5 rounded-2xl transition-all duration-300 ${
              currentView === item.id
                ? 'text-white'
                : 'text-zinc-500 hover:text-zinc-200'
            }`}
          >
            {/* Active Glow Background */}
            {currentView === item.id && (
              <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/10 to-transparent rounded-2xl border border-white/5 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.05)]"></div>
            )}
            
            {/* Active Indicator Line */}
            {currentView === item.id && (
               <div className="absolute left-0 top-1/2 -translate-y-1/2 h-8 w-1 bg-cyan-400 rounded-r-full shadow-[0_0_10px_#22d3ee]"></div>
            )}

            <div className={`relative z-10 transition-transform duration-300 ${currentView === item.id ? 'scale-110 drop-shadow-[0_0_5px_rgba(34,211,238,0.5)]' : 'group-hover:scale-110'}`}>
                {item.icon}
            </div>
            <span className={`relative z-10 hidden lg:block font-medium tracking-wide ${currentView === item.id ? 'text-cyan-50' : ''}`}>
                {item.label}
            </span>
          </button>
        ))}
      </nav>

      <div className="p-4 lg:p-6 border-t border-white/5 space-y-3">
        <button className="w-full flex items-center justify-center lg:justify-start gap-3 px-4 py-3 text-zinc-500 hover:text-zinc-300 transition-colors rounded-xl hover:bg-white/5">
          <Settings size={20} />
          <span className="hidden lg:block">Settings</span>
        </button>
        
        {/* Data Sync Indicator */}
        <div className="flex items-center justify-center lg:justify-start gap-2 px-4 text-[10px] text-zinc-600 font-mono">
            <Database size={12} className="text-emerald-500" />
            <span className="hidden lg:block">Data Synced Local</span>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;