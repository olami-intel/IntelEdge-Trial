
import React, { useRef, useState } from 'react';
import { User, Shield, Calendar, Clock, LogOut, CreditCard, Activity, Camera, Zap, Check, X, Star, Key, Fingerprint, Bell, Smartphone, Mail, Hash, ShieldAlert } from 'lucide-react';
import { useMarketStore } from '../../store/useMarketStore';
import clsx from 'clsx';

const SUBSCRIPTION_PLANS = [
  {
    id: 'STANDARD',
    name: 'Free',
    price: '$0',
    period: '/mo',
    icon: User,
    color: 'slate',
    features: [
        'Rapid Lite Analysis Engine', 
        'EUR/USD Asset Only', 
        'Fixed H4 Timeframe', 
        'Read-Only Output Log',
        'Public Community Access'
    ]
  },
  {
    id: 'PRO',
    name: 'Essential',
    price: '$49',
    period: '/mo',
    icon: Zap,
    color: 'cyan',
    features: [
        'Standard Analysis Engine', 
        'Full Asset Search', 
        'Multi-Timeframe Selection', 
        'Visual Intelligence Module',
        'Copy Analysis Text'
    ]
  },
  {
    id: 'INSTITUTIONAL',
    name: 'Plus',
    price: '$199',
    period: '/mo',
    icon: Shield,
    color: 'purple',
    features: [
        'Gemini Vision (Chart Upload)', 
        'Live Intel & Deep Think', 
        'Custom Timeframes', 
        'Export Reports (PDF/Card)', 
        'Private Channels & DMs'
    ]
  },
  {
    id: 'ADMIN',
    name: 'Admin',
    price: 'Custom',
    period: '/yr',
    icon: ShieldAlert,
    color: 'red',
    features: [
        'God Mode Protocol Access',
        'Edit Output Logs',
        'User Administration',
        'System Override',
        'All Institutional Features'
    ]
  }
] as const;

