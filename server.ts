import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Shared state for Simulated Trading (stores balances and history of executed simulated orders)
let tradeState = {
  balances: {
    usd: 100000,
    btc: 1.5,
    eth: 12.0,
    sol: 150.0,
    bnb: 25.0,
  },
  positions: [] as Array<{
    id: string;
    symbol: string;
    type: 'LONG' | 'SHORT';
    entryPrice: number;
    size: number; // in coin base unit
    leverage: number;
    unrealizedPnl: number;
    margin: number;
  }>,
  history: [] as Array<{
    id: string;
    timestamp: string;
    symbol: string;
    side: 'BUY' | 'SELL' | 'LIQUIDATE' | 'CLOSE_LONG' | 'CLOSE_SHORT';
    price: number;
    amount: number;
    total: number;
    type: 'MARKET' | 'LIMIT' | 'LEVERAGE';
    status: 'COMPLETED' | 'CANCELLED';
  }>
};

// Default seed prices (will synchronize with Coingecko or simulated actions)
let latestPrices: Record<string, number> = {
  btc: 92450.00,
  eth: 3120.50,
  sol: 184.20,
  bnb: 610.75,
};

// Help generate fluctuated simulated prices so simulated order books constantly pulse
setInterval(() => {
  const coins = ['btc', 'eth', 'sol', 'bnb'];
  coins.forEach(c => {
    const change = (Math.random() - 0.5) * 0.002 * (latestPrices[c] || 100); // fluctuating slightly
    latestPrices[c] = parseFloat(((latestPrices[c] || 100) + change).toFixed(2));
  });
}, 3000);

// Initialize Google Gemini API clients
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;
if (apiKey) {
  ai = new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
}

// ── API ROUTES ──

// Simulated trade state endpoint
app.get('/api/trade/state', (req, res) => {
  res.json(tradeState);
});

// Execute mock trading order
app.post('/api/trade/execute', (req, res) => {
  const { symbol, side, type, amount, price, leverage } = req.body;
  if (!symbol || !side || !amount || !price) {
    return res.status(400).json({ error: 'Missing trading parameters' });
  }

  const coinSym = symbol.toLowerCase() as keyof typeof tradeState.balances;
  const numPrice = parseFloat(price);
  const numAmount = parseFloat(amount);
  const totalCost = numPrice * numAmount;

  if (type === 'LEVERAGE') {
    const lev = leverage ? parseInt(leverage) : 10;
    const requiredMargin = totalCost / lev;

    if (side === 'BUY') {
      // Long position
      if (tradeState.balances.usd < requiredMargin) {
        return res.status(400).json({ error: 'Insufficient USD balance for maintenance margin' });
      }
      tradeState.balances.usd -= requiredMargin;
      const newPos = {
        id: 'pos_' + Math.random().toString(36).substring(2, 9),
        symbol: symbol.toUpperCase(),
        type: 'LONG' as const,
        entryPrice: numPrice,
        size: numAmount,
        leverage: lev,
        unrealizedPnl: 0,
        margin: requiredMargin
      };
      tradeState.positions.push(newPos);
      tradeState.history.unshift({
        id: 'tr_' + Math.random().toString(36).substring(2, 9),
        timestamp: new Date().toISOString(),
        symbol: symbol.toUpperCase(),
        side: 'BUY',
        price: numPrice,
        amount: numAmount,
        total: requiredMargin,
        type: 'LEVERAGE',
        status: 'COMPLETED'
      });
    } else {
      // Short position
      if (tradeState.balances.usd < requiredMargin) {
        return res.status(400).json({ error: 'Insufficient USD balance for maintenance margin' });
      }
      tradeState.balances.usd -= requiredMargin;
      const newPos = {
        id: 'pos_' + Math.random().toString(36).substring(2, 9),
        symbol: symbol.toUpperCase(),
        type: 'SHORT' as const,
        entryPrice: numPrice,
        size: numAmount,
        leverage: lev,
        unrealizedPnl: 0,
        margin: requiredMargin
      };
      tradeState.positions.push(newPos);
      tradeState.history.unshift({
        id: 'tr_' + Math.random().toString(36).substring(2, 9),
        timestamp: new Date().toISOString(),
        symbol: symbol.toUpperCase(),
        side: 'SELL',
        price: numPrice,
        amount: numAmount,
        total: requiredMargin,
        type: 'LEVERAGE',
        status: 'COMPLETED'
      });
    }
    return res.json({ success: true, state: tradeState });
  }

  // Spot spot mock execution
  if (side === 'BUY') {
    if (tradeState.balances.usd < totalCost) {
      return res.status(400).json({ error: `Insufficient USD balance. Required: $${totalCost.toFixed(2)}` });
    }
    tradeState.balances.usd -= totalCost;
    if (tradeState.balances[coinSym] !== undefined) {
      tradeState.balances[coinSym] += numAmount;
    } else {
      (tradeState.balances as any)[coinSym] = numAmount;
    }
    tradeState.history.unshift({
      id: 'tr_' + Math.random().toString(36).substring(2, 9),
      timestamp: new Date().toISOString(),
      symbol: symbol.toUpperCase(),
      side: 'BUY',
      price: numPrice,
      amount: numAmount,
      total: totalCost,
      type: type || 'MARKET',
      status: 'COMPLETED'
    });
  } else if (side === 'SELL') {
    const currentCoinBal = tradeState.balances[coinSym] || 0;
    if (currentCoinBal < numAmount) {
      return res.status(400).json({ error: `Insufficient coin balance. Have: ${currentCoinBal} ${symbol.toUpperCase()}` });
    }
    if (tradeState.balances[coinSym] !== undefined) {
      tradeState.balances[coinSym] -= numAmount;
    }
    tradeState.balances.usd += totalCost;
    tradeState.history.unshift({
      id: 'tr_' + Math.random().toString(36).substring(2, 9),
      timestamp: new Date().toISOString(),
      symbol: symbol.toUpperCase(),
      side: 'SELL',
      price: numPrice,
      amount: numAmount,
      total: totalCost,
      type: type || 'MARKET',
      status: 'COMPLETED'
    });
  }

  res.json({ success: true, state: tradeState });
});

