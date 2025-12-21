import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Landmark, Activity, Loader2 } from 'lucide-react';
import { generatePolicyData } from '../../services/ai';
import { PolicyData } from '../../types';
import clsx from 'clsx';

export const PolicyCarousel: React.FC = () => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [policies, setPolicies] = useState<PolicyData[]>([]);
    const [loading, setLoading] = useState(true);

    // Fetch live policies (Global Scope - Independent of Market Watch)
    useEffect(() => {
        let isMounted = true;
        const fetchPolicies = async () => {
            setLoading(true);
            try {
                // Always fetch 'ALL' major central banks to ensure independence from dashboard filter
                const data = await generatePolicyData('ALL');
                if (isMounted && data && data.length > 0) {
                    setPolicies(data);
                    setCurrentIndex(0);
                }
            } catch (err) {
                console.error("Policy fetch error:", err);
            } finally {
                if (isMounted) setLoading(false);
            }
        };

        fetchPolicies();

        return () => { isMounted = false; };
    }, []);

    // Handlers
    const next = () => setCurrentIndex((prev) => (prev + 1) % policies.length);
    const prev = () => setCurrentIndex((prev) => (prev - 1 + policies.length) % policies.length);

    // Helper for visual theme based on currency/bias
    const getTheme = (bias: string, currency: string) => {
        // Bias Coloring
        if (bias === 'Hawkish') return 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20';
        if (bias === 'Dovish') return 'text-red-500 bg-red-500/10 border-red-500/20';
        return 'text-slate-400 bg-slate-800 border-slate-700';
    };
    
    const getSentimentColor = (sentiment: string) => {
        if (sentiment === 'Risk-On') return 'text-emerald-400';
        if (sentiment === 'Risk-Off') return 'text-red-400';
        return 'text-slate-400';
    };

    if (loading) {
        return (
            <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden shadow-sm relative h-full min-h-[160px] flex flex-col items-center justify-center">
                <Loader2 size={24} className="text-cyan-500 animate-spin mb-3" />
                <div className="text-xs font-bold text-slate-500 uppercase tracking-widest animate-pulse">Scanning Global Central Banks...</div>
            </div>
        );
    }

    // Fallback if no data
    if (policies.length === 0) {
        return (
             <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden shadow-sm relative h-full min-h-[160px] flex flex-col items-center justify-center p-6 text-center">
                <Landmark size={24} className="text-slate-700 mb-2" />
                <div className="text-xs text-slate-500 font-medium">Global policy data currently unavailable.</div>
            </div>
        );
    }

    const activePolicy = policies[currentIndex];

    return (
        <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden shadow-sm relative group h-full min-h-[160px] flex flex-col">
            
            {/* Card Header / Navigation */}
            <div className="px-5 py-3 bg-slate-900/30 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Landmark size={14} className="text-slate-400" />
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Global Policy Stance</span>
                </div>
                
                {/* Navigation Arrows (Only if multiple) */}
                {policies.length > 1 && (
                    <div className="flex items-center gap-1">
                        <button onClick={prev} className="p-1 hover:bg-slate-800 rounded text-slate-500 hover:text-white transition-colors">
                            <ChevronLeft size={14} />
                        </button>
                        <span className="text-[9px] font-mono text-slate-600">
                            {currentIndex + 1}/{policies.length}
                        </span>
                        <button onClick={next} className="p-1 hover:bg-slate-800 rounded text-slate-500 hover:text-white transition-colors">
                            <ChevronRight size={14} />
                        </button>
                    </div>
                )}
            </div>

            {/* Content Body */}
            <div className="p-5 flex-1 flex flex-col justify-between relative overflow-hidden">
                {/* Background Logo Watermark */}
                <div className="absolute right-[-10px] bottom-[-10px] opacity-[0.03] text-white pointer-events-none transform -rotate-12 scale-150">
                    <Landmark size={120} />
                </div>

                <div className="flex justify-between items-start relative z-10">
                    <div>
                        <div className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">{activePolicy.currency} Authority</div>
                        <h3 className="text-xl font-bold text-white tracking-tight">{activePolicy.name}</h3>
                    </div>
                    <div className="text-right">
                         <div className="flex items-center justify-end gap-1.5 text-2xl font-mono font-bold text-slate-200">
                            {activePolicy.rate}
                         </div>
                         <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">Official Rate</div>
                    </div>
                </div>

                <div className="flex items-end justify-between mt-4 relative z-10">
                    <div className="space-y-2">
                        <div className="flex items-center gap-2">
                            <span className="text-[10px] text-slate-500 uppercase font-bold">Policy Bias:</span>
                            <span className={clsx("text-[10px] px-1.5 py-0.5 rounded border uppercase font-bold", getTheme(activePolicy.bias, activePolicy.currency))}>
                                {activePolicy.bias}
                            </span>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-[10px] text-slate-500 uppercase font-bold">Next Meeting:</span>
                            <span className="text-[10px] font-mono text-slate-300">{activePolicy.nextMeeting}</span>
                        </div>
                    </div>

                    <div className="text-right">
                        <div className={clsx(
                            "text-sm font-bold uppercase tracking-wider mb-1",
                            getSentimentColor(activePolicy.sentiment)
                        )}>
                            {activePolicy.stance}
                        </div>
                        <div className="flex items-center justify-end gap-1 text-[10px] text-slate-500 font-medium">
                            <Activity size={10} />
                            Market Impact: {activePolicy.sentiment}
                        </div>
                    </div>
                </div>
            </div>
            
            {/* Progress Bar for multiple items */}
            {policies.length > 1 && (
                <div className="absolute bottom-0 left-0 h-0.5 bg-cyan-500 transition-all duration-300" 
                     style={{ width: `${((currentIndex + 1) / policies.length) * 100}%` }} 
                />
            )}
        </div>
    );
};