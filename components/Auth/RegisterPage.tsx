
import React, { useState, useEffect } from 'react';
import { ArrowRight, Lock, User, Mail, Shield, Eye, EyeOff, AlertCircle, Check } from 'lucide-react';
import { useMarketStore } from '../../store/useMarketStore';
import clsx from 'clsx';

export const RegisterPage: React.FC = () => {
  const { register, setView } = useMarketStore();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  // Password Strength Logic
  const [strength, setStrength] = useState(0);

  useEffect(() => {
    let score = 0;
    if (password.length > 0) score++;
    if (password.length >= 8) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    setStrength(score);
  }, [password]);

  const getStrengthLabel = () => {
    if (strength === 0) return '';
    if (strength < 2) return 'Weak Security';
    if (strength < 4) return 'Moderate Security';
    return 'Strong Security';
  };

  const getStrengthColor = () => {
    if (strength < 2) return 'bg-red-500';
    if (strength < 4) return 'bg-orange-500';
    return 'bg-emerald-500';
  };

  const getStrengthText = () => {
    if (strength < 2) return 'text-red-500';
    if (strength < 4) return 'text-orange-500';
    return 'text-emerald-500';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password || !email) return;
    
    setIsLoading(true);
    // Simulate API delay
    setTimeout(() => {
      register(username, email);
      setIsLoading(false);
    }, 1500);
  };

  return (
    <div className="min-h-[100dvh] w-full flex items-center justify-center bg-slate-950 relative overflow-y-auto p-4 custom-scrollbar">
      {/* Background Ambience */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-900/20 via-slate-950 to-slate-950 pointer-events-none fixed"></div>
      
      <div className="w-full max-w-md relative z-10 flex flex-col justify-center h-full sm:h-auto sm:block py-4">
        {/* Brand Header */}
        <div className="text-center mb-6 sm:mb-10 shrink-0 flex flex-col items-center">
           
           {/* Logo - Clickable */}
           <div 
             onClick={() => setView('ABOUT')}
             className="flex flex-col items-center cursor-pointer group mb-6"
           >
               <div className="flex items-center justify-center mb-3">
                   <div className="p-3 bg-slate-900/50 rounded-xl border border-slate-800 shadow-lg backdrop-blur-md group-hover:border-purple-500/30 transition-all duration-300">
                       <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-purple-500 group-hover:scale-110 transition-transform duration-300">
                            <path d="M9 5L16 12L9 19" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
                       </svg>
                   </div>
               </div>
               <div className="flex items-baseline leading-none justify-center group-hover:opacity-90 transition-opacity">
                     <span className="text-xl font-bold text-slate-400 tracking-tight group-hover:text-slate-300 transition-colors">Intel</span>
                     <span className="text-xl font-bold text-purple-500 tracking-tight group-hover:text-purple-400 transition-colors">Edge</span>
                     <span className="text-[9px] text-slate-500 font-bold ml-1 -translate-y-1">TM</span>
               </div>
           </div>

           <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight mb-2">Protocol Access Request</h1>
           <p className="text-[10px] sm:text-xs text-slate-500 font-mono uppercase tracking-widest">Register as a new User</p>
        </div>

        {/* Register Card */}
        <div className="bg-slate-900/40 backdrop-blur-xl border border-slate-800 rounded-2xl p-5 sm:p-8 shadow-2xl relative shrink-0">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-purple-500 to-transparent opacity-50 rounded-t-2xl"></div>

          <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
             <div className="space-y-1.5 sm:space-y-2">
                <label className="text-[10px] uppercase text-slate-500 font-bold tracking-wider ml-1">Username</label>
                <div className="relative group">
                   <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4 group-focus-within:text-purple-500 transition-colors" />
                   <input 
                     type="text" 
                     value={username}
                     onChange={(e) => setUsername(e.target.value)}
                     className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 sm:py-3.5 pl-10 pr-4 text-sm text-white focus:outline-none focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/20 transition-all placeholder:text-slate-700"
                     placeholder="e.g. AlphaOne"
                   />
                </div>
             </div>

             <div className="space-y-1.5 sm:space-y-2">
                <label className="text-[10px] uppercase text-slate-500 font-bold tracking-wider ml-1">Email</label>
                <div className="relative group">
                   <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4 group-focus-within:text-purple-500 transition-colors" />
                   <input 
                     type="email" 
                     value={email}
                     onChange={(e) => setEmail(e.target.value)}
                     className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 sm:py-3.5 pl-10 pr-4 text-sm text-white focus:outline-none focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/20 transition-all placeholder:text-slate-700"
                     placeholder="user@domain.com"
                   />
                </div>
             </div>

             <div className="space-y-1.5 sm:space-y-2">
                <label className="text-[10px] uppercase text-slate-500 font-bold tracking-wider ml-1">Password</label>
                <div className="relative group">
                   <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4 group-focus-within:text-purple-500 transition-colors" />
                   <input 
                     type={showPassword ? "text" : "password"} 
                     value={password}
                     onChange={(e) => setPassword(e.target.value)}
                     className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 sm:py-3.5 pl-10 pr-12 text-sm text-white focus:outline-none focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/20 transition-all placeholder:text-slate-700"
                     placeholder="••••••••••••"
                   />
                   <button
                     type="button"
                     onClick={() => setShowPassword(!showPassword)}
                     className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors focus:outline-none"
                     tabIndex={-1}
                   >
                     {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                   </button>
                </div>
                
                {/* Password Strength Indicator */}
                {password.length > 0 && (
                   <div className="pt-1 px-1">
                      <div className="flex items-center justify-between mb-1.5">
                         <span className={clsx("text-[10px] font-bold uppercase tracking-wider transition-colors", getStrengthText())}>
                            {getStrengthLabel()}
                         </span>
                         <span className="text-[10px] text-slate-600 font-mono">
                            {password.length}/8 chars
                         </span>
                      </div>
                      <div className="h-1 bg-slate-800 rounded-full overflow-hidden flex gap-0.5">
                         {[1, 2, 3, 4].map((level) => (
                             <div 
                               key={level}
                               className={clsx(
                                  "h-full flex-1 transition-all duration-300",
                                  strength >= level ? getStrengthColor() : "bg-transparent"
                               )} 
                             />
                         ))}
                      </div>
                   </div>
                )}
             </div>

             <div className="pt-2">
                <button 
                type="submit"
                disabled={isLoading}
                className={clsx(
                    "w-full py-3.5 sm:py-4 bg-slate-100 hover:bg-white text-slate-900 rounded-xl font-bold text-xs sm:text-sm tracking-widest uppercase shadow-lg shadow-white/5 transition-all active:scale-[0.98] flex items-center justify-center gap-2 group",
                    isLoading ? "opacity-70 cursor-wait" : ""
                )}
                >
                    {isLoading ? (
                        <span>Processing...</span>
                    ) : (
                        <>
                        <span>Sign up</span>
                        <Shield className="w-4 h-4" />
                        </>
                    )}
                </button>
             </div>
          </form>
          
          <div className="mt-4 sm:mt-6 text-center">
             <p className="text-[10px] sm:text-xs text-slate-500">
               Already registered? 
               <button onClick={() => setView('LOGIN')} className="ml-1.5 text-purple-400 font-bold hover:text-purple-300 underline decoration-slate-800 underline-offset-4">
                 Login
               </button>
             </p>
          </div>
        </div>
      </div>
    </div>
  );
};
