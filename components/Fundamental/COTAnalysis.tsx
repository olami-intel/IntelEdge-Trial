
import React, { useState, useEffect } from 'react';
import { fetchCOTData } from '../../services/ai';
import { COTAssetData } from '../../types';
import { BarChart3, TrendingUp, TrendingDown, ArrowUp, ArrowDown, Loader2, RefreshCw } from 'lucide-react';
import clsx from 'clsx';

export const COTAnalysis: React.FC = () => {
    const [data, setData] = useState<COTAssetData[]>([]);
    const [isLoading, setIsLoading] = useState(false);

    const loadData = async () => {
        setIsLoading(true);
        const result = await fetchCOTData();
        if (result && result.length > 0) {
            setData(result);
        }
        setIsLoading(false);
    };

    useEffect(() => {
        loadData();
    }, []);

    return (
        <div className="flex flex-col h-full bg-slate-950">
            <div className="p-4 md:p-6 border-b border-slate-800 bg-slate-950 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shrink-0">
                <div>
                    <div className="flex items-center gap-2 mb-1">
                        <BarChart3 size={20} className="text-cyan-500" />
                        <h3 className="text-sm font-bold text-white uppercase tracking-widest">Commitment of Traders (COT) Book</h3>
                    </div>
                    <p className="text-xs text-slate-500 font-medium">Institutional Positioning • Non-Commercial Futures (Legacy Report)</p>
                </div>
                
                <div className="flex items-center gap-3 w-full md:w-auto">
                    <div className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-[10px] text-slate-400 font-medium hidden sm:block md:max-w-xs">
                        Readings above <strong className="text-red-400">80</strong> suggest a market top. <br/>
                        Readings below <strong className="text-emerald-400">20</strong> suggest a market bottom.
                    </div>
                    <button 
                        onClick={loadData}
                        disabled={isLoading}
                        className={clsx(
                            "p-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-400 hover:text-white rounded-lg transition-all ml-auto md:ml-0",
                            isLoading && "opacity-50 cursor-not-allowed"
                        )}
                        title="Sync COT Data"
                    >
                        {isLoading ? <Loader2 size={16} className="animate-spin" /> : <RefreshCw size={16} />}
                    </button>
                </div>
            </div>

            <div className="flex-1 overflow-hidden relative">
                {isLoading && data.length === 0 ? (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-500 gap-3 z-20 bg-slate-950">
                        <Loader2 size={32} className="animate-spin text-cyan-500" />
                        <span className="text-xs font-bold uppercase tracking-wider">Syncing CFTC Reports...</span>
                    </div>
                ) : data.length === 0 ? (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-600 gap-2 z-20 bg-slate-950">
                        <BarChart3 size={40} />
                        <span className="text-xs font-bold uppercase tracking-wider">No Data Available</span>
                        <button onClick={loadData} className="text-xs text-cyan-500 underline hover:text-cyan-400">Retry Sync</button>
                    </div>
                ) : (
                    <div className="absolute inset-0 overflow-auto custom-scrollbar px-2 md:px-6 py-4">
                        <div className="min-w-full inline-block align-middle pb-4">
                            <div className="bg-slate-900/50 border border-slate-800/50 rounded-xl overflow-hidden shadow-sm">
                                <table className="min-w-full divide-y divide-slate-800/50 border-collapse">
                                    <thead>
                                        <tr className="bg-slate-900/90 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                                            <th scope="col" className="px-6 py-4 text-left whitespace-nowrap sticky left-0 bg-slate-900 z-20 border-b border-slate-800 shadow-[4px_0_12px_-4px_rgba(0,0,0,0.5)]">
                                                Market
                                            </th>
                                            <th scope="col" className="px-6 py-4 text-right whitespace-nowrap">
                                                Net Position (Inst.)
                                            </th>
                                            <th scope="col" className="px-6 py-4 text-right whitespace-nowrap">
                                                1W Change
                                            </th>
                                            <th scope="col" className="px-6 py-4 text-center whitespace-nowrap">
                                                COT Index (52W)
                                            </th>
                                            <th scope="col" className="px-6 py-4 text-right whitespace-nowrap">
                                                Signal / Bias
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-800/30 text-xs md:text-sm text-slate-300">
                                        {data.map((item, idx) => (
                                            <tr key={idx} className="hover:bg-slate-800/30 transition-colors group relative">
                                                {/* Sticky Market Column */}
                                                <td className="px-6 py-4 font-bold text-white whitespace-nowrap sticky left-0 bg-slate-950 group-hover:bg-slate-900 transition-colors border-r border-slate-800/50 shadow-[4px_0_12px_-4px_rgba(0,0,0,0.5)] z-10">
                                                    {item.market}
                                                </td>
                                                
                                                <td className="px-6 py-4 font-mono text-slate-300 whitespace-nowrap text-right">
                                                    <div className="flex flex-col items-end gap-1">
                                                        <span className="text-sm font-bold text-slate-200">
                                                            {(item.netPosition ?? 0) > 0 ? '+' : ''}{(item.netPosition ?? 0).toLocaleString()}
                                                        </span>
                                                        <span className={clsx(
                                                            "text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded",
                                                            (item.netPosition ?? 0) > 0 ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20" : "bg-red-500/10 text-red-500 border border-red-500/20"
                                                        )}>
                                                            {(item.netPosition ?? 0) > 0 ? 'NET LONG' : 'NET SHORT'}
                                                        </span>
                                                    </div>
                                                </td>

                                                <td className="px-6 py-4 whitespace-nowrap text-right align-middle">
                                                    <div className={clsx(
                                                        "inline-flex items-center justify-end gap-1.5 font-bold px-2 py-1 rounded-lg border w-fit ml-auto",
                                                        (item.change1W ?? 0) > 0 
                                                            ? "bg-emerald-500/5 border-emerald-500/20 text-emerald-500" 
                                                            : "bg-red-500/5 border-red-500/20 text-red-500"
                                                    )}>
                                                        {(item.change1W ?? 0) > 0 ? <ArrowUp size={14} /> : <ArrowDown size={14} />}
                                                        {Math.abs(item.change1W ?? 0).toLocaleString()}
                                                    </div>
                                                </td>

                                                <td className="px-6 py-4 text-center align-middle">
                                                    <div className="flex flex-col items-center gap-1.5">
                                                        <span className="text-sm font-mono font-bold text-white">
                                                            {typeof item.cotIndex === 'number' ? item.cotIndex.toFixed(0) : 'N/A'}
                                                        </span>
                                                        {/* Visual Bar */}
                                                        <div className="w-20 h-1.5 bg-slate-800 rounded-full overflow-hidden border border-slate-700/50">
                                                            <div 
                                                                className={clsx("h-full transition-all duration-500", 
                                                                    item.cotIndex > 80 ? "bg-red-500" : 
                                                                    item.cotIndex < 20 ? "bg-emerald-500" : 
                                                                    "bg-slate-500"
                                                                )}
                                                                style={{ width: `${item.cotIndex}%` }}
                                                            />
                                                        </div>
                                                    </div>
                                                </td>

                                                <td className="px-6 py-4 text-right whitespace-nowrap align-middle">
                                                    <div className="flex items-center justify-end">
                                                        <span className={clsx("font-bold text-[10px] uppercase tracking-wider px-3 py-1.5 rounded border shadow-sm", 
                                                            item.sentiment?.includes('Bearish') ? "bg-red-950/40 border-red-500/30 text-red-400" :
                                                            item.sentiment?.includes('Bullish') ? "bg-emerald-950/40 border-emerald-500/30 text-emerald-400" :
                                                            "bg-slate-800/50 border-slate-700 text-slate-400"
                                                        )}>
                                                            {item.sentiment || 'Neutral / Trending'}
                                                        </span>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};
