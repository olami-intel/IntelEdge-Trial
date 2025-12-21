
import React, { useState } from 'react';
import { Image as ImageIcon, Wand2, Download, AlertCircle, Loader2, Sparkles, LayoutTemplate, Lock } from 'lucide-react';
import clsx from 'clsx';
import { generateStructuralChart } from '../../services/ai';
import { AspectRatio } from '../../types';
import { useMarketStore } from '../../store/useMarketStore';

export const ImageGenerator: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [ratio, setRatio] = useState<AspectRatio>('16:9');
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { user } = useMarketStore();
  
  // Permission Check
  const hasAccess = user?.tier === 'PRO' || user?.tier === 'INSTITUTIONAL' || user?.tier === 'ADMIN';

  const ratios: AspectRatio[] = ['1:1', '2:3', '3:2', '3:4', '4:3', '9:16', '16:9', '21:9'];

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    
    setIsLoading(true);
    setError(null);
    setGeneratedImage(null);

    try {
      const base64Image = await generateStructuralChart(prompt, ratio);
      if (base64Image) {
        setGeneratedImage(base64Image);
      } else {
        setError("Failed to generate visual data. Try a different prompt.");
      }
    } catch (err) {
      setError("System Error: Visual Generation Module Malfunction.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-full overflow-y-auto bg-slate-950 p-4 lg:p-8 custom-scrollbar relative">
      
      {/* Access Lock Overlay for Standard Users */}
      {!hasAccess && (
          <div className="absolute inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center">
              <div className="bg-slate-900 border border-slate-800 p-8 rounded-2xl shadow-2xl max-w-md text-center">
                  <div className="w-16 h-16 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center mx-auto mb-6">
                      <Lock size={32} className="text-cyan-500" />
                  </div>
                  <h2 className="text-2xl font-bold text-white mb-2">Restricted Access</h2>
                  <p className="text-slate-400 text-sm mb-6 leading-relaxed">
                      Visual Intelligence Module requires <strong className="text-cyan-400">Pro Tier</strong> access. Upgrade your node to unlock generative charting and structural visualization.
                  </p>
                  <button className="px-6 py-3 bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs uppercase tracking-widest rounded-xl transition-all shadow-lg shadow-cyan-900/20">
                      View Upgrade Options
                  </button>
              </div>
          </div>
      )}

      <div className={clsx("max-w-[1600px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 h-full", !hasAccess && "blur-sm pointer-events-none")}>
        
        {/* Controls Panel */}
        <div className="lg:col-span-4 flex flex-col gap-6">
           <div className="bg-slate-950 border border-slate-800 rounded-xl shadow-sm flex flex-col h-full">
              <div className="px-6 py-5 flex items-center gap-2">
                  <Wand2 className="text-purple-500 w-4 h-4" />
                  <h2 className="text-sm font-bold text-white tracking-tight uppercase">Visual Intelligence</h2>
              </div>

              <div className="p-6 space-y-6">
                 <div className="space-y-3">
                    <label className="text-[10px] uppercase text-slate-500 font-bold tracking-wider flex items-center gap-2">
                        <Sparkles size={12} className="text-purple-500" />
                        Generative Prompt
                    </label>
                    <textarea 
                       value={prompt}
                       onChange={(e) => setPrompt(e.target.value)}
                       placeholder="Describe the structural chart, heatmap, or market visualization you require in detail..."
                       className="w-full h-40 bg-slate-900/50 border border-slate-800 rounded-xl p-4 text-xs font-medium text-slate-200 focus:outline-none focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/20 resize-none transition-all placeholder:text-slate-600 leading-relaxed"
                    />
                 </div>

                 <div className="space-y-3">
                    <label className="text-[10px] uppercase text-slate-500 font-bold tracking-wider flex items-center gap-2">
                        <LayoutTemplate size={12} className="text-purple-500" />
                        Canvas Ratio
                    </label>
                    <div className="grid grid-cols-4 gap-2">
                       {ratios.map((r) => (
                          <button
                            key={r}
                            onClick={() => setRatio(r)}
                            className={clsx(
                              "py-2.5 text-[10px] font-bold border rounded-lg transition-all",
                              ratio === r 
                                ? "bg-purple-500/10 border-purple-500 text-purple-400 shadow-md shadow-purple-900/10" 
                                : "bg-slate-900/30 border-slate-800 text-slate-500 hover:border-slate-700 hover:text-slate-300"
                            )}
                          >
                            {r}
                          </button>
                       ))}
                    </div>
                 </div>

                 <div className="pt-6 border-t border-slate-800/50 mt-auto">
                    <button 
                        onClick={handleGenerate}
                        disabled={isLoading || !prompt.trim()}
                        className={clsx(
                        "w-full py-4 font-bold text-xs tracking-widest uppercase rounded-xl shadow-lg flex items-center justify-center gap-3 transition-all relative overflow-hidden group",
                        isLoading 
                            ? "bg-slate-800 text-slate-500 cursor-not-allowed" 
                            : "bg-purple-600 hover:bg-purple-500 text-white shadow-purple-500/20"
                        )}
                    >
                        {isLoading ? (
                            <>
                                <Loader2 className="w-4 h-4 animate-spin" />
                                <span>Rendering Visual...</span>
                            </>
                        ) : (
                            <>
                                <span className="relative z-10">Generate Visual</span>
                                <ImageIcon className="w-4 h-4 relative z-10" />
                                <div className="absolute inset-0 bg-white/10 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
                            </>
                        )}
                    </button>
                 </div>
              </div>
           </div>
        </div>

        {/* Viewport */}
        <div className="lg:col-span-8 bg-slate-950 border border-slate-800 rounded-xl overflow-hidden flex flex-col relative group shadow-inner shadow-black/40">
            {/* Toolbar Overlay */}
            {generatedImage && (
                <div className="absolute top-4 right-4 z-20 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                     <a href={generatedImage} download={`inteledge-visual-${Date.now()}.png`} className="p-3 bg-slate-950/80 backdrop-blur-md border border-slate-700 rounded-lg text-white hover:text-purple-400 transition-colors shadow-lg">
                        <Download size={20} />
                     </a>
                </div>
            )}

            {generatedImage ? (
               <div className="relative w-full h-full flex items-center justify-center bg-slate-950 opacity-100">
                  <div className="absolute inset-0 bg-slate-950/90 mix-blend-multiply pointer-events-none"></div>
                  <img src={generatedImage} alt="Generated Visual" className="max-w-full max-h-full object-contain shadow-2xl relative z-10" />
               </div>
            ) : (
               <div className="flex-1 flex flex-col items-center justify-center text-slate-600 gap-6 p-8 relative">
                  {error ? (
                    <div className="flex flex-col items-center gap-3 text-red-500 animate-in fade-in zoom-in duration-300">
                        <AlertCircle size={48} />
                        <span className="text-sm font-bold text-center bg-red-950/20 px-4 py-2 rounded-full border border-red-900/30">{error}</span>
                    </div>
                  ) : (
                    <>
                        <div className="w-24 h-24 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center mb-2">
                            <ImageIcon size={40} className="text-slate-700" />
                        </div>
                        <div className="text-center">
                            <div className="text-sm font-bold text-slate-500 uppercase tracking-widest">Canvas Empty</div>
                            <div className="text-xs text-slate-600 mt-1">Configure parameters to render output</div>
                        </div>
                    </>
                  )}
               </div>
            )}
        </div>

      </div>
    </div>
  );
};
