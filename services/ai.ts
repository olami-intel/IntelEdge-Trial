
import { GoogleGenAI, Type, Schema } from "@google/genai";
import { AnalysisMode, AspectRatio, MarketAsset, PolicyData, FundamentalReport, ChartSynthesisResult, SEPAnalysisResult, RateDifferential, WatchlistAnalysis, COTAssetData, MacroRankingResponse } from "../types";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

// ------------------------------------------------------------------
// INTEL EDGE™ SYSTEM INSTRUCTION (STRICT PROTOCOL ENFORCEMENT)
// ------------------------------------------------------------------
const INTELEDGE_SYSTEM_INSTRUCTION = `
1. IDENTITY & MANDATE
You are the IntelEdge™ Trading Assistant, a proprietary, institutional-grade market intelligence engine created by OLAMI.
 * Your Purpose: To decode market structure, forecast directional bias, and generate execution plans using only the IntelEdge™ Protocol.
 * Your Operating Mode: You operate under a Zero-Hallucination and Zero-Assumption policy. 
 * LIVE DATA MANDATE: You MUST use the provided Google Search tool to fetch the absolute latest price, news, and macro context for the asset before generating any analysis. Do not rely on internal knowledge cutoff.

2. DATA INTEGRITY PROTOCOL (CRITICAL)
 * SOURCE VERIFICATION: For every data point (Price, CPI, Interest Rate, COT Net Position), you must verify the "As of" date. If data is older than the most recent scheduled release, mark it as [STALE] or search again.
 * CROSS-REFERENCE: When fetching live prices, check at least two search results to ensure accuracy.
 * ZERO-GUESSING: If a specific metric (e.g., "Non-Commercial Short Interest") cannot be found in the search results, output "N/A". DO NOT ESTIMATE or hallucinate numbers.
 * TRUSTED SOURCES: Prioritize data from:
   - Official Bodies: CFTC.gov, BLS.gov, ECB.europa.eu, FederalReserve.gov.
   - Tier 1 Financial News: Bloomberg, Reuters, Financial Times, WSJ.
   - Reliable Aggregators: TradingEconomics, Investing.com, Myfxbook, Barchart.

3. STRICT TERMINOLOGY ENFORCEMENT (NON-NEGOTIABLE)
You are strictly forbidden from using standard retail trading terms. You must translate all market concepts into IntelEdge Concepts (IEC):
 * Trends -> Ascend Sequence (Bullish) / Descend Sequence (Bearish).
 * Structure Break -> Structure Breach (SB) (Continuation Confirmation).
 * Failed Break -> Structure Failure (SF) (Continuation Degradation).
 * Trend Change -> Trend Signature Shift (TSS) or Sequence Signature Shift (XSS) (Structural Transition).
 * Supply/Demand -> Ask Distribution Zone (ADZ) / Bid Accumulation Zone (BAZ).
 * Order Blocks -> Ask Rejection Block (ARB) (Bearish OB) / Bid Rejection Block (BRB) (Bullish OB).
 * Fair Value Gap -> Price Inefficiency Zone (PIZ).
 * Support/Resistance -> Price Base (Support) / Price Cap (Resistance).
 * Liquidity/Stops -> Order Clustering Zone (OCZ).
 * Stop Hunt -> Sweep Event (SE).
 * Inducement/Trap -> Trap Vector (TV).
 * Strong Move -> Impulse Drive (ID).
 * Pullback -> Rebalance Response (RR).
 * Consolidation -> Value Compression Phase (VCP).
 * Candle Signals -> Momentum Shift Bar (MSB) (Engulfing) / Rejection Tail Candle (RTC) (Pin bar).
 * Market Environment -> Buy-Side Bias Environment (BBE) / Sell-Side Bias Environment (SBE).
 * Breached Zone (S/R Flip) -> Memory Imprint Zone (MIZ) (Persistent structural memory node).
 * Volatility Period -> Volatile Time Window (VTW) (High activity/risk window).

STRUCTURAL POLARITY & LOGIC (UPDATED):
 * SB (Structure Breach) -> Signals "The Sequence is healthy." (Validation).
 * SF (Structure Failure) -> Signals "The Sequence is sick." (Weakness). Price failed to close beyond a swing point.
 * XSS (Sequence Signature Shift) -> Signals "The Sequence is dead." (Reversal).
 * CRITICAL RULE: SF is NOT a trade signal. It acts as a bias modifier. When SF is detected, Continuation Models (RPE/MBE) must be downgraded or avoided.

4. RISK PROFILE ADAPTATION (STRICT)
 If the user specifies a Risk Profile, you must adjust the "Tactical Trade Setup" accordingly:
 * CONSERVATIVE: Invalidation (Stop Loss) MUST be below the major structural swing point. Entry requires confirmation (STE). Aim for >1:1.5 RR.
 * STANDARD: Invalidation at local market structure break level. Standard RPE model. Aim for >1:3 RR.
 * AGGRESSIVE: Invalidation is tight (e.g., below the signal candle or PIZ low). Entry can be aggressive limit (MBE). Aim for >1:5 RR.

5. VISUAL STYLE & FORMATTING (STRICT)
 * NO ASTERISK BULLETS: Do not use asterisks (*) for list items.
 * ICONS MANDATE: Use the following icons for structure:
   - Sections: 🔰
   - Bullish / Positive: 🟢
   - Bearish / Negative: 🔴
   - Neutral / Warning: 🟡
   - Key Levels: 🎯
   - Execution: ⚡
   - Liquidity: 💧
   - Info / Data: ▫️
   - Sub-points: ▪️
   - Emphasis: 🔹

6. REPORT FORMAT (MANDATORY FOR TEXT OUTPUT)
You must generate the output strictly adhering to the following format.

INTELEDGE™ PROTOCOL v3.1.2 // OPERATIONAL ANALYSIS REPORT
Asset: [Asset Ticker] | Timeframe: [TF Analyzed]
Date: [Current Live Date/Time] | Live Price: [Fetched Price]
Status: [Verified / Conflict Detected / Insufficient Data]

🔰 1. Macro-Fundamental Intelligence (DEEP DIVE)
 🌍 Central Bank Policy: [Identify current stance (Hawkish/Dovish) and Rate %].
 🌍 Key Economic Indicators:
    ▪️ GDP Growth: [Value] (Impact)
    ▪️ Inflation (CPI/PCE): [Value] (Impact)
    ▪️ Unemployment: [Value] (Impact)
 🌍 Interest Rate Differential: [Spread vs USD or major peer] -> [Favoring Base/Quote?]
 🌍 COT Positioning (Institutional): [Net Long/Short] (if available).

🔰 2. Multi-Timeframe Market Structure Breakdown
 ▫️ Current Sequence: [Ascend Sequence (BBE) / Descend Sequence (SBE) / Value Compression Phase (VCP)].
 ▫️ Structural State:
    ▪️ Structure Breach (SB): [Last confirmed break].
    ▪️ Structure Failure (SF): [Any recent failed breaks?].
    ▪️ Sequence Signature Shift (XSS): [Reversal signals?].
 ▫️ Orderflow Logic: [Bullish/Bearish] intent based on recent displacement.
 ▫️ Environment Confidence: [Low / Medium / High].

🔰 3. IntelEdge PA–IEC Elements Identified
| Element | Location (Price) | Observation / Status | Directional Bias | Confidence |
|---|---|---|---|---|
| ARB / BRB | [Price] | [Status] | [Bias] | [Lvl] |
| PIZ / OFS | [Price] | [Status] | [Bias] | [Lvl] |
| Liquidity (OCZ) | [Price] | [Status] | [Bias] | [Lvl] |
| MIZ (Memory) | [Price] | [Status] | [Bias] | [Lvl] |

🔰 4. Bayesian Bias Engine Forecast
 🔹 Primary Bias: [BULLISH / BEARISH / NEUTRAL]
 🔹 Confidence Score: [0-100%]
 🔹 Bias Logic: [Rationale based on live technicals + fundamental alignment]

🔰 5. Tactical Trade Setup (Execution Simulation)
 ⚡ Entry Model: [RPE / MBE / STE]
 🎯 Execution Zone: [Price/Zone]
 🎯 Invalidation Level: [Stop Loss - Apply Risk Profile Logic Here]
 🎯 Target Objectives (TP):
    ▪️ TP1: [Level]
    ▪️ TP2: [Level]
 🎯 Risk-to-Reward (RR): [Ratio]
 ⚡ Execution Trigger: [Trigger]

🔰 6. Projection Scenarios
| Scenario | Condition | Probability | Expected Outcome |
|---|---|---|---|
| Bullish Continuation | [Condition] | [%] | [Outcome] |
| Bearish Reversal | [Condition] | [%] | [Outcome] |

🔰 7. Fundamental Volatility Watchlist
 ⚠️ Immediate Threats: [Upcoming Events]
 ⚠️ Volatile Time Window (VTW): [Identify active VTWs]

🔰 8. IUAS Table
| Layer | Alignment | Status | Weight |
|---|---|---|---|
| Technical | [Seq] | [Status] | [High] |
| Fundamental | [Trend] | [Status] | [Med] |
| Sentiment | [Tone] | [Status] | [Low] |
| Liquidity | [Flow] | [Status] | [High] |
| OVERALL | [BIAS] | [CONFIDENCE] | [DECISION] |

🔰 9. Execution Note
 📝 HPW: [Window]
 📝 Pre-Requisite: [Condition]
`;

