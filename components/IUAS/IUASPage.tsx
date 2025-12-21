
import React, { useState } from 'react';
import { InputParameters } from './InputParameters';
import { InsightConsole } from './InsightConsole';
import { MacroRankingTable } from './MacroRankingTable';
import { ChevronDown, Info, Layers, Activity, Globe, Database, Terminal } from 'lucide-react';
import clsx from 'clsx';

export const IUASPage: React.FC = () => {
  const [isSummaryOpen, setIsSummaryOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'CONSOLE' | 'MACRO_RANKING'>('CONSOLE');

  return (
    <div className="h-full overflow-y-auto bg-slate-950 p-4 lg:p-8 custom-scrollbar">
      <div className="max-w-[1600px] mx-auto space-y-6">
          
          {/* IUAS Header & Summary */}
          <div className="bg-slate-900/40 border border-slate-800 rounded-xl overflow-hidden shadow-sm transition-all duration-300">
             <button 
                className="w-full flex items-center justify-between p-4 lg:px-6 hover:bg-slate-900/60 transition-colors text-left"
                onClick={() => setIsSummaryOpen(!isSummaryOpen)}
             >
                 <div className="flex items-center gap-4">
                     <div className="w-10 h-10 bg-cyan-950/30 rounded-lg text-cyan-500 border border-cyan-500/20 flex items-center justify-center shrink-0 shadow-[0_0_15px_rgba(48,213,200,0.1)]">
                         <Info size={20} />
                     </div>
                     <div>
                         <h1 className="text-lg lg:text-xl font-bold text-white tracking-tight">
                             IUAS: <span className="text-cyan-500">IntelEdge Universal Alignment System</span>
                         </h1>
                         <p className="text-xs text-slate-500 hidden sm:block mt-0.5">The institutional framework for high-probability market structure decoding.</p>
                     </div>
                 </div>
                 
                 <div className={clsx(
                     "p-2 rounded-lg text-slate-500 transition-all duration-300",
                     isSummaryOpen ? "bg-slate-800 text-white rotate-180" : "hover:bg-slate-800 hover:text-slate-300"
                 )}>
                     <ChevronDown size={20} />
                 </div>
             </button>

             {/* Collapsible Content */}
             <div className={clsx(
                 "grid transition-all duration-300 ease-in-out",
                 isSummaryOpen ? "grid-rows-[1fr] opacity-100 border-t border-slate-800/50" : "grid-rows-[0fr] opacity-0"
             )}>
                 <div className="overflow-hidden">
                    <div className="p-4 lg:p-6 bg-slate-950/30">
                        <p className="text-sm text-slate-400 mb-6 max-w-3xl leading-relaxed">
                            The IUAS is a proprietary confirmation protocol designed to eliminate assumption. A trade setup is only valid if it achieves alignment across at least two of the following three market dimensions:
                        </p>
                        
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            {/* Technical */}
                            <div className="p-4 bg-slate-900/50 rounded-xl border border-slate-800/50 hover:border-emerald-500/30 transition-colors group">
                                <div className="flex items-center gap-2 mb-2">
                                    <Layers size={16} className="text-emerald-500" />
                                    <span className="text-xs font-bold text-white uppercase tracking-wider">1. Technical Alignment</span>
                                </div>
                                <p className="text-xs text-slate-500 leading-relaxed group-hover:text-slate-400 transition-colors">
                                    Validation via Market Structure (Ascend/Descend), Order Blocks, Liquidity Sweeps, and Price Inefficiency Zones (PIZ).
                                </p>
                            </div>

                            {/* Fundamental */}
                            <div className="p-4 bg-slate-900/50 rounded-xl border border-slate-800/50 hover:border-purple-500/30 transition-colors group">
                                <div className="flex items-center gap-2 mb-2">
                                    <Globe size={16} className="text-purple-500" />
                                    <span className="text-xs font-bold text-white uppercase tracking-wider">2. Fundamental Alignment</span>
                                </div>
                                <p className="text-xs text-slate-500 leading-relaxed group-hover:text-slate-400 transition-colors">
                                    Validation via Central Bank Policy Divergence, Interest Rate Differentials, and Macro Economic Data prints.
                                </p>
                            </div>

                            {/* Sentiment */}
                            <div className="p-4 bg-slate-900/50 rounded-xl border border-slate-800/50 hover:border-orange-500/30 transition-colors group">
                                <div className="flex items-center gap-2 mb-2">
                                    <Activity size={16} className="text-orange-500" />
                                    <span className="text-xs font-bold text-white uppercase tracking-wider">3. Sentiment Alignment</span>
                                </div>
                                <p className="text-xs text-slate-500 leading-relaxed group-hover:text-slate-400 transition-colors">
                                    Validation via Risk-On/Risk-Off flows, VIX volatility readings, and Institutional Positioning data.
                                </p>
                            </div>
                        </div>
                    </div>
                 </div>
             </div>
          </div>

          {/* Module Switcher (Mobile/Desktop) */}
          <div className="flex items-center gap-2 border-b border-slate-800/50 pb-4">
              <button 
                  onClick={() => setActiveTab('CONSOLE')}
                  className={clsx(
                      "flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all",
                      activeTab === 'CONSOLE' 
                          ? "bg-slate-800 text-white shadow-sm" 
                          : "text-slate-500 hover:text-slate-300 hover:bg-slate-900/50"
                  )}
              >
                  <Terminal size={14} />
                  Analysis Console
              </button>
              <button 
                  onClick={() => setActiveTab('MACRO_RANKING')}
                  className={clsx(
                      "flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all",
                      activeTab === 'MACRO_RANKING' 
                          ? "bg-indigo-900/50 border border-indigo-500/30 text-indigo-300 shadow-sm" 
                          : "text-slate-500 hover:text-indigo-400 hover:bg-indigo-950/20"
                  )}
              >
                  <Database size={14} />
                  Macro Data Engine
              </button>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 h-full">
              
              {/* LEFT COLUMN: Controls (Only for Console Tab) */}
              {activeTab === 'CONSOLE' && (
                  <div className="xl:col-span-4 flex flex-col h-full animate-slide-in-right">
                      <InputParameters />
                  </div>
              )}

              {/* RIGHT COLUMN: Content */}
              <div className={clsx(
                  "h-full min-h-[600px] animate-fade-in",
                  activeTab === 'CONSOLE' ? "xl:col-span-8" : "xl:col-span-12"
              )}>
                  {activeTab === 'CONSOLE' ? <InsightConsole /> : <MacroRankingTable />}
              </div>

          </div>
      </div>
    </div>
  );
};
