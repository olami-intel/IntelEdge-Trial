
import React, { useState } from 'react';
import { useMarketStore } from '../../store/useMarketStore';
import { Crosshair, Shield, MousePointerClick, Target, ArrowDown, FileText, Loader2 } from 'lucide-react';
import clsx from 'clsx';

export const ExecutionModule: React.FC = () => {
  const { activeAsset, setView, setAnalysisResult, globalRiskProfile } = useMarketStore();
  const { tactics } = activeAsset;
  const [isGenerating, setIsGenerating] = useState(false);

  // Dynamic Calculation based on Risk Profile
  // Conservative: Wider stop (lower/higher depending on direction, here just simplified math)
  // Aggressive: Tighter stop
  const getAdjustedInvalidation = () => {
     // Just a simulation of risk adjustment logic
     if (globalRiskProfile === 'STANDARD') return tactics.invalidation;
     
     const diff = Math.abs(tactics.entryZone - tactics.invalidation);
     if (globalRiskProfile === 'AGGRESSIVE') {
         // Tighter Stop (50% closer)
         return tactics.entryZone > tactics.invalidation 
            ? tactics.invalidation + (diff * 0.5) 
            : tactics.invalidation - (diff * 0.5);
     } else {
         // Wider Stop (50% further)
         return tactics.entryZone > tactics.invalidation 
            ? tactics.invalidation - (diff * 0.5) 
            : tactics.invalidation + (diff * 0.5);
     }
  };

  const adjustedInvalidation = getAdjustedInvalidation();

  const handleGeneratePlan = () => {
     setIsGenerating(true);
     
     // Simulate plan generation delay processing the active asset data
     setTimeout(() => {
         const invalidationText = typeof adjustedInvalidation === 'number' ? adjustedInvalidation.toFixed(4) : 'N/A';
         const planText = `INTELEDGE™ PROTOCOL v3.1.2 // OPERATIONAL ANALYSIS REPORT
Asset: ${activeAsset.ticker} | Timeframe: ${activeAsset.timeframe}
Date: ${new Date().toLocaleString()} | Live Price: ${activeAsset.price}
Status: VERIFIED

1. Multi-Timeframe Market Structure Breakdown
 ▫️ Current Sequence: ${activeAsset.sequence} (${activeAsset.environment})
 ▫️ Analysis: ${activeAsset.analysisText.structure}

2. IntelEdge PA–IEC Elements Identified
| Element | Location | Type |
|---|---|---|
| Primary Level | ${activeAsset.levels[0]?.price} | ${activeAsset.levels[0]?.type} |
| Secondary Level | ${activeAsset.levels[1]?.price || 'N/A'} | ${activeAsset.levels[1]?.type || 'N/A'} |

3. Bayesian Bias Engine Forecast
 🔹 Primary Bias: ${activeAsset.sequence === 'Ascend' ? 'BULLISH' : activeAsset.sequence === 'Descend' ? 'BEARISH' : 'NEUTRAL'}
 🔹 Logic: ${activeAsset.analysisText.note}

4. Tactical Trade Setup (Execution Simulation)
 🎯 Entry Model: ${tactics.model}
 🎯 Execution Zone: ${tactics.entryZone}
 🎯 Invalidation Level: ${invalidationText}
 🎯 Target Objectives (TP):
    ▪️ TP1: ${tactics.target}
 🎯 Risk Profile: ${globalRiskProfile} (System Default)

5. Action Plan
 📝 Execution Note: ${tactics.notes}
 📝 Liquidity Profile: ${activeAsset.analysisText.liquidity}
`;
         
         setAnalysisResult(planText);
         setView('IUAS_PROTOCOL');
         setIsGenerating(false);
     }, 1200);
  };

  const steps = [
    { 
      id: '01', 
      label: 'Entry Zone', 
      icon: MousePointerClick, 
      value: tactics.entryZone, 
      desc: 'Wait for Pullback into PIZ', 
      color: 'cyan' 
    },
    { 
      id: '02', 
      label: 'Invalidation', 
      icon: Shield, 
      value: adjustedInvalidation, 
      desc: globalRiskProfile === 'AGGRESSIVE' ? 'Tight Structure (High R:R)' : globalRiskProfile === 'CONSERVATIVE' ? 'Wide Structure (Low R:R)' : 'Standard Structural Close', 
      color: 'red' 
    },
    { 
      id: '03', 
      label: 'Target', 
      icon: Target, 
      value: tactics.target, 
      desc: 'Next Major OCZ', 
      color: 'emerald' 
    }
  ];

  return (
    <div className="bg-slate-900/20 backdrop-blur-sm border border-slate-800 rounded-xl p-4 lg:p-6 flex flex-col justify-center h-full shadow-inner shadow-black/20 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Crosshair className="text-cyan-500 w-5 h-5 animate-[spin_10s_linear_infinite]" />
            TACTICAL EXECUTION MODULE
        </h3>
        <span className="self-start sm:self-auto px-3 py-1 bg-cyan-950/40 border border-cyan-900/50 text-cyan-400 text-[10px] font-bold rounded-full tracking-widest shadow-[0_0_10px_rgba(48,213,200,0.1)]">
            MODEL: {tactics.model}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-6 mb-6 relative">
          {/* Connector Line - Desktop */}
          <div className="hidden md:block absolute top-1/2 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-slate-800 to-transparent -z-10 transform -translate-y-1/2"></div>
          
          {/* Connector Line - Mobile */}
          <div className="md:hidden absolute left-1/2 top-0 w-[1px] h-full bg-gradient-to-b from-transparent via-slate-800 to-transparent -z-10 transform -translate-x-1/2"></div>

          {steps.map((step, idx) => (
             <div key={step.id} className={clsx(
                "bg-slate-950 border border-transparent p-4 rounded-xl relative group transition-all duration-300 hover:scale-[1.02] hover:shadow-xl animate-slide-up-fade",
                step.color === 'cyan' && "hover:border-cyan-500/30 hover:shadow-cyan-500/10",
                step.color === 'red' && "hover:border-red-500/30 hover:shadow-red-500/10",
                step.color === 'emerald' && "hover:border-emerald-500/30 hover:shadow-emerald-500/10"
             )} style={{ animationDelay: `${idx * 150}ms` }}>
                <div className="absolute -top-2.5 left-4 bg-slate-900 px-2 text-[10px] text-slate-500 uppercase tracking-wider font-bold border border-slate-800 rounded">
                    Step {step.id}
                </div>
                
                <div className="flex items-center gap-3 mb-2 mt-1">
                    <div className={clsx(
                        "p-2 rounded-lg transition-colors",
                        step.color === 'cyan' && "bg-cyan-950/50 text-cyan-500",
                        step.color === 'red' && "bg-red-950/50 text-red-500",
                        step.color === 'emerald' && "bg-emerald-950/50 text-emerald-500"
                    )}>
                       <step.icon size={16} />
                    </div>
                    <div className="text-[10px] lg:text-xs text-slate-400 font-medium uppercase tracking-wide">{step.label}</div>
                </div>
                
                <div className="text-lg lg:text-xl font-mono font-bold text-white tracking-tight">
                    {typeof step.value === 'number' ? step.value.toFixed(4) : 'N/A'}
                </div>
                <div className="text-[10px] text-slate-500 mt-1 truncate">{step.desc}</div>

                {/* Mobile downward arrow between steps */}
                {idx < 2 && (
                    <div className="md:hidden absolute -bottom-5 left-1/2 -translate-x-1/2 text-slate-700">
                        <ArrowDown size={14} />
                    </div>
                )}
             </div>
          ))}
      </div>

      <div className="mt-auto bg-slate-950 p-4 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex flex-col">
              <span className="text-[10px] text-slate-500 uppercase tracking-wider mb-0.5">Risk Profile (Config)</span>
              <span className={clsx("text-xs lg:text-sm font-bold uppercase tracking-wider", 
                 globalRiskProfile === 'AGGRESSIVE' ? 'text-red-400' : 
                 globalRiskProfile === 'CONSERVATIVE' ? 'text-emerald-400' : 'text-slate-300'
              )}>
                 {globalRiskProfile}
              </span>
          </div>
          <button 
            onClick={handleGeneratePlan}
            disabled={isGenerating}
            className={clsx(
              "w-full sm:w-auto px-6 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold rounded-lg transition-all shadow-lg shadow-cyan-500/20 hover:shadow-cyan-500/40 active:scale-95 flex items-center justify-center gap-2",
              isGenerating && "opacity-75 cursor-not-allowed"
            )}
          >
              {isGenerating ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    <span>GENERATING...</span>
                  </>
              ) : (
                  <>
                    <FileText size={14} />
                    <span>GENERATE PLAN</span>
                  </>
              )}
          </button>
      </div>
    </div>
  );
};
