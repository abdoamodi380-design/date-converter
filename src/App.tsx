import React, { useState } from 'react';
import { Home, CalendarDays, Compass, Sparkles } from 'lucide-react';
import Dashboard from './components/Dashboard';
import ConverterTab from './components/ConverterTab';
import ToolsTab from './components/ToolsTab';
import SmartTab from './components/SmartTab';

export default function App() {
  const [activeTab, setActiveTab] = useState('home');

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-50 font-sans selection:bg-emerald-500/30">
      <main className="pb-20">
        {activeTab === 'home' && <Dashboard />}
        {activeTab === 'converter' && <ConverterTab />}
        {activeTab === 'tools' && <ToolsTab />}
        {activeTab === 'smart' && <SmartTab />}
      </main>

      <nav className="fixed bottom-0 w-full bg-white dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 shadow-[0_-4px_20px_-5px_rgba(0,0,0,0.1)] z-50">
        <div className="flex justify-around items-center h-16 max-w-md mx-auto px-2">
          <NavItem icon={<Home />} label="الرئيسية" active={activeTab === 'home'} onClick={() => setActiveTab('home')} />
          <NavItem icon={<CalendarDays />} label="المحول" active={activeTab === 'converter'} onClick={() => setActiveTab('converter')} />
          <NavItem icon={<Compass />} label="أدوات" active={activeTab === 'tools'} onClick={() => setActiveTab('tools')} />
          <NavItem icon={<Sparkles />} label="الذكي" active={activeTab === 'smart'} onClick={() => setActiveTab('smart')} />
        </div>
      </nav>
    </div>
  );
}

function NavItem({ icon, label, active, onClick }: { icon: React.ReactNode, label: string, active: boolean, onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center justify-center w-full h-full space-y-1 transition-all duration-300 ${
        active ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400 dark:text-slate-500 hover:text-emerald-500'
      }`}
    >
      <div className={`${active ? 'scale-110 -translate-y-1' : 'scale-100'} transition-transform duration-300`}>
        {icon}
      </div>
      <span className={`text-[10px] font-bold transition-opacity duration-300 ${active ? 'opacity-100' : 'opacity-70'}`}>{label}</span>
    </button>
  );
}
