
import React, { useState } from 'react';
import { ShieldAlert, Users, Server, Activity, Search, Filter, MoreVertical, Trash2, Shield, AlertTriangle, CheckCircle, Lock, Unlock, Settings, DollarSign, Database, Wifi } from 'lucide-react';
import clsx from 'clsx';
import { useMarketStore } from '../../store/useMarketStore';

export const AdminPage: React.FC = () => {
    const { allUsers, adminUpdateUserTier, adminToggleUserStatus, adminDeleteUser, user } = useMarketStore();
    const [activeTab, setActiveTab] = useState<'DASHBOARD' | 'USERS' | 'SYSTEM'>('DASHBOARD');
    const [searchTerm, setSearchTerm] = useState('');
    const [filterTier, setFilterTier] = useState('ALL');

    // Ensure only admin access (Backup check)
    if (!user?.isAdmin) {
        return (
            <div className="h-full flex flex-col items-center justify-center bg-slate-950 text-red-500">
                <ShieldAlert size={64} className="mb-4" />
                <h2 className="text-2xl font-bold uppercase tracking-widest">Access Denied</h2>
                <p className="text-slate-500 mt-2">Security Clearance: UNAUTHORIZED</p>
            </div>
        );
    }

    const filteredUsers = allUsers.filter(u => {
        const matchesSearch = u.username.toLowerCase().includes(searchTerm.toLowerCase()) || u.email.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesTier = filterTier === 'ALL' || u.tier === filterTier;
        return matchesSearch && matchesTier;
    });

    const stats = {
        totalUsers: allUsers.length,
        active: allUsers.filter(u => u.status === 'ACTIVE').length,
        institutional: allUsers.filter(u => u.tier === 'INSTITUTIONAL').length,
        pro: allUsers.filter(u => u.tier === 'PRO').length,
        revenue: (allUsers.filter(u => u.tier === 'PRO').length * 49) + (allUsers.filter(u => u.tier === 'INSTITUTIONAL').length * 199)
    };

    return (
        <div className="h-full overflow-y-auto bg-slate-950 p-4 lg:p-8 custom-scrollbar">
            <div className="max-w-7xl mx-auto space-y-8">
                
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-red-900/30 pb-6">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-red-950/30 border border-red-900/50 rounded-xl flex items-center justify-center text-red-500">
                            <ShieldAlert size={24} />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold text-white tracking-tight uppercase">Command Center</h1>
                            <p className="text-xs text-red-400 font-mono flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
                                ADMIN CLEARANCE: LEVEL 5
                            </p>
                        </div>
                    </div>
                    
                    <div className="flex gap-2">
                         {['DASHBOARD', 'USERS', 'SYSTEM'].map((tab) => (
                             <button
                                key={tab}
                                onClick={() => setActiveTab(tab as any)}
                                className={clsx(
                                    "px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all",
                                    activeTab === tab 
                                        ? "bg-red-600 text-white shadow-lg shadow-red-900/20" 
                                        : "bg-slate-900 text-slate-500 hover:text-slate-300 hover:bg-slate-800"
                                )}
                             >
                                {tab}
                             </button>
                         ))}
                    </div>
                </div>

                {/* Content Area */}
                <div className="min-h-[600px]">
                    
                    {/* DASHBOARD TAB */}
                    {activeTab === 'DASHBOARD' && (
                        <div className="space-y-6">
                            {/* Stats Grid */}
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                                <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl">
                                    <div className="flex items-center justify-between mb-4">
                                        <div className="p-2 bg-blue-500/10 rounded-lg text-blue-500"><Users size={20} /></div>
                                        <span className="text-[10px] font-bold text-slate-500 uppercase">Total Nodes</span>
                                    </div>
                                    <div className="text-3xl font-bold text-white">{stats.totalUsers}</div>
                                    <div className="text-xs text-slate-500 mt-1">{stats.active} Active Sessions</div>
                                </div>
                                
                                <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl">
                                    <div className="flex items-center justify-between mb-4">
                                        <div className="p-2 bg-emerald-500/10 rounded-lg text-emerald-500"><DollarSign size={20} /></div>
                                        <span className="text-[10px] font-bold text-slate-500 uppercase">Est. MRR</span>
                                    </div>
                                    <div className="text-3xl font-bold text-emerald-400">${stats.revenue.toLocaleString()}</div>
                                    <div className="text-xs text-slate-500 mt-1">+12% vs Last Month</div>
                                </div>

                                <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl">
                                    <div className="flex items-center justify-between mb-4">
                                        <div className="p-2 bg-purple-500/10 rounded-lg text-purple-500"><Shield size={20} /></div>
                                        <span className="text-[10px] font-bold text-slate-500 uppercase">Institutional</span>
                                    </div>
                                    <div className="text-3xl font-bold text-purple-400">{stats.institutional}</div>
                                    <div className="text-xs text-slate-500 mt-1">High Value Clients</div>
                                </div>

                                <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl">
                                    <div className="flex items-center justify-between mb-4">
                                        <div className="p-2 bg-orange-500/10 rounded-lg text-orange-500"><Activity size={20} /></div>
                                        <span className="text-[10px] font-bold text-slate-500 uppercase">System Load</span>
                                    </div>
                                    <div className="text-3xl font-bold text-orange-400">12%</div>
                                    <div className="text-xs text-slate-500 mt-1">Optimal Performance</div>
                                </div>
                            </div>
                            
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6">
                                     <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-6 flex items-center gap-2">
                                        <Activity size={16} className="text-cyan-500" />
                                        System Health
                                     </h3>
                                     <div className="space-y-4">
                                        <div className="flex items-center justify-between p-3 bg-slate-950 rounded-xl border border-slate-800/50">
                                            <div className="flex items-center gap-3">
                                                <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                                                <span className="text-sm text-slate-300">API Gateway</span>
                                            </div>
                                            <span className="text-xs font-mono text-emerald-500 font-bold">OPERATIONAL</span>
                                        </div>
                                        <div className="flex items-center justify-between p-3 bg-slate-950 rounded-xl border border-slate-800/50">
                                            <div className="flex items-center gap-3">
                                                <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                                                <span className="text-sm text-slate-300">AI Inference Engine (Gemini)</span>
                                            </div>
                                            <span className="text-xs font-mono text-emerald-500 font-bold">OPERATIONAL</span>
                                        </div>
                                        <div className="flex items-center justify-between p-3 bg-slate-950 rounded-xl border border-slate-800/50">
                                            <div className="flex items-center gap-3">
                                                <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                                                <span className="text-sm text-slate-300">Database Cluster</span>
                                            </div>
                                            <span className="text-xs font-mono text-emerald-500 font-bold">OPERATIONAL</span>
                                        </div>
                                     </div>
                                </div>

                                <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6">
                                     <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-6 flex items-center gap-2">
                                        <Server size={16} className="text-purple-500" />
                                        Recent Activity Logs
                                     </h3>
                                     <div className="space-y-2">
                                        {[
                                            { time: '10:42 AM', user: 'Olami (Admin)', action: 'System Config Update' },
                                            { time: '10:15 AM', user: 'SniperFX', action: 'Institutional Upgrade' },
                                            { time: '09:30 AM', user: 'System', action: 'Daily Macro Sync Complete' },
                                            { time: '08:00 AM', user: 'System', action: 'Backup Successful' }
                                        ].map((log, i) => (
                                            <div key={i} className="flex items-center justify-between text-xs p-2 hover:bg-slate-800/30 rounded transition-colors">
                                                <span className="text-slate-500 font-mono">{log.time}</span>
                                                <span className="text-cyan-500 font-bold">{log.user}</span>
                                                <span className="text-slate-300">{log.action}</span>
                                            </div>
                                        ))}
                                     </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* USERS TAB */}
                    {activeTab === 'USERS' && (
                        <div className="bg-slate-900/40 border border-slate-800 rounded-2xl overflow-hidden flex flex-col h-[600px]">
                            {/* Toolbar */}
                            <div className="p-4 border-b border-slate-800 flex flex-col sm:flex-row gap-4 justify-between items-center bg-slate-950/50">
                                <div className="relative w-full sm:w-64">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4" />
                                    <input 
                                        type="text" 
                                        placeholder="Search users..." 
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2 pl-9 pr-4 text-xs text-white focus:outline-none focus:border-cyan-500/50"
                                    />
                                </div>
                                <div className="flex items-center gap-2 w-full sm:w-auto">
                                    <Filter size={14} className="text-slate-500" />
                                    <select 
                                        value={filterTier}
                                        onChange={(e) => setFilterTier(e.target.value)}
                                        className="bg-slate-900 border border-slate-800 rounded-lg py-2 pl-3 pr-8 text-xs text-slate-300 focus:outline-none cursor-pointer"
                                    >
                                        <option value="ALL">All Tiers</option>
                                        <option value="STANDARD">Standard</option>
                                        <option value="PRO">Pro Access</option>
                                        <option value="INSTITUTIONAL">Institutional</option>
                                        <option value="ADMIN">Admin</option>
                                    </select>
                                </div>
                            </div>

                            {/* Table */}
                            <div className="flex-1 overflow-auto custom-scrollbar">
                                <table className="w-full text-left border-collapse">
                                    <thead className="bg-slate-950 sticky top-0 z-10">
                                        <tr className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                                            <th className="px-6 py-4">User Identity</th>
                                            <th className="px-6 py-4">Access Tier</th>
                                            <th className="px-6 py-4">Status</th>
                                            <th className="px-6 py-4">Last Active</th>
                                            <th className="px-6 py-4 text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-800/30">
                                        {filteredUsers.map((u) => (
                                            <tr key={u.id} className="hover:bg-slate-800/20 transition-colors group">
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-slate-400 font-bold overflow-hidden">
                                                            {u.avatar ? <img src={u.avatar} className="w-full h-full object-cover" /> : u.username.charAt(0)}
                                                        </div>
                                                        <div>
                                                            <div className="text-sm font-bold text-white flex items-center gap-2">
                                                                {u.username}
                                                                {u.isAdmin && <Shield size={12} className="text-red-500" />}
                                                            </div>
                                                            <div className="text-xs text-slate-500">{u.email}</div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <select 
                                                        value={u.tier}
                                                        onChange={(e) => adminUpdateUserTier(u.id, e.target.value as any)}
                                                        className={clsx(
                                                            "bg-transparent text-xs font-bold uppercase tracking-wider outline-none cursor-pointer rounded px-2 py-1 transition-colors border border-transparent hover:border-slate-700",
                                                            u.tier === 'ADMIN' ? "text-red-500" :
                                                            u.tier === 'INSTITUTIONAL' ? "text-purple-400" :
                                                            u.tier === 'PRO' ? "text-cyan-400" : "text-slate-400"
                                                        )}
                                                    >
                                                        <option value="STANDARD">Standard</option>
                                                        <option value="PRO">Pro</option>
                                                        <option value="INSTITUTIONAL">Institutional</option>
                                                        <option value="ADMIN">Admin</option>
                                                    </select>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <button 
                                                        onClick={() => adminToggleUserStatus(u.id)}
                                                        className={clsx(
                                                            "px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider border transition-all",
                                                            u.status === 'ACTIVE' 
                                                                ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20 hover:bg-red-500/10 hover:text-red-500 hover:border-red-500/20 group-hover/status:content-['SUSPEND']" 
                                                                : "bg-red-500/10 text-red-500 border-red-500/20 hover:bg-emerald-500/10 hover:text-emerald-500 hover:border-emerald-500/20"
                                                        )}
                                                    >
                                                        {u.status}
                                                    </button>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className="text-xs font-mono text-slate-500">{new Date(u.lastLogin).toLocaleDateString()}</span>
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    <div className="flex items-center justify-end gap-2">
                                                        <button 
                                                            className="p-2 hover:bg-slate-800 rounded-lg text-slate-500 hover:text-white transition-colors"
                                                            title="Edit User Details"
                                                        >
                                                            <Settings size={16} />
                                                        </button>
                                                        {!u.isAdmin && (
                                                            <button 
                                                                onClick={() => adminDeleteUser(u.id)}
                                                                className="p-2 hover:bg-red-950/30 rounded-lg text-slate-500 hover:text-red-500 transition-colors"
                                                                title="Delete User"
                                                            >
                                                                <Trash2 size={16} />
                                                            </button>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {/* SYSTEM TAB */}
                    {activeTab === 'SYSTEM' && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-8 space-y-8">
                                <h3 className="text-lg font-bold text-white uppercase tracking-wider border-b border-slate-800 pb-4 flex items-center gap-2">
                                    <Server className="text-red-500" />
                                    Global Controls
                                </h3>

                                <div className="space-y-6">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <div className="text-sm font-bold text-white">Maintenance Mode</div>
                                            <div className="text-xs text-slate-500">Disable platform access for non-admins</div>
                                        </div>
                                        <button className="w-12 h-6 rounded-full bg-slate-800 border border-slate-700 relative transition-all">
                                            <div className="absolute left-1 top-1 w-4 h-4 bg-slate-500 rounded-full"></div>
                                        </button>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <div className="text-sm font-bold text-white">Registration Lock</div>
                                            <div className="text-xs text-slate-500">Prevent new user signups</div>
                                        </div>
                                        <button className="w-12 h-6 rounded-full bg-emerald-900/50 border border-emerald-500/50 relative transition-all">
                                            <div className="absolute right-1 top-1 w-4 h-4 bg-emerald-500 rounded-full shadow-lg shadow-emerald-500/50"></div>
                                        </button>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <div className="text-sm font-bold text-white">Force Logout All</div>
                                            <div className="text-xs text-slate-500">Invalidate all active sessions immediately</div>
                                        </div>
                                        <button className="px-4 py-2 bg-red-950/30 border border-red-900/50 text-red-500 text-xs font-bold rounded-lg hover:bg-red-900/50 hover:text-red-400 transition-colors uppercase tracking-wider">
                                            Execute
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-8 space-y-8">
                                <h3 className="text-lg font-bold text-white uppercase tracking-wider border-b border-slate-800 pb-4 flex items-center gap-2">
                                    <Database className="text-cyan-500" />
                                    Backend Parameters
                                </h3>

                                <div className="space-y-4">
                                     <div className="space-y-2">
                                         <label className="text-xs font-bold text-slate-500 uppercase">API Request Rate Limit (req/min)</label>
                                         <input type="number" defaultValue={60} className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-sm text-white focus:border-cyan-500/50 outline-none" />
                                     </div>
                                     <div className="space-y-2">
                                         <label className="text-xs font-bold text-slate-500 uppercase">Gemini Model Fallback</label>
                                         <select className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-sm text-white focus:border-cyan-500/50 outline-none">
                                             <option>Gemini 2.5 Flash</option>
                                             <option>Gemini 2.5 Flash-Lite</option>
                                             <option>Gemini 3.0 Pro</option>
                                         </select>
                                     </div>
                                     <div className="pt-4">
                                         <button className="w-full py-3 bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs uppercase tracking-widest rounded-xl transition-all shadow-lg shadow-cyan-900/20">
                                             Save Configuration
                                         </button>
                                     </div>
                                </div>
                            </div>
                        </div>
                    )}

                </div>
            </div>
        </div>
    );
};
