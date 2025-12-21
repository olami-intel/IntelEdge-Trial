
import React, { useState, useRef, useEffect } from 'react';
import { useMarketStore } from '../../store/useMarketStore';
import { 
    Users, Hash, MessageSquare, Plus, Search, Image as ImageIcon, Send, 
    Smile, MoreVertical, Reply, Pin, Phone, Video, Info, Lock, ChevronLeft
} from 'lucide-react';
import clsx from 'clsx';

export const EcosystemPage: React.FC = () => {
    const { 
        channels, 
        activeChannelId, 
        setActiveChannel, 
        communityMessages, 
        sendCommunityMessage,
        toggleMessageReaction,
        user
    } = useMarketStore();

    const [inputValue, setInputValue] = useState('');
    const [isReactionPickerOpen, setIsReactionPickerOpen] = useState<string | null>(null);
    const [showMobileList, setShowMobileList] = useState(true); // Control mobile view state
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const activeChannel = channels.find(c => c.id === activeChannelId) || channels[0];
    const activeMessages = communityMessages.filter(m => m.channelId === activeChannelId);
    
    // Permission Checks: Only Institutional (Plus) and Admin can create channels and DM
    const isPlus = user?.tier === 'INSTITUTIONAL';
    const isAdmin = user?.tier === 'ADMIN';
    const canAccessDMs = isPlus || isAdmin;
    const canCreateChannel = isPlus || isAdmin;

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [communityMessages, activeChannelId, showMobileList]);

    const handleSendMessage = () => {
        if (!inputValue.trim()) return;
        sendCommunityMessage(inputValue);
        setInputValue('');
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage();
        }
    };

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                if (reader.result) {
                    sendCommunityMessage("", reader.result as string);
                }
            };
            reader.readAsDataURL(file);
        }
    };

    const handleChannelSelect = (channelId: string) => {
        setActiveChannel(channelId);
        setShowMobileList(false); // Switch to chat view on mobile
    };

    // Common reaction emojis
    const REACTION_EMOJIS = ['👍', '🔥', '👀', '🚀', '📉', '😂'];

    return (
        <div className="h-full flex overflow-hidden bg-slate-950 relative">
            
            {/* Left Channel Sidebar */}
            <div className={clsx(
                "flex flex-col bg-slate-950 border-r border-slate-800 shrink-0 h-full transition-all duration-300",
                showMobileList ? "w-full absolute inset-0 z-20 lg:static lg:w-64 lg:z-auto" : "hidden lg:flex lg:w-64"
            )}>
                <div className="p-4 border-b border-slate-800">
                    <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                        <Users size={16} className="text-cyan-500" />
                        Ecosystem
                    </h2>
                </div>
                
                <div className="p-3">
                    <div className="relative group">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 w-3 h-3 group-focus-within:text-cyan-500" />
                        <input 
                            type="text" 
                            placeholder="Find channels..." 
                            className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2 pl-8 pr-3 text-[10px] text-white focus:outline-none focus:border-cyan-500/50 transition-all placeholder:text-slate-600 uppercase font-bold"
                        />
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto custom-scrollbar px-2 space-y-6 py-2">
                    {/* Public Channels */}
                    <div>
                        <div className="px-3 mb-2 flex items-center justify-between text-[10px] font-bold text-slate-500 uppercase tracking-widest group">
                            <span>Public Channels</span>
                            {canCreateChannel ? (
                                <Plus size={12} className="cursor-pointer hover:text-white" title="Create Channel" />
                            ) : (
                                <Lock size={10} className="text-slate-700" title="Create Locked" />
                            )}
                        </div>
                        <div className="space-y-0.5">
                            {channels.filter(c => c.type === 'public').map(channel => (
                                <button
                                    key={channel.id}
                                    onClick={() => handleChannelSelect(channel.id)}
                                    className={clsx(
                                        "w-full flex items-center gap-2 px-3 py-3 lg:py-2 rounded-lg text-left transition-all group",
                                        activeChannelId === channel.id 
                                            ? "bg-slate-800 text-white font-medium" 
                                            : "text-slate-400 hover:bg-slate-900 hover:text-slate-300"
                                    )}
                                >
                                    <Hash size={14} className={clsx("shrink-0", activeChannelId === channel.id ? "text-cyan-500" : "text-slate-600 group-hover:text-slate-500")} />
                                    <span className="text-sm lg:text-xs truncate">{channel.name}</span>
                                    {channel.unreadCount && (
                                        <span className="ml-auto bg-red-500 text-white text-[9px] font-bold px-1.5 rounded-full min-w-[16px] text-center">
                                            {channel.unreadCount}
                                        </span>
                                    )}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Direct Messages */}
                    <div>
                        <div className="px-3 mb-2 flex items-center justify-between text-[10px] font-bold text-slate-500 uppercase tracking-widest group">
                            <span>Direct Messages</span>
                            {canAccessDMs ? <Plus size={12} className="cursor-pointer hover:text-white" /> : <Lock size={10} />}
                        </div>
                        <div className="space-y-0.5">
                            {channels.filter(c => c.type === 'dm').map(channel => (
                                <button
                                    key={channel.id}
                                    onClick={() => canAccessDMs && handleChannelSelect(channel.id)}
                                    disabled={!canAccessDMs}
                                    className={clsx(
                                        "w-full flex items-center gap-2 px-3 py-3 lg:py-2 rounded-lg text-left transition-all group",
                                        activeChannelId === channel.id 
                                            ? "bg-slate-800 text-white font-medium" 
                                            : !canAccessDMs
                                                ? "opacity-50 cursor-not-allowed text-slate-600"
                                                : "text-slate-400 hover:bg-slate-900 hover:text-slate-300"
                                    )}
                                >
                                    <div className="relative">
                                        <div className="w-4 h-4 lg:w-3.5 lg:h-3.5 rounded-full bg-slate-700 flex items-center justify-center text-[8px] font-bold text-slate-300">
                                            {channel.name.charAt(0)}
                                        </div>
                                        {canAccessDMs && <div className="absolute -bottom-0.5 -right-0.5 w-1.5 h-1.5 bg-emerald-500 border border-slate-950 rounded-full"></div>}
                                    </div>
                                    <span className="text-sm lg:text-xs truncate">{channel.name}</span>
                                    {channel.unreadCount && canAccessDMs && (
                                        <span className="ml-auto bg-red-500 text-white text-[9px] font-bold px-1.5 rounded-full min-w-[16px] text-center">
                                            {channel.unreadCount}
                                        </span>
                                    )}
                                    {!canAccessDMs && <Lock size={10} className="ml-auto text-slate-700" />}
                                </button>
                            ))}
                        </div>
                        {!canAccessDMs && (
                            <div className="px-3 mt-2">
                                <p className="text-[9px] text-slate-600 italic">DMs restricted to Plus Tier users.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Main Chat Area */}
            <div className={clsx(
                "flex-col min-w-0 bg-slate-950 h-full flex-1 transition-all duration-300",
                showMobileList ? "hidden lg:flex" : "flex w-full"
            )}>
                {/* Chat Header */}
                <div className="h-16 border-b border-slate-800 flex items-center justify-between px-4 lg:px-6 bg-slate-950/50 backdrop-blur-sm z-10 sticky top-0">
                    <div className="flex items-center gap-3 overflow-hidden">
                        {/* Mobile Back Button */}
                        <button 
                            onClick={() => setShowMobileList(true)}
                            className="lg:hidden p-2 -ml-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg"
                        >
                            <ChevronLeft size={20} />
                        </button>

                        <div className="w-8 h-8 rounded-lg bg-slate-900 border border-slate-800 flex-shrink-0 flex items-center justify-center text-slate-400">
                            {activeChannel.type === 'public' ? <Hash size={18} /> : <Lock size={16} />}
                        </div>
                        <div className="min-w-0">
                            <h3 className="text-sm font-bold text-white flex items-center gap-2 truncate">
                                {activeChannel.name}
                                {activeChannel.type === 'public' && <span className="px-1.5 py-0.5 rounded bg-slate-900 text-[9px] text-slate-500 border border-slate-800 uppercase hidden sm:inline-block">Public</span>}
                            </h3>
                            <p className="text-[10px] text-slate-500 truncate max-w-[200px] sm:max-w-xs">
                                {activeChannel.type === 'public' ? 'Official IntelEdge community channel' : 'Encrypted Direct Message Channel'}
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-1 sm:gap-3 text-slate-500">
                        <button className="p-2 hover:bg-slate-900 rounded-lg transition-colors hidden sm:block"><Phone size={16} /></button>
                        <button className="p-2 hover:bg-slate-900 rounded-lg transition-colors hidden sm:block"><Video size={16} /></button>
                        <div className="w-px h-4 bg-slate-800 hidden sm:block"></div>
                        <button className="p-2 hover:bg-slate-900 rounded-lg transition-colors"><Pin size={16} /></button>
                        <button className="p-2 hover:bg-slate-900 rounded-lg transition-colors"><Info size={16} /></button>
                    </div>
                </div>

                {/* Messages List */}
                <div className="flex-1 overflow-y-auto p-4 lg:p-6 space-y-6 custom-scrollbar bg-gradient-to-b from-slate-950 via-slate-950 to-slate-900/20">
                    {activeMessages.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-slate-600 opacity-50">
                            <MessageSquare size={48} className="mb-4" strokeWidth={1} />
                            <p className="text-sm font-medium">No messages yet. Start the conversation!</p>
                        </div>
                    ) : (
                        activeMessages.map((msg, idx) => {
                            const isMe = msg.userId === user?.id;
                            const showAvatar = idx === 0 || activeMessages[idx - 1].userId !== msg.userId;
                            
                            return (
                                <div key={msg.id} className={clsx("group flex gap-3 sm:gap-4", !showAvatar && "mt-1")}>
                                    {/* Avatar Column */}
                                    <div className="w-8 sm:w-10 flex-shrink-0 flex flex-col items-center">
                                        {showAvatar ? (
                                            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-slate-800 border border-slate-700 overflow-hidden">
                                                {msg.avatar ? (
                                                    <img src={msg.avatar} alt={msg.username} className="w-full h-full object-cover" />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center text-xs font-bold text-slate-400">
                                                        {msg.username.charAt(0)}
                                                    </div>
                                                )}
                                            </div>
                                        ) : (
                                            <div className="w-8 sm:w-10 text-[9px] text-slate-600 text-center opacity-0 group-hover:opacity-100 transition-opacity pt-1 hidden sm:block">
                                                {new Date(msg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                            </div>
                                        )}
                                    </div>

                                    {/* Content Column */}
                                    <div className="flex-1 min-w-0">
                                        {showAvatar && (
                                            <div className="flex items-center gap-2 mb-1 flex-wrap">
                                                <span className={clsx("text-sm font-bold", isMe ? "text-cyan-400" : "text-white")}>
                                                    {msg.username}
                                                </span>
                                                <span className="text-[10px] text-slate-500 font-mono">
                                                    {new Date(msg.timestamp).toLocaleString(undefined, {
                                                        weekday: 'short', 
                                                        hour: '2-digit', 
                                                        minute: '2-digit'
                                                    })}
                                                </span>
                                            </div>
                                        )}
                                        
                                        <div className={clsx("text-sm text-slate-300 leading-relaxed break-words", !showAvatar && "pl-0")}>
                                            {msg.content}
                                        </div>

                                        {/* Image Attachment */}
                                        {msg.image && (
                                            <div className="mt-3 max-w-full sm:max-w-md rounded-xl overflow-hidden border border-slate-800 shadow-lg">
                                                <img src={msg.image} alt="Attachment" className="w-full h-auto" />
                                            </div>
                                        )}

                                        {/* Reactions */}
                                        {(msg.reactions.length > 0 || isReactionPickerOpen === msg.id) && (
                                            <div className="flex flex-wrap gap-1.5 mt-2">
                                                {msg.reactions.map((reaction, rIdx) => (
                                                    <button 
                                                        key={rIdx}
                                                        onClick={() => toggleMessageReaction(msg.id, reaction.emoji)}
                                                        className={clsx(
                                                            "px-1.5 py-0.5 rounded border text-[10px] font-bold flex items-center gap-1 transition-all",
                                                            reaction.userReacted 
                                                                ? "bg-cyan-950/40 border-cyan-500/30 text-cyan-400" 
                                                                : "bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700"
                                                        )}
                                                    >
                                                        <span>{reaction.emoji}</span>
                                                        <span>{reaction.count}</span>
                                                    </button>
                                                ))}
                                                
                                                {/* Add Reaction Button (Inline) */}
                                                <div className="relative">
                                                    <button 
                                                        onClick={() => setIsReactionPickerOpen(isReactionPickerOpen === msg.id ? null : msg.id)}
                                                        className="px-1.5 py-0.5 rounded border border-transparent hover:bg-slate-900 hover:border-slate-800 text-slate-500 transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
                                                    >
                                                        <Plus size={12} />
                                                    </button>
                                                    
                                                    {isReactionPickerOpen === msg.id && (
                                                        <div className="absolute top-0 left-full ml-2 bg-slate-900 border border-slate-800 rounded-lg shadow-xl p-2 flex gap-1 z-20">
                                                            {REACTION_EMOJIS.map(emoji => (
                                                                <button
                                                                    key={emoji}
                                                                    onClick={() => {
                                                                        toggleMessageReaction(msg.id, emoji);
                                                                        setIsReactionPickerOpen(null);
                                                                    }}
                                                                    className="hover:bg-slate-800 p-1 rounded transition-colors text-lg"
                                                                >
                                                                    {emoji}
                                                                </button>
                                                            ))}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    {/* Action Hover Menu */}
                                    <div className="opacity-0 group-hover:opacity-100 transition-opacity flex items-start gap-1 pt-1 self-start">
                                        <button className="p-1.5 hover:bg-slate-800 rounded text-slate-500 hover:text-white" title="Reply">
                                            <Reply size={14} />
                                        </button>
                                        <button 
                                            className="p-1.5 hover:bg-slate-800 rounded text-slate-500 hover:text-white hidden sm:block" 
                                            title="Add Reaction"
                                            onClick={() => setIsReactionPickerOpen(isReactionPickerOpen === msg.id ? null : msg.id)}
                                        >
                                            <Smile size={14} />
                                        </button>
                                        <button className="p-1.5 hover:bg-slate-800 rounded text-slate-500 hover:text-white" title="More">
                                            <MoreVertical size={14} />
                                        </button>
                                    </div>
                                </div>
                            );
                        })
                    )}
                    <div ref={messagesEndRef} />
                </div>

                {/* Input Area */}
                <div className="p-3 lg:p-4 bg-slate-950 border-t border-slate-800 sticky bottom-0 z-20">
                    <div className="flex gap-2 sm:gap-4 items-end bg-slate-900/50 p-2 rounded-xl border border-slate-800 focus-within:border-cyan-500/30 focus-within:bg-slate-900 transition-all">
                        <button 
                            onClick={() => fileInputRef.current?.click()}
                            className="p-2.5 text-slate-500 hover:text-cyan-500 hover:bg-slate-800 rounded-lg transition-colors"
                            title="Upload Image"
                        >
                            <ImageIcon size={20} />
                        </button>
                        <input 
                            type="file" 
                            ref={fileInputRef}
                            className="hidden" 
                            accept="image/*"
                            onChange={handleFileUpload}
                        />
                        
                        <div className="flex-1 py-2.5 min-w-0">
                            <input 
                                type="text"
                                value={inputValue}
                                onChange={(e) => setInputValue(e.target.value)}
                                onKeyDown={handleKeyDown}
                                placeholder={`Message #${activeChannel.name}`}
                                className="w-full bg-transparent border-none focus:outline-none text-sm text-white placeholder:text-slate-600"
                            />
                        </div>

                        <div className="flex items-center gap-1">
                            <button className="p-2.5 text-slate-500 hover:text-white hover:bg-slate-800 rounded-lg transition-colors hidden sm:block">
                                <Smile size={20} />
                            </button>
                            <button 
                                onClick={handleSendMessage}
                                disabled={!inputValue.trim()}
                                className={clsx(
                                    "p-2.5 rounded-lg transition-colors",
                                    inputValue.trim() 
                                        ? "bg-cyan-500 hover:bg-cyan-400 text-white shadow-lg shadow-cyan-900/20" 
                                        : "bg-slate-800 text-slate-600 cursor-not-allowed"
                                )}
                            >
                                <Send size={18} />
                            </button>
                        </div>
                    </div>
                    <div className="mt-2 text-center text-[10px] text-slate-600 font-mono hidden sm:block">
                        IntelEdge™ Ecosystem is encrypted. Messages are secure.
                    </div>
                </div>
            </div>
        </div>
    );
};
