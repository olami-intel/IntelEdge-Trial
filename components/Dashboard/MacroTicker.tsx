
import React from 'react';
import { useMarketStore } from '../../store/useMarketStore';
import clsx from 'clsx';
import { RefreshCw, Radio, Activity } from 'lucide-react';

export const MacroTicker: React.FC = () => {
  const { macroEvents, selectedCurrency } = useMarketStore();

  const getImpactBadge = (impact: string) => {
    switch (impact) {
      case 'High': return 'bg-red-500/10 text-red-500 border-red-500/20 shadow-[0_0_10px_rgba(239,68,68,0.1)]';
      case 'Medium': return 'bg-orange-500/10 text-orange-500 border-orange-500/20';
      default: return 'bg-slate-800 text-slate-400 border-slate-700';
    }
  };

  // Filter events based on selected currency
  const filteredEvents = macroEvents.filter(event => {
      if (selectedCurrency === 'ALL') return true;
      
      const evt = event.event.toUpperCase();
      const curr = selectedCurrency.toUpperCase();
      
      if (curr === 'USD') return evt.includes('USD') || evt.includes('US ') || evt.includes('FED') || evt.includes('NFP');
      if (curr === 'EUR') return evt.includes('EUR') || evt.includes('ECB') || evt.includes('GERMAN');
      if (curr === 'GBP') return evt.includes('GBP') || evt.includes('BOE') || evt.includes('UK');
      if (curr === 'JPY') return evt.includes('JPY') || evt.includes('BOJ') || evt.includes('JAPAN');
      if (curr === 'BTC') return evt.includes('BTC') || evt.includes('CRYPTO');
      if (curr === 'METALS') return evt.includes('USD') || evt.includes('FED') || evt.includes('GOLD'); // Metals are heavily correlated to USD/Rates
      
      return evt.includes(curr);
  });

  return (
    <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden shadow-sm flex flex-col h-full">
      {/* Header */}
      <div className="px-4 py-3 bg-slate-950 flex items-center justify-between">
        <div className="flex items-center gap-3">
            <div className="p-1.5 bg-cyan-950/30 rounded border border-cyan-500/20 text-cyan-500">
                <Radio size={16} />
            </div>
            <div>
                <h2 className="text-sm font-bold text-white tracking-tight">Macro Wire</h2>
                <p className="text-[10px] text-slate-500 font-medium uppercase tracking-wide">
                   {selectedCurrency === 'ALL' ? 'Global Data Stream' : `${selectedCurrency} Economic Events`}
                </p>
            </div>
        </div>
        <div className="flex items-center gap-2">
            <span className="flex items-center gap-1.5 px-2 py-1 bg-emerald-500/10 rounded text-[9px] font-bold text-emerald-500 border border-emerald-500/20 uppercase tracking-wider">
                <Activity size={10} /> Live
            </span>
            <button className="p-2 hover:bg-slate-900 text-slate-500 hover:text-white rounded-lg transition-colors">
                <RefreshCw size={14} />
            </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto flex-1 custom-scrollbar">
        <table className="w-full text-left border-collapse">
            <thead>
                <tr className="bg-slate-900/50 text-[10px] uppercase text-slate-500 font-bold tracking-wider">
                    <th className="px-4 py-3 font-semibold pl-4 whitespace-nowrap">Time</th>
                    <th className="px-4 py-3 font-semibold w-1/3 whitespace-nowrap">Event</th>
                    <th className="px-4 py-3 font-semibold whitespace-nowrap">Impact</th>
                    <th className="px-4 py-3 font-semibold text-right whitespace-nowrap">Actual</th>
                    <th className="px-4 py-3 font-semibold text-right pr-4 whitespace-nowrap">Cons.</th>
                </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/20">
                {filteredEvents.length > 0 ? (
                    filteredEvents.map((event) => (
                        <tr key={event.id} className="hover:bg-slate-900/30 transition-colors group">
                            <td className="px-4 py-3 font-mono text-xs text-slate-400 font-medium pl-4 border-l-2 border-transparent group-hover:border-cyan-500">{event.time}</td>
                            <td className="px-4 py-3 text-sm font-semibold text-slate-200">{event.event}</td>
                            <td className="px-4 py-3">
                                <span className={clsx("inline-flex items-center justify-center px-2.5 py-1 rounded text-[10px] font-bold border uppercase tracking-wider min-w-[60px]", getImpactBadge(event.impact))}>
                                    {event.impact}
                                </span>
                            </td>
                            <td className={clsx("px-4 py-3 font-mono text-sm font-bold text-right", 
                                event.actual?.includes('-') ? "text-red-400" : "text-emerald-400"
                            )}>
                                {event.actual}
                            </td>
                            <td className="px-4 py-3 font-mono text-xs text-slate-500 text-right pr-4">{event.forecast}</td>
                        </tr>
                    ))
                ) : (
                    <tr>
                        <td colSpan={5} className="px-4 py-8 text-center text-xs text-slate-500 uppercase tracking-widest">
                            No upcoming events for {selectedCurrency}
                        </td>
                    </tr>
                )}
            </tbody>
        </table>
      </div>
    </div>
  );
};
