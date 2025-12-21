
import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Layout/Sidebar';
import { Header } from './components/Layout/Header';
import { IUASPage } from './components/IUAS/IUASPage';
import { ChatWidget } from './components/Chat/ChatWidget';
import { ConfigPage } from './components/Config/ConfigPage';
import { LoginPage } from './components/Auth/LoginPage';
import { RegisterPage } from './components/Auth/RegisterPage';
import { ProfilePage } from './components/Profile/ProfilePage';
import { AboutPage } from './components/About/AboutPage';
import { AdminPage } from './components/Admin/AdminPage';
import { useMarketStore } from './store/useMarketStore';
import { AlertCircle, CheckCircle, Info, ShieldAlert } from 'lucide-react';
import clsx from 'clsx';

// --- Splash Screen Component ---
const SplashScreen: React.FC = () => (
  <div className="fixed inset-0 bg-slate-950 z-[100] flex flex-col items-center justify-center relative overflow-hidden select-none cursor-wait">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-cyan-900/10 via-slate-950 to-slate-950"></div>
      <div className="absolute inset-0 bg-tech-grid opacity-20"></div>
      
      {/* Center Content */}
      <div className="relative z-10 flex flex-col items-center justify-center animate-scale-in p-6">
          {/* Logo Container */}
          <div className="p-5 md:p-8 bg-slate-900/50 rounded-[2rem] border border-slate-800 shadow-2xl shadow-cyan-900/20 backdrop-blur-xl mb-8 md:mb-10 relative group">
               <div className="absolute inset-0 bg-cyan-500/10 blur-xl rounded-full opacity-50 animate-pulse"></div>
               <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-cyan-500 relative z-10 w-12 h-12 md:w-20 md:h-20">
                    <path d="M9 5L16 12L9 19" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
               </svg>
          </div>
          
          {/* Text Brand */}
          <div className="flex items-baseline leading-none mb-10 md:mb-14">
             <span className="text-4xl md:text-7xl font-bold text-slate-400 tracking-tight">Intel</span>
             <span className="text-4xl md:text-7xl font-bold text-cyan-500 tracking-tight">Edge</span>
             <span className="text-sm md:text-xl text-slate-600 font-bold -translate-y-4 md:-translate-y-8 ml-1">TM</span>
          </div>

          {/* Loading Indicator */}
          <div className="w-24 md:w-40 h-0.5 bg-slate-800/50 rounded-full overflow-hidden">
              <div className="h-full bg-cyan-500/50 w-full origin-left animate-[grow_2.5s_ease-out_forwards]"></div>
          </div>
      </div>
      
      <style>{`
        @keyframes grow {
            0% { transform: scaleX(0); }
            100% { transform: scaleX(1); }
        }
      `}</style>
  </div>
);

