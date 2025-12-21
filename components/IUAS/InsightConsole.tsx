
import React, { useState, useEffect, useRef } from 'react';
import { Activity, Loader2, Terminal, Download, Edit, Check, History, ChevronDown, Copy, FileText, Lock, Save, X } from 'lucide-react';
import { useMarketStore } from '../../store/useMarketStore';
import clsx from 'clsx';

export const InsightConsole: React.FC = () => {
  const { analysisResult, isAnalyzing, analysisHistory, user, setAnalysisResult } = useMarketStore();
  const [isGeneratingCard, setIsGeneratingCard] = useState(false);
  const [localContent, setLocalContent] = useState('');
  const [showHistory, setShowHistory] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const historyRef = useRef<HTMLDivElement>(null);
  
  const currentTimestamp = new Date().toISOString();
  
  // TIER PERMISSIONS
  const isFree = user?.tier === 'STANDARD';
  const isPlus = user?.tier === 'INSTITUTIONAL'; // Only Plus gets Export/PDF
  const isAdmin = user?.tier === 'ADMIN'; // Only Admin gets Edit
  
  // Logic: 
  // Free: No Copy, No Export.
  // Essential (Pro): Can Copy, No Export.
  // Plus (Institutional): Can Copy, Can Export.
  // Admin: Can Edit, Copy, Export.

  const canCopy = !isFree; 
  const canExport = isPlus || isAdmin;
  const canEdit = isAdmin;

  // Sync store result with local state
  useEffect(() => {
    if (analysisResult) {
      setLocalContent(analysisResult);
    }
  }, [analysisResult]);

  // Click outside to close history
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (historyRef.current && !historyRef.current.contains(event.target as Node)) {
        setShowHistory(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleRestoreHistory = (content: string) => {
    setLocalContent(content);
    setAnalysisResult(content); // Sync global state
    setShowHistory(false);
  };

  const handleCopy = async () => {
    if (!canCopy || !localContent) return;
    try {
      await navigator.clipboard.writeText(localContent);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const handleEditToggle = () => {
      if (!canEdit) return;
      setIsEditing(!isEditing);
  };

  const handleSaveEdit = () => {
      setAnalysisResult(localContent);
      setIsEditing(false);
  };

  const handleCancelEdit = () => {
      setLocalContent(analysisResult || '');
      setIsEditing(false);
  };

  // Helper to extract data from the structured text
  const extractData = (text: string) => {
    const getMatch = (regex: RegExp) => {
      const match = text.match(regex);
      // Clean up markdown bullets, asterisks, or extra whitespace
      // Fixed: Use 'u' flag for unicode code points. 
      // Ranges cover: 🔰(1F530)-🔹(1F539), 🟡(1F7E1)-🟢(1F7E2), 💧(1F4A7), ⚡(26A1), ⚠️(26A0), 🎯(1F3AF)
      return match ? match[1].replace(/^[\s\*\-\u2022\u25E6\u25AA\u25AB\u25CF\u25CB\u25A0\u25A1\u{1F530}-\u{1F53D}\u{1F7E0}-\u{1F7E4}\u{1F4A7}\u{26A0}-\u{26F9}\u{1F3AF}]+/u, '').trim() : null;
    };

    // Helper to extract ONLY numbers/prices from a string
    const getPriceOnly = (regex: RegExp) => {
        const raw = getMatch(regex);
        if (!raw || raw === 'N/A') return 'N/A';
        // Match numbers, decimals, and occasional ranges (e.g. 1.05 - 1.06)
        const priceMatch = raw.match(/[\d\.,\s\-]+/); 
        return priceMatch ? priceMatch[0].trim() : raw;
    };

    // Parse Models - Strictly look for RPE, MBE, STE
    const modelLine = getMatch(/Entry Model:\s*(.*)/i) || getMatch(/Tactical Execution.*(RPE|MBE|STE)/i) || '';
    const knownModels = ['RPE', 'MBE', 'STE'];
    const foundModels = knownModels.filter(m => modelLine.includes(m));
    // If found, join with slash. If not, fallback to first word or SETUP
    const modelDisplay = foundModels.length > 0 ? foundModels.join(' / ') : (modelLine.split(' ')[0] || 'SETUP');

    // Parse Targets (TP1 and TP2)
    const tp1 = getPriceOnly(/TP1:\s*(.*)/i);
    const tp2 = getPriceOnly(/TP2:\s*(.*)/i);
    let targets = '';
    if (tp1 !== 'N/A') targets += tp1;
    if (tp2 !== 'N/A') targets += (targets ? ' / ' : '') + tp2;
    if (!targets) targets = getPriceOnly(/Target.*:\s*(.*)/i); // Fallback to generic target

    // Parse RR
    const rr = getMatch(/Risk-to-Reward.*:\s*(.*)/i) || getMatch(/RR:\s*(.*)/i) || 'N/A';

    return {
      asset: getMatch(/Asset:\s*(.*?)(?:\s*\||$)/i) || 'Unknown Asset',
      timeframe: getMatch(/Timeframe:\s*(.*?)(?:\s*\||$)/i) || 'H4',
      sequence: getMatch(/Current Sequence:\s*(.*)/i) || getMatch(/Market Sequence:\s*(.*)/i) || 'N/A',
      executionModel: modelDisplay,
      entry: getPriceOnly(/Execution Zone:\s*(.*)/i) || getPriceOnly(/Entry Zone:\s*(.*)/i),
      invalidation: getPriceOnly(/Invalidation.*:\s*(.*)/i),
      target: targets || 'N/A',
      rr: rr,
      bias: getMatch(/Primary Bias:\s*(.*)/i) || (text.includes('Ascend') ? 'BULLISH' : text.includes('Descend') ? 'BEARISH' : 'NEUTRAL')
    };
  };

  const handleDownloadCard = () => {
    if (!canExport || !localContent) return;
    setIsGeneratingCard(true);

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // 1. Setup Canvas (1200x675)
    canvas.width = 1200;
    canvas.height = 675;

    const data = extractData(localContent);
    const dateStr = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    const timeStr = new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' });

    // 2. Background
    const gradient = ctx.createLinearGradient(0, 0, 1200, 675);
    gradient.addColorStop(0, '#020617'); // Slate 950
    gradient.addColorStop(1, '#0f172a'); // Slate 900
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 1200, 675);

    // Helper for Chevron Logo Path
    const drawLogo = (context: CanvasRenderingContext2D) => {
        context.beginPath();
        context.moveTo(9, 6);
        context.lineTo(15, 12);
        context.lineTo(9, 18);
        context.stroke();
    };

    // Watermark (Centered Logo)
    ctx.save();
    ctx.translate(600, 337.5); // Center of canvas
    ctx.scale(25, 25); // Large scale
    ctx.strokeStyle = 'rgba(48, 213, 200, 0.03)'; // Very faint cyan (3% opacity)
    ctx.lineWidth = 4; // Bold thickness relative to scale
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    
    ctx.translate(-12, -12); // Offset to center the 24x24 icon coordinate system
    drawLogo(ctx);
    ctx.restore();

    // 3. Branding (Top Left Logo)
    ctx.save();
    ctx.translate(60, 60);
    
    // Draw Logo
    ctx.strokeStyle = '#30D5C8'; // Cyan 500
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    
    // Scale logo up slightly as standard SVG is 24x24
    ctx.scale(1.8, 1.8); 
    drawLogo(ctx);
    
    ctx.restore();

    // Logo Text - Joined "IntelEdge"
    ctx.save();
    ctx.translate(60, 60); // Reset origin near logo
    ctx.font = 'bold 28px Inter, sans-serif';
    
    ctx.fillStyle = '#94a3b8'; // Slate 400 (Intel)
    ctx.fillText('Intel', 50, 26); 
    
    const intelWidth = ctx.measureText('Intel').width;
    
    ctx.fillStyle = '#30D5C8'; // Cyan 500 (Edge)
    ctx.fillText('Edge', 50 + intelWidth, 26); // Joined

    const edgeWidth = ctx.measureText('Edge').width;
    
    ctx.font = 'bold 10px JetBrains Mono, monospace';
    ctx.fillStyle = '#64748b';
    // Position v3 tag after IntelEdge
    ctx.fillText('PROTOCOL v3', 50 + intelWidth + edgeWidth + 10, 16);
    ctx.restore();

    // Date/Time
    ctx.textAlign = 'right';
    ctx.font = 'bold 14px JetBrains Mono, monospace';
    ctx.fillStyle = '#475569';
    ctx.fillText(`${dateStr} • ${timeStr} UTC`, 1140, 70);

    // 4. Asset Info (Left Side)
    ctx.textAlign = 'left';
    ctx.font = 'bold 12px JetBrains Mono, monospace';
    ctx.fillStyle = '#30D5C8';
    ctx.fillText('TARGET ASSET', 60, 160);

    // Asset Name - Joined format (e.g., EURUSD)
    // Remove slash, dash, spaces
    const assetName = (data.asset || 'UNKNOWN').replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
    
    let nameSize = 64;
    if (assetName.length > 6) nameSize = 48;
    if (assetName.length > 10) nameSize = 36;

    ctx.font = `bold ${nameSize}px Inter, sans-serif`;
    ctx.fillStyle = '#f8fafc';
    ctx.fillText(assetName, 55, 160 + nameSize);
    
    // Timeframe Badge
    const tfY = 160 + nameSize + 20;
    const tfText = data.timeframe || 'H4';
    ctx.font = 'bold 16px JetBrains Mono, monospace';
    const tfWidth = ctx.measureText(tfText).width + 40;

    ctx.fillStyle = 'rgba(30, 41, 59, 0.8)';
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1;
    ctx.beginPath();
    // Use array for radii: [tl, tr, br, bl]
    ctx.roundRect(60, tfY, tfWidth, 34, [8, 8, 8, 8]);
    ctx.fill();
    ctx.stroke();
    
    ctx.fillStyle = '#94a3b8';
    ctx.textAlign = 'center';
    ctx.fillText(tfText, 60 + (tfWidth/2), tfY + 23);

    // Market Sequence Summary
    ctx.textAlign = 'left';
    ctx.font = 'bold 12px JetBrains Mono, monospace';
    ctx.fillStyle = '#64748b';
    ctx.fillText('MARKET SEQUENCE', 60, 320);
    
    // Summarize Sequence
    let seqSummary = data.sequence || 'N/A';
    if (seqSummary.toLowerCase().includes('ascend')) seqSummary = "ASCEND (BULLISH)";
    else if (seqSummary.toLowerCase().includes('descend')) seqSummary = "DESCEND (BEARISH)";
    else if (seqSummary.toLowerCase().includes('compression')) seqSummary = "COMPRESSION (NEUTRAL)";
    
    // Truncate if still long
    if (seqSummary.length > 30) seqSummary = seqSummary.substring(0, 27) + '...';

    const isBullish = (data.bias || '').toUpperCase().includes('BULL');
    const isBearish = (data.bias || '').toUpperCase().includes('BEAR');
    
    // Determine Bias Color
    const biasColor = isBullish ? '#10b981' : (isBearish ? '#ef4444' : '#fbbf24'); // Emerald / Red / Amber
    const biasColorBg = isBullish ? 'rgba(16, 185, 129, 0.3)' : (isBearish ? 'rgba(239, 68, 68, 0.3)' : 'rgba(251, 191, 36, 0.3)');

    ctx.font = '500 20px Inter, sans-serif';
    ctx.fillStyle = biasColor;
    ctx.fillText(seqSummary, 60, 350);

    // Bias Label
    ctx.fillStyle = isBullish ? 'rgba(16, 185, 129, 0.1)' : (isBearish ? 'rgba(239, 68, 68, 0.1)' : 'rgba(251, 191, 36, 0.1)');
    ctx.strokeStyle = biasColorBg;
    ctx.beginPath();
    ctx.roundRect(60, 380, 140, 32, [6, 6, 6, 6]);
    ctx.fill();
    ctx.stroke();

    ctx.font = 'bold 12px JetBrains Mono, monospace';
    ctx.fillStyle = biasColor;
    ctx.textAlign = 'center';
    ctx.fillText((data.bias || 'NEUTRAL').toUpperCase(), 130, 400);

    // 5. Tactical Execution Card (Right Side)
    // Increased height to fit 4 rows comfortably
    const cardX = 650;
    const cardY = 120;
    const cardW = 480;
    const cardH = 440; 

    // Card Background
    ctx.fillStyle = 'rgba(2, 6, 23, 0.9)';
    ctx.strokeStyle = biasColorBg; // Use Bias Color for Border
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(cardX, cardY, cardW, cardH, [16, 16, 16, 16]);
    ctx.fill();
    ctx.stroke();

    // Header Strip
    ctx.fillStyle = isBullish ? 'rgba(16, 185, 129, 0.08)' : (isBearish ? 'rgba(239, 68, 68, 0.08)' : 'rgba(251, 191, 36, 0.08)');
    ctx.beginPath();
    ctx.roundRect(cardX + 1, cardY + 1, cardW - 2, 50, [16, 16, 0, 0]);
    ctx.fill();

    // Model Label
    ctx.textAlign = 'left';
    ctx.font = 'bold 14px JetBrains Mono, monospace';
    ctx.fillStyle = biasColor;
    ctx.fillText('EXECUTION MODEL', cardX + 24, cardY + 30);
    
    // Model Code formatting: handle multiple with /
    let modelCode = data.executionModel || 'SETUP';
    if (modelCode.length > 25) modelCode = modelCode.substring(0, 22) + '..';
    
    ctx.textAlign = 'right';
    ctx.font = '900 20px Inter, sans-serif';
    ctx.fillStyle = '#f1f5f9';
    ctx.fillText(modelCode, cardX + cardW - 24, cardY + 32);

    // Helper to draw summarized data rows with auto-scaling text
    const drawRow = (label: string, value: string, y: number, color: string) => {
        ctx.textAlign = 'left';
        ctx.font = 'bold 10px JetBrains Mono, monospace';
        ctx.fillStyle = '#64748b';
        ctx.fillText(label, cardX + 24, y);
        
        // Font scaling for values
        let valSize = 24; 
        ctx.font = `bold ${valSize}px JetBrains Mono, monospace`;
        const maxW = cardW - 48;
        let textW = ctx.measureText(value).width;

        // Scale down if too wide
        while (textW > maxW && valSize > 12) {
            valSize -= 1;
            ctx.font = `bold ${valSize}px JetBrains Mono, monospace`;
            textW = ctx.measureText(value).width;
        }
        
        ctx.fillStyle = color;
        ctx.fillText(value, cardX + 24, y + 28);
    };

    // Row positions (Adjusted for 4 rows within taller card)
    const rowSpacing = 85; 
    const startY = cardY + 95;

    drawRow('ENTRY ZONE', data.entry || 'N/A', startY, '#30D5C8');
    drawRow('INVALIDATION (STOP)', data.invalidation || 'N/A', startY + rowSpacing, '#ef4444');
    drawRow('TARGETS (TP1 / TP2)', data.target || 'N/A', startY + (rowSpacing * 2), '#10b981');
    drawRow('RISK-TO-REWARD (RR)', data.rr || 'N/A', startY + (rowSpacing * 3), '#fbbf24');

    // 6. Footer
    ctx.textAlign = 'left';
    ctx.fillStyle = '#334155';
    ctx.font = 'bold 12px JetBrains Mono, monospace';
    ctx.fillText('GENERATED BY IntelEdge™ AI', 60, 615);

    // ID
    ctx.textAlign = 'right';
    ctx.fillText(`ID: ${Math.random().toString(36).substring(2, 10).toUpperCase()}`, 1140, 615);

    // 7. Export
    setTimeout(() => {
        const dataUrl = canvas.toDataURL('image/png');
        const link = document.createElement('a');
        link.download = `IntelEdge_${assetName}_Setup.png`;
        link.href = dataUrl;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setIsGeneratingCard(false);
    }, 500);
  };

  const handleExportPDF = () => {
    if (!canExport || !localContent) return;
    
    const data = extractData(localContent);
    const dateStr = new Date().toLocaleString();
    
    // Convert content to HTML for PDF
    const lines = localContent.split('\n');
    let htmlBody = '';
    let inTable = false;
    
    lines.forEach(line => {
        const trimmed = line.trim();
        
        // Table handling
        if (trimmed.startsWith('|')) {
            if (!inTable) {
                htmlBody += '<div class="my-6 border border-slate-200 rounded-lg overflow-hidden"><table class="w-full text-left text-sm">';
                // Header row
                const headers = trimmed.split('|').filter(c => c.trim()).map(c => c.trim());
                htmlBody += '<thead class="bg-slate-50 border-b border-slate-200"><tr>';
                headers.forEach(h => htmlBody += `<th class="px-4 py-2 font-bold text-slate-600">${h}</th>`);
                htmlBody += '</tr></thead><tbody>';
                inTable = true;
            } else {
                // Data row (skip separator)
                if (!trimmed.match(/^[\s\|]*[\-:]+[\s\|\-:]*$/)) {
                    const cells = trimmed.split('|').filter(c => c.trim()).map(c => c.trim());
                    htmlBody += '<tr class="border-b border-slate-100 last:border-0">';
                    cells.forEach(c => htmlBody += `<td class="px-4 py-2 text-slate-700">${c}</td>`);
                    htmlBody += '</tr>';
                }
            }
        } else {
            if (inTable) {
                htmlBody += '</tbody></table></div>';
                inTable = false;
            }
            
            // Text formatting
            if (trimmed.match(/^[\d\W]+\.\s/) || trimmed.startsWith('🔰')) {
                // Section Header
                htmlBody += `
                    <div class="mt-8 mb-4 border-b border-cyan-100 pb-2 flex items-center gap-2">
                        <div class="w-1.5 h-5 bg-cyan-500 rounded-sm"></div>
                        <h3 class="text-lg font-bold text-slate-800 uppercase tracking-widest">${trimmed}</h3>
                    </div>
                `;
            } else if (trimmed === '') {
                htmlBody += '<div class="h-2"></div>';
            } else if (['▫️','▪️','- ','🔹','🎯','⚠️','⚡','💧'].some(icon => trimmed.startsWith(icon))) {
                // List item
                const splitIndex = trimmed.indexOf(' ');
                const icon = splitIndex > -1 ? trimmed.substring(0, splitIndex) : '•';
                const text = splitIndex > -1 ? trimmed.substring(splitIndex + 1) : trimmed;
                
                const processedText = text.replace(/\*\*(.*?)\*\*/g, '<strong class="text-slate-900">$1</strong>');

                htmlBody += `
                    <div class="flex gap-3 mb-2 pl-2 text-sm text-slate-600">
                        <span class="shrink-0 text-cyan-600 font-bold">${icon}</span>
                        <span class="leading-relaxed">${processedText}</span>
                    </div>
                `;
            } else {
                // Paragraph
                const processedText = trimmed.replace(/\*\*(.*?)\*\*/g, '<strong class="text-slate-900">$1</strong>');
                htmlBody += `<p class="mb-2 text-sm text-slate-600 leading-relaxed">${processedText}</p>`;
            }
        }
    });
    
    if (inTable) htmlBody += '</tbody></table></div>';

    // Construct full HTML
    const fullHtml = `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <title>IntelEdge Analysis - ${data.asset}</title>
        <script src="https://cdn.tailwindcss.com"></script>
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;800&family=JetBrains+Mono:wght@500&display=swap" rel="stylesheet">
        <style>
            @page { size: A4; margin: 20mm; }
            body { font-family: 'Inter', sans-serif; -webkit-print-color-adjust: exact; print-color-adjust: exact; background: white; }
            .mono { font-family: 'JetBrains Mono', monospace; }
        </style>
      </head>
      <body>
        <div class="max-w-[210mm] mx-auto bg-white">
            
            <!-- HEADER -->
            <div class="flex justify-between items-start border-b-2 border-slate-900 pb-6 mb-8">
                <div>
                    <div class="flex items-center gap-2 mb-1">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" class="text-cyan-600">
                            <path d="M9 5L16 12L9 19" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
                        </svg>
                        <div class="flex items-baseline leading-none">
                            <span class="text-2xl font-bold text-slate-400 tracking-tight">Intel</span>
                            <span class="text-2xl font-bold text-cyan-600 tracking-tight">Edge</span>
                        </div>
                    </div>
                    <div class="text-[10px] text-slate-500 font-bold uppercase tracking-widest pl-1">Protocol v3.1 Institutional Engine</div>
                </div>
                <div class="text-right">
                    <h1 class="text-3xl font-bold text-slate-900 tracking-tight">${data.asset.toUpperCase()}</h1>
                    <div class="flex items-center justify-end gap-3 mt-1">
                        <span class="px-2 py-0.5 bg-slate-100 rounded text-xs font-bold text-slate-600 border border-slate-200 uppercase">${data.timeframe}</span>
                        <span class="px-2 py-0.5 bg-${data.bias.includes('BULL') ? 'emerald' : data.bias.includes('BEAR') ? 'red' : 'amber'}-50 rounded text-xs font-bold text-${data.bias.includes('BULL') ? 'emerald' : data.bias.includes('BEAR') ? 'red' : 'amber'}-600 border border-${data.bias.includes('BULL') ? 'emerald' : data.bias.includes('BEAR') ? 'red' : 'amber'}-200 uppercase">${data.bias}</span>
                    </div>
                    <div class="text-[10px] text-slate-400 mt-2 font-mono">${dateStr}</div>
                </div>
            </div>

            <!-- KEY METRICS ROW -->
            <div class="grid grid-cols-4 gap-4 mb-8">
                <div class="p-3 bg-slate-50 border border-slate-100 rounded-lg">
                    <div class="text-[10px] text-slate-500 uppercase font-bold">Sequence</div>
                    <div class="text-sm font-bold text-slate-900">${data.sequence}</div>
                </div>
                <div class="p-3 bg-slate-50 border border-slate-100 rounded-lg">
                    <div class="text-[10px] text-slate-500 uppercase font-bold">Entry</div>
                    <div class="text-sm font-bold text-cyan-600 mono">${data.entry || 'N/A'}</div>
                </div>
                <div class="p-3 bg-slate-50 border border-slate-100 rounded-lg">
                    <div class="text-[10px] text-slate-500 uppercase font-bold">Invalidation</div>
                    <div class="text-sm font-bold text-red-600 mono">${data.invalidation || 'N/A'}</div>
                </div>
                <div class="p-3 bg-slate-50 border border-slate-100 rounded-lg">
                    <div class="text-[10px] text-slate-500 uppercase font-bold">Target</div>
                    <div class="text-sm font-bold text-emerald-600 mono">${data.target || 'N/A'}</div>
                </div>
            </div>

            <!-- CONTENT BODY -->
            <div class="prose prose-sm max-w-none text-slate-800">
                ${htmlBody}
            </div>

            <!-- FOOTER -->
            <div class="mt-12 pt-6 border-t border-slate-200 flex justify-between items-center text-[10px] text-slate-400">
                <div class="font-mono">ID: ${Math.random().toString(36).substring(2, 10).toUpperCase()}</div>
                <div>
                    CONFIDENTIAL ANALYSIS • GENERATED BY INTELEDGE AI
                </div>
            </div>

        </div>
        <script>
            window.onload = () => {
                setTimeout(() => {
                    window.print();
                }, 500);
            };
        </script>
      </body>
      </html>
    `;

    const printWindow = window.open('', '_blank');
    if (printWindow) {
        printWindow.document.write(fullHtml);
        printWindow.document.close();
    }
  };

  // --- NEW: Advanced Formatting Renderer ---
  const renderFormattedContent = (content: string) => {
    const lines = content.split('\n');
    const elements: React.ReactNode[] = [];
    let tableBuffer: string[] = [];
    let inTable = false;
    let isLockedSection = false;

    const flushTable = (key: number) => {
      if (tableBuffer.length === 0) return;
      
      // Filter out the separator row (contains only - | : and whitespace)
      const dataRows = tableBuffer.filter(row => !row.match(/^[\s\|]*[\-:]+[\s\|\-:]*$/));
      
      if (dataRows.length === 0) {
        tableBuffer = [];
        inTable = false;
        return;
      }

      // Safe extract cells
      const extractCells = (row: string) => {
          const cleanRow = row.replace(/^\|/, '').replace(/\|$/, '');
          return cleanRow.split('|').map(c => c.trim());
      };

      const headers = extractCells(dataRows[0]);
      const rows = dataRows.slice(1).map(extractCells);

      elements.push(
        <div key={`table-${key}`} className="overflow-hidden overflow-x-auto my-6 border border-slate-800 rounded-xl shadow-lg bg-slate-900/20">
            <table className="w-full text-left border-collapse min-w-[600px]">
                <thead>
                    <tr className="bg-slate-900 border-b border-slate-800">
                        {headers.map((h, i) => (
                            <th key={i} className="px-5 py-3.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider whitespace-nowrap bg-slate-900/80">
                                {h}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/30">
                    {rows.map((row, rI) => (
                        <tr key={rI} className="hover:bg-slate-800/30 transition-colors group">
                            {row.map((cell, cI) => (
                                <td key={cI} className="px-5 py-3 text-xs font-mono text-slate-300 border-r border-slate-800/10 last:border-0 group-hover:text-slate-200 whitespace-pre-wrap">
                                    {cell}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
      );
      tableBuffer = [];
      inTable = false;
    };

    lines.forEach((line, index) => {
        const trimmed = line.trim();
        
        // Detect Section Headers
        if (trimmed.match(/^[\d\W]+\.\s/) || trimmed.startsWith('🔰')) {
            const isTactical = trimmed.includes('Tactical Trade Setup') || trimmed.includes('Execution Simulation');
            const isIUAS = trimmed.includes('IUAS Table') || trimmed.includes('Alignment');
            
            // If previous section was locked, we are now out of it (unless this one is also locked)
            isLockedSection = false;

            // Restrict Tactical/IUAS details for Free (Standard) AND Essential (Pro)
            // Plus and Admin see everything.
            if ((isFree || (!isPlus && !isAdmin)) && (isTactical || isIUAS)) {
                isLockedSection = true;
                
                // Render Locked Header + Placeholder
                elements.push(
                    <div key={index} className="mt-8 mb-6">
                        <h3 className="text-sm font-bold text-slate-600 mt-2 mb-3 uppercase tracking-widest flex items-center gap-2 border-b border-slate-800 pb-2">
                            <Lock size={14} />
                            {trimmed}
                        </h3>
                        <div className="p-6 rounded-xl border border-slate-800 bg-slate-900/30 flex flex-col items-center justify-center text-center gap-2">
                            <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-slate-500 mb-1">
                                <Lock size={20} />
                            </div>
                            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Premium Intelligence</span>
                            <p className="text-[10px] text-slate-600 max-w-xs">
                                Upgrade to Plus (Institutional) to unlock tactical entry models, invalidation levels, and IUAS scoring.
                            </p>
                        </div>
                    </div>
                );
                return; // Skip processing the actual line text for this header
            }
        }

        if (isLockedSection) return; // Skip content in locked sections

        // Heuristic for table line: starts with | 
        if (trimmed.startsWith('|')) {
            inTable = true;
            tableBuffer.push(trimmed);
        } else {
            if (inTable) {
                flushTable(index);
            }
            
            // Format various text elements (Standard Processing)
            if (trimmed.match(/^[\d\W]+\.\s/) || trimmed.startsWith('🔰')) {
                // Section Header (e.g. 1. Market Structure or 🔰 1. ...)
                elements.push(
                    <h3 key={index} className="text-sm font-bold text-cyan-400 mt-8 mb-3 uppercase tracking-widest flex items-center gap-2 border-b border-cyan-900/30 pb-2">
                        <span className="w-1.5 h-4 bg-cyan-500 rounded-sm"></span>
                        {trimmed}
                    </h3>
                );
            } else if (trimmed.startsWith('Asset:') || trimmed.startsWith('Date:') || trimmed.startsWith('Status:')) {
                // Metadata lines
                elements.push(
                    <div key={index} className="text-xs font-mono text-slate-400 mb-1 pl-3 border-l border-slate-700">
                        {trimmed}
                    </div>
                );
            } else if (['▫️','▪️','- ','🔹','🎯','⚠️','👤','📝','🌍','🟢','🔴','🟡','⚡','💧'].some(icon => trimmed.startsWith(icon))) {
                // List items
                const splitIndex = trimmed.indexOf(' ');
                const icon = splitIndex > -1 ? trimmed.substring(0, splitIndex) : '•';
                const text = splitIndex > -1 ? trimmed.substring(splitIndex + 1) : trimmed;
                
                elements.push(
                    <div key={index} className="flex gap-3 mb-2 text-xs lg:text-sm text-slate-300 pl-1 group hover:bg-slate-900/20 p-1 rounded">
                         <span className="shrink-0 text-slate-500 w-4 text-center">{icon.replace('-', '•')}</span>
                         <span className="leading-relaxed">{text}</span>
                    </div>
                );
            } else if (trimmed === '') {
                // Spacer
                elements.push(<div key={index} className="h-2"></div>);
            } else {
                // Standard paragraph
                elements.push(<p key={index} className="text-xs lg:text-sm text-slate-400 leading-relaxed font-mono mb-1">{line}</p>);
            }
        }
    });

    if (inTable) flushTable(lines.length);

    return elements;
  };

  return (
    <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden shadow-sm h-full flex flex-col font-mono relative">
      {/* Glossy Header */}
      <div className="px-6 py-4 flex items-center justify-between bg-slate-950 z-20">
        <div className="flex items-center gap-3">
            <div className="p-1.5 bg-slate-900 border border-slate-800 rounded text-cyan-500">
                <Terminal size={14} />
            </div>
            <h2 className="text-xs font-bold text-slate-200 tracking-widest uppercase">Output Log</h2>
        </div>
        <div className="flex items-center gap-4">
             {/* History Dropdown */}
             <div className="relative" ref={historyRef}>
                <button 
                    onClick={() => setShowHistory(!showHistory)}
                    className={clsx(
                        "flex items-center gap-2 px-3 py-1.5 rounded text-[10px] font-bold uppercase tracking-wider transition-all border",
                        showHistory 
                            ? "bg-slate-800 border-slate-600 text-white" 
                            : "bg-slate-900 border-slate-800 text-slate-500 hover:text-slate-300 hover:border-slate-700"
                    )}
                    title="History"
                >
                    <History size={12} />
                    <span className="hidden sm:inline">Recent (5)</span>
                    <ChevronDown size={10} className={clsx("transition-transform", showHistory && "rotate-180")} />
                </button>

                {showHistory && (
                    <div className="absolute top-full right-0 mt-2 w-64 bg-slate-950 border border-slate-800 rounded-xl shadow-2xl overflow-hidden z-50">
                        <div className="px-3 py-2 bg-slate-900/50 border-b border-slate-800 text-[9px] font-bold text-slate-500 uppercase tracking-widest">
                            Analysis History
                        </div>
                        {analysisHistory.length === 0 ? (
                            <div className="p-4 text-center text-xs text-slate-600 italic">No stored reports</div>
                        ) : (
                            <div className="max-h-64 overflow-y-auto custom-scrollbar">
                                {analysisHistory.map((item) => (
                                    <button 
                                        key={item.id}
                                        onClick={() => handleRestoreHistory(item.content)}
                                        className="w-full text-left p-3 hover:bg-slate-900 transition-colors border-b border-slate-800/50 last:border-0 group"
                                    >
                                        <div className="flex justify-between items-center mb-1">
                                            <span className="text-xs font-bold text-slate-300 group-hover:text-cyan-400 truncate max-w-[120px]">{item.asset}</span>
                                            <span className="text-[9px] text-slate-600 font-mono">
                                                {new Date(item.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                            </span>
                                        </div>
                                        <div className="text-[9px] text-slate-500 truncate opacity-60">ID: {item.id.substring(item.id.length - 8)}</div>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                )}
             </div>

             {/* Admin Edit Button */}
             {localContent && canEdit && (
                 <button 
                    onClick={handleEditToggle}
                    className={clsx(
                        "flex items-center gap-2 px-3 py-1.5 rounded text-[10px] font-bold uppercase tracking-wider transition-all border",
                        isEditing
                            ? "bg-red-900/20 border-red-500/30 text-red-500"
                            : "bg-slate-800 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700"
                    )}
                    title="Admin Edit Mode"
                 >
                    <Edit size={12} />
                    <span className="hidden sm:inline">Edit Log</span>
                 </button>
             )}

             {/* Copy Button */}
             {localContent && !isEditing && (
                 <button 
                    onClick={handleCopy}
                    disabled={!canCopy}
                    className={clsx(
                        "flex items-center gap-2 px-3 py-1.5 rounded text-[10px] font-bold uppercase tracking-wider transition-all border",
                        !canCopy 
                            ? "bg-slate-900 border-slate-800 text-slate-600 cursor-not-allowed"
                            : isCopied 
                                ? "bg-emerald-900/20 border-emerald-500/30 text-emerald-500" 
                                : "bg-slate-800 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700"
                    )}
                    title={!canCopy ? "Copy Locked" : "Copy to Clipboard"}
                 >
                    {!canCopy ? <Lock size={12} /> : isCopied ? <Check size={12} /> : <Copy size={12} />}
                    <span className="hidden sm:inline">{isCopied ? 'Copied' : 'Copy'}</span>
                 </button>
             )}

             {/* PDF Button */}
             {localContent && !isEditing && (
                 <button 
                    onClick={handleExportPDF}
                    disabled={!canExport}
                    className={clsx(
                        "flex items-center gap-2 px-3 py-1.5 rounded text-[10px] font-bold uppercase tracking-wider transition-all border",
                        !canExport 
                            ? "bg-slate-900 border-slate-800 text-slate-600 cursor-not-allowed"
                            : "bg-slate-800 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700"
                    )}
                    title={!canExport ? "PDF Export Locked" : "Download Report PDF"}
                 >
                    {!canExport ? <Lock size={12} /> : <FileText size={12} />}
                    <span className="hidden sm:inline">PDF</span>
                 </button>
             )}

             {/* Download Card Button */}
             {localContent && !isEditing && (
                 <button 
                    onClick={handleDownloadCard}
                    disabled={isGeneratingCard || !canExport}
                    className={clsx(
                        "flex items-center gap-2 px-3 py-1.5 rounded text-[10px] font-bold uppercase tracking-wider transition-all border",
                        !canExport 
                            ? "bg-slate-900 border-slate-800 text-slate-600 cursor-not-allowed"
                            : "bg-cyan-900/20 hover:bg-cyan-900/40 border-cyan-500/30 hover:border-cyan-500/50 text-cyan-500"
                    )}
                 >
                    {isGeneratingCard ? <Loader2 size={12} className="animate-spin" /> : !canExport ? <Lock size={12} /> : <Download size={12} />}
                    <span className="hidden sm:inline">{isGeneratingCard ? 'Rendering...' : 'Export Card'}</span>
                 </button>
             )}

             <div className="h-4 w-px bg-slate-800"></div>
             
             <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5">
                    <div className={`w-1.5 h-1.5 rounded-full ${isAnalyzing ? 'bg-orange-500 animate-ping' : 'bg-emerald-500'}`}></div>
                    <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider">{isAnalyzing ? 'BUSY' : 'IDLE'}</span>
                </div>
                <div className="hidden lg:block text-[10px] text-slate-600 font-bold tracking-widest font-mono">
                    {currentTimestamp}
                </div>
             </div>
        </div>
      </div>

      {/* Terminal Content */}
      <div className="flex-1 p-8 lg:p-12 overflow-y-auto custom-scrollbar relative z-10 bg-slate-950">
        
        <div className="relative z-10 max-w-5xl mx-auto h-full">
            {isAnalyzing ? (
              <div className="flex flex-col items-center justify-center h-[400px] text-cyan-500">
                <div className="relative">
                    <div className="absolute inset-0 bg-cyan-500/20 blur-xl rounded-full"></div>
                    <Loader2 size={48} className="animate-spin relative z-10" />
                </div>
                <div className="mt-8 text-sm font-bold tracking-[0.2em] animate-pulse">DECODING MARKET STRUCTURE</div>
                <div className="text-xs text-slate-500 mt-2 font-mono">Running Inference on Tensor Core...</div>
              </div>
            ) : isEditing ? (
                <div className="h-full flex flex-col gap-4">
                    <div className="flex justify-between items-center mb-2">
                        <h3 className="text-sm font-bold text-red-500 uppercase tracking-widest flex items-center gap-2">
                            <Edit size={16} />
                            Raw Log Editor
                        </h3>
                        <div className="flex gap-2">
                            <button 
                                onClick={handleCancelEdit}
                                className="px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold uppercase tracking-wider flex items-center gap-2"
                            >
                                <X size={14} /> Cancel
                            </button>
                            <button 
                                onClick={handleSaveEdit}
                                className="px-3 py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-emerald-900/20"
                            >
                                <Save size={14} /> Save Changes
                            </button>
                        </div>
                    </div>
                    <textarea 
                        value={localContent}
                        onChange={(e) => setLocalContent(e.target.value)}
                        className="flex-1 w-full bg-slate-900 border border-slate-800 rounded-xl p-6 font-mono text-sm text-slate-300 focus:outline-none focus:border-red-500/50 focus:ring-1 focus:ring-red-500/20 resize-none leading-relaxed"
                        spellCheck={false}
                    />
                </div>
            ) : localContent ? (
                  <div className="h-full pr-2">
                      {/* Report Header */}
                      <div className="border-l-2 border-cyan-500 pl-6 mb-8 mt-2">
                          <h1 className="text-2xl font-bold text-white mb-1 tracking-tight font-sans">Analysis Report Generated</h1>
                          <div className="text-xs text-slate-500 font-mono uppercase tracking-widest">IntelEdge™ Protocol v3.1</div>
                      </div>
                      
                      {/* Formatted Content */}
                      <div className="pb-10">
                          {renderFormattedContent(localContent)}
                      </div>
                  </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-[400px] opacity-40">
                 <Activity size={64} className="text-slate-700 mb-6" strokeWidth={1} />
                 <h2 className="text-lg font-bold text-slate-500 tracking-widest uppercase">Awaiting Input</h2>
                 <p className="text-sm text-slate-600 font-mono mt-2">Initialize scan parameters to generate insight.</p>
              </div>
            )}
        </div>
      </div>
    </div>
  );
};