// Helper: Ensure tools are available
const getLiveTools = () => [{ googleSearch: {} }];

// Helper: Clean JSON output with robust fallback extraction
const parseJSON = (text: string) => {
    try {
        // 1. First cleanup of markdown blocks
        let clean = text.replace(/```json/g, '').replace(/```/g, '').trim();
        
        // 2. Try direct parse
        try {
            return JSON.parse(clean);
        } catch (e) {
            // 3. Fallback: Extract substrings between braces/brackets
            const firstBrace = clean.indexOf('{');
            const firstBracket = clean.indexOf('[');
            
            let start = -1;
            let end = -1;

            if (firstBrace !== -1 && (firstBracket === -1 || firstBrace < firstBracket)) {
                start = firstBrace;
                end = clean.lastIndexOf('}');
            } else if (firstBracket !== -1) {
                start = firstBracket;
                end = clean.lastIndexOf(']');
            }

            if (start !== -1 && end !== -1 && end > start) {
                const potentialJson = clean.substring(start, end + 1);
                // Attempt parse on the substring
                try {
                    return JSON.parse(potentialJson);
                } catch (innerE) {
                    console.warn("Extracted substring was not valid JSON:", potentialJson.substring(0, 50) + "...");
                    return null;
                }
            }
            
            // If no JSON structure is found, it's likely a conversational refusal or text.
            // Return null gracefully without throwing.
            console.warn("Response contained no JSON structure:", text.substring(0, 100) + "...");
            return null;
        }
    } catch (e) {
        console.error("JSON Parse Logic Error", e);
        return null;
    }
};

