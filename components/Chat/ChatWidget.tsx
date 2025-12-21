
import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Bot, User, Loader2, Minimize2, Sparkles, ChevronDown } from 'lucide-react';
import clsx from 'clsx';
import { useMarketStore } from '../../store/useMarketStore';
import { generateChatResponse } from '../../services/ai';

export const ChatWidget: React.FC = () => {
  const { isChatOpen, toggleChat, chatMessages, addChatMessage, isChatLoading, setChatLoading } = useMarketStore();
  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatMessages, isChatOpen]);

  const handleSend = async () => {
    if (!inputValue.trim() || isChatLoading) return;

    const userText = inputValue;
    setInputValue('');
    
    // Add User Message
    addChatMessage({
      id: Date.now().toString(),
      role: 'user',
      text: userText,
      timestamp: new Date()
    });

    setChatLoading(true);

    // Prepare History
    const history = chatMessages.map(msg => ({
      role: msg.role,
      parts: [{ text: msg.text }]
    }));

    // Call API
    const responseText = await generateChatResponse(history, userText);

    // Add Model Response
    addChatMessage({
      id: (Date.now() + 1).toString(),
      role: 'model',
      text: responseText || 'System Error.',
      timestamp: new Date()
    });

    setChatLoading(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // --- Rich Text Renderer ---
  const formatInlineStyles = (text: string): React.ReactNode[] => {
    // Split by bold markers (**text**)
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, index) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return (
          <strong key={index} className="text-cyan-400 font-bold bg-cyan-950/30 px-1 rounded-sm">
            {part.slice(2, -2)}
          </strong>
        );
      }
      return part;
    });
  };

  const renderMessageContent = (text: string) => {
    const lines = text.split('\n');
    const nodes: React.ReactNode[] = [];
    let tableBuffer: string[] = [];
    let inTable = false;

    const flushTable = () => {
      if (tableBuffer.length === 0) return;

      // Filter out the markdown separator line (e.g., |---|---|)
      const cleanRows = tableBuffer.filter(row => !row.match(/^\|?\s*[-:]+\s*\|/));
      
      if (cleanRows.length > 0) {
        // Extract headers from the first row
        const headers = cleanRows[0].split('|')
            .filter(c => c.trim().length > 0) // Remove empty start/end splits if | exists at ends
            .map(c => c.trim());

        // Extract body rows
        const bodyRows = cleanRows.slice(1).map(row => 
            row.split('|')
               .filter(c => c.trim().length > 0)
               .map(c => c.trim())
        );

        if (headers.length > 0) {
            nodes.push(
            <div key={`table-${nodes.length}`} className="my-4 overflow-hidden rounded-xl border border-slate-700/50 bg-slate-900/50 shadow-sm animate-scale-in">
                <div className="overflow-x-auto custom-scrollbar">
                <table className="w-full text-left text-[10px] lg:text-xs border-collapse">
                    <thead>
                    <tr className="bg-slate-900 border-b border-slate-800">
                        {headers.map((h, i) => (
                        <th key={i} className="px-4 py-3 font-bold text-slate-400 uppercase tracking-wider whitespace-nowrap">
                            {h}
                        </th>
                        ))}
                    </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/30">
                    {bodyRows.map((row, i) => (
                        <tr key={i} className="group hover:bg-slate-800/20 transition-colors">
                        {row.map((cell, j) => (
                            <td key={j} className="px-4 py-2.5 text-slate-300 whitespace-pre-wrap leading-relaxed border-r border-slate-800/10 last:border-0">
                                {formatInlineStyles(cell)}
                            </td>
                        ))}
                        </tr>
                    ))}
                    </tbody>
                </table>
                </div>
            </div>
            );
        }
      }
      tableBuffer = [];
      inTable = false;
    };

    lines.forEach((line, i) => {
      const trimmed = line.trim();
      
      // Simple heuristic for Markdown tables
      if (trimmed.startsWith('|')) {
        inTable = true;
        tableBuffer.push(trimmed);
      } else {
        if (inTable) {
          flushTable();
        }
        
        // Render Standard Lines
        if (trimmed === '') {
          nodes.push(<div key={i} className="h-3" />);
        } else {
            // Check for list items
            if (trimmed.startsWith('- ') || trimmed.startsWith('• ') || trimmed.startsWith('▫️') || trimmed.startsWith('▪️')) {
                nodes.push(
                    <div key={i} className="flex gap-2 mb-1.5 pl-1">
                        <span className="text-cyan-500/70 mt-0.5">•</span>
                        <div className="leading-relaxed">{formatInlineStyles(trimmed.replace(/^[-•▫️▪️]\s?/, ''))}</div>
                    </div>
                );
            } else if (trimmed.startsWith('###') || trimmed.startsWith('🔰')) {
                 nodes.push(
                    <h4 key={i} className="text-sm font-bold text-cyan-400 mt-4 mb-2 uppercase tracking-wide flex items-center gap-2">
                        {formatInlineStyles(trimmed.replace(/^###\s?/, ''))}
                    </h4>
                );
            } else {
                nodes.push(
                    <div key={i} className="min-h-[1.4em] mb-1">
                        {formatInlineStyles(line)}
                    </div>
                );
            }
        }
      }
    });

    if (inTable) flushTable();

    return nodes;
  };

  return (
    <>
      {/* Mobile Backdrop to focus attention */}
      {isChatOpen && (
        <div 
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-[2px] z-40 sm:hidden transition-opacity duration-300 animate-fade-in"
            onClick={toggleChat}
        />
      )}

      {/* Toggle Button - Hides when chat is open to prevent obstruction */}
      <button
        onClick={toggleChat}
        className={clsx(
            "fixed bottom-24 right-4 lg:bottom-8 lg:right-8 p-2.5 bg-gradient-to-br from-cyan-500 to-cyan-600 hover:from-cyan-400 hover:to-cyan-500 text-white rounded-full shadow-[0_4px_20px_rgba(48,213,200,0.4)] z-50 group transition-all duration-500 cubic-bezier(0.34, 1.56, 0.64, 1)",
            isChatOpen ? "translate-y-24 opacity-0 pointer-events-none" : "translate-y-0 opacity-100 hover:scale-110 active:scale-95"
        )}
        aria-label="Open IntelEdge Assistant"
      >
        <MessageSquare size={18} className="group-hover:rotate-12 transition-transform duration-300 fill-current" />
        <div className="absolute top-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-slate-950 animate-pulse"></div>
      </button>

      {/* Chat Window Container - Responsive Layout */}
      <div className={clsx(
        "fixed z-50 flex flex-col overflow-hidden bg-slate-950/95 backdrop-blur-2xl border-slate-800 shadow-2xl transition-all duration-500 cubic-bezier(0.19, 1, 0.22, 1)",
        // Mobile: Bottom Sheet
        "bottom-0 left-0 right-0 w-full h-[85dvh] rounded-t-3xl border-t border-x",
        // Desktop: Floating Card
        "sm:bottom-6 sm:right-6 sm:left-auto sm:w-[400px] sm:h-[650px] sm:rounded-2xl sm:border",
        // Animation State
        isChatOpen 
            ? "translate-y-0 opacity-100" 
            : "translate-y-[120%] opacity-0 pointer-events-none"
      )}>
        
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-800 bg-slate-900/50 backdrop-blur-md flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-900/20 to-slate-900 border border-slate-800 flex items-center justify-center text-cyan-500 shadow-inner">
                <Bot size={20} />
             </div>
             <div>
                <h3 className="text-sm font-bold text-white tracking-tight">IntelEdge™ AI</h3>
                <div className="flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]"></div>
                    <span className="text-[10px] text-slate-400 font-mono font-medium tracking-wide">SYSTEM ONLINE</span>
                </div>
             </div>
          </div>
          <div className="flex items-center gap-2">
             <button 
                onClick={toggleChat} 
                className="p-2 -mr-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-full transition-colors active:scale-90"
                aria-label="Close Chat"
             >
                <ChevronDown size={22} className="sm:hidden" />
                <X size={18} className="hidden sm:block" />
             </button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6 custom-scrollbar bg-gradient-to-b from-slate-950/0 to-slate-950/50">
           {chatMessages.map((msg, index) => (
             <div key={msg.id} className={clsx(
                 "flex gap-3 animate-slide-up-fade",
                 msg.role === 'user' ? "flex-row-reverse" : "flex-row"
             )} style={{ animationDelay: `${index * 50}ms` }}>
                <div className={clsx(
                  "w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border shadow-sm transition-colors",
                  msg.role === 'user' ? "bg-slate-800 border-slate-700 text-slate-400" : "bg-cyan-950/20 border-cyan-500/20 text-cyan-500"
                )}>
                   {msg.role === 'user' ? <User size={14} /> : <Sparkles size={14} />}
                </div>
                <div className={clsx(
                  "max-w-[85%] rounded-2xl p-4 text-xs lg:text-sm leading-relaxed shadow-sm transition-all",
                  msg.role === 'user' 
                    ? "bg-slate-800 text-slate-200 rounded-tr-sm border border-slate-700/50 shadow-[0_2px_10px_rgba(0,0,0,0.1)]" 
                    : "bg-slate-950/40 text-slate-300 rounded-tl-sm border border-slate-800 shadow-[inset_0_1px_0_rgba(255,255,255,0.03)]"
                )}>
                   {renderMessageContent(msg.text)}
                </div>
             </div>
           ))}
           {isChatLoading && (
             <div className="flex gap-3 animate-slide-up-fade">
                <div className="w-8 h-8 rounded-lg bg-cyan-950/20 border border-cyan-500/20 text-cyan-500 flex items-center justify-center shrink-0">
                   <Sparkles size={14} />
                </div>
                <div className="bg-slate-950/40 border border-slate-800 rounded-xl rounded-tl-sm p-4 flex items-center gap-3 shadow-sm">
                   <Loader2 size={16} className="animate-spin text-cyan-500" />
                   <span className="text-xs text-cyan-500 font-mono animate-pulse tracking-wide">PROCESSING...</span>
                </div>
             </div>
           )}
           <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="p-4 border-t border-slate-800 bg-slate-900/40 backdrop-blur-md pb-8 sm:pb-4">
           <div className="relative group">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask about structure, levels, or macro bias..."
                className="w-full bg-slate-950/50 border border-slate-800 rounded-2xl py-4 pl-5 pr-14 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-500/30 focus:bg-slate-900 transition-all shadow-inner"
              />
              <button 
                onClick={handleSend}
                disabled={isChatLoading || !inputValue.trim()}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-2.5 bg-cyan-500 hover:bg-cyan-400 disabled:bg-slate-800 disabled:text-slate-600 text-white rounded-xl transition-all shadow-lg shadow-cyan-900/20 active:scale-95 hover:shadow-cyan-500/30"
              >
                 <Send size={18} />
              </button>
           </div>
        </div>
      </div>
    </>
  );
};
