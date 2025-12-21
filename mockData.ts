import { MarketAsset, MacroEvent } from './types';

export const MACRO_TICKER_DATA: MacroEvent[] = [
  { id: '1', time: '14:30', event: 'Retail Sales MoM (Oct) EUR', impact: 'High', actual: '-0.3%', forecast: '0.2%' },
  { id: '2', time: '14:30', event: 'Inflation Rate YoY (Nov) EUR', impact: 'Medium', actual: '3.0%', forecast: '2.9%' },
  { id: '3', time: '15:45', event: 'Retail Sales YoY (Oct) EUR', impact: 'Medium', actual: '0.9%', forecast: '0.6%' },
  { id: '4', time: '16:00', event: 'Unemployment Rate (Nov) EUR', impact: 'Low', actual: '6.3%', forecast: '6.3%' },
  { id: '5', time: '16:00', event: 'US Fed Funds Rate (Upper Bound)', impact: 'High', actual: '4.00%', forecast: 'N/A' },
  { id: '6', time: '13:30', event: 'Non-Farm Payrolls (US)', impact: 'High', actual: '180K', forecast: '160K' },
  { id: '7', time: '13:30', event: 'Unemployment Rate (US)', impact: 'High', actual: '3.7%', forecast: '3.8%' },
];

export const ASSETS: MarketAsset[] = [
  {
    ticker: 'EUR/USD',
    name: 'Euro / US Dollar',
    price: 1.1595,
    changePercent: 0.45,
    sequence: 'Ascend',
    environment: 'BBE',
    timeframe: 'H4',
    iuas: {
      technical: 'ALIGNED',
      fundamental: 'ALIGNED',
      sentiment: 'ALIGNED',
      totalScore: 92
    },
    levels: [
      { price: 1.1560, type: 'BAZ', timeframe: 'H4' },
      { price: 1.1650, type: 'Price Cap', timeframe: 'Daily' }
    ],
    tactics: {
      model: 'RPE',
      entryZone: 1.1560,
      invalidation: 1.1530,
      target: 1.1650,
      riskProfile: 'Standard',
      notes: 'Hold BAZ 1.1560'
    },
    analysisText: {
      structure: "USD Weakness Primary Driver: The market is aggressively pricing in future Fed rate cuts (now at 4.00%), fueling a **Sell-Side Bias Environment** for the USD. The expectation is for the **200bps differential** to narrow.",
      liquidity: "EUR Resilience: Despite a large miss on Retail Sales MoM (-0.3%), Eurozone inflation is stabilizing, allowing the **ECB to remain on hold** at the 2.00% deposit rate. This \"Hawk-Hold\" stance provides strong structural support for the EUR.",
      note: "MACRO BIAS CONFIRMED: The path of least resistance for EUR/USD is up, driven by anticipated **Monetary Policy Convergence** and a weakening USD."
    }
  },
  {
    ticker: 'DXY (USD)',
    name: 'US Dollar Index',
    price: 99.56,
    changePercent: -0.85,
    sequence: 'Descend',
    environment: 'SBE',
    timeframe: 'H4',
    iuas: {
      technical: 'ALIGNED',
      fundamental: 'ALIGNED',
      sentiment: 'NEUTRAL',
      totalScore: 88
    },
    levels: [
      { price: 99.20, type: 'OCZ', timeframe: 'Daily' },
      { price: 100.10, type: 'Price Cap', timeframe: 'H4' }
    ],
    tactics: {
      model: 'MBE',
      entryZone: 99.80,
      invalidation: 100.20,
      target: 99.20,
      riskProfile: 'Aggressive',
      notes: 'Target 99.20'
    },
    analysisText: {
      structure: "Descend Sequence active. Structure Breach (SB) to downside confirmed.",
      liquidity: "Upside liquidity swept. Targeting internal sell-side liquidity.",
      note: "Weakness in DXY confirms Gold/Crypto bullish bias."
    }
  },
  {
    ticker: 'GBP/USD',
    name: 'British Pound / US Dollar',
    price: 1.2845,
    changePercent: 0.22,
    sequence: 'Consolidation',
    environment: 'Neutral',
    timeframe: 'H4',
    iuas: {
      technical: 'NEUTRAL',
      fundamental: 'CONFLICT',
      sentiment: 'NEUTRAL',
      totalScore: 50
    },
    levels: [
      { price: 1.2800, type: 'Price Base', timeframe: 'H4' },
      { price: 1.2950, type: 'Price Cap', timeframe: 'Daily' }
    ],
    tactics: {
      model: 'RPE',
      entryZone: 1.2800,
      invalidation: 1.2750,
      target: 1.2950,
      riskProfile: 'Standard',
      notes: 'Await BOE Catalyst'
    },
    analysisText: {
      structure: "Value Compression Phase (VCP). Price oscillating between 1.2800 and 1.2950.",
      liquidity: "Equal highs at 1.2950 presenting a clear Trap Vector.",
      note: "Stagflation concerns in UK capping upside momentum."
    }
  },
  {
    ticker: 'BTC/USD',
    name: 'Bitcoin / US Dollar',
    price: 88500,
    changePercent: 2.15,
    sequence: 'Ascend',
    environment: 'BBE',
    timeframe: 'Daily',
    iuas: {
      technical: 'ALIGNED',
      fundamental: 'ALIGNED',
      sentiment: 'ALIGNED',
      totalScore: 95
    },
    levels: [
      { price: 87200, type: 'BAZ', timeframe: 'H4' },
      { price: 92000, type: 'Price Cap', timeframe: 'Weekly' }
    ],
    tactics: {
      model: 'STE',
      entryZone: 87500,
      invalidation: 86000,
      target: 95000,
      riskProfile: 'Aggressive',
      notes: 'Post-Sweep Entry'
    },
    analysisText: {
      structure: "Parabolic Ascend Sequence. Institutional accumulation verified in BAZ.",
      liquidity: "Short stops at 87k swept, fueling the next leg up.",
      note: "Global Liquidity Injection Cycle favoring Risk-On assets."
    }
  },
  {
    ticker: 'XAU/USD',
    name: 'Gold Spot / US Dollar',
    price: 2742.50,
    changePercent: 0.85,
    sequence: 'Ascend',
    environment: 'BBE',
    timeframe: 'H4',
    iuas: {
      technical: 'ALIGNED',
      fundamental: 'ALIGNED',
      sentiment: 'ALIGNED',
      totalScore: 94
    },
    levels: [
      { price: 2730.00, type: 'BAZ', timeframe: 'H4' },
      { price: 2765.00, type: 'Price Cap', timeframe: 'Daily' }
    ],
    tactics: {
      model: 'RPE',
      entryZone: 2735.00,
      invalidation: 2725.00,
      target: 2770.00,
      riskProfile: 'Standard',
      notes: 'Safe Haven Flow'
    },
    analysisText: {
      structure: "Ascend Sequence verified. Gold is bidding on geopolitical tension and falling real yields.",
      liquidity: "Shorts trapped below 2730. OCZ building above 2765.",
      note: "Risk-Off flows supporting metals complex."
    }
  },
  {
    ticker: 'XAG/USD',
    name: 'Silver Spot / US Dollar',
    price: 32.40,
    changePercent: 1.45,
    sequence: 'Ascend',
    environment: 'BBE',
    timeframe: 'H4',
    iuas: {
      technical: 'ALIGNED',
      fundamental: 'NEUTRAL',
      sentiment: 'ALIGNED',
      totalScore: 82
    },
    levels: [
      { price: 31.80, type: 'Price Base', timeframe: 'H4' },
      { price: 33.50, type: 'Price Cap', timeframe: 'Daily' }
    ],
    tactics: {
      model: 'MBE',
      entryZone: 32.50,
      invalidation: 31.80,
      target: 34.00,
      riskProfile: 'Aggressive',
      notes: 'Industrial Demand'
    },
    analysisText: {
      structure: "Lagging Gold but structure has shifted bullish (TSS).",
      liquidity: "Clean highs at 33.50 acting as a magnet.",
      note: "Silver catching up to Gold's impulse."
    }
  }
];