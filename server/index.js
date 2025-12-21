
import express from 'express';
import cors from 'cors';
import { 
    generateMarketAnalysis, 
    fetchLiveMarketPrices, 
    generatePolicyData, 
    generateLiveDashboardData, 
    generateFundamentalReport,
    fetchInterestRateDifferentials,
    fetchCOTData,
    fetchCentralBankWatchlist,
    generateChartSynthesis,
    fetchLiveFOMCData,
    analyzeFOMC_SEP,
    generateChatResponse,
    generateStructuralChart
} from './services/intelEngine.js';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors()); // Configure origin in production
app.use(express.json({ limit: '50mb' })); // Support large image/PDF payloads

// Health Check
app.get('/health', (req, res) => {
    res.json({ 
        status: 'INTEL_CORE_ONLINE', 
        version: 'v3.1.2', 
        latency: 'Optimal' 
    });
});

// --- CORE ANALYTICS ENDPOINTS ---

// 1. Full Protocol Analysis
app.post('/api/v3/analyze', async (req, res) => {
    try {
        const { mode, prompt, images } = req.body;
        const result = await generateMarketAnalysis(mode, prompt, images);
        res.json({ success: true, data: result });
    } catch (error) {
        console.error('Analysis Error:', error);
        res.status(500).json({ success: false, error: 'Protocol computation failed' });
    }
});

// 2. Live Market Data (Batch)
app.post('/api/v3/market/prices', async (req, res) => {
    try {
        const { assets } = req.body;
        const result = await fetchLiveMarketPrices(assets);
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: 'Market feed interrupted' });
    }
});

// 3. Central Bank Policy Data
app.get('/api/v3/macro/policy', async (req, res) => {
    try {
        const { currency } = req.query;
        const result = await generatePolicyData(currency || 'ALL');
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: 'Policy sync failed' });
    }
});

// 4. Single Asset Dashboard Sync
app.get('/api/v3/market/dashboard/:ticker', async (req, res) => {
    try {
        const result = await generateLiveDashboardData(req.params.ticker);
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: 'Dashboard sync failed' });
    }
});

// --- FUNDAMENTAL INTELLIGENCE ENDPOINTS ---

// 5. Fundamental Report
app.get('/api/v3/macro/fundamental/:region', async (req, res) => {
    try {
        const result = await generateFundamentalReport(req.params.region);
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: 'Macro analysis failed' });
    }
});

// 6. Interest Rate Differentials
app.get('/api/v3/macro/differentials', async (req, res) => {
    try {
        const result = await fetchInterestRateDifferentials();
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: 'Yield scan failed' });
    }
});

// 7. COT Data
app.get('/api/v3/macro/cot', async (req, res) => {
    try {
        const result = await fetchCOTData();
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: 'COT fetch failed' });
    }
});

// 8. Watchlist
app.get('/api/v3/macro/watchlist', async (req, res) => {
    try {
        const result = await fetchCentralBankWatchlist();
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: 'Watchlist sync failed' });
    }
});

// --- VISION & SYNTHESIS ENDPOINTS ---

// 9. Chart Synthesis (Vision + Funda)
app.post('/api/v3/vision/synthesis', async (req, res) => {
    try {
        const { image, fundamentalData } = req.body;
        const result = await generateChartSynthesis(image, fundamentalData);
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: 'Synthesis module error' });
    }
});

// 10. FOMC Live Data
app.get('/api/v3/fomc/live', async (req, res) => {
    try {
        const result = await fetchLiveFOMCData();
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: 'FOMC Live fetch failed' });
    }
});

// 11. FOMC PDF Analysis
app.post('/api/v3/fomc/analyze-pdf', async (req, res) => {
    try {
        const { pdf } = req.body;
        const result = await analyzeFOMC_SEP(pdf);
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: 'PDF parsing failed' });
    }
});

// 12. Chat
app.post('/api/v3/chat', async (req, res) => {
    try {
        const { history, message } = req.body;
        const result = await generateChatResponse(history, message);
        res.json({ text: result });
    } catch (error) {
        res.status(500).json({ error: 'Neural core disconnected' });
    }
});

// 13. Visual Generation
app.post('/api/v3/visual/generate', async (req, res) => {
    try {
        const { prompt, ratio } = req.body;
        const image = await generateStructuralChart(prompt, ratio);
        res.json({ image });
    } catch (error) {
        res.status(500).json({ error: 'Visual generation failed' });
    }
});

app.listen(PORT, () => {
    console.log(`\n🔰 INTELEDGE NEURAL CORE v3.1.2`);
    console.log(`   STATUS: OPERATIONAL`);
    console.log(`   PORT:   ${PORT}`);
    console.log(`   MODE:   INSTITUTIONAL\n`);
});
