import React from 'react';
import { 
  LayoutGrid, 
  Activity, 
  Truck, 
  Map as MapIcon, 
  Database, 
  LogOut 
} from 'lucide-react';
import { User } from '../types';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  user: User | null;
  onLogout: () => void;
}

export default function Sidebar({ activeTab, setActiveTab, user, onLogout }: SidebarProps) {
  const menuItems = [
    { id: 'dashboard', label: 'Painel Geral', icon: LayoutGrid },
    { id: 'calls', label: 'Chamadas Ativas', icon: Activity },
    { id: 'trips', label: 'Monitor de Viagens', icon: Truck },
    { id: 'map', label: 'Mapa em Tempo Real', icon: MapIcon },
    { id: 'terminals', label: 'Cadastro de Terminais', icon: Database },
  ];

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className="w-64 bg-[#050814] text-white h-screen flex flex-col border-r border-white/5">
      {/* Header */}
      <div className="p-5 mb-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-[0_0_15px_rgba(37,99,235,0.4)]">
            <Truck className="text-white" size={24} />
          </div>
          <div>
            <h1 className="font-bold text-base leading-tight tracking-tight">DRB Logistica operação</h1>
            <p className="text-[9px] text-blue-400 font-bold uppercase tracking-[0.2em]">Operacional</p>
          </div>
        </div>
      </div>

      <div className="px-2 py-3 border-t border-white/5">
        <nav className="space-y-0.5">
          {menuItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all relative group ${
                  isActive
                    ? 'bg-blue-600/10 text-white'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                {isActive && (
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-blue-500 rounded-r-full shadow-[0_0_10px_rgba(59,130,246,0.8)]" />
                )}
                <item.icon size={18} className={isActive ? 'text-blue-500' : 'text-slate-400 group-hover:text-white'} />
                <span className={`font-semibold text-xs ${isActive ? 'text-white' : ''}`}>
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer / User Profile */}
      <div className="mt-auto p-3 border-t border-white/5">
        <div className="bg-white/5 rounded-xl p-2.5 flex items-center justify-between group cursor-pointer hover:bg-white/10 transition-all">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-blue-600 rounded-lg flex items-center justify-center font-bold text-xs shadow-lg shadow-blue-600/20">
              {user ? getInitials(user.name) : 'VE'}
            </div>
            <div className="text-left">
              <p className="text-xs font-bold text-white leading-tight">
                {user ? user.name.split(' ')[0].toUpperCase() : 'VICTOR'} {user ? user.name.split(' ').slice(1).join(' ') : 'Eduardo'}
              </p>
              <div className="flex items-center gap-1 mt-0.5">
                <div className="w-1 h-1 bg-green-500 rounded-full" />
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Disponível</span>
              </div>
            </div>
          </div>
          <button 
            onClick={onLogout}
            className="text-slate-500 hover:text-white transition-colors p-1"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
