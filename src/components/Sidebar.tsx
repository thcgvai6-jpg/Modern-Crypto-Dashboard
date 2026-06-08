import React from 'react';
import { LayoutDashboard, TrendingUp, Bot, Activity, DollarSign } from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  usdBalance: number;
}

export default function Sidebar({ activeTab, setActiveTab, usdBalance }: SidebarProps) {
  const menuItems = [
    { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard, desc: 'Markets & Stats' },
    { id: 'terminal', name: 'Trading Terminal', icon: Activity, desc: 'Simulated Trade' },
    { id: 'analysis', name: 'Technical Chart', icon: TrendingUp, desc: 'TradingView Widget' },
    { id: 'chatbot', name: 'SentiBot AI', icon: Bot, desc: 'Gemini News Bot' },
  ];

  return (
    <aside className="w-64 bg-[#181a20] border-r border-[#2b2f36] flex flex-col h-screen overflow-hidden shrink-0">
      {/* Brand Logo header */}
      <div className="p-6 border-b border-[#2b2f36] flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-yellow-500 flex items-center justify-center text-black font-mono text-xl font-bold shadow-lg shadow-black/40">
          ◈
        </div>
        <div>
          <h1 className="text-[#eaecef] font-sans font-bold tracking-tight text-lg leading-none">CRYPTO-X</h1>
          <span className="text-[10px] text-yellow-500 font-mono tracking-widest uppercase mt-1 block">Live Terminal</span>
        </div>
      </div>

      {/* Account Virtual Balance Display */}
      <div className="p-4 mx-4 mt-6 rounded-xl bg-[#0b0e11] border border-[#2b2f36]">
        <div className="text-[10px] text-[#848e9c] font-mono uppercase tracking-wider flex items-center gap-1.5">
          <DollarSign className="w-3 h-3 text-green-500" />
          Virtual Balance (USD)
        </div>
        <div className="text-xl font-mono text-green-500 font-bold mt-1 tracking-tight">
          ${usdBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </div>
        <div className="text-[9px] text-[#848e9c] font-sans mt-1">
          Demo trading account active
        </div>
      </div>

      {/* Tabs list navigation */}
      <nav className="flex-1 px-3 py-6 space-y-1.5 overflow-y-auto">
        {menuItems.map((item) => {
          const IconComponent = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full text-left flex items-center gap-3.5 px-4 py-3 rounded-lg transition-all duration-150 group border ${
                isActive
                  ? 'bg-[#2b2f36] text-yellow-500 border-yellow-500/20 shadow-md shadow-black/20'
                  : 'text-[#848e9c] hover:text-[#eaecef] hover:bg-[#2b2f36]/40 border-transparent'
              }`}
            >
              <IconComponent className={`w-5 h-5 transition-transform duration-200 group-hover:scale-110 ${
                isActive ? 'text-yellow-500' : 'text-[#848e9c]'
              }`} />
              <div className="flex-1">
                <span className="text-sm font-medium block leading-none">{item.name}</span>
                <span className="text-[10px] text-[#848e9c] mt-1 block font-sans tracking-wide leading-none">{item.desc}</span>
              </div>
            </button>
          );
        })}
      </nav>

      {/* Status active marker */}
      <div className="p-4 border-t border-[#2b2f36] bg-[#181a20]/80 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-500 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500 shadow-[0_0_8px_#22c55e]"></span>
          </span>
          <span className="text-[11px] text-[#848e9c] font-mono tracking-wide">Socket Connected</span>
        </div>
        <span className="text-[10px] text-[#848e9c]">v2.4.0</span>
      </div>
    </aside>
  );
}
