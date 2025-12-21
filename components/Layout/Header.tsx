
import React, { useState, useEffect } from 'react';
import { Search, User, BrainCircuit, Clock } from 'lucide-react';
import { useMarketStore } from '../../store/useMarketStore';

interface HeaderProps {
  onMenuClick?: () => void; // Optional now
}

export const Header: React.FC<HeaderProps> = () => {
  const { user, setView, assets, setActiveAsset } = useMarketStore();
  const [time, setTime] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(now.toISOString().split('T')[1].split('.')[0] + " UTC");
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleSearch = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
        const query = searchQuery.trim().toUpperCase();
        if (!query) return;

        // 1. Check if asset
        const foundAsset = assets.find(a => 
            a.ticker.toUpperCase().includes(query) || 
            a.name.toUpperCase().includes(query)
        );

        if (foundAsset) {
            setActiveAsset(foundAsset.ticker);
            setView('IUAS_PROTOCOL');
            setSearchQuery('');
            return;
        }

        // 2. Check for view shortcuts
        const viewMap: {[key: string]: string} = {
            'IUAS': 'IUAS_PROTOCOL',
            'PROTOCOL': 'IUAS_PROTOCOL',
            'PROFILE': 'PROFILE',
            'ACCOUNT': 'PROFILE',
            'CONFIG': 'CONFIG',
            'SETTINGS': 'CONFIG',
            'ADMIN': 'ADMIN_PANEL'
        };

        const targetView = Object.keys(viewMap).find(k => query.includes(k));
        if (targetView) {
            setView(viewMap[targetView] as any);
            setSearchQuery('');
        }
    }
  };

  return (
    <header className="h-[72px] flex items-center justify-between px-6 lg:px-10 sticky top-0 z-30 w-full transition-all duration-300">
      {/* Glass Background Panel */}
      <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-xl border-b border-slate-800/30 lg:border-none"></div>
      
      {/* Content */}
      <div className="relative z-10 flex items-center justify-between w-full">
          {/* Left Section */}
          <div className="flex items-center gap-4 lg:gap-8">
            
            {/* Mobile/Tablet Logo (Visible on mobile since Sidebar is hidden) */}
            <div 
                onClick={() => setView('ABOUT')}
                className="flex lg:hidden items-center gap-3 select-none cursor-pointer transition-opacity hover:opacity-80"
            >
                <div className="flex items-center justify-center">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-cyan-500">
                        <path d="M9 5L16 12L9 19" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                </div>
                <div className="flex items-baseline leading-none">
                    <span className="text-lg font-bold text-slate-400 tracking-tight">Intel</span>
                    <span className="text-lg font-bold text-cyan-500 tracking-tight">Edge</span>
                    <span className="text-[7px] text-slate-500 font-bold ml-0.5 -translate-y-1">TM</span>
                </div>
            </div>

            {/* Command Bar (Desktop Only) */}
            <div className="hidden lg:flex items-center gap-3 px-4 py-2 bg-slate-900/50 rounded-full w-80 text-slate-500 focus-within:bg-slate-900 focus-within:text-slate-300 transition-all group border border-transparent focus-within:border-slate-700">
               <Search size={16} className="group-focus-within:text-cyan-500 transition-colors" />
               <input
                 type="text"
                 value={searchQuery}
                 onChange={(e) => setSearchQuery(e.target.value)}
                 onKeyDown={handleSearch}
                 placeholder="Search App..."
                 className="text-xs font-medium bg-transparent border-none focus:outline-none w-full text-slate-400 focus:text-white placeholder:text-slate-600"
               />
               <div className="p-1 rounded bg-slate-800/50 text-slate-500">
                  <BrainCircuit size={14} />
               </div>
            </div>
          </div>

          {/* Right Section */}
          <div className="flex items-center gap-8">
            
            {/* Time Widget */}
            <div className="hidden sm:flex items-center gap-3 border-l border-slate-800/50 pl-8">
                 <div className="text-right">
                    <div className="text-[9px] font-bold text-slate-500 uppercase tracking-widest leading-none mb-0.5">System Time</div>
                    <div className="text-[11px] font-mono font-bold text-slate-300 leading-none">{time}</div>
                 </div>
                 <div className="p-1.5 bg-slate-900 rounded-lg text-cyan-500/70" data-tooltip="Synced">
                    <Clock size={14} />
                 </div>
            </div>
            
            {/* User Profile Block */}
            <div 
                onClick={() => setView('PROFILE')}
                className="flex items-center gap-3 cursor-pointer group border-l border-slate-800/50 pl-8" 
                data-tooltip="User Profile"
            >
                 <div className="w-9 h-9 rounded-full bg-slate-900 flex items-center justify-center overflow-hidden shadow-sm ring-2 ring-transparent group-hover:ring-cyan-500/30 transition-all">
                     {user?.avatar ? (
                         <img src={user.avatar} alt="Profile" className="w-full h-full object-cover" />
                     ) : (
                         <User size={16} className="text-slate-400 group-hover:text-cyan-400 transition-colors" />
                     )}
                 </div>
            </div>
          </div>
      </div>
    </header>
  );
};
