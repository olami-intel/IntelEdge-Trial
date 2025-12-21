
import React, { useEffect, useState, useRef } from 'react';
import { useMarketStore } from '../../store/useMarketStore';
import { Globe, TrendingUp, TrendingDown, Activity, RefreshCw, Calendar, Landmark, AlertTriangle, ShieldCheck, ChevronDown, Loader2, Download, Lock, FileText, Upload, X, Crosshair, FileUp, Zap, ArrowLeftRight, CalendarClock, BarChart3 } from 'lucide-react';
import clsx from 'clsx';
import { ChartSynthesisResult, SEPAnalysisResult, RateDifferential, WatchlistAnalysis } from '../../types';
import { generateChartSynthesis, analyzeFOMC_SEP, fetchLiveFOMCData, fetchInterestRateDifferentials, fetchCentralBankWatchlist } from '../../services/ai';
import { COTAnalysis } from './COTAnalysis';

export const FundamentalDashboard: React.FC = () => {
    const { 
        fundamentalData, 
        isFundamentalLoading, 
        selectedRegion, 
        setSelectedRegion, 
        fetchFundamentalData,
        fundamentalHistory,
        user
    } = useMarketStore();

    const [isGeneratingCard, setIsGeneratingCard] = useState(false);
    const [isSynthesizing, setIsSynthesizing] = useState(false);
    const [synthesisResult, setSynthesisResult] = useState<ChartSynthesisResult | null>(null);
    const [showSynthesisModal, setShowSynthesisModal] = useState(false);
    const chartInputRef = useRef<HTMLInputElement>(null);

    // FOMC Analyzer State
    const [fomcResult, setFomcResult] = useState<SEPAnalysisResult | null>(null);
    const [isFomcAnalyzing, setIsFomcAnalyzing] = useState(false);
    const sepInputRef = useRef<HTMLInputElement>(null);

    // Tab State
    const [activeTab, setActiveTab] = useState<'CALENDAR' | 'SPREADS' | 'WATCHLIST' | 'COT'>('CALENDAR');
    
    // Data States
    const [differentials, setDifferentials] = useState<RateDifferential[]>([]);
    const [isLoadingDifferentials, setIsLoadingDifferentials] = useState(false);
    
    const [watchlist, setWatchlist] = useState<WatchlistAnalysis | null>(null);
    const [isLoadingWatchlist, setIsLoadingWatchlist] = useState(false);

    // Tier check: Standard users cannot live refresh. Admin gets full access.
    const canRefresh = user?.tier === 'PRO' || user?.tier === 'INSTITUTIONAL' || user?.tier === 'ADMIN';

    useEffect(() => {
        if (!fundamentalData || fundamentalData.region !== selectedRegion) {
            fetchFundamentalData();
        }
    }, [selectedRegion]);

    const regions = ['US', 'EU', 'UK', 'JP', 'CA', 'AU', 'NZ', 'CN', 'CZ', 'Global'];

    const getImpactColor = (impact: string) => {
        switch (impact) {
            case 'Positive': return 'text-emerald-500';
            case 'Negative': return 'text-red-500';
            default: return 'text-slate-400';
        }
    };
    
    const getGradeColor = (grade: string) => {
        if (grade.includes('Strong Buy')) return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
        if (grade.includes('Buy')) return 'text-emerald-500 bg-emerald-500/5 border-emerald-500/10';
        if (grade.includes('Strong Sell')) return 'text-red-400 bg-red-500/10 border-red-500/20';
        if (grade.includes('Sell')) return 'text-red-500 bg-red-500/5 border-red-500/10';
        return 'text-slate-400 bg-slate-800 border-slate-700';
    };

    const handleChartFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !fundamentalData) return;

        setIsSynthesizing(true);
        const reader = new FileReader();
        reader.onloadend = async () => {
            const base64 = reader.result as string;
            const result = await generateChartSynthesis(base64, fundamentalData);
            if (result) {
                setSynthesisResult(result);
                setShowSynthesisModal(true);
            }
            setIsSynthesizing(false);
        };
        reader.readAsDataURL(file);
        
        e.target.value = '';
    };

    const handleSEPFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setIsFomcAnalyzing(true);
        const reader = new FileReader();
        reader.onloadend = async () => {
            const base64 = reader.result as string;
            const result = await analyzeFOMC_SEP(base64);
            if (result) {
                setFomcResult(result);
            }
            setIsFomcAnalyzing(false);
        };
        reader.readAsDataURL(file);
        e.target.value = '';
    };

    const handleFetchLiveFOMC = async () => {
        setIsFomcAnalyzing(true);
        const result = await fetchLiveFOMCData();
        if (result) {
            setFomcResult(result);
        }
        setIsFomcAnalyzing(false);
    };

    const handleTabChange = async (tab: 'CALENDAR' | 'SPREADS' | 'WATCHLIST' | 'COT') => {
        setActiveTab(tab);
        if (tab === 'SPREADS' && differentials.length === 0) {
            setIsLoadingDifferentials(true);
            const data = await fetchInterestRateDifferentials();
            if (data) setDifferentials(data);
            setIsLoadingDifferentials(false);
        } else if (tab === 'WATCHLIST' && !watchlist) {
            setIsLoadingWatchlist(true);
            const data = await fetchCentralBankWatchlist();
            if (data) setWatchlist(data);
            setIsLoadingWatchlist(false);
        }
    };

    const handleExportPDF = () => {
        // Mock implementation for brevity
        if (!fundamentalData) return;
    };

    const handleDownloadBiasCard = async () => {
        handleExportPDF(); 
    };

    return (
        <div className="h-full overflow-y-auto bg-slate-950 p-4 lg:p-8 custom-scrollbar">
            <div className="max-w-[1920px] mx-auto space-y-6">
                
                {/* Header Control Bar */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-slate-900/30 p-4 rounded-2xl border border-slate-800 animate-slide-up-fade">
                    <div className="flex items-center gap-3">
                        <div className="p-2.5 bg-cyan-950/30 rounded-lg text-cyan-500 border border-cyan-500/20">
                            <Globe size={20} />
                        </div>
                        <div>
                            <h1 className="text-lg font-bold text-white tracking-tight">Fundamental Intelligence</h1>
                            <div className="flex flex-col md:flex-row md:items-center gap-1 md:gap-4">
                                <p className="text-xs text-slate-500">Deep-dive macro analysis engine</p>
                                {/* History Chips */}
                                {fundamentalHistory.length > 0 && (
                                    <div className="flex items-center gap-1.5 mt-1 md:mt-0 md:border-l md:border-slate-800 md:pl-4 animate-fade-in">
                                        <span className="text-[9px] font-bold text-slate-600 uppercase hidden md:inline">Recent:</span>
                                        {fundamentalHistory.map(hist => (
                                            <button
                                                key={hist}
                                                onClick={() => setSelectedRegion(hist)}
                                                className={clsx(
                                                    "px-2 py-0.5 rounded text-[9px] font-bold uppercase transition-all hover:scale-105 active:scale-95",
                                                    selectedRegion === hist 
                                                        ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 shadow-[0_0_10px_rgba(48,213,200,0.1)]" 
                                                        : "bg-slate-800/50 text-slate-500 hover:text-slate-300 hover:bg-slate-800 border border-transparent"
                                                )}
                                            >
                                                {hist}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-3 w-full sm:w-auto">
                        <div className="relative group flex-1 sm:flex-none">
                            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none">
                                <Globe size={14} />
                            </div>
                            <select 
                                value={selectedRegion}
                                onChange={(e) => setSelectedRegion(e.target.value)}
                                disabled={isFundamentalLoading}
                                className="w-full sm:w-40 bg-slate-950 border border-slate-800 text-xs font-bold text-white rounded-xl py-2.5 pl-9 pr-8 appearance-none focus:outline-none focus:border-cyan-500/50 cursor-pointer disabled:opacity-50 hover:bg-slate-900 transition-colors"
                            >
                                {regions.map(r => <option key={r} value={r}>{r === 'Global' ? 'Global View' : r === 'CA' ? 'Canada' : `${r} Region`}</option>)}
                            </select>
                            <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500">
                                <ChevronDown size={14} />
                            </div>
                        </div>

                        {/* Chart Upload Synthesis Button */}
                        <button
                            onClick={() => chartInputRef.current?.click()}
                            disabled={isFundamentalLoading || !fundamentalData || isSynthesizing}
                            className={clsx(
                                "p-2.5 rounded-xl shadow-lg transition-all active:scale-95 border hover:scale-105",
                                isSynthesizing
                                  ? "bg-purple-900/50 border-purple-500/50 text-purple-300 cursor-not-allowed"
                                  : "bg-slate-800 text-slate-400 border-slate-700 hover:text-purple-400 hover:border-purple-500/30 disabled:opacity-50 disabled:cursor-not-allowed"
                            )}
                            data-tooltip="Upload Chart & Synthesize"
                        >
                            {isSynthesizing ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
                        </button>
                        <input type="file" ref={chartInputRef} className="hidden" onChange={handleChartFileChange} accept="image/*" />

                        <button 
                            onClick={() => fetchFundamentalData()}
                            disabled={isFundamentalLoading || !canRefresh}
                            className={clsx(
                                "p-2.5 rounded-xl shadow-lg transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed hover:scale-105",
                                canRefresh 
                                    ? "bg-cyan-500 hover:bg-cyan-400 text-white shadow-cyan-900/20" 
                                    : "bg-slate-800 text-slate-500 border border-slate-700"
                            )}
                            data-tooltip={canRefresh ? "Refresh Live Data" : "Pro Tier Required"}
                        >
                             {canRefresh ? (
                                 <RefreshCw size={16} className={clsx(isFundamentalLoading && "animate-spin")} />
                             ) : (
                                 <Lock size={16} />
                             )}
                        </button>
                    </div>
                </div>
                
                {isFundamentalLoading ? (
                    <div className="h-[600px] flex flex-col items-center justify-center text-slate-500 animate-pulse">
                        <Loader2 size={48} className="animate-spin mb-4 text-cyan-500" />
                        <div className="text-sm font-bold tracking-widest">SYNTHESISING MACRO DATA....wait a minute!</div>
                        <div className="text-xs font-mono mt-2">IntelEdge Reasoning Active • Verifying Sources</div>
                    </div>
                ) : !fundamentalData ? (
                     <div className="h-[400px] flex flex-col items-center justify-center text-slate-500 border border-dashed border-slate-800 rounded-2xl animate-fade-in">
                        <AlertTriangle size={48} className="mb-4 text-slate-700" />
                        <div className="text-sm font-bold uppercase tracking-widest">No Data Available</div>
                        <div className="text-xs font-mono mt-2">Select a region to initiate scan</div>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                        {/* LEFT COLUMN: Indicators & Calendar (8 cols) */}
                        <div className="xl:col-span-8 flex flex-col gap-6">
                            
                            {/* Economic Indicators Block */}
                            <div className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden shadow-sm animate-slide-up-fade delay-100">
                                <div className="px-4 md:px-6 py-4 bg-slate-900/30 flex items-center gap-3 border-b border-slate-800">
                                    <Activity size={16} className="text-purple-500" />
                                    <h3 className="text-sm font-bold text-white uppercase tracking-wider">Key Economic Indicators ({selectedRegion})</h3>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left">
                                        <thead>
                                            <tr className="bg-slate-900/20 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                                                <th className="px-4 py-3">Metric</th>
                                                <th className="px-4 py-3">Actual</th>
                                                <th className="px-4 py-3">Cur. Impact</th>
                                                <th className="px-4 py-3 hidden sm:table-cell">Analysis</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-800/30 text-xs text-slate-300">
                                            {fundamentalData.indicators.map((ind, i) => (
                                                <tr key={i} className="hover:bg-slate-900/40 transition-colors">
                                                    <td className="px-4 py-3 font-medium">{ind.name}</td>
                                                    <td className="px-4 py-3 font-mono font-bold text-white">{ind.value}</td>
                                                    <td className={clsx("px-4 py-3 font-bold", getImpactColor(ind.impact))}>
                                                        {ind.impact}
                                                    </td>
                                                    <td className="px-4 py-3 text-slate-500 hidden sm:table-cell max-w-xs truncate" title={ind.description}>
                                                        {ind.description}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>

                             {/* Economic Calendar / Spreads / Watchlist / COT */}
                            <div className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden shadow-sm flex-1 flex flex-col min-h-[400px] animate-slide-up-fade delay-200">
                                <div className="px-4 md:px-6 py-4 bg-slate-900/30 flex items-center justify-between border-b border-slate-800 flex-wrap gap-2">
                                    <div className="flex gap-4 overflow-x-auto no-scrollbar">
                                        <button 
                                            onClick={() => handleTabChange('CALENDAR')}
                                            className={clsx(
                                                "flex items-center gap-2 text-sm font-bold uppercase tracking-wider transition-all whitespace-nowrap",
                                                activeTab === 'CALENDAR' ? "text-cyan-500 scale-105" : "text-slate-500 hover:text-slate-300"
                                            )}
                                        >
                                            <Calendar size={16} />
                                            Economic Update
                                        </button>
                                        <div className="w-px h-5 bg-slate-800 self-center"></div>
                                        <button 
                                            onClick={() => handleTabChange('SPREADS')}
                                            className={clsx(
                                                "flex items-center gap-2 text-sm font-bold uppercase tracking-wider transition-all whitespace-nowrap",
                                                activeTab === 'SPREADS' ? "text-cyan-500 scale-105" : "text-slate-500 hover:text-slate-300"
                                            )}
                                        >
                                            <ArrowLeftRight size={16} />
                                            IR Differentials
                                        </button>
                                        <div className="w-px h-5 bg-slate-800 self-center"></div>
                                        <button 
                                            onClick={() => handleTabChange('WATCHLIST')}
                                            className={clsx(
                                                "flex items-center gap-2 text-sm font-bold uppercase tracking-wider transition-all whitespace-nowrap",
                                                activeTab === 'WATCHLIST' ? "text-cyan-500 scale-105" : "text-slate-500 hover:text-slate-300"
                                            )}
                                        >
                                            <CalendarClock size={16} />
                                            CB Watchlist
                                        </button>
                                        <div className="w-px h-5 bg-slate-800 self-center"></div>
                                        <button 
                                            onClick={() => handleTabChange('COT')}
                                            className={clsx(
                                                "flex items-center gap-2 text-sm font-bold uppercase tracking-wider transition-all whitespace-nowrap",
                                                activeTab === 'COT' ? "text-cyan-500 scale-105" : "text-slate-500 hover:text-slate-300"
                                            )}
                                        >
                                            <BarChart3 size={16} />
                                            COT Book
                                        </button>
                                    </div>
                                    <div className="text-[10px] text-slate-500 font-mono hidden sm:block">{fundamentalData.lastUpdated}</div>
                                </div>
                                
                                <div className="flex-1 overflow-auto animate-fade-in">
                                    {activeTab === 'CALENDAR' ? (
                                        <table className="w-full text-left">
                                            <thead>
                                                <tr className="bg-slate-900/20 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                                                    <th className="px-4 py-3">Time</th>
                                                    <th className="px-4 py-3">Event</th>
                                                    <th className="px-4 py-3 text-center">Impact</th>
                                                    <th className="px-4 py-3 text-right">Actual</th>
                                                    <th className="px-4 py-3 text-right">Fcst</th>
                                                    <th className="px-4 py-3 hidden md:table-cell">Effect</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-slate-800/30 text-xs text-slate-300">
                                                {fundamentalData.calendar.length > 0 ? (
                                                    fundamentalData.calendar.map((item, i) => (
                                                        <tr key={i} className="hover:bg-slate-900/40 transition-colors animate-fade-in" style={{animationDelay: `${i * 30}ms`}}>
                                                            <td className="px-4 py-3 font-mono text-slate-500">{item.time}</td>
                                                            <td className="px-4 py-3 font-medium">{item.event}</td>
                                                            <td className="px-4 py-3 text-center">
                                                                <span className={clsx(
                                                                    "px-2 py-0.5 rounded text-[10px] font-bold uppercase border",
                                                                    item.impact === 'High' ? "bg-red-500/10 text-red-500 border-red-500/20" : "bg-orange-500/10 text-orange-500 border-orange-500/20"
                                                                )}>
                                                                    {item.impact}
                                                                </span>
                                                            </td>
                                                            <td className="px-4 py-3 text-right font-mono font-bold text-white">{item.actual}</td>
                                                            <td className="px-4 py-3 text-right font-mono text-slate-500">{item.forecast}</td>
                                                            <td className="px-4 py-3 text-slate-500 hidden md:table-cell text-[10px]">{item.effect}</td>
                                                        </tr>
                                                    ))
                                                ) : (
                                                    <tr>
                                                        <td colSpan={6} className="px-4 py-8 text-center text-slate-500 italic">No high-impact events detected for today.</td>
                                                    </tr>
                                                )}
                                            </tbody>
                                        </table>
                                    ) : activeTab === 'SPREADS' ? (
                                        // DIFFERENTIALS VIEW
                                        <div className="h-full flex flex-col">
                                            {isLoadingDifferentials ? (
                                                <div className="flex-1 flex flex-col items-center justify-center text-slate-500">
                                                    <Loader2 size={32} className="animate-spin mb-3 text-cyan-500" />
                                                    <span className="text-xs font-bold uppercase tracking-wider">Scanning Bond Markets...</span>
                                                </div>
                                            ) : differentials.length > 0 ? (
                                                <table className="w-full text-left">
                                                    <thead>
                                                        <tr className="bg-slate-900/20 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                                                            <th className="px-3 md:px-4 py-3">Pair</th>
                                                            <th className="px-3 md:px-4 py-3 text-right whitespace-nowrap">Spread</th>
                                                            <th className="px-3 md:px-4 py-3 text-right hidden sm:table-cell whitespace-nowrap">US Yield</th>
                                                            <th className="px-3 md:px-4 py-3 text-right hidden sm:table-cell whitespace-nowrap">For. Yield</th>
                                                            <th className="px-3 md:px-4 py-3 text-center sm:text-left">Bias</th>
                                                            <th className="px-4 py-3 hidden lg:table-cell">Analysis</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody className="divide-y divide-slate-800/30 text-xs text-slate-300">
                                                        {differentials.map((diff, i) => (
                                                            <tr key={i} className="hover:bg-slate-900/40 transition-colors animate-fade-in" style={{animationDelay: `${i * 30}ms`}}>
                                                                <td className="px-3 md:px-4 py-3 font-bold text-white whitespace-nowrap">{diff.pair}</td>
                                                                <td className={clsx(
                                                                    "px-3 md:px-4 py-3 text-right font-mono font-bold",
                                                                    diff.gap.includes('+') ? "text-emerald-500" : "text-red-500"
                                                                )}>
                                                                    {diff.gap}
                                                                </td>
                                                                <td className="px-3 md:px-4 py-3 text-right font-mono text-slate-400 hidden sm:table-cell">{diff.usYield}</td>
                                                                <td className="px-3 md:px-4 py-3 text-right font-mono text-slate-400 hidden sm:table-cell">{diff.foreignYield}</td>
                                                                <td className="px-3 md:px-4 py-3 text-center sm:text-left">
                                                                    <span className={clsx(
                                                                        "px-1.5 py-0.5 md:px-2 md:py-0.5 rounded text-[9px] md:text-[10px] font-bold uppercase border inline-block whitespace-nowrap",
                                                                        diff.sentiment === 'USD Stronger' ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" : 
                                                                        diff.sentiment === 'Foreign Stronger' ? "bg-red-500/10 text-red-500 border-red-500/20" :
                                                                        "bg-slate-800 text-slate-400 border-slate-700"
                                                                    )}>
                                                                        {diff.sentiment === 'USD Stronger' ? 'USD UP' : diff.sentiment === 'Foreign Stronger' ? 'FX UP' : 'NEUTRAL'}
                                                                    </span>
                                                                </td>
                                                                <td className="px-4 py-3 text-slate-500 hidden lg:table-cell italic max-w-xs truncate">{diff.analysis}</td>
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </table>
                                            ) : (
                                                <div className="flex-1 flex flex-col items-center justify-center p-8 text-center animate-fade-in">
                                                    <div className="w-12 h-12 rounded-full bg-slate-900 flex items-center justify-center mb-3">
                                                        <Activity size={20} className="text-slate-600" />
                                                    </div>
                                                    <div className="text-sm font-bold text-slate-500 uppercase tracking-widest">No Spread Data</div>
                                                    <p className="text-xs text-slate-600 mt-1 max-w-xs">Data not cached. Click to initiate a live scan of global bond markets.</p>
                                                    <button 
                                                        onClick={() => handleTabChange('SPREADS')}
                                                        className="mt-4 px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg text-xs font-bold text-white uppercase tracking-wider transition-colors"
                                                    >
                                                        Run Scan
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    ) : activeTab === 'WATCHLIST' ? (
                                        // WATCHLIST VIEW
                                        <div className="h-full flex flex-col">
                                            {isLoadingWatchlist ? (
                                                <div className="flex-1 flex flex-col items-center justify-center text-slate-500">
                                                    <Loader2 size={32} className="animate-spin mb-3 text-cyan-500" />
                                                    <span className="text-xs font-bold uppercase tracking-wider">Scanning Central Bank Schedules...</span>
                                                </div>
                                            ) : watchlist ? (
                                                <div className="flex flex-col h-full animate-fade-in">
                                                    <div className="p-4 md:p-6 pb-0 flex items-center gap-2 mb-4">
                                                        <CalendarClock size={20} className="text-red-500" />
                                                        <h3 className="text-sm font-bold text-white uppercase tracking-widest">{watchlist.title}</h3>
                                                    </div>
                                                    
                                                    <div className="flex-1 overflow-auto px-3 md:px-6">
                                                        <div className="bg-slate-900/50 rounded-xl border border-slate-800/50 overflow-hidden mb-6">
                                                            <table className="w-full text-left">
                                                                <thead>
                                                                    <tr className="bg-slate-900/80 border-b border-slate-800 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                                                                        <th className="px-3 md:px-4 py-3 md:py-4 whitespace-nowrap">Date</th>
                                                                        <th className="px-3 md:px-4 py-3 md:py-4">Event</th>
                                                                        <th className="px-3 md:px-4 py-3 md:py-4 text-right whitespace-nowrap">Vol.</th>
                                                                    </tr>
                                                                </thead>
                                                                <tbody className="divide-y divide-slate-800/30 text-xs md:text-sm text-slate-300">
                                                                    {watchlist.events.map((event, idx) => (
                                                                        <tr key={idx} className="hover:bg-slate-800/20 transition-colors animate-fade-in" style={{animationDelay: `${idx * 30}ms`}}>
                                                                            <td className="px-3 md:px-4 py-3 md:py-4 font-mono text-slate-400 whitespace-nowrap align-top">{event.date}</td>
                                                                            <td className="px-3 md:px-4 py-3 md:py-4 font-bold text-white align-top leading-relaxed">{event.event}</td>
                                                                            <td className="px-3 md:px-4 py-3 md:py-4 text-right align-top">
                                                                                <span className={clsx(
                                                                                    "text-[10px] md:text-xs font-bold uppercase px-1.5 py-0.5 rounded border",
                                                                                    event.volatility === 'Extreme' ? "bg-red-500/10 text-red-500 border-red-500/20" :
                                                                                    event.volatility === 'Very High' ? "bg-orange-500/10 text-orange-500 border-orange-500/20" :
                                                                                    "bg-yellow-500/10 text-yellow-500 border-yellow-500/20"
                                                                                )}>
                                                                                    {event.volatility}
                                                                                </span>
                                                                            </td>
                                                                        </tr>
                                                                    ))}
                                                                </tbody>
                                                            </table>
                                                        </div>

                                                        <div className="mb-6">
                                                            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">Strategic Recommendation</h4>
                                                            <p className="text-sm text-slate-300 leading-relaxed font-light border-l-2 border-red-500 pl-4 py-1">
                                                                {watchlist.recommendation}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="flex-1 flex flex-col items-center justify-center p-8 text-center animate-fade-in">
                                                    <div className="w-12 h-12 rounded-full bg-slate-900 flex items-center justify-center mb-3">
                                                        <CalendarClock size={20} className="text-slate-600" />
                                                    </div>
                                                    <div className="text-sm font-bold text-slate-500 uppercase tracking-widest">No Watchlist Data</div>
                                                    <p className="text-xs text-slate-600 mt-1 max-w-xs">Data not cached. Click to initiate a live scan of upcoming central bank meetings.</p>
                                                    <button 
                                                        onClick={() => handleTabChange('WATCHLIST')}
                                                        className="mt-4 px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg text-xs font-bold text-white uppercase tracking-wider transition-colors"
                                                    >
                                                        Sync Calendar
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    ) : (
                                        // COT ANALYSIS VIEW
                                        <div className="h-full flex flex-col">
                                            <COTAnalysis />
                                        </div>
                                    )}
                                </div>
                            </div>

                        </div>

                        {/* RIGHT COLUMN: Analysis & Synthesis (4 cols) */}
                        <div className="xl:col-span-4 flex flex-col gap-6">

                            {/* BIAS SYNTHESIS CARD */}
                            <div className="bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800 rounded-2xl overflow-hidden shadow-xl relative group animate-slide-up-fade delay-300">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/10 blur-[60px] rounded-full pointer-events-none"></div>
                                
                                <div className="p-6 border-b border-slate-800/50 flex items-center justify-between relative z-10">
                                    <div className="flex items-center gap-2">
                                        <ShieldCheck size={18} className="text-cyan-500" />
                                        <h3 className="text-sm font-bold text-white uppercase tracking-wider">Bias Synthesis</h3>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        
                                        <button 
                                            onClick={handleDownloadBiasCard}
                                            disabled={isGeneratingCard}
                                            className="p-1.5 hover:bg-slate-800 rounded text-slate-500 hover:text-white transition-colors"
                                            data-tooltip="Export Bias Card"
                                        >
                                            {isGeneratingCard ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
                                        </button>
                                    </div>
                                </div>
                                <div className="p-6 space-y-6 relative z-10">
                                    <div className="flex items-center justify-between">
                                         <div>
                                             <div className="text-xs text-slate-500 uppercase font-bold tracking-wider mb-1">Target Currency</div>
                                             <div className="text-2xl font-bold text-white tracking-tight">{fundamentalData.bias.currency}</div>
                                         </div>
                                         <div className={clsx("px-4 py-2 rounded-xl text-sm font-bold uppercase tracking-widest border", getGradeColor(fundamentalData.bias.grade))}>
                                             {fundamentalData.bias.grade}
                                         </div>
                                    </div>

                                    <div className="space-y-2">
                                        <div className="flex justify-between text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                                            <span>Bearish Strength</span>
                                            <span>Score: {fundamentalData.bias.score}/100</span>
                                            <span>Bullish Strength</span>
                                        </div>
                                        <div className="h-2 bg-slate-800 rounded-full overflow-hidden relative">
                                            <div 
                                                className={clsx(
                                                    "h-full rounded-full transition-all duration-1000 ease-out",
                                                    fundamentalData.bias.score > 50 ? "bg-emerald-500" : "bg-red-500"
                                                )}
                                                style={{ width: `${fundamentalData.bias.score}%` }}
                                            />
                                        </div>
                                    </div>
                                    
                                    <div className="bg-slate-900/50 rounded-xl p-4 border border-slate-800">
                                        <div className="text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-2">Executive Summary</div>
                                        <p className="text-sm text-slate-300 leading-relaxed font-medium">
                                            {fundamentalData.bias.summary}
                                        </p>
                                    </div>

                                    <div className="text-xs text-slate-400 leading-relaxed border-l-2 border-slate-700 pl-3">
                                        <strong className="text-slate-300">Rationale:</strong> {fundamentalData.bias.reasoning}
                                    </div>
                                </div>
                            </div>

                            {/* Federal Reserve Analyzer Card -> FRA */}
                            <div className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden shadow-lg relative group animate-slide-up-fade delay-500">
                                <div className="p-6 border-b border-slate-800 flex items-center justify-between">
                                    <div className="flex flex-col">
                                        <div className="flex items-center gap-2">
                                            <Landmark size={18} className="text-indigo-500" />
                                            <h3 className="text-sm font-bold text-white uppercase tracking-wider">FRA</h3>
                                        </div>
                                        <span className="text-[10px] text-slate-500 font-medium pl-6">federal reserve Analyser</span>
                                    </div>
                                    <div className="px-2 py-1 bg-indigo-950/30 border border-indigo-500/20 rounded text-[8px] font-bold text-indigo-400 uppercase tracking-widest">
                                        FOMC DOT PLOT
                                    </div>
                                </div>

                                <div className="p-6">
                                    {!fomcResult ? (
                                        <div className="flex flex-col gap-4">
                                            {isFomcAnalyzing ? (
                                                <div className="flex flex-col items-center justify-center py-8">
                                                    <Loader2 size={32} className="text-indigo-500 animate-spin mb-3" />
                                                    <p className="text-xs font-bold text-indigo-400 uppercase tracking-wider animate-pulse">Analyzing Data...</p>
                                                </div>
                                            ) : (
                                                <>
                                                    <input 
                                                        type="file" 
                                                        ref={sepInputRef}
                                                        onChange={handleSEPFileChange}
                                                        accept="application/pdf"
                                                        className="hidden"
                                                    />
                                                    
                                                    <button
                                                        onClick={() => sepInputRef.current?.click()}
                                                        className="w-full py-3 bg-slate-900 border border-slate-700 hover:border-indigo-500/50 hover:bg-slate-800 text-slate-400 hover:text-white rounded-xl text-xs font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-2 group hover:scale-[1.02]"
                                                    >
                                                        <FileUp size={16} className="group-hover:text-indigo-500 transition-colors" />
                                                        Upload FOMC PDF Here
                                                    </button>

                                                    <div className="flex items-center gap-3">
                                                        <div className="h-px bg-slate-800 flex-1"></div>
                                                        <span className="text-[10px] font-bold text-slate-600 uppercase">OR</span>
                                                        <div className="h-px bg-slate-800 flex-1"></div>
                                                    </div>

                                                    <button 
                                                        onClick={handleFetchLiveFOMC}
                                                        className="w-full py-3 bg-indigo-950/30 border border-indigo-500/30 hover:bg-indigo-900/40 hover:border-indigo-500/50 text-indigo-400 rounded-xl text-xs font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-2 hover:scale-[1.02]"
                                                    >
                                                        <Globe size={16} />
                                                        Auto-Fetch Latest Data
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    ) : (
                                        <div className="space-y-5 animate-fade-in">
                                            {/* Header */}
                                            <div className="flex justify-between items-center pb-2 border-b border-slate-800/50">
                                                <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Analysis Date</div>
                                                <div className="text-xs font-mono text-white">{fomcResult.meeting_date}</div>
                                                <button onClick={() => setFomcResult(null)} className="text-slate-600 hover:text-white"><X size={12}/></button>
                                            </div>

                                            {/* SEP Projections Table */}
                                            {fomcResult.latest_projections && fomcResult.latest_projections.length > 0 && (
                                                <div className="mb-4">
                                                    <div className="text-[10px] text-slate-500 font-bold uppercase mb-2">Current SEP Projections (Median)</div>
                                                    <div className="grid grid-cols-2 gap-2">
                                                        {fomcResult.latest_projections.map((p, i) => (
                                                            <div key={i} className="flex justify-between items-center p-2 bg-slate-900/50 rounded border border-slate-800">
                                                                <span className="text-[10px] text-slate-400 truncate mr-2">{p.metric}</span>
                                                                <span className="text-xs font-bold text-white font-mono">{p.value}</span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}

                                            {/* Rate Delta */}
                                            <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-800 flex justify-between items-center">
                                                <div>
                                                    <div className="text-[10px] text-slate-500 font-bold uppercase mb-1">Fed Funds 2026 Est.</div>
                                                    <div className="text-2xl font-bold text-white tracking-tight">{fomcResult.fed_funds_rate_2026.new_value}%</div>
                                                </div>
                                                <div className="text-right">
                                                    <div className={clsx(
                                                        "text-sm font-bold flex items-center justify-end gap-1",
                                                        fomcResult.fed_funds_rate_2026.delta_bps > 0 ? "text-emerald-500" : 
                                                        fomcResult.fed_funds_rate_2026.delta_bps < 0 ? "text-red-500" : "text-slate-400"
                                                    )}>
                                                        {fomcResult.fed_funds_rate_2026.delta_bps > 0 ? "+" : ""}{fomcResult.fed_funds_rate_2026.delta_bps} bps
                                                    </div>
                                                    <div className={clsx(
                                                        "text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded inline-block mt-1",
                                                        fomcResult.fed_funds_rate_2026.sentiment === 'Hawkish' ? 'bg-emerald-500/10 text-emerald-500' :
                                                        fomcResult.fed_funds_rate_2026.sentiment === 'Dovish' ? 'bg-red-500/10 text-red-500' : 'bg-slate-800 text-slate-400'
                                                    )}>
                                                        {fomcResult.fed_funds_rate_2026.sentiment}
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Dot Plot */}
                                            <div className="space-y-2">
                                                <div className="flex items-center gap-2 text-xs font-bold text-slate-300">
                                                    <TrendingUp size={14} className="text-indigo-500" />
                                                    Dot Plot Shift: <span className={clsx(
                                                        fomcResult.dot_plot_analysis.median_shift === 'Up' ? "text-emerald-500" :
                                                        fomcResult.dot_plot_analysis.median_shift === 'Down' ? "text-red-500" : "text-slate-400"
                                                    )}>{fomcResult.dot_plot_analysis.median_shift.toUpperCase()}</span>
                                                </div>
                                                <p className="text-[10px] text-slate-400 leading-relaxed bg-slate-900/30 p-2 rounded border border-slate-800/50">
                                                    {fomcResult.dot_plot_analysis.summary}
                                                </p>
                                            </div>

                                            {/* Signals */}
                                            <div className="grid grid-cols-3 gap-2">
                                                {Object.entries(fomcResult.trading_signal).map(([asset, signal]) => (
                                                    <div key={asset} className="text-center p-2 bg-slate-900 rounded border border-slate-800">
                                                        <div className="text-[9px] text-slate-500 font-bold uppercase mb-1">{asset}</div>
                                                        <div className={clsx(
                                                            "text-[10px] font-bold uppercase",
                                                            signal === 'Bullish' ? "text-emerald-500" : "text-red-500"
                                                        )}>{signal}</div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Risk Sentiment Card */}
                            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 relative overflow-hidden animate-slide-up-fade delay-700">
                                <div className="flex items-center gap-3 mb-4 relative z-10">
                                    <Activity size={16} className={fundamentalData.risk.label === 'Risk-On' ? "text-emerald-500" : fundamentalData.risk.label === 'Risk-Off' ? "text-red-500" : "text-slate-500"} />
                                    <h3 className="text-sm font-bold text-white uppercase tracking-wider">Global Risk Sentiment</h3>
                                </div>
                                
                                <div className="flex items-center justify-between mb-4 relative z-10">
                                    <span className={clsx(
                                        "text-xl font-bold uppercase tracking-tight",
                                        fundamentalData.risk.label === 'Risk-On' ? "text-emerald-400" : fundamentalData.risk.label === 'Risk-Off' ? "text-red-400" : "text-slate-400"
                                    )}>
                                        {fundamentalData.risk.label}
                                    </span>
                                    <div className="text-xs font-mono text-slate-500 font-bold">{fundamentalData.risk.score}/100</div>
                                </div>
                                <p className="text-xs text-slate-400 leading-relaxed relative z-10">
                                    {fundamentalData.risk.context}
                                </p>
                            </div>

                            {/* Policy Stance Card */}
                            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 relative overflow-hidden flex-1 animate-slide-up-fade delay-700">
                                <div className="flex items-center gap-3 mb-6 relative z-10">
                                    <Landmark size={16} className="text-slate-400" />
                                    <h3 className="text-sm font-bold text-white uppercase tracking-wider">Policy Stance ({fundamentalData.policy.bankName})</h3>
                                </div>

                                <div className="space-y-4 relative z-10">
                                    <div className="flex justify-between items-end">
                                        <div>
                                            <div className="text-xs text-slate-500 uppercase font-bold tracking-wider mb-1">Official Rate</div>
                                            <div className="text-2xl font-mono font-bold text-white">{fundamentalData.policy.rate}</div>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-xs text-slate-500 uppercase font-bold tracking-wider mb-1">Next Meeting</div>
                                            <div className="text-sm font-mono text-slate-300">{fundamentalData.policy.nextMeeting}</div>
                                        </div>
                                    </div>
                                    
                                    <div className="pt-4 border-t border-slate-800/50">
                                        <div className="flex items-center justify-between mb-2">
                                            <span className="text-[10px] text-slate-500 uppercase font-bold">Stance</span>
                                            <span className="text-xs font-bold text-slate-200">{fundamentalData.policy.stance}</span>
                                        </div>
                                        <p className="text-xs text-slate-400 leading-relaxed">
                                            {fundamentalData.policy.summary}
                                        </p>
                                    </div>
                                </div>
                            </div>

                        </div>
                    </div>
                )}
            </div>

            {/* SYNTHESIS RESULT MODAL */}
            {showSynthesisModal && synthesisResult && (
                <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto animate-fade-in">
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl w-full max-w-4xl relative overflow-hidden flex flex-col max-h-[90vh] animate-scale-in">
                        {/* Header */}
                        <div className="p-6 border-b border-slate-800 bg-slate-900 sticky top-0 z-10 flex items-center justify-between">
                             <div>
                                <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
                                    <TrendingUp className="text-cyan-500" />
                                    Chart Synthesis Engine
                                </h2>
                                <p className="text-xs text-slate-500 mt-1">Combined Analysis: Technical Structure + Fundamental Macro Bias</p>
                             </div>
                             <button onClick={() => setShowSynthesisModal(false)} className="p-2 hover:bg-slate-800 rounded-lg text-slate-500 hover:text-white transition-colors">
                                 <X size={20} />
                             </button>
                        </div>

                        {/* Content */}
                        <div className="p-6 lg:p-10 overflow-y-auto custom-scrollbar">
                             <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                
                                {/* Bias Panel */}
                                <div className="space-y-6">
                                    <div className="p-6 bg-slate-950/50 border border-slate-800 rounded-xl">
                                        <div className="flex items-center justify-between mb-4">
                                            <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Synthesized Bias</span>
                                            <span className={clsx(
                                                "px-3 py-1 rounded text-[10px] font-bold uppercase tracking-widest border",
                                                synthesisResult.confluenceStatus === 'Aligned' ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" :
                                                synthesisResult.confluenceStatus === 'Divergent' ? "bg-red-500/10 text-red-500 border-red-500/20" :
                                                "bg-slate-800 text-slate-400 border-slate-700"
                                            )}>
                                                {synthesisResult.confluenceStatus}
                                            </span>
                                        </div>
                                        <div className="text-4xl font-bold text-white mb-2">{synthesisResult.finalBias.toUpperCase()}</div>
                                        <p className="text-sm text-slate-400 leading-relaxed border-l-2 border-cyan-500 pl-3">
                                            {synthesisResult.rationale}
                                        </p>
                                    </div>

                                    <div>
                                        <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-3 flex items-center gap-2">
                                            <Activity size={16} className="text-purple-500" />
                                            Technical Observation
                                        </h3>
                                        <p className="text-xs text-slate-300 leading-relaxed bg-slate-950 p-4 rounded-xl border border-slate-800">
                                            {synthesisResult.technicalAnalysis}
                                        </p>
                                    </div>
                                </div>

                                {/* Setup Panel */}
                                <div className="bg-slate-950 border border-slate-800 rounded-xl p-6 relative overflow-hidden">
                                     <div className="absolute top-0 right-0 p-4 opacity-10">
                                         <Crosshair size={80} />
                                     </div>
                                     <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-6 flex items-center gap-2 relative z-10">
                                        <Crosshair size={16} className="text-emerald-500" />
                                        Tactical Setup
                                     </h3>

                                     <div className="space-y-5 relative z-10">
                                         <div className="flex items-center justify-between border-b border-slate-800/50 pb-3">
                                             <span className="text-xs text-slate-500 font-bold uppercase">Model</span>
                                             <span className="text-lg font-bold text-white">{synthesisResult.setup.model}</span>
                                         </div>
                                         <div className="flex items-center justify-between border-b border-slate-800/50 pb-3">
                                             <span className="text-xs text-slate-500 font-bold uppercase">Entry Zone</span>
                                             <span className="text-lg font-mono font-bold text-cyan-400">{synthesisResult.setup.entry}</span>
                                         </div>
                                         <div className="flex items-center justify-between border-b border-slate-800/50 pb-3">
                                             <span className="text-xs text-slate-500 font-bold uppercase">Invalidation</span>
                                             <span className="text-lg font-mono font-bold text-red-500">{synthesisResult.setup.invalidation}</span>
                                         </div>
                                         <div className="flex items-center justify-between">
                                             <span className="text-xs text-slate-500 font-bold uppercase">Target</span>
                                             <span className="text-lg font-mono font-bold text-emerald-500">{synthesisResult.setup.target}</span>
                                         </div>
                                     </div>
                                </div>

                             </div>
                        </div>

                        {/* Footer */}
                        <div className="p-6 border-t border-slate-800 bg-slate-900 text-[10px] text-slate-500 flex justify-between">
                             <span>GENERATED BY INTELEDGE™ VISION MODULE</span>
                             <span>ID: {Math.random().toString(36).substring(7).toUpperCase()}</span>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
