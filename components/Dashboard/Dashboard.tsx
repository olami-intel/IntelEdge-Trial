import React, { useEffect } from 'react';
import { MacroTicker } from './MacroTicker';
import { BiasCard } from './BiasCard';
import { SynthesisEngine } from './SynthesisEngine';
import { ExecutionModule } from './ExecutionModule';
import { PolicyCarousel } from './PolicyCarousel';
import { useMarketStore } from '../../store/useMarketStore';
import { List, ChevronDown, Filter, RefreshCw, Loader2 } from 'lucide-react';
import clsx from 'clsx';

export const Dashboard: React.FC = () => {
  const { 
    assets, 
    activeAsset, 
    setActiveAsset, 
    selectedCurrency, 
    setSelectedCurrency,
    refreshWatchlist,
    isWatchlistLoading
  } = useMarketStore();
  
  const currencies = ['ALL', 'USD', 'EUR', 'GBP', 'JPY', 'BTC', 'METALS'];

  // Filter Assets based on selection
  const filteredAssets = assets.filter(asset => {
    if (selectedCurrency === 'ALL') return true;
    if (selectedCurrency === 'METALS') return asset.ticker.startsWith('XAU') || asset.ticker.startsWith('XAG');
    return asset.ticker.includes(selectedCurrency) || asset.name.toUpperCase().includes(selectedCurrency);
  });

  // Auto-switch Active Asset if current one is filtered out
  useEffect(() => {
    if (filteredAssets.length > 0) {
        // Check if active asset is in the filtered list
        const exists = filteredAssets.find(a => a.ticker === activeAsset.ticker);
        if (!exists) {
            setActiveAsset(filteredAssets[0].ticker);
        }
    }
  }, [selectedCurrency, filteredAssets, activeAsset.ticker, setActiveAsset]);

  // Initial Live Data Sync
  useEffect(() => {
     refreshWatchlist();
  }, [refreshWatchlist]);

  return (
    <div className="h-full w-full bg-slate-950 p-4 lg:p-6 overflow-y-auto lg:overflow-hidden custom-scrollbar">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:h-full max-w-[1920px] mx-auto">
          
          {/* LEFT COLUMN: Asset Watchlist (Master) */}
          <div className="lg:col-span-4 xl:col-span-3 flex flex-col gap-4 lg:h-full lg:overflow-hidden">
             
             {/* Header with Currency Filter */}
             <div className="flex flex-col gap-3 px-1 shrink-0">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-slate-400">
                        <List size={16} />
                        <h2 className="text-xs font-bold uppercase tracking-widest">Market Watch</h2>
                    </div>
                    
                    {/* Live Status / Refresh */}
                    <div className="flex items-center gap-2">
                         {isWatchlistLoading && (
                             <div className="flex items-center gap-1.5 px-2 py-0.5 bg-cyan-950/30 rounded text-cyan-500 border border-cyan-900/50">
                                 <Loader2 size={10} className="animate-spin" />
                                 <span className="text-[9px] font-bold tracking-wider">SYNCING</span>
                             </div>
                         )}
                         <div className="text-[10px] bg-slate-900 text-slate-500 px-2 py-1 rounded border border-slate-800 font-mono">
                             {filteredAssets.length} PAIRS
                         </div>
                         <button 
                             onClick={() => refreshWatchlist()}
                             disabled={isWatchlistLoading}
                             className={clsx(
                                 "p-1 hover:bg-slate-800 rounded text-slate-500 hover:text-white transition-colors",
                                 isWatchlistLoading && "opacity-50 cursor-not-allowed"
                             )}
                             title="Refresh Live Data"
                         >
                             <RefreshCw size={14} className={clsx(isWatchlistLoading && "animate-spin")} />
                         </button>
                    </div>
                </div>

                {/* Currency Dropdown */}
                <div className="relative group w-full">
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 text-cyan-500 pointer-events-none">
                        <Filter size={12} />
                    </div>
                    <select 
                        value={selectedCurrency}
                        onChange={(e) => setSelectedCurrency(e.target.value)}
                        className="w-full bg-slate-900/50 border border-slate-800 hover:border-slate-700 text-xs font-bold text-slate-200 rounded-lg py-2.5 pl-9 pr-8 appearance-none focus:outline-none focus:border-cyan-500/50 focus:bg-slate-900 transition-all cursor-pointer"
                    >
                        {currencies.map(c => <option key={c} value={c}>{c === 'ALL' ? 'ALL REGIONS' : c === 'METALS' ? 'PRECIOUS METALS' : `${c} CROSSES`}</option>)}
                    </select>
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500">
                        <ChevronDown size={14} />
                    </div>
                </div>
             </div>
             
             {/* Asset List - Horizontal on Mobile, Vertical on Desktop */}
             <div className="flex-1 lg:overflow-y-auto custom-scrollbar pr-1 flex flex-row lg:flex-col gap-3 mt-2 overflow-x-auto lg:overflow-x-visible pb-4 lg:pb-0 snap-x lg:snap-none">
                {filteredAssets.length > 0 ? (
                    filteredAssets.map((asset) => (
                        <div key={asset.ticker} className="min-w-[85vw] sm:min-w-[320px] lg:min-w-0 lg:w-full snap-center">
                            <BiasCard 
                                asset={asset}
                                isActive={activeAsset.ticker === asset.ticker}
                                onClick={() => setActiveAsset(asset.ticker)}
                            />
                        </div>
                    ))
                ) : (
                    <div className="text-center py-10 opacity-50 w-full">
                        <div className="text-xs text-slate-500 uppercase tracking-wide">No Assets Found</div>
                    </div>
                )}
             </div>
          </div>

          {/* RIGHT COLUMN: Intel Workstation (Detail) */}
          <div className="lg:col-span-8 xl:col-span-9 flex flex-col gap-6 lg:h-full lg:overflow-y-auto custom-scrollbar pb-10 lg:pb-0">
              
              {/* Top Section: Policy & Macro Data */}
              <div className="shrink-0 flex flex-col lg:flex-row gap-6 lg:min-h-[220px]">
                  <div className="lg:w-1/3 min-h-[180px]">
                    <PolicyCarousel />
                  </div>
                  <div className="lg:w-2/3 h-full min-h-[220px]">
                    <MacroTicker />
                  </div>
              </div>
              
              {/* Bottom Section: Analysis & Execution */}
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 lg:flex-1 min-h-[500px]">
                  <div className="h-full">
                      <SynthesisEngine />
                  </div>
                  <div className="h-full">
                      <ExecutionModule />
                  </div>
              </div>
          </div>

      </div>
    </div>
  );
};