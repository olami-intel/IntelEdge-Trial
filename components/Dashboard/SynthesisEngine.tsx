import React, { useState } from 'react';
import { useMarketStore } from '../../store/useMarketStore';
import { Cpu, ChevronRight, RefreshCw, Loader2, Layers } from 'lucide-react';
import { generateLiveDashboardData } from '../../services/ai';
import clsx from 'clsx';

export const SynthesisEngine: React.FC = () => {
  const { activeAsset, updateAssetData, selectedCurrency, assets } = useMarketStore();
  const { analysisText } = activeAsset;
  const [isSyncing, setIsSyncing] = useState(false);

  // Sector Analysis Logic
  const isSectorMode = selectedCurrency !== 'ALL';
  
  // Compute Sector Stats if in Sector Mode
  const getSectorData = () => {
      const sectorAssets = assets.filter(a => a.ticker.includes(selectedCurrency) || a.name.toUpperCase().includes(selectedCurrency));
      const total = sectorAssets.length;
      const bullish = sectorAssets.filter(a => a.sequence === 'Ascend').length;
      const bearish = sectorAssets.filter(a => a.sequence === 'Descend').length;
      
      let bias = 'NEUTRAL';
      if (bullish > bearish) bias = 'BULLISH';
      if (bearish > bullish) bias = 'BEARISH';
      if (total === 0) bias = 'NO DATA';

      return { total, bullish, bearish, bias, sectorAssets };
  };

  const sectorData = isSectorMode ? getSectorData() : null;

  const handleLiveSync = async () => {
    setIsSyncing(true);
    // If in sector mode, we essentially refresh the active asset as a proxy for now
    const newData = await generateLiveDashboardData(activeAsset.ticker);
    if (newData) {
        updateAssetData(activeAsset.ticker, newData);
    }
    setIsSyncing(false);
  };

  return (
    <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden shadow-sm flex flex-col h-full relative group">
       
      {/* Header */}
      <div className="px-6 py-4 flex items-center justify-between bg-slate-950 z-10 relative">
         <div className="flex items-center gap-3">
            <div className={clsx("p-1.5 rounded border text-indigo-400", isSectorMode ? "bg-purple-500/10 border-purple-500/20 text-purple-400" : "bg-indigo-500/10 border-indigo-500/20")}>
                {isSectorMode ? <Layers size={16} /> : <Cpu size={16} />}
            </div>
            <div>
                <h2 className="text-sm font-bold text-white tracking-tight">IntelEdge™ Synthesis</h2>
                <p className="text-[10px] text-slate-500 font-medium uppercase tracking-wide">
                    {isSectorMode ? (
                        <>Sector Focus: <span className="text-purple-400 font-bold">{selectedCurrency} CROSSES</span></>
                    ) : (
                        <>Structural Decoupling: <span className="text-cyan-400 font-bold">{activeAsset.ticker}</span></>
                    )}
                </p>
            </div>
         </div>
         
         <button 
           onClick={handleLiveSync}
           disabled={isSyncing}
           className={clsx(
             "p-2 rounded-lg transition-colors flex items-center gap-2",
             isSyncing ? "bg-slate-900 text-slate-500 cursor-not-allowed" : "hover:bg-slate-900 text-cyan-500 hover:text-cyan-400"
           )}
           title="Sync Live Intel"
         >
            <span className="text-[10px] font-bold uppercase tracking-wider hidden sm:inline">{isSyncing ? "Scanning..." : "Sync Live"}</span>
            {isSyncing ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} />}
         </button>
      </div>

      <div className="p-6 lg:p-8 flex-1 flex flex-col relative z-10">
        
        {isSectorMode && sectorData ? (
             // SECTOR VIEW
             <>
                <div className="mb-6">
                    <div className="flex items-center justify-between mb-4">
                        <div className="text-xs font-bold text-slate-400 uppercase tracking-widest">Sector Sentiment</div>
                        <div className={clsx("px-2 py-1 rounded text-[10px] font-bold border uppercase tracking-widest",
                             sectorData.bias === 'BULLISH' ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : 
                             sectorData.bias === 'BEARISH' ? "bg-red-500/10 text-red-400 border-red-500/20" : 
                             "bg-slate-800 text-slate-400 border-slate-700"
                        )}>
                            {sectorData.bias}
                        </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                        <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-800/30">
                             <div className="text-2xl font-bold text-white">{sectorData.total}</div>
                             <div className="text-[10px] text-slate-500 uppercase tracking-wider">Active Pairs</div>
                        </div>
                        <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-800/30">
                             <div className="flex gap-2 text-sm font-bold">
                                 <span className="text-emerald-500">{sectorData.bullish} Bull</span>
                                 <span className="text-slate-600">/</span>
                                 <span className="text-red-500">{sectorData.bearish} Bear</span>
                             </div>
                             <div className="text-[10px] text-slate-500 uppercase tracking-wider">Structure Split</div>
                        </div>
                    </div>
                </div>

                <div className="mb-8 relative pl-6 border-l border-slate-800/50">
                    <div className="absolute -left-[5px] top-0 w-2.5 h-2.5 rounded-full bg-purple-900 border border-purple-700"></div>
                    <h3 className="text-xs font-bold text-purple-500 uppercase tracking-widest mb-3">Sector Synthesis</h3>
                    <p className="text-sm lg:text-base text-slate-300 leading-relaxed font-light">
                       Aggregated analysis for {selectedCurrency} indicates a <strong>{sectorData.bias}</strong> bias across {sectorData.total} pairs. 
                       {sectorData.bias === 'BULLISH' && ` Major structural inflows detected in ${selectedCurrency} base pairs, confirming a Buy-Side Bias Environment.`}
                       {sectorData.bias === 'BEARISH' && ` Significant structural weakness observed. Recommend filtering for shorts on ${selectedCurrency} crosses.`}
                       {sectorData.bias === 'NEUTRAL' && ` Divergence detected. Use caution; pairs are decorrelated.`}
                    </p>
                </div>
                
                 {/* Macro Bias Box (Sector) */}
                <div className="mt-auto">
                    <div className="bg-gradient-to-r from-purple-950/30 to-slate-900/50 border border-purple-900/30 rounded-xl p-6 relative overflow-hidden">
                        <div className="flex items-start gap-4">
                            <div className="p-2 bg-purple-500/20 rounded-full text-purple-400 shrink-0">
                                <ChevronRight size={18} />
                            </div>
                            <div>
                                <h4 className="text-sm font-bold text-white mb-1">Correlation Intel</h4>
                                <p className="text-sm text-slate-400 leading-relaxed">
                                   Monitoring {sectorData.total} assets. Focus execution on <strong>{activeAsset.ticker}</strong> as the leading indicator for this basket.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
             </>
        ) : (
            // SINGLE ASSET VIEW (Standard)
            <>
                {/* Content Block 1 */}
                <div className="mb-8 relative pl-6 border-l border-slate-800/50">
                    <div className="absolute -left-[5px] top-0 w-2.5 h-2.5 rounded-full bg-slate-900 border border-slate-700"></div>
                    <h3 className="text-xs font-bold text-cyan-500 uppercase tracking-widest mb-3">Primary Driver (Structure)</h3>
                    <p className="text-sm lg:text-base text-slate-300 leading-relaxed font-light">
                    {analysisText.structure}
                    </p>
                </div>

                {/* Content Block 2 */}
                <div className="mb-8 relative pl-6 border-l border-slate-800/50">
                    <div className="absolute -left-[5px] top-0 w-2.5 h-2.5 rounded-full bg-slate-900 border border-slate-700"></div>
                    <h3 className="text-xs font-bold text-emerald-500 uppercase tracking-widest mb-3">Liquidity Mechanics</h3>
                    <p className="text-sm lg:text-base text-slate-300 leading-relaxed font-light">
                        {analysisText.liquidity}
                    </p>
                </div>

                {/* Macro Bias Box */}
                <div className="mt-auto">
                    <div className="bg-gradient-to-r from-emerald-950/30 to-slate-900/50 border border-emerald-900/30 rounded-xl p-6 relative overflow-hidden">
                        <div className="flex items-start gap-4">
                            <div className="p-2 bg-emerald-500/20 rounded-full text-emerald-400 shrink-0">
                                <ChevronRight size={18} />
                            </div>
                            <div>
                                <h4 className="text-sm font-bold text-white mb-1">Bias Confirmation</h4>
                                <p className="text-sm text-slate-400 leading-relaxed">
                                {analysisText.note}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </>
        )}

      </div>
      
      {/* Background Decor */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-indigo-900/10 via-slate-950/0 to-slate-950/0 pointer-events-none"></div>
    </div>
  );
};