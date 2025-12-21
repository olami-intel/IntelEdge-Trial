
import React from 'react';
import { MarketAsset } from '../../types';
import { TrendingUp, TrendingDown, Lock, ChevronRight, BarChart2, Activity } from 'lucide-react';
import clsx from 'clsx';

interface BiasCardProps {
  asset: MarketAsset;
  isActive: boolean;
  onClick: () => void;
}

export const BiasCard: React.FC<BiasCardProps> = ({ asset, isActive, onClick }) => {
  const isAscend = asset.sequence === 'Ascend';
  const isDescend = asset.sequence === 'Descend';
  const isPolicy = asset.ticker.includes('ECB');

  // Theme Logic
  let statusText = "NEUTRAL";
  let statusColor = "text-slate-400";
  let borderColor = "border-slate-800"; 
  let glowClass = "";

  if (isAscend) {
      statusText = "BULLISH";
      statusColor = "text-emerald-400";
      borderColor = isActive ? "border-emerald-500" : "border-slate-800";
      glowClass = isActive ? "shadow-[0_0_30px_rgba(16,185,129,0.15)] scale-[1.02]" : "hover:shadow-[0_0_20px_rgba(16,185,129,0.1)] hover:border-emerald-500/50";
  } else if (isDescend) {
      statusText = "BEARISH";
      statusColor = "text-red-400";
      borderColor = isActive ? "border-red-500" : "border-slate-800";
      glowClass = isActive ? "shadow-[0_0_30px_rgba(239,68,68,0.15)] scale-[1.02]" : "hover:shadow-[0_0_20px_rgba(239,68,68,0.1)] hover:border-red-500/50";
  } else if (isPolicy) {
      statusText = "POLICY";
      statusColor = "text-cyan-400";
      borderColor = isActive ? "border-cyan-500" : "border-slate-800";
      glowClass = isActive ? "shadow-[0_0_30px_rgba(48,213,200,0.15)] scale-[1.02]" : "hover:shadow-[0_0_20px_rgba(48,213,200,0.1)] hover:border-cyan-500/50";
  } else if (isActive) {
      borderColor = "border-slate-600";
  }

  return (
    <div 
      onClick={onClick}
      className={clsx(
        "cursor-pointer group relative overflow-hidden rounded-xl border transition-all duration-300 ease-out bg-slate-900/40 backdrop-blur-sm animate-fade-in",
        borderColor,
        glowClass,
        !isActive && "hover:bg-slate-900/60 hover:-translate-y-1"
      )}
    >
      {/* Top Gradient Line */}
      <div className={clsx(
          "absolute top-0 left-0 right-0 h-0.5 transition-opacity duration-300", 
          isActive ? "opacity-100" : "opacity-0 group-hover:opacity-50",
          isAscend ? "bg-emerald-500" : isDescend ? "bg-red-500" : "bg-cyan-500"
      )}></div>

      {/* Card Body */}
      <div className="p-5 flex flex-col h-full relative z-10">
          
          {/* Header */}
          <div className="flex justify-between items-start mb-2">
             <div className="flex flex-col">
                 <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest transition-colors group-hover:text-slate-400">{asset.name}</span>
                 <h3 className="text-lg font-bold text-white tracking-tight">{asset.ticker}</h3>
             </div>
             
             {/* Sparkline Simulation (Static SVG for now) */}
             <div className="opacity-50 group-hover:opacity-80 transition-opacity duration-300">
                 <svg width="60" height="24" viewBox="0 0 60 24" fill="none" className="filter drop-shadow-sm">
                     <path d="M0 12 L10 18 L20 8 L30 14 L40 6 L50 16 L60 10" 
                           stroke={isAscend ? "#10b981" : isDescend ? "#ef4444" : "#64748b"} 
                           strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                 </svg>
             </div>
          </div>

          {/* Price Big */}
          <div className="flex items-baseline gap-3 my-2">
             <span className="text-3xl font-mono font-bold text-white tracking-tighter">
                {typeof asset.price === 'number' ? asset.price.toFixed(isPolicy ? 2 : 4) : '0.0000'}
                <span className="text-lg text-slate-600">{isPolicy ? '%' : ''}</span>
             </span>
          </div>

          {/* Footer Info */}
          <div className="mt-auto flex items-center justify-between pt-3 border-t border-slate-800/50 group-hover:border-slate-700/50 transition-colors">
              <div className="flex gap-3">
                  <div className={clsx("flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider bg-slate-950/50 px-2 py-1 rounded border border-slate-800/50 transition-colors", statusColor)}>
                      {isAscend ? <TrendingUp size={10} /> : isDescend ? <TrendingDown size={10} /> : <Activity size={10} />}
                      {statusText}
                  </div>
                  <div className={clsx("text-[10px] font-mono font-bold py-1",
                      asset.changePercent > 0 ? "text-emerald-500" : asset.changePercent < 0 ? "text-red-500" : "text-slate-500"
                  )}>
                      {asset.changePercent > 0 ? "+" : ""}{asset.changePercent}%
                  </div>
              </div>
              
              <ChevronRight size={14} className={clsx(
                  "text-cyan-500 transition-all duration-300 transform",
                  isActive ? "translate-x-1 opacity-100" : "opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0"
              )} />
          </div>
      </div>
    </div>
  );
};