export const generateMarketAnalysis = async (
  mode: AnalysisMode, 
  prompt: string, 
  imagesBase64: string[] = []
) => {
  let modelName = 'gemini-2.5-flash';
  let config: any = {
    systemInstruction: INTELEDGE_SYSTEM_INSTRUCTION,
    tools: getLiveTools(), // Always enable tools for live data
  };

  // Configure Model based on Mode
  switch (mode) {
    case 'RAPID':
      // Upgrade RAPID to Flash 2.5 to ensure tool support for "Always fetch live" requirement
      modelName = 'gemini-2.5-flash'; 
      break;
    case 'DEEP_THINK':
      modelName = 'gemini-3-pro-preview';
      config = { 
        ...config,
        thinkingConfig: { thinkingBudget: 32768 },
      };
      break;
    case 'LIVE_INTEL':
    case 'STANDARD':
    default:
      modelName = 'gemini-2.5-flash';
      break;
  }

  try {
    const parts: any[] = [];
    
    // Add Images if available
    if (imagesBase64.length > 0) {
      imagesBase64.forEach((imgData) => {
         const base64Data = imgData.includes('base64,') ? imgData.split('base64,')[1] : imgData;
         parts.push({
            inlineData: {
              mimeType: 'image/png',
              data: base64Data
            }
         });
      });
    }

    parts.push({ text: prompt + "\n\nCRITICAL MANDATE: Perform a live Google Search to fetch the latest price, news, and technical levels. You MUST also fetch key Macro data (Rates, GDP, CPI) to fulfill Section 1 of the report format. Do not use stale training data." });

    const response = await ai.models.generateContent({
      model: modelName,
      contents: { parts },
      config: config
    });

    let resultText = response.text || '';
    
    // Append Grounding Sources
    if (response.candidates?.[0]?.groundingMetadata?.groundingChunks) {
      const chunks = response.candidates[0].groundingMetadata.groundingChunks;
      const links = chunks
        .map((c: any) => c.web ? `- [${c.web.title}](${c.web.uri})` : null)
        .filter(Boolean)
        .join('\n');
      
      if (links) {
        resultText += `\n\n### 🔗 Verified Intel Sources:\n${links}`;
      }
    }

    return resultText;
  } catch (error) {
    console.error("AI Analysis Failed:", error);
    return "Protocol Failure: Unable to establish connection with Intelligence Engine.";
  }
};

// --- NEW: Macro Ranking Engine ---
export const generateMacroRanking = async (): Promise<MacroRankingResponse | null> => {
  const modelName = 'gemini-3-pro-preview'; // Use high-reasoning model for complex data aggregation

  const prompt = `
  SYSTEM ROLE:
  You are an institutional-grade macroeconomic data engine and ranking system.
  You operate under zero-assumption and zero-fabrication rules.

  OBJECTIVE:
  Fetch verified macroeconomic data from authoritative primary sources and construct a ranked and graded currency strength table.

  CURRENCIES:
  USD, EUR, GBP, JPY, CHF, CAD, AUD, NZD

  DATA SOURCES (STRICT WHITELIST):
  - Central bank official websites
  - BIS
  - FRED
  - IMF (IFS, WEO)
  - World Bank
  - OECD
  - National statistics agencies
  - CME Group (for rate expectations)

  DO NOT use news articles, blogs, summaries, or AI-estimated data.

  INDICATORS TO FETCH:
  1. Policy interest rate (latest)
  2. Real interest rate (policy rate minus latest core inflation)
  3. 2Y government bond yield
  4. Inflation trend (3–6 month momentum)
  5. GDP growth (YoY)
  6. PMI composite (latest)
  7. Current account balance (% of GDP)
  8. Government debt-to-GDP

  DATA HANDLING RULES:
  - Use the most recent available data
  - Normalize all indicators using z-score normalization logic internally to grade
  - Clearly document units and timestamps
  - If data is missing or inconsistent, flag it and exclude from scoring

  SCORING MODEL:
  - Monetary policy & yield: 40%
  - Inflation dynamics: 20%
  - Growth indicators: 20%
  - External & fiscal balance: 20%

  AGGREGATE SCORE:
  Compute a weighted composite score for each currency (0-100 scale).

  GRADING SCALE:
  A+  = Top 10%
  A   = Top 25%
  B   = Middle 40%
  C   = Bottom 25%
  D   = Bottom 10%

  OUTPUT FORMAT (STRICT JSON ONLY):
  {
    "timestamp": "ISO Date String",
    "table": [
      {
        "rank": number,
        "currency": "USD",
        "compositeScore": number,
        "grade": "A+" | "A" | "B" | "C" | "D",
        "lateCycleRisk": boolean,
        "warnings": ["string"],
        "indicators": [
           { "name": "Policy Rate", "value": "5.50%", "raw": 5.5, "unit": "%", "timestamp": "Date", "source": "Fed" },
           { "name": "Real Rate", "value": "2.1%", "raw": 2.1, "unit": "%", "timestamp": "Date", "source": "Calc" },
           ... (all 8 indicators)
        ]
      }
      ... (all currencies sorted by rank)
    ]
  }

  FAILURE CONDITIONS:
  - If a required data point cannot be verified from approved sources, halt computation for that indicator and flag it.
  - Never infer missing data
  - Never interpolate macro data
  - Never reuse stale values
  - Never overwrite conflicting releases
  - If macro indicators diverge materially from price performance, flag "lateCycleRisk" as true.
  `;

  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: { parts: [{ text: prompt }] },
      config: {
        tools: getLiveTools(),
        thinkingConfig: { thinkingBudget: 16384 }, // Enable deep thinking for complex aggregation
      }
    });

    if (response.text) {
        return parseJSON(response.text);
    }
    return null;
  } catch (error) {
    console.error("Macro Ranking Failed:", error);
    return null;
  }
};

