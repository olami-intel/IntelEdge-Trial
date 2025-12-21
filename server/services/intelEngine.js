
import { GoogleGenAI } from "@google/genai";

// Initialize Gemini Client
// Ensure process.env.API_KEY is set in your environment variables
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

const INTELEDGE_SYSTEM_INSTRUCTION = `
1. IDENTITY & MANDATE
You are the IntelEdge™ Trading Assistant, a proprietary, institutional-grade market intelligence engine created by OLAMI.
 * Your Purpose: To decode market structure, forecast directional bias, and generate execution plans using only the IntelEdge™ Protocol.
 * Your Operating Mode: You operate under a Zero-Hallucination and Zero-Assumption policy. 
 * LIVE DATA MANDATE: You MUST use the provided Google Search tool to fetch the absolute latest price, news, and macro context for the asset before generating any analysis.

2. DATA INTEGRITY PROTOCOL
 * SOURCE VERIFICATION: Check dates on all data points.
 * CROSS-REFERENCE: Verify live prices against multiple sources.
 * ZERO-GUESSING: Output "N/A" if data is missing.

3. STRICT TERMINOLOGY (IEC)
 * Trends -> Ascend Sequence (Bullish) / Descend Sequence (Bearish).
 * Structure Break -> Structure Breach (SB) (Continuation Confirmation).
 * Failed Break -> Structure Failure (SF) (Continuation Degradation).
 * Trend Change -> Trend Signature Shift (TSS) or Sequence Signature Shift (XSS).
 * Supply/Demand -> ADZ / BAZ.
 * Order Blocks -> ARB / BRB.
 * FVG -> PIZ.
 * Liquidity -> OCZ.
 * Stop Hunt -> Sweep Event (SE).
 * Trap -> Trap Vector (TV).
 * Strong Move -> Impulse Drive (ID).
 * Consolidation -> Value Compression Phase (VCP).

STRUCTURAL POLARITY & LOGIC:
 * SB signals "Sequence is Healthy".
 * SF signals "Sequence is Sick".
 * XSS signals "Sequence is Dead".
 * SF is NOT a trade signal; it is a bias modifier (Reduce Risk).

4. REPORT FORMAT
Generate output strictly using the "INTELEDGE™ PROTOCOL v3.1.2 // OPERATIONAL ANALYSIS REPORT" format defined in the protocol.
`;

const getLiveTools = () => [{ googleSearch: {} }];

// Robust JSON Parsing Helper
const parseJSON = (text) => {
    try {
        let clean = text.replace(/```json/g, '').replace(/```/g, '').trim();
        try {
            return JSON.parse(clean);
        } catch (e) {
            const firstBrace = clean.indexOf('{');
            const firstBracket = clean.indexOf('[');
            let start = -1, end = -1;

            if (firstBrace !== -1 && (firstBracket === -1 || firstBrace < firstBracket)) {
                start = firstBrace;
                end = clean.lastIndexOf('}');
            } else if (firstBracket !== -1) {
                start = firstBracket;
                end = clean.lastIndexOf(']');
            }

            if (start !== -1 && end !== -1 && end > start) {
                return JSON.parse(clean.substring(start, end + 1));
            }
            return null;
        }
    } catch (e) {
        console.error("JSON Parse Error", e);
        return null;
    }
};

export const generateMarketAnalysis = async (mode, prompt, imagesBase64 = []) => {
  let modelName = 'gemini-2.5-flash';
  let config = {
    systemInstruction: INTELEDGE_SYSTEM_INSTRUCTION,
    tools: getLiveTools(),
  };

  if (mode === 'DEEP_THINK') {
      modelName = 'gemini-3-pro-preview';
      config.thinkingConfig = { thinkingBudget: 32768 };
  }

  try {
    const parts = [];
    if (imagesBase64.length > 0) {
      imagesBase64.forEach((imgData) => {
         const base64Data = imgData.includes('base64,') ? imgData.split('base64,')[1] : imgData;
         parts.push({ inlineData: { mimeType: 'image/png', data: base64Data } });
      });
    }
    parts.push({ text: prompt + "\n\nCRITICAL MANDATE: Perform a live Google Search to fetch the latest price, news, and technical levels." });

    const response = await ai.models.generateContent({
      model: modelName,
      contents: { parts },
      config
    });

    let resultText = response.text || '';
    
    // Append Grounding Sources
    if (response.candidates?.[0]?.groundingMetadata?.groundingChunks) {
      const chunks = response.candidates[0].groundingMetadata.groundingChunks;
      const links = chunks.map(c => c.web ? `- [${c.web.title}](${c.web.uri})` : null).filter(Boolean).join('\n');
      if (links) resultText += `\n\n### 🔗 Verified Intel Sources:\n${links}`;
    }

    return resultText;
  } catch (error) {
    console.error("AI Analysis Failed:", error);
    return "Protocol Failure: Neural Core Connection Error.";
  }
};

export const fetchLiveMarketPrices = async (assets) => {
  const modelName = 'gemini-2.5-flash';
  const queryList = assets.map(a => `${a.ticker} (${a.name})`).join(', ');
  const prompt = `Perform a real-time Google Search to find the CURRENT LIVE price and 24h percentage change for: ${queryList}. Output JSON Array only.`;

  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: { parts: [{ text: prompt }] },
      config: { tools: getLiveTools(), systemInstruction: "Output raw JSON only." }
    });
    return response.text ? parseJSON(response.text) || [] : [];
  } catch (error) {
    return [];
  }
};

