
import React, { useState } from 'react';
import { Settings, Shield, Eye, Save, RefreshCw, ToggleLeft, ToggleRight, Loader2, Check, Sun, Moon } from 'lucide-react';
import clsx from 'clsx';
import { useMarketStore } from '../../store/useMarketStore';

export const ConfigPage: React.FC = () => {
  const { globalRiskProfile, setGlobalRiskProfile, theme, toggleTheme } = useMarketStore();
  const [settings, setSettings] = useState({
    notifications: true,
    hapticFeedback: false,
    highContrast: false,
    autoRefresh: true
  });

  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  const toggleSetting = (key: keyof typeof settings) => {
    // @ts-ignore
    setSettings(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSave = () => {
    setIsSaving(true);
    // Simulate persistence delay
    setTimeout(() => {
        setIsSaving(false);
        setIsSaved(true);
        // Reset success state after 2 seconds
        setTimeout(() => setIsSaved(false), 2000);
    }, 1200);
  };

  return (
    <div className="h-full overflow-y-auto bg-slate-950 p-4 lg:p-12 custom-scrollbar">
       <div className="max-w-5xl mx-auto space-y-6 md:space-y-10">
          
          {/* Header */}
          <div className="flex items-center gap-5 pb-6 md:pb-8 border-b border-slate-800/30">
             <div className="w-12 h-12 md:w-14 md:h-14 bg-slate-900 rounded-2xl border border-slate-800 flex items-center justify-center text-cyan-500 shadow-xl shrink-0">
                <Settings size={24} className="md:w-7 md:h-7" />
             </div>
             <div>
                <h1 className="text-xl md:text-2xl font-bold text-white tracking-tight">System Configuration</h1>
                <p className="text-xs md:text-sm text-slate-500 mt-1">Manage IntelEdge™ protocol parameters and interface preferences.</p>
             </div>
          </div>

          {/* System Diagnostics */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-6">
             <div className="bg-slate-900/30 border border-transparent p-4 md:p-6 rounded-2xl flex items-center gap-5 hover:bg-slate-900/50 transition-colors group sm:col-span-3 lg:col-span-1">
                <div className="p-3 bg-purple-500/10 rounded-xl text-purple-500 group-hover:scale-110 transition-transform">
                   <Shield size={24} />
                </div>
                <div>
                   <div className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Security</div>
                   <div className="text-xl font-mono font-bold text-white mt-1">ENCRYPTED</div>
                </div>
             </div>
          </div>

          {/* Settings Groups */}
          <div className="grid grid-cols-1 gap-6 md:gap-8">
            
            {/* Protocol Settings */}
            <div className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
                <div className="px-4 py-3 md:px-8 md:py-5 bg-slate-900/20 flex items-center gap-3">
                    <Shield className="w-5 h-5 text-cyan-500" />
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider">Protocol Parameters</h3>
                </div>
                <div className="p-4 md:p-8 space-y-6 md:space-y-8">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                        <div>
                            <div className="text-sm md:text-base font-bold text-slate-200">Default Risk Profile</div>
                            <div className="text-xs text-slate-500 mt-1 max-w-md">
                                Defines the aggression level for generated execution plans.
                                <ul className="mt-3 space-y-2 text-[10px] text-slate-400 font-mono bg-slate-900/50 p-3 rounded border border-slate-800/50">
                                    <li className="flex gap-2"><span className="text-emerald-500 font-bold">CONSERVATIVE:</span> Wide Stops (Major Structure), Confirmation Entries.</li>
                                    <li className="flex gap-2"><span className="text-cyan-500 font-bold">STANDARD:</span> Balanced Stops (Local Structure), Standard RPE/MBE.</li>
                                    <li className="flex gap-2"><span className="text-red-500 font-bold">AGGRESSIVE:</span> Tight Stops (Candle/PIZ), Limit Entries, High R:R.</li>
                                </ul>
                            </div>
                        </div>
                        <div className="flex bg-slate-900 rounded-lg p-1 border border-slate-800 w-full sm:w-auto h-fit">
                            {(['CONSERVATIVE', 'STANDARD', 'AGGRESSIVE'] as const).map((level) => (
                                <button
                                    key={level}
                                    onClick={() => setGlobalRiskProfile(level)}
                                    className={clsx(
                                    "flex-1 sm:flex-none px-2 py-2 md:px-4 md:py-2 rounded-md text-[9px] md:text-[10px] font-bold transition-all tracking-wider text-center",
                                    globalRiskProfile === level 
                                        ? "bg-cyan-500 text-white shadow-lg" 
                                        : "text-slate-500 hover:text-slate-300"
                                    )}
                                >
                                    {level}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="h-px bg-slate-800/30" />

                    <div className="flex items-center justify-between">
                        <div>
                            <div className="text-sm md:text-base font-bold text-slate-200">Auto-Refresh Feed</div>
                            <div className="text-xs text-slate-500 mt-1">Automatically poll for new macro events every 60 seconds.</div>
                        </div>
                        <button 
                            onClick={() => toggleSetting('autoRefresh')}
                            className={clsx("transition-colors duration-300", settings.autoRefresh ? "text-cyan-500" : "text-slate-600")}
                        >
                            {settings.autoRefresh ? <ToggleRight size={40} className="md:w-10 md:h-10 w-9 h-9" /> : <ToggleLeft size={40} className="md:w-10 md:h-10 w-9 h-9" />}
                        </button>
                    </div>
                </div>
            </div>

            {/* Interface Settings */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
                <div className="px-4 py-3 md:px-8 md:py-5 bg-slate-900/20 flex items-center gap-3">
                    <Eye className="w-5 h-5 text-purple-500" />
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider">Interface Preferences</h3>
                </div>
                <div className="p-4 md:p-8 space-y-6 md:space-y-8">
                    
                    {/* THEME TOGGLE */}
                    <div className="flex items-center justify-between">
                        <div>
                            <div className="text-sm md:text-base font-bold text-slate-200">Theme Mode</div>
                            <div className="text-xs text-slate-500 mt-1">Toggle between low-light (Dark) and daylight (Light) operational modes.</div>
                        </div>
                        <div className="flex items-center gap-3">
                             <span className={clsx("text-xs font-bold uppercase tracking-wider", theme === 'LIGHT' ? "text-slate-600" : "text-cyan-500")}>
                                {theme}
                             </span>
                             <button 
                                onClick={toggleTheme}
                                className={clsx("relative w-14 h-7 rounded-full transition-colors duration-300 focus:outline-none border", 
                                    theme === 'LIGHT' ? "bg-slate-200 border-slate-300" : "bg-slate-900 border-slate-700"
                                )}
                             >
                                <div className={clsx(
                                    "absolute top-1/2 -translate-y-1/2 w-5 h-5 rounded-full shadow-md transition-transform duration-300 flex items-center justify-center",
                                    theme === 'LIGHT' ? "translate-x-8 bg-white text-orange-500" : "translate-x-1 bg-slate-700 text-cyan-400"
                                )}>
                                    {theme === 'LIGHT' ? <Sun size={12} /> : <Moon size={12} />}
                                </div>
                             </button>
                        </div>
                    </div>

                    <div className="h-px bg-slate-800/30" />

                    <div className="flex items-center justify-between">
                        <div>
                            <div className="text-sm md:text-base font-bold text-slate-200">System Notifications</div>
                            <div className="text-xs text-slate-500 mt-1">Receive alerts for High Impact macro events and structural breaks.</div>
                        </div>
                        <button 
                            onClick={() => toggleSetting('notifications')}
                            className={clsx("transition-colors duration-300", settings.notifications ? "text-emerald-500" : "text-slate-600")}
                        >
                            {settings.notifications ? <ToggleRight size={40} className="md:w-10 md:h-10 w-9 h-9" /> : <ToggleLeft size={40} className="md:w-10 md:h-10 w-9 h-9" />}
                        </button>
                    </div>

                    <div className="h-px bg-slate-800/30" />
                    
                    <div className="flex items-center justify-between">
                        <div>
                            <div className="text-sm md:text-base font-bold text-slate-200">High Contrast Mode</div>
                            <div className="text-xs text-slate-500 mt-1">Increase visibility of key structural levels for daylight operation.</div>
                        </div>
                        <button 
                            onClick={() => toggleSetting('highContrast')}
                            className={clsx("transition-colors duration-300", settings.highContrast ? "text-cyan-500" : "text-slate-600")}
                        >
                            {settings.highContrast ? <ToggleRight size={40} className="md:w-10 md:h-10 w-9 h-9" /> : <ToggleLeft size={40} className="md:w-10 md:h-10 w-9 h-9" />}
                        </button>
                    </div>
                </div>
            </div>
          </div>
          
          <div className="flex flex-col-reverse sm:flex-row justify-end gap-4 pt-4 pb-4">
             <button className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 font-bold text-xs rounded-xl transition-colors uppercase tracking-wider">
                <RefreshCw size={16} />
                Reset Defaults
             </button>
             <button 
                onClick={handleSave}
                disabled={isSaving || isSaved}
                className={clsx(
                    "w-full sm:w-auto flex items-center justify-center gap-2 px-10 py-3.5 font-bold text-xs rounded-xl shadow-lg transition-all uppercase tracking-wider hover:-translate-y-0.5 sm:min-w-[240px]",
                    isSaved 
                        ? "bg-emerald-600 text-white shadow-emerald-500/20 hover:bg-emerald-500" 
                        : "bg-cyan-500 hover:bg-cyan-400 text-white shadow-cyan-500/20 hover:shadow-cyan-500/40",
                    isSaving && "opacity-80 cursor-wait"
                )}
             >
                {isSaving ? (
                    <>
                        <Loader2 size={16} className="animate-spin" />
                        Saving...
                    </>
                ) : isSaved ? (
                    <>
                        <Check size={16} />
                        Configuration Saved
                    </>
                ) : (
                    <>
                        <Save size={16} />
                        Save Configuration
                    </>
                )}
             </button>
          </div>

       </div>
    </div>
  );
};