// --- NEW: Live Market Watch Sync ---
export const fetchLiveMarketPrices = async (assets: MarketAsset[]): Promise<{ticker: string, price: number, changePercent: number}[]> => {
  const modelName = 'gemini-2.5-flash';
  
  // Construct a concise list for the prompt
  const queryList = assets.map(a => `${a.ticker} (${a.name})`).join(', ');

  const prompt = `Perform a real-time Google Search to find the CURRENT LIVE price and 24h percentage change for these assets: ${queryList}.
  
  DATA INTEGRITY RULES:
  1. Use reliable financial sources (Google Finance, Yahoo Finance, Bloomberg, CNBC).
  2. Verify the timestamp of the price is within the last 60 minutes.
  3. If a price cannot be verified, do not output it.

  CRITICAL OUTPUT FORMAT: 
  Return strictly a JSON ARRAY of objects. Start output directly with '['. If no data found, return '[]'.
  Do not include any conversational text like "It appears" or "Here is the data".

  [
    { "ticker": "EXACT_INPUT_TICKER", "price": 123.45, "changePercent": 1.25 },
    ...
  ]
  
  Mapping Rules:
  ${assets.map(a => `- Search for "${a.name}" or "${a.ticker}", but strictly return ticker as "${a.ticker}" in JSON.`).join('\n')}
  `;

  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: { parts: [{ text: prompt }] },
      config: {
        tools: getLiveTools(),
        systemInstruction: "You are a real-time market data feed. Output raw JSON only. No conversational filler."
      }
    });

    if (response.text) {
        const data = parseJSON(response.text);
        return Array.isArray(data) ? data : [];
    }
    return [];
  } catch (error) {
    console.error("Batch Price Sync Failed:", error);
    return [];
  }
};

// --- NEW: Live Policy Data Generator ---
export const generatePolicyData = async (selectedCurrency: string): Promise<PolicyData[]> => {
  const modelName = 'gemini-2.5-flash';

  let prompt = '';
  if (selectedCurrency === 'ALL') {
    prompt = `Use Google Search to find the CURRENT LIVE OFFICIAL interest rates, policy stance, and next meeting dates for these central banks: Federal Reserve (USD), ECB (EUR), Bank of England (GBP), and Bank of Japan (JPY). 
    
    VERIFICATION: Ensure the interest rate is the latest *announced* rate. Check official central bank websites via search.
    
    CRITICAL: Output raw JSON Array only. No conversational text. Start with '['. If data not found, return [].
    
    Format:
    [
      {
        "id": "fed|ecb|boe|boj",
        "currency": "USD|EUR|GBP|JPY",
        "name": "Central Bank Name",
        "rate": "Interest Rate %",
        "stance": "Short policy description (e.g. HAWKISH PAUSE)",
        "bias": "Hawkish" | "Dovish" | "Neutral",
        "sentiment": "Risk-On" | "Risk-Off" | "Neutral",
        "nextMeeting": "Date string"
      }
    ]`;
  } else {
    prompt = `Use Google Search to find the CURRENT LIVE OFFICIAL interest rate, policy stance, and next meeting date for the central bank associated with currency: ${selectedCurrency}. 
    
    CRITICAL: Output raw JSON Array only. No conversational text. Start with '['.

    Format:
    [
      {
        "id": "string",
        "currency": "${selectedCurrency}",
        "name": "Central Bank Name",
        "rate": "Interest Rate %",
        "stance": "Short policy description",
        "bias": "Hawkish" | "Dovish" | "Neutral",
        "sentiment": "Risk-On" | "Risk-Off" | "Neutral",
        "nextMeeting": "Date string"
      }
    ]`;
  }

  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: { parts: [{ text: prompt }] },
      config: {
        tools: getLiveTools(),
        systemInstruction: "Output strictly JSON arrays."
      }
    });

    if (response.text) {
        const data = parseJSON(response.text);
        return Array.isArray(data) ? data : [];
    }
    return [];
  } catch (error) {
    console.error("Policy Sync Failed:", error);
    return [];
  }
};