const App: React.FC = () => {
  const [isDesktopCollapsed, setIsDesktopCollapsed] = useState(false);
  const [showSplash, setShowSplash] = useState(true);
  const { currentView, isAuthenticated, checkAuth, theme, systemNotification } = useMarketStore();

  useEffect(() => {
    // Initial Auth Check
    checkAuth();
    
    // Splash Screen Timer
    const timer = setTimeout(() => {
        setShowSplash(false);
    }, 2500);

    return () => clearTimeout(timer);
  }, [checkAuth]);

  // Apply Theme
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme.toLowerCase());
  }, [theme]);

  // Render Splash Screen
  if (showSplash) {
      return <SplashScreen />;
  }

  // If not authenticated or specifically in Auth views, render full screen auth pages
  if (!isAuthenticated || currentView === 'LOGIN' || currentView === 'REGISTER') {
     if (currentView === 'REGISTER') return <RegisterPage />;
     return <LoginPage />;
  }

  return (
    <div className="flex h-screen bg-slate-950 text-slate-200 overflow-hidden font-sans selection:bg-cyan-500/30">
      {/* PREMIUM BACKGROUND LAYER */}
      <div className="fixed inset-0 pointer-events-none z-0">
          {/* Technical Grid Pattern */}
          <div className="absolute inset-0 bg-tech-grid opacity-30"></div>
          
          {/* Main radial glow (Top Left) */}
          <div className="absolute top-[-20%] left-[-10%] w-[1000px] h-[1000px] bg-[radial-gradient(circle,_var(--tw-gradient-stops))] from-cyan-900/10 via-slate-950/0 to-transparent blur-[100px]"></div>
          
          {/* Secondary glow (Bottom Right) */}
          <div className="absolute bottom-[-20%] right-[-10%] w-[1000px] h-[800px] bg-[radial-gradient(circle,_var(--tw-gradient-stops))] from-purple-900/10 via-transparent to-transparent blur-[100px]"></div>

          {/* Watermark */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -rotate-12 whitespace-nowrap select-none opacity-[0.04]">
            <h1 className="text-[12vw] font-bold text-slate-500 tracking-tighter mix-blend-overlay">
              {'>'} IntelEdge™
            </h1>
          </div>
      </div>

      <Sidebar 
        isCollapsed={isDesktopCollapsed}
        toggleCollapse={() => setIsDesktopCollapsed(!isDesktopCollapsed)}
      />
      
      <div className={clsx(
        "flex-1 flex flex-col transition-all duration-500 ease-in-out z-10 h-full",
        isDesktopCollapsed ? "ml-0 lg:ml-[80px]" : "ml-0 lg:ml-[200px]" // Dynamic left margin
      )}>
        <Header />
        
        <div className="flex-1 overflow-hidden relative pb-[80px] lg:pb-0">
            
            {/* Global System Notification Toast */}
            {systemNotification && (
              <div className={clsx(
                  "absolute left-1/2 -translate-x-1/2 z-[100] animate-slide-up-fade pointer-events-none w-auto max-w-[90%] transition-all duration-500 bottom-24 lg:bottom-8"
              )}>
                  <div className={clsx(
                      "px-4 py-2 rounded-lg shadow-2xl border flex items-center gap-2 backdrop-blur-xl transition-all duration-300",
                      systemNotification.type === 'info' ? "bg-slate-900/95 border-cyan-500/50 text-cyan-400 shadow-cyan-500/20" :
                      systemNotification.type === 'success' ? "bg-emerald-950/95 border-emerald-500/50 text-emerald-400 shadow-emerald-500/20" :
                      systemNotification.type === 'warning' ? "bg-orange-950/95 border-orange-500/50 text-orange-400 shadow-orange-500/20" :
                      "bg-red-950/95 border-red-500/50 text-red-400 shadow-red-500/20"
                  )}>
                      <div className={clsx(
                          "p-1 rounded-full shrink-0",
                          systemNotification.type === 'info' ? "bg-cyan-500/20" :
                          systemNotification.type === 'success' ? "bg-emerald-500/20" :
                          systemNotification.type === 'warning' ? "bg-orange-500/20" : "bg-red-500/20"
                      )}>
                          {systemNotification.type === 'info' && <Info size={10} className="animate-pulse" />}
                          {systemNotification.type === 'success' && <CheckCircle size={10} />}
                          {systemNotification.type === 'warning' && <AlertCircle size={10} />}
                          {systemNotification.type === 'error' && <ShieldAlert size={10} />}
                      </div>
                      <span className="text-[9px] font-bold uppercase tracking-wider shadow-sm text-center truncate max-w-[200px] sm:max-w-md">{systemNotification.message}</span>
                  </div>
              </div>
            )}

            {/* Animate Page Transitions using Key */}
            <div key={currentView} className="relative z-10 h-full animate-fade-in">
                {currentView === 'IUAS_PROTOCOL' && <IUASPage />}
                {currentView === 'CONFIG' && <ConfigPage />}
                {currentView === 'PROFILE' && <ProfilePage />}
                {currentView === 'ABOUT' && <AboutPage />}
                {currentView === 'ADMIN_PANEL' && <AdminPage />}
            </div>
        </div>
      </div>
      
      <ChatWidget />
    </div>
  );
};

export default App;
