
import React, { useState } from 'react';
import { Shield, Zap, Globe, Cpu, ChevronRight, Hexagon, Mail, Send, CheckCircle } from 'lucide-react';
import clsx from 'clsx';

export const AboutPage: React.FC = () => {
  const [isSent, setIsSent] = useState(false);

  const handleSend = (e: React.FormEvent) => {
      e.preventDefault();
      setIsSent(true);
      setTimeout(() => setIsSent(false), 3000);
  };

  return (
    <div className="h-full overflow-y-auto bg-slate-950 p-4 lg:p-12 custom-scrollbar">
      <div className="max-w-4xl mx-auto space-y-12">
        {/* Hero */}
        <div className="text-center space-y-6 py-12 border-b border-slate-800 relative">
          <div className="absolute inset-0 bg-cyan-900/5 blur-3xl rounded-full pointer-events-none"></div>
          
          <div className="relative z-10 flex flex-col items-center">
             <div className="flex items-center justify-center mb-4">
                 <svg width="64" height="64" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-cyan-500">
                    <path d="M9 5L16 12L9 19" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
                 </svg>
             </div>
             <div className="flex items-baseline leading-none mb-4">
                 <span className="text-5xl font-bold text-slate-400 tracking-tight">Intel</span>
                 <span className="text-5xl font-bold text-cyan-500 tracking-tight">Edge</span>
                 <span className="text-lg text-slate-500 font-bold ml-1 -translate-y-5">TM</span>
             </div>
             
             <div className="flex items-center gap-2 text-slate-500 font-mono text-sm uppercase tracking-widest bg-slate-900/50 px-4 py-1 rounded-full border border-slate-800">
                <span>Protocol v3.1</span>
                <span className="text-slate-700">•</span>
                <span>System Verified</span>
             </div>

             <p className="text-lg text-slate-400 mt-6 max-w-2xl mx-auto leading-relaxed">
               The institutional-grade market intelligence engine designed to decode market structure, forecast directional bias, and generate execution plans with zero hallucination.
             </p>
           </div>
        </div>

        {/* Mission */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
           <div className="bg-slate-900/30 border border-slate-800/50 p-8 rounded-2xl relative overflow-hidden group hover:border-emerald-500/30 transition-colors hover:shadow-lg hover:shadow-emerald-900/10">
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <Shield size={100} />
              </div>
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2 relative z-10">
                <Shield className="text-emerald-500" size={20} />
                Mandate
              </h3>
              <p className="text-slate-400 leading-relaxed text-sm relative z-10">
                Our operating mode is strictly defined: <strong className="text-slate-200">Zero-Hallucination</strong> and <strong className="text-slate-200">Zero-Assumption</strong>. We prioritize capital preservation over aggressive prediction. <br/><br/>
                <em className="text-emerald-400 not-italic">"Survival first. Thrive second."</em>
              </p>
           </div>
           <div className="bg-slate-900/30 border border-slate-800/50 p-8 rounded-2xl relative overflow-hidden group hover:border-cyan-500/30 transition-colors hover:shadow-lg hover:shadow-cyan-900/10">
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <Cpu size={100} />
              </div>
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2 relative z-10">
                <Cpu className="text-cyan-500" size={20} />
                IUAS Framework
              </h3>
              <p className="text-slate-400 leading-relaxed text-sm relative z-10">
                Every analysis passes through the <strong className="text-slate-200">Universal Alignment System</strong>. We evaluate Technical Structure, Macro Fundamentals, and Market Sentiment. A trade setup requires alignment across at least two layers to be valid.
              </p>
           </div>
        </div>

        {/* Core Concepts */}
        <div className="space-y-6">
           <div className="flex items-center gap-3">
              <Hexagon className="text-purple-500" size={20} />
              <h3 className="text-xl font-bold text-white">IntelEdge Concepts (IEC)</h3>
           </div>
           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                { title: 'Ascend/Descend Sequence', desc: 'Market Trend Definition', color: 'text-emerald-500' },
                { title: 'Price Base/Cap', desc: 'Support & Resistance', color: 'text-cyan-500' },
                { title: 'Structure Failure (SF)', desc: 'Weakness / Failed Break', color: 'text-red-400' },
                { title: 'Liquidity Sweeps', desc: 'Stop Hunt Identification', color: 'text-purple-500' },
                { title: 'Inefficiency Zones (PIZ)', desc: 'Fair Value Gaps', color: 'text-orange-500' },
                { title: 'Impulse Drive', desc: 'Momentum Moves', color: 'text-blue-500' },
                { title: 'Trap Vectors', desc: 'Inducement Detection', color: 'text-red-500' }
              ].map((item, idx) => (
                <div key={idx} className="p-4 bg-slate-950 border border-slate-800 rounded-xl hover:border-slate-700 transition-colors group">
                   <div className={`text-xs font-bold uppercase tracking-wider mb-1 group-hover:opacity-100 opacity-80 transition-opacity ${item.color}`}>{item.title}</div>
                   <div className="text-xs text-slate-500">{item.desc}</div>
                </div>
              ))}
           </div>
        </div>

        {/* Contact Section */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 md:p-8">
            <div className="flex items-center gap-3 mb-8 pb-4 border-b border-slate-800/50">
                <div className="p-2 bg-cyan-950/30 rounded-lg text-cyan-500 border border-cyan-500/20">
                    <Mail size={20} />
                </div>
                <div>
                    <h3 className="text-xl font-bold text-white tracking-tight">Contact Support</h3>
                    <p className="text-xs text-slate-500">Direct line to IntelEdge™ engineers and analysts</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12">
                {/* Contact Info */}
                <div className="space-y-6">
                    <p className="text-slate-400 text-sm leading-relaxed">
                        Need assistance with the protocol parameters or institutional access? Our specialized support team operates 24/5 to ensure maximum uptime for your trading operations.
                    </p>
                    
                    <div className="space-y-4">
                        <div className="flex items-center gap-4 p-4 bg-slate-950 rounded-xl border border-slate-800 hover:border-slate-700 transition-colors group">
                            <div className="p-2 bg-slate-900 rounded-lg text-slate-400 group-hover:text-cyan-500 transition-colors">
                                <Mail size={20} />
                            </div>
                            <div>
                                <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">General Inquiries</div>
                                <div className="text-white font-mono text-sm">support@inteledge.io</div>
                            </div>
                        </div>
                        
                        <div className="flex items-center gap-4 p-4 bg-slate-950 rounded-xl border border-slate-800 hover:border-slate-700 transition-colors group">
                            <div className="p-2 bg-slate-900 rounded-lg text-slate-400 group-hover:text-emerald-500 transition-colors">
                                <Shield size={20} />
                            </div>
                            <div>
                                <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Compliance / Security</div>
                                <div className="text-white font-mono text-sm">compliance@inteledge.io</div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Contact Form */}
                <form onSubmit={handleSend} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <label className="text-[10px] uppercase text-slate-500 font-bold tracking-wider ml-1">Name</label>
                            <input required type="text" className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-sm text-white focus:outline-none focus:border-cyan-500/50 transition-colors placeholder:text-slate-700" placeholder="Agent Name" />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-[10px] uppercase text-slate-500 font-bold tracking-wider ml-1">Email</label>
                            <input required type="email" className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-sm text-white focus:outline-none focus:border-cyan-500/50 transition-colors placeholder:text-slate-700" placeholder="user@domain.com" />
                        </div>
                    </div>
                    
                    <div className="space-y-1.5">
                        <label className="text-[10px] uppercase text-slate-500 font-bold tracking-wider ml-1">Subject</label>
                        <select className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-sm text-white focus:outline-none focus:border-cyan-500/50 transition-colors cursor-pointer appearance-none">
                            <option>Technical Support</option>
                            <option>Billing & Access</option>
                            <option>Institutional API</option>
                            <option>Feature Request</option>
                        </select>
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-[10px] uppercase text-slate-500 font-bold tracking-wider ml-1">Message</label>
                        <textarea required className="w-full h-32 bg-slate-950 border border-slate-800 rounded-lg p-3 text-sm text-white focus:outline-none focus:border-cyan-500/50 transition-colors resize-none placeholder:text-slate-700" placeholder="Describe your inquiry..."></textarea>
                    </div>

                    <button 
                        type="submit" 
                        disabled={isSent}
                        className={clsx(
                            "w-full py-3.5 font-bold text-xs uppercase tracking-widest rounded-lg transition-all shadow-lg flex items-center justify-center gap-2",
                            isSent 
                                ? "bg-emerald-600 text-white shadow-emerald-900/20" 
                                : "bg-cyan-600 hover:bg-cyan-500 text-white shadow-cyan-900/20"
                        )}
                    >
                        {isSent ? (
                            <>
                                <CheckCircle size={16} />
                                <span>Transmission Sent</span>
                            </>
                        ) : (
                            <>
                                <Send size={16} />
                                <span>Send Transmission</span>
                            </>
                        )}
                    </button>
                </form>
            </div>
        </div>

        {/* Footer Info */}
        <div className="pt-8 border-t border-slate-800 text-center">
            <p className="text-xs text-slate-600 font-mono">
                System Build: 3.1.0-RC4 • Latency: &lt;12ms • Node: {window.location.hostname}
            </p>
            <p className="text-[10px] text-slate-700 mt-2">
                © 2025 OLAMI. All rights reserved. Intellectual Property of IntelEdge™.
            </p>
        </div>
      </div>
    </div>
  );
};
