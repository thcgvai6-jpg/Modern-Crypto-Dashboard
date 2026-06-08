import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import MarketDashboard from './components/MarketDashboard';
import InteractiveTerminal from './components/InteractiveTerminal';
import TechnicalAnalysis from './components/TechnicalAnalysis';
import SentiBot from './components/SentiBot';
import { Coin, TradeHistory, LeveragePosition } from './types';

// Structured fallback coins array in case CoinGecko free tier rate limits the preview
const mockCoins: Coin[] = [
  {
    id: 'bitcoin',
    symbol: 'btc',
    name: 'Bitcoin',
    image: 'https://assets.coingecko.com/coins/images/1/large/bitcoin.png',
    current_price: 92450.00,
    market_cap: 1812045902110,
    market_cap_rank: 1,
    fully_diluted_valuation: 1941450000000,
    total_volume: 48924011244,
    high_24h: 93100.00,
    low_24h: 91800.00,
    price_change_24h: 650.00,
    price_change_percentage_24h: 0.71,
    market_cap_change_24h: 12401103,
    market_cap_change_percentage_24h: 0.68,
    circulating_supply: 19600000,
    total_supply: 21000000,
max_supply: 21000000,
    ath: 98450.00,
    ath_change_percentage: -6.09,
    ath_date: '2024-11-20T21:00:00Z',
    atl: 67.81,
    atl_change_percentage: 136200.5,
    atl_date: '2013-07-05T00:00:00Z',
    last_updated: new Date().toISOString()
  },
  {
    id: 'ethereum',
    symbol: 'eth',
    name: 'Ethereum',
    image: 'https://assets.coingecko.com/coins/images/279/large/ethereum.png',
    current_price: 3120.50,
    market_cap: 375124012110,
    market_cap_rank: 2,
    fully_diluted_valuation: null,
    total_volume: 24891104523,
    high_24h: 3150.00,
    low_24h: 3040.00,
    price_change_24h: 70.20,
    price_change_percentage_24h: 2.30,
    market_cap_change_24h: 8401103,
    market_cap_change_percentage_24h: 2.29,
    circulating_supply: 120250000,
    total_supply: 120250000,
    max_supply: null,
    ath: 4878.26,
    ath_change_percentage: -36.01,
    ath_date: '2021-11-10T14:24:11.849Z',
    atl: 0.43,
    atl_change_percentage: 725500.2,
    atl_date: '2015-10-20T00:00:00Z',
    last_updated: new Date().toISOString()
  },
  {
    id: 'solana',
    symbol: 'sol',
    name: 'Solana',
    image: 'https://assets.coingecko.com/coins/images/4128/large/solana.png',
    current_price: 184.20,
    market_cap: 85942110432,
    market_cap_rank: 3,
    fully_diluted_valuation: null,
    total_volume: 5124011520,
    high_24h: 186.50,
    low_24h: 178.10,
    price_change_24h: 5.80,
    price_change_percentage_24h: 3.25,
    market_cap_change_24h: 2450110,
    market_cap_change_percentage_24h: 3.12,
    circulating_supply: 467200000,
    total_supply: 578000000,
    max_supply: null,
    ath: 259.96,
    ath_change_percentage: -29.13,
    ath_date: '2021-11-06T21:54:35.825Z',
    atl: 0.50,
    atl_change_percentage: 36740.0,
    atl_date: '2020-05-11T19:43:55.825Z',
    last_updated: new Date().toISOString()
  },
  {
    id: 'binancecoin',
    symbol: 'bnb',
    name: 'BNB',
    image: 'https://assets.coingecko.com/coins/images/825/large/bnb-icon2_2x.png',
    current_price: 610.75,
    market_cap: 89452011244,
    market_cap_rank: 4,
    fully_diluted_valuation: 89452011244,
    total_volume: 1894211043,
    high_24h: 614.00,
    low_24h: 598.00,
    price_change_24h: -1.25,
    price_change_percentage_24h: -0.20,
    market_cap_change_24h: -1102550,
    market_cap_change_percentage_24h: -0.12,
    circulating_supply: 146000000,
    total_supply: 200000000,
    max_supply: 200000000,
    ath: 724.81,
    ath_change_percentage: -15.73,
    ath_date: '2024-06-06T15:00:00Z',
    atl: 0.03,
    atl_change_percentage: 2035000.1,
    atl_date: '2017-08-01T00:00:00Z',
    last_updated: new Date().toISOString()
  }
];

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [selectedSymbol, setSelectedSymbol] = useState<string>('BTC');
  const [coins, setCoins] = useState<Coin[]>(mockCoins);
  
  // Real-time server simulation trade states
  const [usdBalance, setUsdBalance] = useState<number>(100000);
  const [tradeHistory, setTradeHistory] = useState<TradeHistory[]>([]);
  const [leveragePositions, setLeveragePositions] = useState<LeveragePosition[]>([]);
  const [refreshBalancesCounter, setRefreshBalancesCounter] = useState(0);

  // Synchronize coin market details from Coingecko
  useEffect(() => {
    const fetchMarketCoins = async () => {
      try {
        const response = await fetch(
          'https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=bitcoin,ethereum,solana,binancecoin&order=market_cap_desc&per_page=10&page=1&sparkline=false&price_change_percentage=1h,24h,7d'
        );
        if (response.ok) {
          const data = await response.json();
          if (Array.isArray(data) && data.length > 0) {
            setCoins(data);
          }
        }
      } catch (e) {
        // Fall back gracefully to preset metrics on rate throttling or network cuts
        console.warn('Coingecko limited. Active fallback simulated ratios enabled: ', e);
      }
    };

    fetchMarketCoins();
    const interval = setInterval(fetchMarketCoins, 25000); // refresh every 25s
    return () => clearInterval(interval);
  }, []);

  // Sync virtual balances and history from express backend
  const triggerRefreshBalances = () => {
    setRefreshBalancesCounter(p => p + 1);
  };

  useEffect(() => {
    const fetchTradeState = async () => {
      try {
        const res = await fetch('/api/trade/state');
        if (res.ok) {
          const data = await res.json();
          setUsdBalance(data.balances.usd);
          setTradeHistory(data.history);
          setLeveragePositions(data.positions);
        }
      } catch (e) {
        console.error('Core back-end server endpoint of simulated trading offline:', e);
      }
    };

    fetchTradeState();
  }, [refreshBalancesCounter]);

  // Periodic polling for perpetual position changes and coin index updating which triggers fine-re-calculations
  useEffect(() => {
    const pollInterval = setInterval(() => {
      setRefreshBalancesCounter(p => p + 1);
    }, 5000);
    return () => clearInterval(pollInterval);
  }, []);

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#0b0e11] text-[#eaecef] font-sans select-none">
      
      {/* 1. Left Navigation Menu Side column */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        usdBalance={usdBalance}
      />

      {/* 2. Main content view block */}
      <main className="flex-1 flex flex-col h-screen overflow-y-auto bg-[#0b0e11]">
        
        {/* Decorative subtle header line with live tickers */}
        <header className="border-b border-[#2b2f36] bg-[#181a20]/90 sticky top-0 backdrop-blur-md z-40 px-8 py-4.5 flex items-center justify-between">
          <div>
            <span className="text-[10px] text-yellow-500 font-mono uppercase tracking-widest font-semibold block">INTELLIGENT TRADING PORTAL</span>
            <div className="flex items-center gap-2 mt-0.5">
              <h1 className="text-lg text-[#eaecef] font-bold leading-none capitalize font-sans">
                {activeTab === 'analysis' ? 'Candles Chart' : activeTab === 'chatbot' ? 'AI Analytical SentiBot' : activeTab === 'terminal' ? 'Interactive Terminal' : 'Markets Dashboard'}
              </h1>
            </div>
          </div>

          {/* Mini active assets floating widgets */}
          <div className="hidden md:flex items-center gap-4 font-mono text-[11px] h-full">
            {coins.slice(0, 3).map(c => {
              const isGain = c.price_change_percentage_24h >= 0;
              return (
                <div key={c.id} className="bg-[#0b0e11] border border-[#2b2f36] rounded-lg px-3 py-1.5 flex items-center gap-2">
                  <span className="text-[#848e9c] font-bold uppercase">{c.symbol}</span>
                  <span className="text-[#eaecef] font-semibold">${c.current_price.toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
                  <span className={isGain ? 'text-green-500 font-bold' : 'text-red-500 font-bold'}>
                    {isGain ? '▲' : '▼'}{Math.abs(c.price_change_percentage_24h).toFixed(1)}%
                  </span>
                </div>
              );
            })}
          </div>
        </header>

        {/* Render Active View Tab */}
        <div className="p-8 flex-1 bg-[#0b0e11]">
          {activeTab === 'dashboard' && (
            <MarketDashboard
              coins={coins}
              setCoins={setCoins}
              setSelectedSymbol={setSelectedSymbol}
              setActiveTab={setActiveTab}
            />
          )}

          {activeTab === 'terminal' && (
            <InteractiveTerminal
              coins={coins}
              selectedSymbol={selectedSymbol}
              setSelectedSymbol={setSelectedSymbol}
              usdBalance={usdBalance}
              triggerRefreshBalances={triggerRefreshBalances}
              tradeHistory={tradeHistory}
              leveragePositions={leveragePositions}
            />
          )}

          {activeTab === 'analysis' && (
            <TechnicalAnalysis
              coins={coins}
              selectedSymbol={selectedSymbol}
              setSelectedSymbol={setSelectedSymbol}
              setActiveTab={setActiveTab}
            />
          )}

          {activeTab === 'chatbot' && (
            <SentiBot />
          )}
        </div>

      </main>
    </div>
  );
}