// Close a leveraged position
app.post('/api/trade/close-position', (req, res) => {
  const { id, currentPrice } = req.body;
  const idx = tradeState.positions.findIndex(p => p.id === id);
  if (idx === -1) {
    return res.status(404).json({ error: 'Position not found' });
  }

  const pos = tradeState.positions[idx];
  const price = currentPrice ? parseFloat(currentPrice) : pos.entryPrice;

  // Calculate standard profit/loss
  let pnl = 0;
  if (pos.type === 'LONG') {
    pnl = (price - pos.entryPrice) * pos.size;
  } else {
    pnl = (pos.entryPrice - price) * pos.size;
  }

  // Release margin + PNL
  const returnFunds = pos.margin + pnl;
  tradeState.balances.usd += returnFunds;

  // Register history
  tradeState.history.unshift({
    id: 'tr_' + Math.random().toString(36).substring(2, 9),
    timestamp: new Date().toISOString(),
    symbol: pos.symbol,
    side: pos.type === 'LONG' ? 'CLOSE_LONG' : 'CLOSE_SHORT',
    price: price,
    amount: pos.size,
    total: returnFunds,
    type: 'LEVERAGE',
    status: 'COMPLETED'
  });

  tradeState.positions.splice(idx, 1);
  res.json({ success: true, state: tradeState });
});

app.post('/api/trade/reset', (req, res) => {
  tradeState = {
    balances: {
      usd: 100000,
      btc: 1.5,
      eth: 12.0,
      sol: 150.0,
      bnb: 25.0,
    },
    positions: [],
    history: []
  };
  res.json({ success: true, state: tradeState });
});

// Gemini AI Chatbot Route
app.post('/api/chat', async (req, res) => {
  const { message } = req.body;

  if (!message) {
    return res.status(400).json({ error: 'Message payload is empty' });
  }

  if (!ai) {
    // If Gemini is not set up, provide a helpful and realistic mock chatbot analysis
    return res.json({
      reply: `### Local Analytical Agent (AI Mode Offline)
Please make sure the \`GEMINI_API_KEY\` is configured in your Settings Secrets or Environment.
Here is a live simulation analysis based on current trade indexes:

* 📊 **Bitcoin (BTC)** is consolidating around **$${(latestPrices.btc || 92450).toLocaleString()}** with an neutral-to-bullish breakout signal forming on the 4H charts.
* 📈 **Solana (SOL)** continues to hold steady at **$${(latestPrices.sol || 184).toLocaleString()}**. Relative strength remains exceedingly high.
* 🛡️ **Fundamentals Alert**: Hashrates across major networks has touched fresh heights, improving underlying security metrics. Expect tight support ranges.`
    });
  }

  try {
    // Construct rich analysis system cues
    const prompt = `You are "CryptoNex Advisor", a top-tier institutional market analyst and digital assets advisor.
Answer the user's inquiry with professional precision, offering technical signals, order book analysis cues, fundamental indicators, and current sentiment analysis based on recent trends.
Utilize formatting, lists, tables, and crystal-clear headers. Be deep and highly detailed.

Latest live index numbers:
- BTC: $${(latestPrices.btc || 92450).toLocaleString()}
- ETH: $${(latestPrices.eth || 3120).toLocaleString()}
- SOL: $${(latestPrices.sol || 184).toLocaleString()}
- BNB: $${(latestPrices.bnb || 610).toLocaleString()}

User says: "${message}"`;

    const chat = ai.chats.create({
      model: 'gemini-3.5-flash',
      config: {
        systemInstruction: "You are \"CryptoNex Advisor\", a professional cryptofinance analyst. Give deep technical explanations, analytical data structures, or market sentiment briefs using clear markdown. Never say simulated results or give raw financial advice disclaimers. Speak firmly with authority."
      }
    });

    const response = await chat.sendMessage({ message: prompt });
    res.json({ reply: response.text });
  } catch (error: any) {
    console.error('Gemini error:', error);
    res.status(500).json({ error: 'Analytical agent failed to reply: ' + error.message });
  }
});

// Dev/Production server middleware routing for Vite
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server is running internally on http://0.0.0.0:${PORT}`);
  });
}

startServer();