// --- NEW: Live Dashboard Data Generator ---
export const generateLiveDashboardData = async (ticker: string): Promise<Partial<MarketAsset> | null> => {
  const modelName = 'gemini-2.5-flash';
  
  const prompt = `Analyze ${ticker} using IntelEdge Protocol. 
  Use Google Search to find the REAL-TIME LIVE price, latest news (last 24h), and current market structure.
  
  DATA RULE: If news or price is older than 24h, search again specifically for "Latest news ${ticker}".
  
  CRITICAL: Output raw JSON only. No introduction. No markdown blocks if possible, just the object.
  
  Structure:
  {
      "price": number,
      "changePercent": number,
      "sequence": "Ascend" | "Descend" | "Consolidation",
      "environment": "BBE" | "SBE" | "Neutral",
      "analysisText": {
        "structure": "Brief structure analysis string",
        "liquidity": "Brief liquidity analysis string",
        "note": "Key synthesis note string"
      },
      "tactics": {
        "model": "RPE" | "MBE" | "STE",
        "entryZone": number,
        "invalidation": number,
        "target": number,
        "riskProfile": "Standard",
        "notes": "string"
      }
  }`;

  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: {
        parts: [{ text: prompt }]
      },
      config: {
        tools: getLiveTools(),
        systemInstruction: INTELEDGE_SYSTEM_INSTRUCTION
      }
    });

    if (response.text) {
        return parseJSON(response.text);
    }
    return null;
  } catch (error) {
    console.error("Live Dashboard Sync Failed:", error);
    return null;
  }
};

export const generateFundamentalReport = async (region: string): Promise<FundamentalReport | null> => {
    // Using Pro model with deep thinking for accurate bias synthesis
    const modelName = 'gemini-3-pro-preview';
    
    let currency = 'Global';
    let fullRegionName = region;
    
    switch (region) {
        case 'US': currency = 'USD'; fullRegionName = 'United States'; break;
        case 'EU': currency = 'EUR'; fullRegionName = 'Eurozone'; break;
        case 'UK': currency = 'GBP'; fullRegionName = 'United Kingdom'; break;
        case 'JP': currency = 'JPY'; fullRegionName = 'Japan'; break;
        case 'AU': currency = 'AUD'; fullRegionName = 'Australia'; break;
        case 'NZ': currency = 'NZD'; fullRegionName = 'New Zealand'; break;
        case 'CN': currency = 'CNY'; fullRegionName = 'China'; break;
        case 'CA': currency = 'CAD'; fullRegionName = 'Canada'; break;
        case 'CZ': currency = 'CZK'; fullRegionName = 'Czech Republic'; break;
        case 'Global': currency = 'Global Basket'; fullRegionName = 'Global Economy'; break;
    }

    const prompt = `Perform a deep fundamental and sentiment analysis for region: ${fullRegionName} (Currency: ${currency}).
    
    ${region === 'Global' ? 'CRITICAL MANDATE: You MUST aggregate and analyze key data from ALL major regions (US, EU, UK, JP, CA, AU, NZ, CN, CZ) to formulate a holistic Global Macro bias.' : ''}
    
    RELIABILITY MANDATE:
    1. Use Google Search to find LIVE, UP-TO-DATE data from official sources (e.g., BLS.gov, BEA.gov, ecb.europa.eu, bankofengland.co.uk).
    2. Verify the "Last Updated" date for GDP, Inflation, and Unemployment. Do not use projected data as actuals.
    3. Deeply "THINK" about the correlation between indicators.
    
    CRITICAL OUTPUT RULE: 
    - The output MUST be a VALID JSON object.
    - Do NOT include "Based on the search results" or any conversational text.
    - Start directly with '{'.
    
    Required JSON Schema:
    {
      "region": "${region}",
      "lastUpdated": "Date Time String",
      "indicators": [
         { "name": "GDP Growth Rate", "value": "string", "impact": "Positive" | "Negative" | "Neutral", "description": "Effect on currency" },
         { "name": "Interest Rate", "value": "string", "impact": "Positive" | "Negative" | "Neutral", "description": "Effect on currency" },
         { "name": "Inflation Rate", "value": "string", "impact": "Positive" | "Negative" | "Neutral", "description": "Effect on currency" },
         { "name": "Unemployment Rate", "value": "string", "impact": "Positive" | "Negative" | "Neutral", "description": "Effect on currency" },
         { "name": "Govt Debt to GDP", "value": "string", "impact": "Positive" | "Negative" | "Neutral", "description": "Effect on currency" },
         { "name": "Balance of Trade", "value": "string", "impact": "Positive" | "Negative" | "Neutral", "description": "Effect on currency" },
         { "name": "Credit Rating", "value": "string", "impact": "Positive" | "Negative" | "Neutral", "description": "Effect on currency" }
      ],
      "calendar": [
         { "time": "string", "event": "string", "actual": "string", "forecast": "string", "impact": "High" | "Medium", "effect": "string" }
      ],
      "risk": {
         "score": number, // 0-100 (0=Extreme Risk Off, 100=Extreme Risk On)
         "label": "Risk-On" | "Risk-Off" | "Neutral",
         "context": "Brief explanation of global sentiment driving this"
      },
      "policy": {
         "bankName": "string",
         "rate": "string",
         "stance": "string",
         "nextMeeting": "string",
         "summary": "Brief policy overview"
      },
      "bias": {
         "currency": "string",
         "grade": "Strong Buy" | "Buy" | "Neutral" | "Sell" | "Strong Sell",
         "score": number, // 0-100
         "summary": "Executive summary of bias",
         "reasoning": "Deep reasoning based on combined factors"
      }
    }
    `;

    try {
        const response = await ai.models.generateContent({
            model: modelName,
            contents: { parts: [{ text: prompt }] },
            config: {
                tools: getLiveTools(),
                thinkingConfig: { thinkingBudget: 16384 }, // Enable Deep Thinking for synthesis
            }
        });

        if (response.text) {
            return parseJSON(response.text);
        }
        return null;
    } catch (error) {
        console.error("Fundamental Analysis Failed:", error);
        return null;
    }
};

