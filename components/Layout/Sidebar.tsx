
import React from 'react';
import { ScanEye, Settings, X, ChevronRight, User, LogOut, ShieldAlert, ChevronLeft, LayoutGrid } from 'lucide-react';
import clsx from 'clsx';
import { useMarketStore } from '../../store/useMarketStore';
import { ViewType } from '../../types';

interface SidebarProps {
  isOpen?: boolean; // Deprecated but kept for interface compatibility if needed
  onClose?: () => void;
  isCollapsed: boolean;
  toggleCollapse: () => void;
}

// Extracted NavItem component for Desktop
interface NavItemProps {
  item: { icon: any; label: string; view: ViewType; desc: string };
  isActive: boolean;
  onClick: () => void;
  isCollapsed: boolean;
}

const DesktopNavItem: React.FC<NavItemProps> = ({ item, isActive, onClick, isCollapsed }) => {
  return (
    <button
      onClick={onClick}
      className={clsx(
        "w-full flex items-center gap-4 px-4 py-3.5 rounded-xl transition-all duration-300 group relative overflow-hidden",
        isCollapsed ? "justify-center px-0" : "",
        isActive 
          ? "bg-gradient-to-r from-cyan-950/30 to-transparent text-white shadow-none" 
          : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/30"
      )}
      data-tooltip={isCollapsed ? item.label : item.desc}
    >
      {isActive && <div className={clsx("absolute top-1/2 -translate-y-1/2 h-6 w-1 bg-cyan-500 rounded-r-full shadow-[0_0_10px_#30D5C8]", isCollapsed ? "left-0" : "left-0")}></div>}
      
      <item.icon size={18} className={clsx("transition-colors shrink-0", isActive ? "text-cyan-400" : "text-slate-500 group-hover:text-slate-300")} strokeWidth={isActive ? 2.5 : 2} />
      
      {!isCollapsed && (
        <div className="flex-1 text-left animate-fade-in">
            <div className={clsx("text-sm font-medium tracking-wide transition-colors", isActive ? "text-cyan-50 font-bold" : "group-hover:text-white")}>
                {item.label}
            </div>
        </div>
      )}
    </button>
  );
};

