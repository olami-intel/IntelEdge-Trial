
import React, { useState } from 'react';
import { generateMacroRanking } from '../../services/ai';
import { MacroRankingResponse, MacroCurrencyData } from '../../types';
import { Loader2, Globe, AlertTriangle, ChevronDown, CheckCircle, Database, BookOpen } from 'lucide-react';
import clsx from 'clsx';

export const MacroRankingTable: React.FC = () => {
    const [rankingData, setRankingData] = useState<MacroRankingResponse | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [expandedRow, setExpandedRow] = useState<string | null>(null);

    const handleRunRanking = async () => {
        setIsLoading(true);
        const data = await generateMacroRanking();
        if (data) {
            setRankingData(data);
        }
        setIsLoading(false);
    };

    const toggleRow = (currency: string) => {
        setExpandedRow(expandedRow === currency ? null : currency);
    };

    const getGradeColor = (grade: string) => {
        switch (grade) {
            case 'A+': case 'A': return 'text-emerald-400 bg-emerald-950/30 border-emerald-500/30';
            case 'B': return 'text-cyan-400 bg-cyan-950/30 border-cyan-500/30';
            case 'C': return 'text-yellow-400 bg-yellow-950/30 border-yellow-500/30';
            case 'D': return 'text-red-400 bg-red-950/30 border-red-500/30';
            default: return 'text-slate-400 bg-slate-800 border-slate-700';
        }
    };

    return (
        <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden shadow-lg flex flex-col h-full min-h-[600px]">
            {/* Header */}
            <div className="px-6 py-5 bg-slate-900 border-b border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-indigo-500/10 rounded-lg text-indigo-400 border border-indigo-500/20">
                        <Globe size={20} />
                    </div>
                    <div>
                        <h2 className="text-sm font-bold text-white uppercase tracking-wider">Macroeconomic Scoring Engine</h2>
                        <p className="text-[10px] text-slate-500 font-mono mt-0.5">Institutional FX Ranking Protocol</p>
                    </div>
                </div>
                
                <button 
                    onClick={handleRunRanking}
                    disabled={isLoading}
                    className={clsx(
                        "px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold uppercase tracking-widest rounded-lg transition-all shadow-lg shadow-indigo-900/20 flex items-center gap-2",
                        isLoading && "opacity-70 cursor-wait"
                    )}
                >
                    {isLoading ? <Loader2 size={14} className="animate-spin" /> : <Database size={14} />}
                    {isLoading ? "Fetching Global Data..." : "Run Ranking Protocol"}
                </button>
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-auto custom-scrollbar p-6 relative">
                {!rankingData && !isLoading ? (
                    <div className="flex flex-col items-center justify-center h-full text-slate-500 gap-4 opacity-60">
                        <Globe size={64} strokeWidth={1} />
                        <div className="text-center">
                            <h3 className="text-lg font-bold text-slate-400 uppercase tracking-widest">System Idle</h3>
                            <p className="text-xs max-w-sm mt-2">Initialize the engine to fetch real-time data from Central Banks, FRED, and OECD to construct the currency strength matrix.</p>
                        </div>
                    </div>
                ) : isLoading ? (
                    <div className="flex flex-col items-center justify-center h-full text-indigo-400 gap-6">
                        <div className="relative">
                            <div className="absolute inset-0 bg-indigo-500/20 blur-xl rounded-full animate-pulse"></div>
                            <Loader2 size={64} className="animate-spin relative z-10" />
                        </div>
                        <div className="text-center space-y-2">
                            <h3 className="text-sm font-bold uppercase tracking-[0.2em] animate-pulse">Aggregating Macro Data</h3>
                            <p className="text-xs text-slate-500 font-mono">Querying: FRED • BIS • World Bank • Central Banks</p>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-6 animate-fade-in">
                        <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono px-2">
                            <span>TIMESTAMP: {new Date(rankingData!.timestamp).toLocaleString()}</span>
                            <span>DATA SOURCES: OFFICIAL / VERIFIED</span>
                        </div>

                        {/* Macro Table Guide Note */}
                        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 relative overflow-hidden shadow-sm">
                             <div className="absolute top-0 right-0 p-4 opacity-[0.03] pointer-events-none">
                                 <BookOpen size={120} />
                             </div>
                             
                             <div className="flex items-center gap-2 mb-4 relative z-10 border-b border-slate-800 pb-2">
                                <BookOpen size={16} className="text-indigo-500" />
                                <h3 className="text-xs font-bold text-white uppercase tracking-widest">Macro Table Guide</h3>
                             </div>
                             
                             <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-3 text-[11px] text-slate-400 relative z-10 font-medium leading-relaxed">
                                <p><strong className="text-indigo-400 mr-1">1.</strong> Use Rank & Grade to identify strong vs weak currencies.</p>
                                <p><strong className="text-indigo-400 mr-1">2.</strong> Trade strong vs weak only; avoid strong vs strong or weak vs weak.</p>
                                <p><strong className="text-indigo-400 mr-1">3.</strong> Divergence Flag (Late-Cycle / Reversal Risk) signals caution; reduce position size and demand cleaner confirmation.</p>
                                <p><strong className="text-indigo-400 mr-1">4.</strong> Price Sequence alignment (Ascend / Descend) must confirm macro bias before execution.</p>
                                <p><strong className="text-indigo-400 mr-1">5.</strong> SRPs (ARB, BRB, PIZ, MIZ) determine entry timing; macro table guides pair selection, not timing.</p>
                                <p><strong className="text-indigo-400 mr-1">6.</strong> Macro table updates weekly or on major releases; always check for alignment with current price sequences.</p>
                             </div>
                        </div>

                        {/* Ranking Table */}
                        <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900/20">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-slate-900 border-b border-slate-800 text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                                        <th className="px-6 py-4 w-16 text-center">Rank</th>
                                        <th className="px-6 py-4">Currency</th>
                                        <th className="px-6 py-4 text-center">Score</th>
                                        <th className="px-6 py-4 text-center">Grade</th>
                                        <th className="px-6 py-4">Status</th>
                                        <th className="px-6 py-4 w-12"></th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-800/30 text-xs text-slate-300">
                                    {rankingData!.table.map((item) => (
                                        <React.Fragment key={item.currency}>
                                            <tr 
                                                onClick={() => toggleRow(item.currency)}
                                                className={clsx(
                                                    "hover:bg-slate-800/30 transition-colors cursor-pointer group",
                                                    expandedRow === item.currency && "bg-slate-800/20"
                                                )}
                                            >
                                                <td className="px-6 py-4 text-center font-mono font-bold text-slate-500">{item.rank}</td>
                                                <td className="px-6 py-4 font-bold text-white text-sm">{item.currency}</td>
                                                <td className="px-6 py-4 text-center font-mono font-bold">{item.compositeScore.toFixed(1)}</td>
                                                <td className="px-6 py-4 text-center">
                                                    <span className={clsx("px-2 py-1 rounded text-[10px] font-bold border", getGradeColor(item.grade))}>
                                                        {item.grade}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    {item.lateCycleRisk ? (
                                                        <span className="flex items-center gap-1.5 text-orange-400 text-[10px] font-bold uppercase tracking-wide">
                                                            <AlertTriangle size={12} /> Late Cycle Risk
                                                        </span>
                                                    ) : (
                                                        <span className="flex items-center gap-1.5 text-emerald-500 text-[10px] font-bold uppercase tracking-wide">
                                                            <CheckCircle size={12} /> Stable
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4 text-center">
                                                    <ChevronDown size={16} className={clsx("text-slate-500 transition-transform", expandedRow === item.currency && "rotate-180")} />
                                                </td>
                                            </tr>
                                            
                                            {/* Expanded Details */}
                                            {expandedRow === item.currency && (
                                                <tr className="bg-slate-900/30">
                                                    <td colSpan={6} className="px-6 py-6 border-b border-slate-800/30 shadow-inner">
                                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                                                            {item.indicators.map((ind, idx) => (
                                                                <div key={idx} className="bg-slate-950 border border-slate-800 p-3 rounded-lg flex flex-col gap-1">
                                                                    <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">{ind.name}</span>
                                                                    <div className="flex items-baseline justify-between">
                                                                        <span className="text-sm font-bold text-white">{ind.value}</span>
                                                                        <span className="text-[9px] text-slate-600 font-mono">{ind.timestamp ? new Date(ind.timestamp).toLocaleDateString() : 'N/A'}</span>
                                                                    </div>
                                                                    <div className="text-[8px] text-slate-600 truncate border-t border-slate-900 pt-1 mt-1">Source: {ind.source}</div>
                                                                </div>
                                                            ))}
                                                        </div>
                                                        {item.warnings && item.warnings.length > 0 && (
                                                            <div className="mt-4 p-3 bg-red-950/20 border border-red-900/30 rounded-lg">
                                                                <div className="text-[10px] font-bold text-red-400 uppercase tracking-wider mb-1 flex items-center gap-1">
                                                                    <AlertTriangle size={10} /> Data Integrity Warnings
                                                                </div>
                                                                <ul className="list-disc list-inside text-xs text-red-300/80 space-y-1">
                                                                    {item.warnings.map((w, i) => <li key={i}>{w}</li>)}
                                                                </ul>
                                                            </div>
                                                        )}
                                                    </td>
                                                </tr>
                                            )}
                                        </React.Fragment>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};