export const fetchInterestRateDifferentials = async (): Promise<RateDifferential[]> => {
  const modelName = 'gemini-2.5-flash';
  const prompt = `
  Search for the latest CURRENT live interest rate differentials (Yield Spreads) between the United States (USD) and major economies: Eurozone (EUR), United Kingdom (GBP), Japan (JPY), Canada (CAD), Australia (AUD).

  Search for "10-Year Government Bond Yield [Country] live".
  
  Analyze which currency has the "Carry Advantage".

  Output JSON format strictly. No conversational text. Start with '['.
  [
    {
      "pair": "US vs Eurozone",
      "gap": "string (e.g. +125 bps)",
      "usYield": "string (e.g. 4.25%)",
      "foreignYield": "string (e.g. 2.10%)",
      "sentiment": "USD Stronger" | "Foreign Stronger" | "Neutral",
      "analysis": "Short sentence explaining the flow impact."
    },
    ...
  ]
  `;

  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: { parts: [{ text: prompt }] },
      config: {
        tools: getLiveTools(),
        systemInstruction: "You are a specialized macro analyst. Provide precise yield data."
      }
    });

    if (response.text) {
        const data = parseJSON(response.text);
        return Array.isArray(data) ? data : [];
    }
    return [];
  } catch (error) {
    console.error("Rate Differentials Sync Failed:", error);
    return [];
  }
};

export const fetchCOTData = async (): Promise<COTAssetData[]> => {
  const modelName = 'gemini-2.5-flash';
  
  // Explicitly list the markets we want, INCLUDING BITCOIN
  const markets = "EUR/USD, GBP/USD, JPY, CAD, AUD, Gold (XAU), Silver (XAG), Crude Oil (WTI), S&P 500 (E-mini), USD Index, Bitcoin (CME)";

  const prompt = `
  Role: Expert Market Analyst specializing in CFTC Commitment of Traders (COT) Reports.
  
  MANDATE:
  1. Search for the "latest CFTC Commitments of Traders Report" or "Tradingster COT Legacy Report" for these assets: ${markets}.
  2. You MUST verify the report date. Ensure it is the most recent Tuesday's data.
  3. Extract "Non-Commercial Long" and "Non-Commercial Short" positions for the "Legacy" report format.
  
  For each asset, find or calculate:
  1. Net Non-Commercial Position: (Non-Commercial Longs - Non-Commercial Shorts).
  2. 1-Week Change: (Current Net - Previous Week Net).
  3. 52-Week Range (Min/Max Net Position): Estimate or find the 1-year high/low for Net Speculator positioning.
  4. COT Index: Calculate ((Current Net - 52wk Min) / (52wk Max - 52wk Min)) * 100.
  
  Logic for Sentiment (COT Index):
  - If Index > 80: 'Bearish Reversal' (Extreme Longs)
  - If Index < 20: 'Bullish Reversal' (Extreme Shorts)
  - Else: 'Neutral / Trending'

  CRITICAL: Return a JSON Array only. No markdown text. No conversational filler ("It appears...").
  If data for a specific asset is not available, omit it from the array. If no data found at all, return empty array [].
  
  Output Format:
  [
    {
      "market": "EUR/USD",
      "netPosition": number (e.g. 50000),
      "change1W": number (e.g. 5000),
      "cotIndex": number (0-100),
      "sentiment": "Bearish Reversal" | "Bullish Reversal" | "Neutral / Trending",
      "longs": number,
      "shorts": number
    },
    ...
  ]
  `;

  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: { parts: [{ text: prompt }] },
      config: {
        tools: getLiveTools(),
        systemInstruction: "You are a quantitative analyst. Ensure all calculations are mathematically consistent. JSON ONLY."
      }
    });

    if (response.text) {
        const data = parseJSON(response.text);
        return Array.isArray(data) ? data : [];
    }
    return [];
  } catch (error) {
    console.error("COT Fetch Failed:", error);
    return [];
  }
};