export const Sidebar: React.FC<SidebarProps> = ({ isCollapsed, toggleCollapse }) => {
  const { currentView, setView, logout, user } = useMarketStore();

  const mainNavItems = [
    { icon: ScanEye, label: 'IUAS Protocol', view: 'IUAS_PROTOCOL' as ViewType, desc: 'Structural Analysis' },
    { icon: Settings, label: 'Config', view: 'CONFIG' as ViewType, desc: 'System Preferences' },
    { icon: User, label: 'Profile', view: 'PROFILE' as ViewType, desc: 'Manage Profile' },
  ];

  if (user?.isAdmin) {
      mainNavItems.push({ icon: ShieldAlert, label: 'Admin', view: 'ADMIN_PANEL' as ViewType, desc: 'Admin Console' });
  }

  const handleNavClick = (view: ViewType) => {
    setView(view);
  };

  return (
    <>
      {/* --- DESKTOP SIDEBAR --- */}
      <aside className={clsx(
        "hidden lg:flex fixed top-0 bottom-0 left-0 bg-slate-950/60 backdrop-blur-2xl z-50 transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] flex-col border-r border-slate-800/50",
        isCollapsed ? "w-[80px]" : "w-[200px]"
      )}>
        
        {/* Toggle Button */}
        <button
           onClick={toggleCollapse}
           className="absolute -right-3 top-20 bg-slate-900 border border-slate-700 text-slate-400 p-1 rounded-full hover:text-white hover:border-cyan-500 transition-all z-50 shadow-xl flex items-center justify-center w-6 h-6"
           title={isCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
        >
           {isCollapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
        </button>

        {/* Header Area */}
        <div className={clsx("pt-10 pb-8 flex flex-col items-center gap-2 relative transition-all", isCollapsed ? "px-2" : "px-4")}>
           <div 
             onClick={() => handleNavClick('ABOUT')}
             className="flex flex-col items-center gap-1 select-none cursor-pointer group"
             data-tooltip={isCollapsed ? "About System" : "System Information"}
           >
              <div className="flex items-center gap-2">
                  <div className="flex items-center justify-center">
                     <svg width={isCollapsed ? "32" : "28"} height={isCollapsed ? "32" : "28"} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-cyan-500 drop-shadow-[0_0_10px_rgba(48,213,200,0.3)]">
                        <path d="M9 5L16 12L9 19" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
                     </svg>
                  </div>

                  {!isCollapsed && (
                    <div className="flex items-baseline leading-none group-hover:opacity-90 transition-opacity pt-1 animate-fade-in">
                        <span className="text-xl font-bold text-slate-400 tracking-tight">Intel</span>
                        <span className="text-xl font-bold text-cyan-500 tracking-tight">Edge</span>
                        <span className="text-[7px] text-slate-500 font-bold ml-1 -translate-y-2">TM</span>
                    </div>
                  )}
              </div>
           </div>
        </div>

        {/* Desktop Navigation */}
        <nav className={clsx("flex-1 space-y-2 overflow-y-auto custom-scrollbar py-6", isCollapsed ? "px-2" : "px-3")}>
          {mainNavItems.map((item) => (
             <DesktopNavItem 
                key={item.label} 
                item={item} 
                isActive={currentView === item.view}
                onClick={() => handleNavClick(item.view)}
                isCollapsed={isCollapsed}
             />
          ))}
        </nav>

        {/* Footer - Sign Out */}
        <div className={clsx("mt-auto", isCollapsed ? "p-2" : "p-4")}>
           <button
            onClick={logout}
            className={clsx(
                "w-full flex items-center gap-3 rounded-xl bg-slate-900/50 text-slate-500 hover:text-white hover:bg-slate-800 transition-all duration-200 group active:scale-95",
                isCollapsed ? "justify-center p-3" : "justify-center px-4 py-3"
            )}
            data-tooltip={isCollapsed ? "Log Out" : "End Session"}
          >
            <LogOut size={16} className="group-hover:text-red-400 transition-colors" />
            {!isCollapsed && <span className="text-xs font-bold uppercase tracking-wider animate-fade-in">Log Out</span>}
          </button>
        </div>
      </aside>

      {/* --- MOBILE BOTTOM NAV --- */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-slate-950/90 backdrop-blur-xl border-t border-slate-800 z-[60] pb-safe transition-all duration-300">
        <div className="flex items-center justify-around h-[72px] px-2 max-w-md mx-auto">
           {mainNavItems.map((item) => {
              const isActive = currentView === item.view;
              return (
                <button
                  key={item.label}
                  onClick={() => handleNavClick(item.view)}
                  className={clsx(
                    "flex flex-col items-center justify-center gap-1 p-2 rounded-xl transition-all duration-300 w-16 group relative",
                    isActive ? "text-cyan-400" : "text-slate-500 hover:text-slate-300"
                  )}
                >
                  {isActive && (
                    <div className="absolute -top-[1px] left-1/2 -translate-x-1/2 w-8 h-0.5 bg-cyan-500 rounded-full shadow-[0_0_10px_#30D5C8]"></div>
                  )}
                  <div className={clsx(
                      "p-1.5 rounded-lg transition-all duration-300",
                      isActive ? "bg-cyan-950/30 -translate-y-1" : "group-hover:bg-slate-900"
                  )}>
                      <item.icon size={20} strokeWidth={isActive ? 2.5 : 2} />
                  </div>
                  <span className={clsx("text-[9px] font-bold tracking-wide transition-all", isActive ? "opacity-100" : "opacity-0 h-0 w-0 overflow-hidden")}>
                      {item.label}
                  </span>
                </button>
              );
           })}
           
           {/* Logout Button (Mobile) */}
           <button 
              onClick={logout}
              className="flex flex-col items-center justify-center gap-1 p-2 rounded-xl text-slate-600 hover:text-red-400 w-16 group transition-colors"
           >
               <div className="p-1.5 rounded-lg group-hover:bg-red-950/20 transition-colors">
                   <LogOut size={20} />
               </div>
           </button>
        </div>
      </nav>
    </>
  );
};
