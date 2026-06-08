import React, { useEffect, useState } from 'react';
import { AreaChart, RefreshCw, Layers } from 'lucide-react';
import { Coin } from '../types';

interface TechnicalAnalysisProps {
  coins: Coin[];
  selectedSymbol: string;
  setSelectedSymbol: (sym: string) => void;
  setActiveTab: (tab: string) => void;
}

export default function TechnicalAnalysis({ selectedSymbol, setSelectedSymbol, setActiveTab }: TechnicalAnalysisProps) {
  const [reloadKey, setReloadKey] = useState(0);

  // Synchronize TradingView codes
  const tvSymbolMap: Record<string, string> = {
    'BTC': 'BINANCE:BTCUSDT',
    'ETH': 'BINANCE:ETHUSDT',
    'SOL': 'BINANCE:SOLUSDT',
    'BNB': 'BINANCE:BNBUSDT',
  };

  const activeTvSymbol = tvSymbolMap[selectedSymbol] || 'BINANCE:BTCUSDT';

  // Force rebuild TV Widget when Selected Symbol alters
  useEffect(() => {
    setReloadKey(prev => prev + 1);
  }, [selectedSymbol]);

  // Mock Technical Signals indicators cards
  const technicalIndicators = [
    { name: 'Relative Strength Index (14)', value: '62.40', signal: 'NEUTRAL', desc: 'Slightly overbought, but showing consistent accumulation signals.' },
    { name: 'Exponential Moving Average (50/200)', value: 'Golden Cross', signal: 'BULLISH', desc: 'The 50-day EMA recently crossed above the 200-day EMA, confirming active macro upward trends.' },
    { name: 'Moving Average Convergence Divergence', value: '+142.10', signal: 'STRONG BUY', desc: 'MACD line maintains positive momentum expansion above signal.' },
    { name: 'Stochastic Oscillator %K', value: '78.50', signal: 'OVERBOUGHT', desc: 'Nearing key resistance zones. Minor local retracements expected before next breakout.' }
  ];

  return (
    <div className="space-y-6">
      
      {/* Header with symbol picker */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between bg-[#181a20] border border-[#2b2f36] rounded-2xl p-4 gap-4">
        <div>
          <h2 className="text-base text-[#eaecef] font-sans font-bold flex items-center gap-2">
            <AreaChart className="w-5 h-5 text-yellow-500 animate-pulse" />
            TradingView Live Technical Analytics
          </h2>
          <p className="text-[11px] text-[#848e9c] mt-0.5">Live real-time advanced candlestick analysis. Select asset to refresh indicator metrics.</p>
        </div>

        <div className="flex items-center gap-2">
          {['BTC', 'ETH', 'SOL', 'BNB'].map(sym => (
            <button
              key={sym}
              onClick={() => setSelectedSymbol(sym)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold border transition-all cursor-pointer focus:outline-none ${
                selectedSymbol === sym
                  ? 'bg-yellow-500/10 text-yellow-500 border-yellow-500/35 shadow-lg shadow-black/25'
                  : 'bg-[#0b0e11] border-[#2b2f36]/60 text-[#848e9c] hover:text-[#eaecef]'
              }`}
            >
              {sym} / USDT
            </button>
          ))}

          <button
            onClick={() => setReloadKey(prev => prev + 1)}
            className="p-1.5 bg-[#0b0e11] hover:bg-[#2b2f36]/65 border border-[#2b2f36] text-[#848e9c] hover:text-[#eaecef] rounded-lg transition-colors cursor-pointer focus:outline-none"
            title="Reload candlestick panel"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main split: TradingView Embedded Widget on the Left, Technical Gauges on the Right */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* TradingView candlestick frame widget area */}
        <div className="lg:col-span-2 bg-[#181a20] border border-[#2b2f36] rounded-3xl overflow-hidden shadow-2xl h-[560px] flex flex-col">
          <div className="py-3 px-4.5 bg-[#0b0e11]/40 border-b border-[#2b2f36] flex items-center justify-between text-xs">
            <span className="font-mono text-[10px] text-yellow-500 font-bold uppercase tracking-wider">
              BINANCE LIQUIDITY SPOT TICKER: {activeTvSymbol} — 15M INTERVAL
            </span>
            <div className="flex items-center gap-1.5 font-sans">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-500 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
              </span>
              <span className="text-[10px] text-[#848e9c] font-semibold uppercase">Feed Active</span>
            </div>
          </div>

          <div className="flex-1 w-full bg-[#0b0e11] relative">
            {/* Native TradingView Widget embedded iframe */}
            <iframe
              key={reloadKey}
              src={`https://s.tradingview.com/widgetembed/?frameElementId=tradingview_chart&symbol=${activeTvSymbol}&interval=15&theme=dark&style=1&timezone=Etc/UTC&withdateranges=1&hide_side_toolbar=0&allow_symbol_change=1&save_image=1&studies=%5B%5D`}
              width="100%"
              height="100%"
              style={{ border: 'none' }}
              title="TradingView advanced dynamic graph"
              allowFullScreen
            />
          </div>
        </div>

        {/* Technical Signals, SMA crossings, metrics summary column */}
        <div className="bg-[#181a20] border border-[#2b2f36] rounded-3xl p-5 shadow-2xl flex flex-col justify-between">
          <div className="space-y-4">
            <h3 className="text-sm font-sans font-bold text-[#eaecef] border-b border-[#2b2f36] pb-2.5 flex items-center gap-2">
              <Layers className="w-4.5 h-4.5 text-yellow-500" />
              Technical Indicators Signals
            </h3>

            <p className="text-xs text-[#848e9c] leading-relaxed mb-1 font-sans">
              Live quantitative indicators overview computed against the {selectedSymbol}/USDT historical liquidity metrics.
            </p>

            <div className="space-y-3 font-mono text-[11px]">
              {technicalIndicators.map((ind) => {
                const isBull = ind.signal.includes('BULL') || ind.signal.includes('BUY');
                const isBear = ind.signal.includes('BEAR') || ind.signal.includes('OVERBOUGHT');
                return (
                  <div key={ind.name} className="p-3 bg-[#0b0e11]/60 border border-[#2b2f36]/60 rounded-xl space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[#848e9c] font-semibold">{ind.name}</span>
                      <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                        isBull ? 'bg-green-500/10 text-green-500' : isBear ? 'bg-yellow-500/10 text-yellow-500' : 'bg-[#181a20] text-[#848e9c]'
                      }`}>
                        {ind.signal}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[#848e9c]/80">Current Computed Value:</span>
                      <span className="text-[#eaecef] font-bold">{ind.value}</span>
                    </div>
                    <p className="text-[10px] text-[#848e9c]/75 font-sans leading-snug mt-1">{ind.desc}</p>
                  </div>
                );
              })}
            </div>

          </div>

          <div className="pt-4.5 border-t border-[#2b2f36]/60 space-y-2">
            <button
              onClick={() => setActiveTab('terminal')}
              className="w-full py-2.5 bg-yellow-500 hover:bg-yellow-400 text-black font-sans font-bold text-[11px] uppercase tracking-wider rounded-xl transition-all shadow-md hover:shadow-yellow-500/10 cursor-pointer focus:outline-none"
            >
              EXECUTE DEMO TRADE WITH SIGNALS
            </button>
            <p className="text-[9px] text-[#848e9c]/60 text-center font-sans">
              All quantitative metrics are purely illustrative and for testing purposes.
            </p>
          </div>
        </div>

      </div>

    </div>
  );
}