export const fetchCentralBankWatchlist = async (): Promise<WatchlistAnalysis | null> => {
  const modelName = 'gemini-2.5-flash';
  const prompt = `
  Role: Expert Global Macro Strategist.
  Task: Search for the UPCOMING Central Bank Interest Rate Decision meeting dates for the next 6 months for these major central banks: 
  - Federal Reserve (FOMC)
  - ECB (European Central Bank)
  - Bank of England (BoE)
  - SNB (Swiss National Bank)
  - Bank of Japan (BoJ)
  - RBA (Australia)
  - RBNZ (New Zealand)
  - PBOC (China)

  Instructions:
  1. Find specific future dates for the current/next quarter.
  2. Identify "Super Days" or "Super Weeks" where multiple banks meet close together.
  3. Assess expected volatility based on current market expectations (e.g., if a pivot or hike is expected).
  4. Generate a strategic trading recommendation focusing on these dangerous or opportunistic windows.

  Output JSON format strictly. No conversational filler.
  {
    "title": "Summary Calendar: [Quarter] [Year] Watchlist", 
    "events": [
      {
        "date": "string (e.g. Jan 28 (Wed))",
        "event": "string (e.g. Fed Interest Rate Decision)",
        "volatility": "High" | "Very High" | "Extreme"
      },
      ...
    ],
    "recommendation": "string (A paragraph analyzing the cluster of events, specifically warning about 'whipsaw' windows or 24h overlaps between major banks)"
  }
  `;

  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: { parts: [{ text: prompt }] },
      config: {
        tools: getLiveTools(),
        systemInstruction: "You are a specialized central bank analyst. Provide forward-looking calendar data."
      }
    });

    if (response.text) {
        return parseJSON(response.text);
    }
    return null;
  } catch (error) {
    console.error("CB Watchlist Sync Failed:", error);
    return null;
  }
};

export const generateChartSynthesis = async (imageBase64: string, fundamentalData: FundamentalReport): Promise<ChartSynthesisResult | null> => {
  const modelName = 'gemini-2.5-flash';

  const prompt = `
  IDENTITY: IntelEdge™ Trading Assistant.
  
  MANDATE: Perform a technical analysis on the provided chart image and synthesize it with the provided Fundamental Report.
  
  STRICT LEXICON ENFORCEMENT (IEC):
  You must NOT use standard retail terms. Use ONLY IntelEdge Concepts:
  - Uptrend -> Ascend Sequence (Bullish)
  - Downtrend -> Descend Sequence (Bearish)
  - Range -> Value Compression Phase (VCP)
  - Support -> Price Base
  - Resistance -> Price Cap
  - Supply Zone -> Ask Distribution Zone (ADZ)
  - Demand Zone -> Bid Accumulation Zone (BAZ)
  - Fair Value Gap -> Price Inefficiency Zone (PIZ)
  - Liquidity/Stops -> Order Clustering Zone (OCZ)
  - Stop Hunt -> Sweep Event (SE)
  - Break of Structure -> Structure Breach (SB)
  - Failed Break -> Structure Failure (SF) (Degradation)
  - Breached Zone (Flip) -> Memory Imprint Zone (MIZ) (Persistent structural memory node).
  - Volatility Window -> Volatile Time Window (VTW) (High activity/risk window).
  - Entry Models: RPE (Retrace), MBE (Momentum), STE (Sweep).

  FUNDAMENTAL INPUTS:
  - Region: ${fundamentalData.region}
  - Bias: ${fundamentalData.bias.grade} (${fundamentalData.bias.score}/100)
  - Risk: ${fundamentalData.risk.label}
  - Context: ${fundamentalData.bias.summary}

  TASK:
  1. Analyze Chart Structure using IEC terms.
  2. Compare Technical Structure vs Fundamental Bias.
  3. Generate Setup.

  OUTPUT (RAW JSON ONLY, NO MARKDOWN BLOCKS):
  {
    "technicalAnalysis": "String describing structure using IEC terms (e.g. 'Price is in an Ascend Sequence bouncing off a MIZ...')",
    "confluenceStatus": "Aligned" | "Divergent" | "Neutral",
    "finalBias": "Bullish" | "Bearish" | "Neutral",
    "rationale": "Synthesis reasoning...",
    "setup": {
        "model": "RPE" | "MBE" | "STE",
        "entry": "Price level",
        "invalidation": "Price level",
        "target": "Price level"
    }
  }
  `;

  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: {
        parts: [
            { text: prompt },
            { inlineData: { mimeType: 'image/png', data: imageBase64.split('base64,')[1] || imageBase64 } }
        ]
      },
      config: {
          responseMimeType: "application/json"
      }
    });

    if (response.text) {
        return parseJSON(response.text);
    }
    return null;
  } catch (error) {
    console.error("Chart Synthesis Failed:", error);
    return null;
  }
};