export const ProfilePage: React.FC = () => {
  const { user, logout, updateUserAvatar, updateUserTier, updateUserPin, toggleBiometrics, toggleNotification } = useMarketStore();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showSubsModal, setShowSubsModal] = useState(false);
  const [showPinModal, setShowPinModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  
  // Temporary State for Modals
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  
  if (!user) return null;

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        updateUserAvatar(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleTierChange = (tier: 'STANDARD' | 'PRO' | 'INSTITUTIONAL' | 'ADMIN') => {
      updateUserTier(tier);
      setShowSubsModal(false);
  };

  const handleSetPin = () => {
      if (newPin && newPin.length >= 4 && newPin === confirmPin) {
          updateUserPin(newPin);
          setShowPinModal(false);
          setNewPin('');
          setConfirmPin('');
      }
  };

  // Helper to safely display tier name
  const currentPlan = SUBSCRIPTION_PLANS.find(p => p.id === user.tier) || SUBSCRIPTION_PLANS[0];

  return (
    <div className="h-full overflow-y-auto bg-slate-950 p-4 lg:p-12 custom-scrollbar relative">
       <div className="max-w-4xl mx-auto space-y-8">
          
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between pb-8 border-b border-slate-800/30 gap-6">
             <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 sm:gap-6 w-full md:w-auto">
                 {/* Avatar Upload Section */}
                 <div 
                    onClick={() => fileInputRef.current?.click()}
                    className="relative group cursor-pointer shrink-0"
                    title="Click to upload avatar"
                 >
                     <div className="w-20 h-20 rounded-full bg-slate-900 border-2 border-slate-800 flex items-center justify-center text-slate-400 overflow-hidden relative z-10 shadow-lg shadow-black/50">
                        {user.avatar ? (
                            <img src={user.avatar} alt={user.username} className="w-full h-full object-cover" />
                        ) : (
                            <User size={40} />
                        )}
                     </div>
                     
                     {/* Hover Overlay */}
                     <div className="absolute inset-0 z-20 bg-slate-950/80 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-200 border-2 border-cyan-500/50">
                        <Camera size={24} className="text-cyan-500" />
                     </div>
                     
                     <input 
                        type="file" 
                        ref={fileInputRef} 
                        onChange={handleAvatarUpload} 
                        className="hidden" 
                        accept="image/jpeg,image/png,image/gif,image/webp"
                     />
                 </div>

                 <div className="text-center sm:text-left">
                    <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight">{user.username}</h1>
                    <div className="flex flex-wrap justify-center sm:justify-start items-center gap-3 mt-2">
                        <span className={clsx(
                            "px-2 py-0.5 rounded border text-[10px] font-bold uppercase tracking-wider",
                            user.tier === 'PRO' ? "bg-cyan-950/50 border-cyan-500/30 text-cyan-400" :
                            user.tier === 'INSTITUTIONAL' ? "bg-purple-950/50 border-purple-500/30 text-purple-400" :
                            user.tier === 'ADMIN' ? "bg-red-950/50 border-red-500/30 text-red-400" :
                            "bg-slate-800 border-slate-700 text-slate-400"
                        )}>
                            {currentPlan.name}
                        </span>
                        <span className="text-xs text-slate-500 font-mono break-all">{user.email}</span>
                    </div>
                 </div>
             </div>
             <button 
                onClick={logout}
                className="w-full md:w-auto px-6 py-2 bg-slate-900 hover:bg-red-950/30 border border-slate-800 hover:border-red-500/50 text-slate-400 hover:text-red-500 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2"
             >
                <LogOut size={14} />
                Terminate Session
             </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
             
             {/* Left Column Stack */}
             <div className="space-y-6">
                
                {/* Stats Card */}
                <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 md:p-6">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="p-2 bg-slate-900 rounded-lg text-slate-400 border border-slate-800">
                            <Activity size={18} />
                        </div>
                        <h3 className="text-sm font-bold text-white uppercase tracking-wider">Session Metrics</h3>
                    </div>
                    
                    <div className="space-y-4">
                        <div className="flex items-center justify-between p-3 md:p-4 bg-slate-900/30 rounded-xl border border-slate-800/50">
                            <div className="flex items-center gap-3">
                                <Calendar size={16} className="text-slate-500" />
                                <span className="text-xs text-slate-400 font-medium">Member Since</span>
                            </div>
                            <span className="text-sm font-mono text-white font-bold">{new Date(user.joinDate).toLocaleDateString()}</span>
                        </div>
                        <div className="flex items-center justify-between p-3 md:p-4 bg-slate-900/30 rounded-xl border border-slate-800/50">
                            <div className="flex items-center gap-3">
                                <Clock size={16} className="text-slate-500" />
                                <span className="text-xs text-slate-400 font-medium">Last Login</span>
                            </div>
                            <span className="text-sm font-mono text-white font-bold">{new Date(user.lastLogin).toLocaleString()}</span>
                        </div>
                        <div className="flex items-center justify-between p-3 md:p-4 bg-slate-900/30 rounded-xl border border-slate-800/50">
                            <div className="flex items-center gap-3">
                                <Shield size={16} className="text-slate-500" />
                                <span className="text-xs text-slate-400 font-medium">Security Level</span>
                            </div>
                            <span className="text-xs font-bold text-emerald-500 uppercase tracking-widest">Encrypted (L3)</span>
                        </div>
                    </div>
                </div>

                {/* Notifications & Alerts */}
                <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 md:p-6">
                    <div className="flex items-center gap-3 mb-6">
                         <div className="p-2 bg-slate-900 rounded-lg text-slate-400 border border-slate-800">
                             <Bell size={18} />
                         </div>
                         <h3 className="text-sm font-bold text-white uppercase tracking-wider">Notifications</h3>
                    </div>
                    
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-slate-900 rounded-lg text-slate-500"><Smartphone size={14} /></div>
                                <div>
                                    <div className="text-sm font-bold text-slate-200">Push Alerts</div>
                                    <div className="text-[10px] text-slate-500">Device notifications for setups</div>
                                </div>
                            </div>
                            <button 
                                onClick={() => toggleNotification('push')}
                                className={clsx("w-10 h-5 rounded-full relative transition-colors", user.notifications.push ? "bg-emerald-500" : "bg-slate-700")}
                            >
                                <div className={clsx("absolute top-1 w-3 h-3 bg-white rounded-full transition-all", user.notifications.push ? "left-6" : "left-1")}></div>
                            </button>
                        </div>
                        
                        <div className="h-px bg-slate-800/50"></div>

                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-slate-900 rounded-lg text-slate-500"><Mail size={14} /></div>
                                <div>
                                    <div className="text-sm font-bold text-slate-200">Email Reports</div>
                                    <div className="text-[10px] text-slate-500">Daily summaries and invoices</div>
                                </div>
                            </div>
                            <button 
                                onClick={() => toggleNotification('email')}
                                className={clsx("w-10 h-5 rounded-full relative transition-colors", user.notifications.email ? "bg-emerald-500" : "bg-slate-700")}
                            >
                                <div className={clsx("absolute top-1 w-3 h-3 bg-white rounded-full transition-all", user.notifications.email ? "left-6" : "left-1")}></div>
                            </button>
                        </div>
                    </div>
                </div>
             </div>

             {/* Right Column Stack */}
             <div className="space-y-6">

                {/* Subscription Card */}
                <div className="bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800 rounded-2xl p-4 md:p-6 relative overflow-hidden flex flex-col">
                    <div className={clsx(
                        "absolute top-0 right-0 w-32 h-32 rounded-full blur-3xl opacity-20",
                        user.tier === 'PRO' ? "bg-cyan-500" :
                        user.tier === 'INSTITUTIONAL' ? "bg-purple-500" :
                        user.tier === 'ADMIN' ? "bg-red-500" :
                        "bg-slate-500"
                    )}></div>
                    
                    <div className="flex items-center gap-3 mb-6 relative z-10">
                        <div className="p-2 bg-slate-900 rounded-lg text-white border border-slate-800">
                            <CreditCard size={18} />
                        </div>
                        <h3 className="text-sm font-bold text-white uppercase tracking-wider">Plan Details</h3>
                    </div>

                    <div className="relative z-10 flex-1 flex flex-col">
                        <div className="mb-4">
                            <div className="text-2xl font-bold text-white">{currentPlan.name}</div>
                            <div className="text-xs text-slate-500 mt-1">Next billing cycle: Dec 31, 2025</div>
                        </div>
                        
                        <ul className="space-y-3 mb-8 flex-1">
                            {currentPlan.features.slice(0, 5).map(feature => (
                                <li key={feature} className="flex items-center gap-2 text-xs text-slate-300">
                                    <div className={clsx("w-1.5 h-1.5 rounded-full shrink-0", 
                                        user.tier === 'PRO' ? "bg-cyan-500" :
                                        user.tier === 'INSTITUTIONAL' ? "bg-purple-500" :
                                        user.tier === 'ADMIN' ? "bg-red-500" :
                                        "bg-slate-500"
                                    )}></div>
                                    <span className="leading-tight">{feature}</span>
                                </li>
                            ))}
                        </ul>

                        <button 
                            onClick={() => setShowSubsModal(true)}
                            className="w-full py-3 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-colors"
                        >
                            Manage Subscription
                        </button>
                    </div>
                </div>

                {/* Security Center */}
                <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 md:p-6">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="p-2 bg-slate-900 rounded-lg text-slate-400 border border-slate-800">
                            <Key size={18} />
                        </div>
                        <h3 className="text-sm font-bold text-white uppercase tracking-wider">Security & Access</h3>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                         <button 
                            onClick={() => setShowPasswordModal(true)}
                            className="flex flex-col items-center justify-center gap-2 p-4 bg-slate-900/30 border border-slate-800 hover:bg-slate-900 hover:border-slate-700 rounded-xl transition-all group"
                         >
                             <div className="p-2 bg-slate-900 rounded-full text-slate-500 group-hover:text-white transition-colors">
                                 <Key size={16} />
                             </div>
                             <span className="text-xs font-bold text-slate-300">Change Password</span>
                         </button>

                         <button 
                            onClick={() => setShowPinModal(true)}
                            className="flex flex-col items-center justify-center gap-2 p-4 bg-slate-900/30 border border-slate-800 hover:bg-slate-900 hover:border-slate-700 rounded-xl transition-all group"
                         >
                             <div className="p-2 bg-slate-900 rounded-full text-slate-500 group-hover:text-white transition-colors">
                                 <Hash size={16} />
                             </div>
                             <span className="text-xs font-bold text-slate-300">{user.hasPin ? 'Update PIN' : 'Set PIN Code'}</span>
                         </button>
                    </div>

                    <div className="mt-4 p-4 bg-slate-900/30 border border-slate-800 rounded-xl flex items-center justify-between">
                         <div className="flex items-center gap-3">
                             <div className="p-2 bg-slate-900 rounded-lg text-slate-500"><Fingerprint size={16} /></div>
                             <div>
                                 <div className="text-sm font-bold text-slate-200">Biometric Login</div>
                                 <div className="text-[10px] text-slate-500">Use FaceID / TouchID</div>
                             </div>
                         </div>
                         <button 
                            onClick={toggleBiometrics}
                            className={clsx("w-10 h-5 rounded-full relative transition-colors", user.biometricEnabled ? "bg-cyan-500" : "bg-slate-700")}
                        >
                            <div className={clsx("absolute top-1 w-3 h-3 bg-white rounded-full transition-all", user.biometricEnabled ? "left-6" : "left-1")}></div>
                        </button>
                    </div>
                </div>

             </div>
          </div>
       </div>

       {/* PIN Modal */}
       {showPinModal && (
           <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-4">
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full max-w-sm">
                    <h3 className="text-lg font-bold text-white mb-4">Set Security PIN</h3>
                    <div className="space-y-4">
                        <div>
                            <label className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1 block">New PIN (4-6 Digits)</label>
                            <input 
                                type="password" 
                                value={newPin}
                                onChange={(e) => setNewPin(e.target.value.replace(/[^0-9]/g, ''))}
                                maxLength={6}
                                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-white text-center tracking-[1em] font-mono focus:border-cyan-500/50 outline-none"
                            />
                        </div>
                        <div>
                            <label className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1 block">Confirm PIN</label>
                            <input 
                                type="password" 
                                value={confirmPin}
                                onChange={(e) => setConfirmPin(e.target.value.replace(/[^0-9]/g, ''))}
                                maxLength={6}
                                className="w-full bg-slate-900 border border-slate-800 rounded-lg p-3 text-white text-center tracking-[1em] font-mono focus:border-cyan-500/50 outline-none"
                            />
                        </div>
                    </div>
                    <div className="flex gap-3 mt-6">
                        <button onClick={() => setShowPinModal(false)} className="flex-1 py-3 bg-slate-800 hover:bg-slate-700 rounded-xl text-xs font-bold text-slate-300">Cancel</button>
                        <button 
                            onClick={handleSetPin}
                            disabled={!newPin || newPin !== confirmPin || newPin.length < 4}
                            className="flex-1 py-3 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl text-xs font-bold text-white shadow-lg shadow-cyan-900/20"
                        >
                            Save PIN
                        </button>
                    </div>
                </div>
           </div>
       )}

       {/* Password Modal (Simulation) */}
       {showPasswordModal && (
           <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-4">
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full max-w-sm">
                    <h3 className="text-lg font-bold text-white mb-4">Update Password</h3>
                    <div className="space-y-4">
                        <input type="password" placeholder="Current Password" className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-sm text-white focus:border-cyan-500/50 outline-none" />
                        <input type="password" placeholder="New Password" className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-sm text-white focus:border-cyan-500/50 outline-none" />
                        <input type="password" placeholder="Confirm New Password" className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-sm text-white focus:border-cyan-500/50 outline-none" />
                    </div>
                    <div className="flex gap-3 mt-6">
                        <button onClick={() => setShowPasswordModal(false)} className="flex-1 py-3 bg-slate-800 hover:bg-slate-700 rounded-xl text-xs font-bold text-slate-300">Cancel</button>
                        <button 
                            onClick={() => setShowPasswordModal(false)}
                            className="flex-1 py-3 bg-cyan-600 hover:bg-cyan-500 rounded-xl text-xs font-bold text-white shadow-lg shadow-cyan-900/20"
                        >
                            Update
                        </button>
                    </div>
                </div>
           </div>
       )}

       {/* Subscription Modal Overlay */}
       {showSubsModal && (
           <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
               <div className="w-full max-w-5xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl relative overflow-hidden flex flex-col max-h-[90vh]">
                   
                   {/* Modal Header */}
                   <div className="p-4 md:p-6 border-b border-slate-800 flex items-center justify-between sticky top-0 bg-slate-900 z-10 shrink-0">
                       <div>
                           <h2 className="text-lg md:text-xl font-bold text-white tracking-tight">Modify Protocol Access</h2>
                           <p className="text-xs text-slate-500 mt-1">Select a tier to upgrade or downgrade your node capabilities.</p>
                       </div>
                       <button 
                         onClick={() => setShowSubsModal(false)}
                         className="p-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-400 hover:text-white transition-colors"
                       >
                           <X size={20} />
                       </button>
                   </div>
                   
                   {/* Plans Grid */}
                   <div className="p-4 md:p-6 lg:p-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 overflow-y-auto custom-scrollbar">
                       {SUBSCRIPTION_PLANS.filter(plan => plan.id !== 'ADMIN' || user.tier === 'ADMIN').map((plan) => {
                           const isCurrent = user.tier === plan.id;
                           
                           return (
                               <div 
                                 key={plan.id}
                                 className={clsx(
                                     "relative rounded-2xl border p-6 flex flex-col transition-all duration-300",
                                     isCurrent 
                                        ? "bg-slate-800/50 border-cyan-500 shadow-lg shadow-cyan-900/20 scale-[1.02]" 
                                        : "bg-slate-950 border-slate-800 hover:border-slate-700 hover:bg-slate-900/50"
                                 )}
                               >
                                   {isCurrent && (
                                       <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 px-3 py-1 bg-cyan-500 text-slate-900 text-[10px] font-bold uppercase tracking-widest rounded-full shadow-lg">
                                           Current Plan
                                       </div>
                                   )}
                                   
                                   <div className={clsx(
                                       "w-12 h-12 rounded-xl flex items-center justify-center mb-4",
                                       plan.color === 'slate' ? "bg-slate-800 text-slate-400" :
                                       plan.color === 'cyan' ? "bg-cyan-900/30 text-cyan-400" :
                                       plan.color === 'red' ? "bg-red-900/30 text-red-400" :
                                       "bg-purple-900/30 text-purple-400"
                                   )}>
                                       <plan.icon size={24} />
                                   </div>

                                   <h3 className="text-lg font-bold text-white">{plan.name}</h3>
                                   <div className="mt-2 mb-6 flex items-baseline">
                                       <span className="text-3xl font-bold text-white">{plan.price}</span>
                                       <span className="text-sm text-slate-500 font-medium">{plan.period}</span>
                                   </div>

                                   <div className="flex-1 space-y-3 mb-8">
                                       {plan.features.map((feat, i) => (
                                           <div key={i} className="flex items-start gap-3 text-xs text-slate-300">
                                               <Check size={14} className={clsx(
                                                   "shrink-0 mt-0.5",
                                                   plan.color === 'cyan' ? "text-cyan-500" : 
                                                   plan.color === 'purple' ? "text-purple-500" : 
                                                   plan.color === 'red' ? "text-red-500" : "text-slate-500"
                                               )} />
                                               <span className="leading-relaxed">{feat}</span>
                                           </div>
                                       ))}
                                   </div>

                                   <button
                                       onClick={() => !isCurrent && handleTierChange(plan.id as any)}
                                       disabled={isCurrent}
                                       className={clsx(
                                           "w-full py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all",
                                           isCurrent 
                                               ? "bg-slate-800 text-slate-500 cursor-default border border-slate-700" 
                                               : plan.color === 'cyan' 
                                                    ? "bg-cyan-500 hover:bg-cyan-400 text-white shadow-lg shadow-cyan-900/20" 
                                                    : plan.color === 'purple'
                                                        ? "bg-purple-600 hover:bg-purple-500 text-white shadow-lg shadow-purple-900/20"
                                                        : plan.color === 'red'
                                                            ? "bg-red-600 hover:bg-red-500 text-white shadow-lg shadow-red-900/20"
                                                            : "bg-slate-800 hover:bg-slate-700 text-white border border-slate-700"
                                       )}
                                   >
                                       {isCurrent ? "Active Plan" : "Select Plan"}
                                   </button>
                               </div>
                           );
                       })}
                   </div>
               </div>
           </div>
       )}
    </div>
  );
};
