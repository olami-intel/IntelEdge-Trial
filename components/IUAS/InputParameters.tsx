
import React, { useRef, useState, useEffect } from 'react';
import { Search, Clock, Sliders, Zap, Globe, BrainCircuit, Upload, Cpu, CheckCircle, X, Plus, Images, Eye, Camera, Lock } from 'lucide-react';
import clsx from 'clsx';
import { useMarketStore } from '../../store/useMarketStore';
import { generateMarketAnalysis } from '../../services/ai';
import { AnalysisMode } from '../../types';

export const InputParameters: React.FC = () => {
  const { 
    assets,
    activeAsset,
    analysisMode, 
    setAnalysisMode, 
    isAnalyzing, 
    setIsAnalyzing, 
    setAnalysisResult, 
    uploadedImages, 
    setUploadedImages,
    addUploadedImage,
    removeUploadedImage,
    user,
    globalRiskProfile
  } = useMarketStore();

  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Local state for form inputs
  const [assetTicker, setAssetTicker] = useState('');
  const [timeframe, setTimeframe] = useState('H4');
  const [customTimeframe, setCustomTimeframe] = useState('');

  const isFree = user?.tier === 'STANDARD';
  const isEssential = user?.tier === 'PRO';
  const isPlus = user?.tier === 'INSTITUTIONAL';
  const isAdmin = user?.tier === 'ADMIN';

  // Asset Search is locked ONLY for Free tier
  const isAssetLocked = isFree;
  
  // Upload is locked for Free AND Essential (Only Plus & Admin has Vision)
  const isUploadLocked = !isPlus && !isAdmin;

  // Sync with global active asset
  useEffect(() => {
    if (activeAsset) {
      // Prevent defaulting to EUR/USD (first asset) on initial load if input is empty
      if (activeAsset.ticker === 'EUR/USD' && assetTicker === '') {
          return;
      }
      setAssetTicker(activeAsset.ticker);
    }
  }, [activeAsset]);

  // Enforce Tier Restrictions on Mount/Update
  useEffect(() => {
      // Free Tier Hard Locks
      if (isFree) {
          setAssetTicker('EUR/USD');
          setTimeframe('H4');
          if (analysisMode !== 'RAPID') setAnalysisMode('RAPID');
      }
      
      // Essential Tier Checks
      if (isEssential) {
          // If using a restricted mode, revert to Standard
          if (analysisMode === 'LIVE_INTEL' || analysisMode === 'DEEP_THINK') {
              setAnalysisMode('STANDARD');
          }
          // If using Custom timeframe, revert to H4
          if (timeframe === 'CUSTOM') {
              setTimeframe('H4');
          }
      }

      // Upload Lock (Free & Essential)
      if (isUploadLocked && uploadedImages.length > 0) {
          setUploadedImages([]);
      }
  }, [isFree, isEssential, isUploadLocked, analysisMode, timeframe, uploadedImages.length]);

  const handleModeSelect = (mode: AnalysisMode) => {
    if (isModeLocked(mode)) return;
    setAnalysisMode(mode);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (isUploadLocked) return; // Guard
    const files = e.target.files;
    if (files && files.length > 0) {
      Array.from(files).forEach((file: File) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          if (reader.result) {
            addUploadedImage(reader.result as string);
          }
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const handleScan = async () => {
    if (!assetTicker && uploadedImages.length === 0) {
        if (!assetTicker) setAssetTicker('MULTI-CHART');
    }

    setIsAnalyzing(true);
    setAnalysisResult(null);
    
    const finalTimeframe = timeframe === 'CUSTOM' ? customTimeframe : timeframe;
    const assetsDesc = assetTicker || 'Unknown Asset';

    const systemPrompt = `
      Perform a deep IntelEdge™ Protocol v3 analysis.
      
      TARGET ASSET: ${assetsDesc}
      ANALYSIS TIMEFRAME: ${finalTimeframe}
      DATA SOURCE: ${uploadedImages.length > 0 ? 'Gemini Vision (Chart Analysis) + Google Search' : 'Google Search (Live Data) + Text Data'}
      RISK PROFILE: ${globalRiskProfile}
      
      RISK PARAMETERS OVERRIDE:
      - CONSERVATIVE: Wide structural stops (Swing Low/High), Confirmation Entry (STE), Target 1:2 RR.
      - STANDARD: Balanced stops (Local Structure), standard RPE/MBE, Target 1:3 RR.
      - AGGRESSIVE: Tight stops (Candle Low/High), Limit Entry, Target 1:5+ RR.

      CRITICAL REQUIREMENT:
      1. Use the Google Search tool to find the LIVE CURRENT PRICE and DATE.
      2. Verify recent macro news events affecting this asset.
      3. Generate the output strictly using the "INTELEDGE™ PROTOCOL v3.1.2 // OPERATIONAL ANALYSIS REPORT" format.
      4. Apply the defined Risk Profile logic to the "Tactical Trade Setup" section (Invalidation & Entry).
      
      Ensure all 10 sections are present. 
    `;

    const result = await generateMarketAnalysis(analysisMode, systemPrompt, uploadedImages);
    setAnalysisResult(result);
    setIsAnalyzing(false);
  };

  // Modes config
  const modes = [
    { id: 'STANDARD', label: 'Standard', sub: 'Flash Analysis', icon: Sliders, minTier: 'PRO' },
    { id: 'RAPID', label: 'Rapid Lite', sub: 'Lite Analysis', icon: Zap, minTier: 'STANDARD' },
    { id: 'LIVE_INTEL', label: 'Live Intel', sub: 'Flash (Search)', icon: Globe, minTier: 'INSTITUTIONAL' }, // Locked for PRO
    { id: 'DEEP_THINK', label: 'Deep Think', sub: 'Pro Analysis', icon: BrainCircuit, minTier: 'INSTITUTIONAL' },
  ];

  const isModeLocked = (modeId: string) => {
    const mode = modes.find(m => m.id === modeId);
    if (!mode || !user) return false;

    if (user.tier === 'ADMIN') return false; // Admin unlocks everything

    const tiers = ['STANDARD', 'PRO', 'INSTITUTIONAL'];
    const userTierIdx = tiers.indexOf(user.tier);
    const requiredTierIdx = tiers.indexOf(mode.minTier);

    return userTierIdx < requiredTierIdx;
  };

  // Filter out CUSTOM for Essential users, but allow for Admin/Plus
  const availableTimeframes = (isEssential && !isAdmin) 
    ? ['1m', '5m', '15m', '1H', '4H', 'Daily', 'Weekly'] 
    : ['1m', '5m', '15m', '1H', '4H', 'Daily', 'Weekly', 'CUSTOM'];

  // Dynamic Button Logic
  const getButtonLabel = () => {
     if (isAnalyzing) return "Processing Protocol...";
     
     const currentModeLabel = modes.find(m => m.id === analysisMode)?.label || 'Standard';
     
     if (uploadedImages.length > 0) {
         return `Initiate Vision Scan (${currentModeLabel})`;
     }
     
     return `Run ${currentModeLabel} Analysis`;
  };

  return (
    <div className="flex flex-col gap-6 h-full">
      {/* MAIN CONTROL CARD */}
      <div className="bg-slate-950 border border-slate-800 rounded-xl shadow-sm flex flex-col h-full overflow-hidden">
        <div className="px-6 py-5 bg-slate-950 flex items-center justify-between">
             <div className="flex items-center gap-2">
                <Sliders className="text-cyan-500 w-4 h-4" />
                <h2 className="text-sm font-bold text-white tracking-tight uppercase">Protocol Config</h2>
             </div>
             <div className="px-2 py-1 rounded bg-slate-900 border border-slate-800 text-[10px] font-mono text-slate-500">
                V3.1.2
             </div>
        </div>

        <div className="p-6 flex-1 overflow-y-auto custom-scrollbar space-y-8">
            {/* Asset Selection & Upload Integration */}
            <div className="grid grid-cols-1 gap-4">
                <div className="space-y-2">
                    <label className="text-[10px] uppercase text-slate-500 font-bold tracking-wider flex justify-between">
                        <span>Asset Search / Chart Input</span>
                        {uploadedImages.length > 0 && <span className="text-cyan-500">{uploadedImages.length} Image(s) Attached</span>}
                    </label>
                    <div className="flex gap-2">
                        <div className="relative group flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4 group-focus-within:text-cyan-500 transition-colors" />
                            <input 
                                type="text" 
                                list="asset-list"
                                value={isAssetLocked ? 'EUR/USD' : assetTicker}
                                onChange={(e) => setAssetTicker(e.target.value)}
                                placeholder="e.g. BTC/USD"
                                disabled={isAssetLocked}
                                className={clsx(
                                    "w-full bg-slate-900/50 border border-slate-800 rounded-lg py-3 pl-10 pr-4 text-xs font-semibold text-white focus:outline-none focus:border-cyan-500/50 focus:bg-slate-900 transition-all placeholder:text-slate-600 uppercase",
                                    isAssetLocked && "opacity-60 cursor-not-allowed"
                                )}
                            />
                            {isAssetLocked && (
                                <div className="absolute right-3 top-1/2 -translate-y-1/2 text-orange-500" title="Locked to EUR/USD on Free Tier">
                                    <Lock size={12} />
                                </div>
                            )}
                            <datalist id="asset-list">
                                {assets.map(a => (
                                    <option key={a.ticker} value={a.ticker}>{a.name}</option>
                                ))}
                            </datalist>
                        </div>
                        
                        <button 
                            onClick={() => !isUploadLocked && fileInputRef.current?.click()}
                            disabled={isUploadLocked}
                            className={clsx(
                                "px-3 rounded-lg border transition-all flex items-center justify-center",
                                uploadedImages.length > 0 
                                    ? "bg-cyan-500/10 border-cyan-500 text-cyan-500 shadow-[0_0_10px_rgba(48,213,200,0.2)]" 
                                    : "bg-slate-900/50 border-slate-800 text-slate-500 hover:text-slate-300 hover:border-slate-700",
                                isUploadLocked && "opacity-50 cursor-not-allowed hover:border-slate-800 hover:text-slate-500"
                            )}
                            title={isUploadLocked ? "Chart Upload Locked" : "Upload Chart"}
                        >
                            {isUploadLocked ? <Lock size={16} /> : <Camera size={18} />}
                        </button>
                        <input 
                            type="file" 
                            ref={fileInputRef} 
                            onChange={handleFileUpload} 
                            className="hidden" 
                            accept="image/*"
                            multiple
                        />
                    </div>

                    {/* Compact Thumbnails */}
                    {uploadedImages.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-2">
                            {uploadedImages.map((img, idx) => (
                                <div key={idx} className="relative w-12 h-12 rounded border border-slate-700 overflow-hidden group">
                                    <img src={img} alt="chart" className="w-full h-full object-cover opacity-70 group-hover:opacity-100 transition-opacity" />
                                    <button 
                                        onClick={() => removeUploadedImage(idx)}
                                        className="absolute inset-0 bg-slate-950/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-red-500"
                                    >
                                        <X size={14} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="space-y-2">
                    <label className="text-[10px] uppercase text-slate-500 font-bold tracking-wider">Timeframe</label>
                    <div className="relative group">
                        <Clock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4 z-10" />
                        {timeframe === 'CUSTOM' && (isPlus || isAdmin) ? (
                          <div className="flex gap-2">
                             <input 
                                type="text"
                                value={customTimeframe}
                                onChange={(e) => setCustomTimeframe(e.target.value)}
                                placeholder="e.g. 3D"
                                autoFocus
                                className="w-full bg-slate-900/50 border border-slate-800 rounded-lg py-3 pl-10 pr-8 text-xs font-semibold text-white focus:outline-none focus:border-cyan-500/50 transition-all"
                             />
                             <button onClick={() => setTimeframe('H4')} className="p-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-400">
                                <X size={14} />
                             </button>
                          </div>
                        ) : (
                          <select 
                             value={isFree ? 'H4' : timeframe}
                             onChange={(e) => setTimeframe(e.target.value)}
                             disabled={isFree}
                             className={clsx(
                                 "w-full bg-slate-900/50 border border-slate-800 rounded-lg py-3 pl-10 pr-4 text-xs font-semibold text-white focus:outline-none focus:border-cyan-500/50 focus:bg-slate-900 transition-all appearance-none cursor-pointer",
                                 isFree && "opacity-60 cursor-not-allowed"
                             )}
                          >
                             {isFree ? (
                                 <option value="H4">H4 (Free Tier Limit)</option>
                             ) : (
                                 availableTimeframes.map(tf => <option key={tf} value={tf}>{tf}</option>)
                             )}
                          </select>
                        )}
                        {timeframe !== 'CUSTOM' && !isFree && (
                           <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-600">
                              <svg width="10" height="6" viewBox="0 0 10 6" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M1 1L5 5L9 1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                           </div>
                        )}
                        {isFree && (
                            <div className="absolute right-3 top-1/2 -translate-y-1/2 text-orange-500 pointer-events-none">
                                <Lock size={12} />
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Mode Selection */}
            <div className="space-y-3">
                <label className="text-[10px] uppercase text-slate-500 font-bold tracking-wider">Analysis Engine</label>
                <div className="grid grid-cols-2 gap-3">
                    {modes.map((mode) => {
                       const locked = isModeLocked(mode.id);
                       return (
                       <button 
                        key={mode.id}
                        onClick={() => handleModeSelect(mode.id as AnalysisMode)}
                        disabled={locked}
                        className={clsx(
                          "flex items-start gap-3 p-3 rounded-xl border text-left transition-all duration-200 group relative overflow-hidden",
                          analysisMode === mode.id 
                            ? "bg-slate-900 border-cyan-500/50 shadow-md shadow-black/20" 
                            : locked 
                              ? "bg-slate-950/50 border-slate-800/50 opacity-60 cursor-not-allowed"
                              : "bg-slate-900/30 border-slate-800 hover:bg-slate-900 hover:border-slate-700"
                        )}
                      >
                        {analysisMode === mode.id && <div className="absolute left-0 top-0 bottom-0 w-1 bg-cyan-500"></div>}
                        <div className={clsx("p-2 rounded-lg transition-colors shrink-0", 
                            analysisMode === mode.id ? "bg-cyan-500/10 text-cyan-500" : 
                            locked ? "bg-slate-800 text-slate-600" :
                            "bg-slate-800 text-slate-500 group-hover:text-slate-300"
                        )}>
                           {locked ? <Lock size={16} /> : <mode.icon size={16} />}
                        </div>
                        <div>
                            <div className={clsx("text-xs font-bold flex items-center gap-1", 
                                analysisMode === mode.id ? "text-white" : locked ? "text-slate-500" : "text-slate-400 group-hover:text-slate-200"
                            )}>
                                {mode.label}
                                {locked && <span className="text-[8px] px-1 py-0.5 rounded bg-slate-800 border border-slate-700 uppercase">{mode.minTier}</span>}
                            </div>
                            <div className="text-[9px] text-slate-600 font-mono mt-0.5">{mode.sub}</div>
                        </div>
                      </button>
                    )})}
                </div>
            </div>

            <div className="pt-4 border-t border-slate-800/50 mt-auto">
                <button 
                  onClick={handleScan}
                  disabled={isAnalyzing}
                  className={clsx(
                    "w-full py-4 text-sm font-bold tracking-widest uppercase rounded-xl shadow-lg transition-all active:scale-[0.98] flex items-center justify-center gap-3 relative overflow-hidden group",
                    isAnalyzing ? "bg-slate-800 text-slate-500 cursor-not-allowed" : "bg-cyan-500 hover:bg-cyan-400 text-white shadow-cyan-500/20"
                  )}
                >
                    {isAnalyzing ? (
                      <>
                        <Cpu className="w-4 h-4 animate-spin" />
                        <span>Processing Protocol...</span>
                      </>
                    ) : (
                      <>
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-in-out"></div>
                        <span>{getButtonLabel()}</span>
                        <Cpu className="w-4 h-4 opacity-70" />
                      </>
                    )}
                </button>
            </div>
        </div>
      </div>
    </div>
  );
};