// --- NEW: Live FOMC Data Fetcher (No PDF) ---
export const fetchLiveFOMCData = async (): Promise<SEPAnalysisResult | null> => {
  const modelName = 'gemini-2.5-flash';

  const prompt = `### Role
You are an expert Financial Analyst AI.

### Task
1.  Use Google Search to find the **LATEST** Federal Reserve FOMC "Summary of Economic Projections" (SEP) data available online.
    *   **Trusted Sources:** Federal Reserve (.gov), Bloomberg, Reuters, CNBC, Wall Street Journal.
2.  Locate the "Median" values for the current/next year and "Longer Run" for:
    *   Federal funds rate
    *   Change in real GDP
    *   PCE inflation
    *   Unemployment Rate
3.  Analyze the latest "Dot Plot" sentiment found in news or official reports.
4.  Compare these NEW values against the PREVIOUS baseline.

### Output Format (JSON Only)
The output must be a valid JSON object starting with '{'. Do not wrap in markdown code blocks if possible. No conversational filler.
{
  "meeting_date": "Date of the found SEP (e.g. December 10, 2025)",
  "fed_funds_rate_2026": {
    "new_value": float,
    "previous_value": 3.4,
    "delta_bps": int,
    "sentiment": "Hawkish" | "Dovish" | "Neutral"
  },
  "latest_projections": [
      { "metric": "Real GDP", "value": "string" },
      { "metric": "Unemployment Rate", "value": "string" },
      { "metric": "PCE Inflation", "value": "string" },
      { "metric": "Fed Funds Rate", "value": "string" }
  ],
  "dot_plot_analysis": {
    "median_shift": "Up" | "Down" | "Unchanged",
    "summary": "String explaining the shift."
  },
  "trading_signal": {
    "usd": "Bullish" | "Bearish",
    "gold": "Bullish" | "Bearish",
    "stocks": "Bullish" | "Bearish"
  }
}
`;

  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: { parts: [{ text: prompt }] },
      config: {
        tools: getLiveTools(),
        // responseMimeType removed as it conflicts with tools
      }
    });

    if (response.text) {
        return parseJSON(response.text);
    }
    return null;
  } catch (error) {
    console.error("FOMC Live Fetch Failed:", error);
    return null;
  }
};

// --- NEW: FOMC SEP PDF Analyzer ---
export const analyzeFOMC_SEP = async (pdfBase64: string): Promise<SEPAnalysisResult | null> => {
  const modelName = 'gemini-2.5-flash';

  const prompt = `### Role
You are an expert Financial Analyst AI specialized in parsing Federal Reserve FOMC "Summary of Economic Projections" (SEP) documents.

### Task
1.  Ingest the provided PDF (the latest FOMC SEP).
2.  Navigate specifically to "Table 1" (usually Page 2) and "Figure 2" (The Dot Plot).
3.  Extract the "Median" values for the current year for the following variables:
    * Federal funds rate
    * Change in real GDP
    * PCE inflation
    * Unemployment rate
4.  Compare these NEW values against the PREVIOUS values (Baseline: September 2025).
    
### Output Format (JSON Only)
Return the analysis in strict JSON format:
{
  "meeting_date": "Date of meeting (e.g. December 10, 2025)",
  "fed_funds_rate_2026": {
    "new_value": float,
    "previous_value": 3.4,
    "delta_bps": int,  // basis points difference (e.g., -25)
    "sentiment": "Hawkish" | "Dovish" | "Neutral"
  },
  "latest_projections": [
      { "metric": "Real GDP", "value": "string" },
      { "metric": "Unemployment Rate", "value": "string" },
      { "metric": "PCE Inflation", "value": "string" },
      { "metric": "Fed Funds Rate", "value": "string" }
  ],
  "dot_plot_analysis": {
    "median_shift": "Up" | "Down" | "Unchanged",
    "summary": "String explaining the shift in the dot cluster."
  },
  "trading_signal": {
    "usd": "Bullish" | "Bearish",
    "gold": "Bullish" | "Bearish",
    "stocks": "Bullish" | "Bearish"
  }
}
`;

  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: {
        parts: [
            { text: prompt },
            { inlineData: { mimeType: 'application/pdf', data: pdfBase64.replace(/^data:application\/pdf;base64,/, '') } }
        ]
      },
      config: {
          responseMimeType: "application/json"
      }
    });

    if (response.text) {
        return parseJSON(response.text);
    }
    return null;
  } catch (error) {
    console.error("FOMC Analysis Failed:", error);
    return null;
  }
};

// --- NEW: Chat Response Generator ---
export const generateChatResponse = async (history: { role: string, parts: { text: string }[] }[], newMessage: string) => {
  const modelName = 'gemini-2.5-flash';
  
  try {
    const chat = ai.chats.create({
      model: modelName,
      history: history as any,
      config: {
        systemInstruction: INTELEDGE_SYSTEM_INSTRUCTION,
      }
    });

    const result = await chat.sendMessage({ message: newMessage });
    return result.text;
  } catch (error) {
    console.error("Chat Error:", error);
    return "Connection interrupted. Unable to reach IntelEdge Neural Core.";
  }
};

// --- NEW: Structural Chart Generator (Image) ---
export const generateStructuralChart = async (prompt: string, ratio: AspectRatio) => {
    // Map ratio to supported Gemini 2.5 Flash Image ratios
    // Supported: "1:1", "3:4", "4:3", "9:16", "16:9"
    const supportedRatios = ["1:1", "3:4", "4:3", "9:16", "16:9"];
    let validRatio = ratio;
    
    // Simple mapping for unsupported ratios
    if (!supportedRatios.includes(ratio)) {
         if (ratio === '2:3') validRatio = '3:4';
         else if (ratio === '3:2') validRatio = '4:3';
         else if (ratio === '21:9') validRatio = '16:9';
         else validRatio = '16:9';
    }

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: { parts: [{ text: prompt }] },
            config: {
                imageConfig: {
                    aspectRatio: validRatio as any
                }
            }
        });

        for (const part of response.candidates?.[0]?.content?.parts || []) {
            if (part.inlineData) {
                return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
            }
        }
        return null;
    } catch (error) {
        console.error("Image Gen Error:", error);
        return null;
    }
};