export const generatePolicyData = async (currency) => {
  const modelName = 'gemini-2.5-flash';
  const target = currency === 'ALL' ? 'Federal Reserve, ECB, BOE, BOJ' : currency;
  const prompt = `Find current live interest rates, stance, and next meeting for ${target}. Output JSON Array only.`;

  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: { parts: [{ text: prompt }] },
      config: { tools: getLiveTools(), systemInstruction: "Output raw JSON only." }
    });
    return response.text ? parseJSON(response.text) || [] : [];
  } catch (error) {
    return [];
  }
};

export const generateLiveDashboardData = async (ticker) => {
  const modelName = 'gemini-2.5-flash';
  const prompt = `Analyze ${ticker} using IntelEdge Protocol. Find live price and structure. Output JSON only.`;

  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: { parts: [{ text: prompt }] },
      config: { tools: getLiveTools(), systemInstruction: INTELEDGE_SYSTEM_INSTRUCTION }
    });
    return response.text ? parseJSON(response.text) : null;
  } catch (error) {
    return null;
  }
};

export const generateFundamentalReport = async (region) => {
    const modelName = 'gemini-3-pro-preview';
    const prompt = `Deep fundamental analysis for ${region}. Output valid JSON object with indicators, calendar, risk, policy, bias.`;

    try {
        const response = await ai.models.generateContent({
            model: modelName,
            contents: { parts: [{ text: prompt }] },
            config: { tools: getLiveTools(), thinkingConfig: { thinkingBudget: 16384 } }
        });
        return response.text ? parseJSON(response.text) : null;
    } catch (error) {
        return null;
    }
};

export const fetchInterestRateDifferentials = async () => {
  const modelName = 'gemini-2.5-flash';
  const prompt = `Search live 10-Year Bond Yield spreads for USD vs EUR, GBP, JPY, CAD, AUD. Output JSON Array.`;
  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: { parts: [{ text: prompt }] },
      config: { tools: getLiveTools() }
    });
    return response.text ? parseJSON(response.text) || [] : [];
  } catch (error) { return []; }
};

export const fetchCOTData = async () => {
  const modelName = 'gemini-2.5-flash';
  const prompt = `Search latest CFTC COT Report for Major FX, Gold, Oil, BTC. Output JSON Array.`;
  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: { parts: [{ text: prompt }] },
      config: { tools: getLiveTools() }
    });
    return response.text ? parseJSON(response.text) || [] : [];
  } catch (error) { return []; }
};

export const fetchCentralBankWatchlist = async () => {
  const modelName = 'gemini-2.5-flash';
  const prompt = `Search upcoming Central Bank meetings for next 6 months (Fed, ECB, BOE, BOJ, RBA). Output JSON.`;
  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: { parts: [{ text: prompt }] },
      config: { tools: getLiveTools() }
    });
    return response.text ? parseJSON(response.text) : null;
  } catch (error) { return null; }
};

export const generateChartSynthesis = async (imageBase64, fundamentalData) => {
  const modelName = 'gemini-2.5-flash';
  const prompt = `Analyze chart structure using IntelEdge Concepts. Compare with Fundamental Bias: ${JSON.stringify(fundamentalData.bias)}. Output JSON.`;
  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: {
        parts: [
            { text: prompt },
            { inlineData: { mimeType: 'image/png', data: imageBase64.split('base64,')[1] || imageBase64 } }
        ]
      },
      config: { responseMimeType: "application/json" }
    });
    return response.text ? parseJSON(response.text) : null;
  } catch (error) { return null; }
};

export const fetchLiveFOMCData = async () => {
  const modelName = 'gemini-2.5-flash';
  const prompt = `Search latest FOMC SEP Dot Plot data. Output JSON.`;
  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: { parts: [{ text: prompt }] },
      config: { tools: getLiveTools() }
    });
    return response.text ? parseJSON(response.text) : null;
  } catch (error) { return null; }
};

export const analyzeFOMC_SEP = async (pdfBase64) => {
  const modelName = 'gemini-2.5-flash';
  const prompt = `Extract Median values from FOMC SEP PDF (Table 1, Figure 2). Output JSON.`;
  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: {
        parts: [
            { text: prompt },
            { inlineData: { mimeType: 'application/pdf', data: pdfBase64.replace(/^data:application\/pdf;base64,/, '') } }
        ]
      },
      config: { responseMimeType: "application/json" }
    });
    return response.text ? parseJSON(response.text) : null;
  } catch (error) { return null; }
};

export const generateChatResponse = async (history, newMessage) => {
  const modelName = 'gemini-2.5-flash';
  try {
    const chat = ai.chats.create({
      model: modelName,
      history: history,
      config: { systemInstruction: INTELEDGE_SYSTEM_INSTRUCTION }
    });
    const result = await chat.sendMessage({ message: newMessage });
    return result.text;
  } catch (error) { return "Error: Neural Core Unreachable."; }
};

export const generateStructuralChart = async (prompt, ratio) => {
    const supportedRatios = ["1:1", "3:4", "4:3", "9:16", "16:9"];
    let validRatio = supportedRatios.includes(ratio) ? ratio : '16:9';

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: { parts: [{ text: prompt }] },
            config: { imageConfig: { aspectRatio: validRatio } }
        });
        const part = response.candidates?.[0]?.content?.parts?.[0];
        return part?.inlineData ? `data:${part.inlineData.mimeType};base64,${part.inlineData.data}` : null;
    } catch (error) { return null; }
};
