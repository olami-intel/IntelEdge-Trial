
import React, { useState } from 'react';
import { ArrowRight, Lock, User, ShieldCheck, Eye, EyeOff, Mail, CheckCircle, ArrowLeft, Hash, Fingerprint, ScanFace } from 'lucide-react';
import { useMarketStore } from '../../store/useMarketStore';
import clsx from 'clsx';

export const LoginPage: React.FC = () => {
  const { login, setView } = useMarketStore();
  
  const [loginMethod, setLoginMethod] = useState<'PASSWORD' | 'PIN'>('PASSWORD');
  
  // Login Form State
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [pin, setPin] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  
  // Reset Form State
  const [isResetting, setIsResetting] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetSent, setResetSent] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [biometricScanning, setBiometricScanning] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (loginMethod === 'PASSWORD' && (!username || !password)) return;
    if (loginMethod === 'PIN' && (!username || pin.length < 4)) return;
    
    setIsLoading(true);
    // Simulate API delay
    setTimeout(() => {
      login(username, loginMethod, rememberMe);
      setIsLoading(false);
    }, 1500);
  };

  const handleBiometricLogin = () => {
      if (!username) {
          // In real app, we might prompt for username first or use cached one
      }
      setBiometricScanning(true);
      setTimeout(() => {
          login(username || 'SniperFX', 'BIOMETRIC', true);
          setBiometricScanning(false);
      }, 2000);
  };

  const handleResetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetEmail) return;

    setIsLoading(true);
    // Simulate API delay for reset
    setTimeout(() => {
        setIsLoading(false);
        setResetSent(true);
    }, 1500);
  };

  const handleAdminAccess = () => {
      setUsername('Admin');
      setPassword('admin123'); // Demo auto-fill
  };

  return (
    <div className="min-h-[100dvh] w-full flex items-center justify-center bg-slate-950 relative overflow-y-auto p-4 custom-scrollbar">
      {/* Background Ambience */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-cyan-900/10 via-slate-950 to-slate-950 pointer-events-none fixed"></div>
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-cyan-500 to-transparent opacity-50 fixed"></div>
      
      <div className="w-full max-w-md relative z-10 flex flex-col justify-center h-full sm:h-auto sm:block py-4">
        {/* Brand Header */}
        <div 
          onClick={() => setView('ABOUT')}
          className="text-center mb-6 sm:mb-10 flex flex-col items-center shrink-0 cursor-pointer group"
        >
           <div className="flex items-center justify-center mb-4 sm:mb-6">
               <div className="p-3 sm:p-5 bg-slate-900/50 rounded-2xl border border-slate-800 shadow-2xl shadow-cyan-900/20 backdrop-blur-xl group-hover:border-cyan-500/30 transition-all duration-300">
                   <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-cyan-500 sm:w-[56px] sm:h-[56px] group-hover:scale-110 transition-transform duration-300">
                        <path d="M9 5L16 12L9 19" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
                   </svg>
               </div>
           </div>
           
           <div className="flex items-baseline leading-none mb-2 sm:mb-3 group-hover:opacity-90 transition-opacity">
                 <span className="text-3xl sm:text-5xl font-bold text-slate-400 tracking-tight group-hover:text-slate-300 transition-colors">Intel</span>
                 <span className="text-3xl sm:text-5xl font-bold text-cyan-500 tracking-tight group-hover:text-cyan-400 transition-colors">Edge</span>
                 <span className="text-xs sm:text-sm text-slate-500 font-bold ml-1 -translate-y-2 sm:-translate-y-4">TM</span>
           </div>
           
           <p className="text-[10px] sm:text-sm text-slate-500 font-bold tracking-[0.2em] uppercase mt-1 group-hover:text-cyan-500/60 transition-colors">Precision. Preservation. Mastery.</p>
        </div>

        {/* Auth Card Container - Removed border */}
        <div className="bg-slate-900/60 backdrop-blur-2xl rounded-2xl p-5 sm:p-8 shadow-2xl shrink-0 transition-all duration-300 relative overflow-hidden">
          
          {biometricScanning && (
              <div className="absolute inset-0 z-20 bg-slate-950/90 flex flex-col items-center justify-center text-cyan-500 animate-fade-in">
                  <div className="relative mb-4">
                      <ScanFace size={64} strokeWidth={1} className="animate-pulse" />
                      <div className="absolute inset-0 bg-cyan-500/20 blur-xl rounded-full animate-ping"></div>
                  </div>
                  <div className="text-sm font-bold uppercase tracking-widest">Verifying Identity</div>
              </div>
          )}

          {!isResetting ? (
              // LOGIN FORM VIEW
              <>
                  <div className="flex items-center justify-between mb-6 sm:mb-8 pb-3 sm:pb-4 border-b border-slate-800/50">
                     <div className="flex items-center gap-2">
                         <ShieldCheck className="text-emerald-500 w-4 h-4 sm:w-5 sm:h-5" />
                         <span className="text-[10px] sm:text-xs font-bold text-emerald-500 uppercase tracking-widest">Secure Login</span>
                     </div>
                     
                     {/* Tab Switcher */}
                     <div className="flex bg-slate-950 rounded-lg p-0.5 border border-slate-800">
                         <button 
                            onClick={() => setLoginMethod('PASSWORD')}
                            className={clsx(
                                "px-3 py-1 rounded-md text-[9px] font-bold uppercase tracking-wider transition-all",
                                loginMethod === 'PASSWORD' ? "bg-slate-800 text-white shadow-sm" : "text-slate-500 hover:text-slate-300"
                            )}
                         >
                             Pass
                         </button>
                         <button 
                            onClick={() => setLoginMethod('PIN')}
                            className={clsx(
                                "px-3 py-1 rounded-md text-[9px] font-bold uppercase tracking-wider transition-all",
                                loginMethod === 'PIN' ? "bg-slate-800 text-white shadow-sm" : "text-slate-500 hover:text-slate-300"
                            )}
                         >
                             PIN
                         </button>
                     </div>
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
                     <div className="space-y-1.5 sm:space-y-2">
                        <label className="text-[10px] uppercase text-slate-500 font-bold tracking-wider ml-1">Username</label>
                        <div className="relative group">
                           <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4 group-focus-within:text-cyan-500 transition-colors" />
                           <input 
                             type="text" 
                             value={username}
                             onChange={(e) => setUsername(e.target.value)}
                             className="w-full bg-slate-950/80 border border-slate-800 rounded-xl py-3 sm:py-3.5 pl-10 pr-4 text-sm text-white focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/20 transition-all placeholder:text-slate-600"
                             placeholder="Enter username..."
                             autoComplete="username"
                           />
                        </div>
                     </div>

                     {loginMethod === 'PASSWORD' ? (
                         <div className="space-y-1.5 sm:space-y-2 animate-fade-in">
                            <label className="text-[10px] uppercase text-slate-500 font-bold tracking-wider ml-1">Password</label>
                            <div className="relative group">
                               <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4 group-focus-within:text-cyan-500 transition-colors" />
                               <input 
                                 type={showPassword ? "text" : "password"} 
                                 value={password}
                                 onChange={(e) => setPassword(e.target.value)}
                                 className="w-full bg-slate-950/80 border border-slate-800 rounded-xl py-3 sm:py-3.5 pl-10 pr-12 text-sm text-white focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/20 transition-all placeholder:text-slate-600 font-sans tracking-wide"
                                 placeholder="******"
                                 autoComplete="current-password"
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
                         </div>
                     ) : (
                         <div className="space-y-1.5 sm:space-y-2 animate-fade-in">
                            <label className="text-[10px] uppercase text-slate-500 font-bold tracking-wider ml-1">Access PIN</label>
                            <div className="relative group">
                               <Hash className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4 group-focus-within:text-cyan-500 transition-colors" />
                               <input 
                                 type="password"
                                 value={pin}
                                 onChange={(e) => setPin(e.target.value.replace(/[^0-9]/g, ''))}
                                 maxLength={6}
                                 className="w-full bg-slate-950/80 border border-slate-800 rounded-xl py-3 sm:py-3.5 pl-10 pr-4 text-white focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/20 transition-all placeholder:text-slate-800 font-mono tracking-[1em] text-center font-bold text-lg"
                                 placeholder="••••••"
                               />
                            </div>
                         </div>
                     )}

                     <div className="flex items-center justify-between">
                        <label className="flex items-center gap-2 cursor-pointer group">
                           <div className="relative">
                              <input 
                                type="checkbox" 
                                checked={rememberMe}
                                onChange={(e) => setRememberMe(e.target.checked)}
                                className="peer sr-only" 
                              />
                              <div className="w-3.5 h-3.5 sm:w-4 sm:h-4 rounded border border-slate-700 bg-slate-900 peer-checked:bg-cyan-600 peer-checked:border-cyan-500 transition-all"></div>
                              <svg className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2.5 h-2.5 sm:w-3 sm:h-3 text-white opacity-0 peer-checked:opacity-100 transition-opacity pointer-events-none" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                                <polyline points="20 6 9 17 4 12"></polyline>
                              </svg>
                           </div>
                           <span className="text-[10px] sm:text-xs text-slate-500 font-medium group-hover:text-slate-400 transition-colors">Remember Me</span>
                        </label>
                        <button 
                            type="button" 
                            onClick={() => setIsResetting(true)}
                            className="text-[10px] sm:text-xs text-cyan-500 font-bold hover:text-cyan-400 transition-colors"
                        >
                           Reset Password?
                        </button>
                     </div>

                     <div className="space-y-3">
                         <button 
                           type="submit"
                           disabled={isLoading}
                           className={clsx(
                             "w-full py-3.5 sm:py-4 bg-cyan-500 hover:bg-cyan-400 text-white rounded-xl font-bold text-xs sm:text-sm tracking-widest uppercase shadow-lg shadow-cyan-900/20 transition-all active:scale-[0.98] flex items-center justify-center gap-2 group relative overflow-hidden",
                             isLoading ? "opacity-70 cursor-wait" : ""
                           )}
                         >
                            <div className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
                            {isLoading ? (
                              <span>Authenticating...</span>
                            ) : (
                              <>
                                <span>Login</span>
                                <ArrowRight className="w-4 h-4" />
                              </>
                            )}
                         </button>

                         {/* Biometric Option */}
                         <button 
                            type="button"
                            onClick={handleBiometricLogin}
                            className="w-full py-3 bg-slate-950 hover:bg-slate-900 border border-slate-800 hover:border-cyan-500/30 text-slate-400 hover:text-cyan-400 rounded-xl font-bold text-xs tracking-widest uppercase transition-all flex items-center justify-center gap-2"
                         >
                             <Fingerprint size={16} />
                             <span>Login with Biometrics</span>
                         </button>
                     </div>
                  </form>
                  
                  <div className="mt-4 sm:mt-6 text-center space-y-3">
                     <p className="text-[10px] sm:text-xs text-slate-500">
                       New User? 
                       <button onClick={() => setView('REGISTER')} className="ml-1.5 text-cyan-500 font-bold hover:text-cyan-400 underline decoration-slate-800 underline-offset-4">
                         Sign Up
                       </button>
                     </p>
                     
                     <div className="border-t border-slate-800/50 pt-2">
                         <button 
                            onClick={handleAdminAccess}
                            className="text-[9px] text-slate-700 hover:text-red-500 font-bold uppercase tracking-widest transition-colors flex items-center justify-center gap-1 mx-auto"
                         >
                             <ShieldCheck size={10} />
                             Admin Portal Access
                         </button>
                     </div>
                  </div>
              </>
          ) : (
              // RESET PASSWORD VIEW
              <>
                  <div className="flex items-center gap-2 mb-6 sm:mb-8 pb-3 sm:pb-4 border-b border-slate-800/50">
                     <Lock className="text-orange-500 w-4 h-4 sm:w-5 sm:h-5" />
                     <span className="text-[10px] sm:text-xs font-bold text-orange-500 uppercase tracking-widest">Password Recovery</span>
                  </div>

                  {!resetSent ? (
                      <form onSubmit={handleResetSubmit} className="space-y-4 sm:space-y-6">
                         <div className="space-y-1.5 sm:space-y-2">
                             <p className="text-xs text-slate-400 mb-4 leading-relaxed">Enter your registered email address. We'll send you a secure link to reset your access credentials.</p>
                            <label className="text-[10px] uppercase text-slate-500 font-bold tracking-wider ml-1">Email Address</label>
                            <div className="relative group">
                               <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4 group-focus-within:text-cyan-500 transition-colors" />
                               <input 
                                 type="email" 
                                 value={resetEmail}
                                 onChange={(e) => setResetEmail(e.target.value)}
                                 className="w-full bg-slate-950/80 border border-slate-800 rounded-xl py-3 sm:py-3.5 pl-10 pr-4 text-sm text-white focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/20 transition-all placeholder:text-slate-600"
                                 placeholder="user@domain.com"
                                 autoComplete="email"
                               />
                            </div>
                         </div>

                         <button 
                           type="submit"
                           disabled={isLoading}
                           className={clsx(
                             "w-full py-3.5 sm:py-4 bg-cyan-500 hover:bg-cyan-400 text-white rounded-xl font-bold text-xs sm:text-sm tracking-widest uppercase shadow-lg shadow-cyan-900/20 transition-all active:scale-[0.98] flex items-center justify-center gap-2 group relative overflow-hidden",
                             isLoading ? "opacity-70 cursor-wait" : ""
                           )}
                         >
                            <div className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
                            {isLoading ? (
                              <span>Sending...</span>
                            ) : (
                              <>
                                <span>Send Reset Link</span>
                                <ArrowRight className="w-4 h-4" />
                              </>
                            )}
                         </button>
                      </form>
                  ) : (
                      <div className="text-center py-4">
                          <div className="w-16 h-16 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto mb-4 text-emerald-500 border border-emerald-500/20 animate-scale-in">
                              <CheckCircle size={32} />
                          </div>
                          <h3 className="text-white font-bold text-lg mb-2">Check Your Email</h3>
                          <p className="text-slate-400 text-xs leading-relaxed mb-6">
                              We've sent password reset instructions to <strong className="text-white">{resetEmail}</strong>. Please check your inbox and spam folder.
                          </p>
                          <button 
                             onClick={() => { setIsResetting(false); setResetSent(false); setResetEmail(''); }}
                             className="text-cyan-500 font-bold text-xs uppercase tracking-wider hover:text-cyan-400 transition-colors"
                          >
                              Return to Login
                          </button>
                      </div>
                  )}

                  {!resetSent && (
                      <div className="mt-6 text-center">
                         <button 
                            type="button"
                            onClick={() => { setIsResetting(false); setResetEmail(''); }}
                            className="flex items-center justify-center gap-2 text-[10px] sm:text-xs text-slate-500 hover:text-white transition-colors mx-auto group"
                         >
                            <ArrowLeft size={12} className="group-hover:-translate-x-1 transition-transform" />
                            Back to Login
                         </button>
                      </div>
                  )}
              </>
          )}

        </div>
        
        <div className="mt-6 sm:mt-8 text-center space-y-1 sm:space-y-2 shrink-0">
           <p className="text-[9px] sm:text-[10px] text-slate-600 font-mono">ENCRYPTED CONNECTION • 256-BIT SSL</p>
           <p className="text-[9px] sm:text-[10px] text-slate-700">© 2025 Inteledge.ai All rights reserved.</p>
        </div>
      </div>
    </div>
  );
};
