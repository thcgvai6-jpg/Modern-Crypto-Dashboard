import React, { useState } from 'react';
import { Search, ExternalLink, ArrowUpRight, ArrowDownRight, Compass, Flame, Radio, Award, Grid } from 'lucide-react';
import { Coin, MarketNews } from '../types';

interface MarketDashboardProps {
  coins: Coin[];
  setCoins: React.Dispatch<React.SetStateAction<Coin[]>>;
  setSelectedSymbol: (sym: string) => void;
  setActiveTab: (tab: string) => void;
}

export default function MarketDashboard({ coins, setSelectedSymbol, setActiveTab }: MarketDashboardProps) {
  const [search, setSearch] = useState('');
  const [selectedNewsCategory, setSelectedNewsCategory] = useState<string>('ALL');

  const filteredCoins = coins.filter(coin =>
    coin.name.toLowerCase().includes(search.toLowerCase()) ||
    coin.symbol.toLowerCase().includes(search.toLowerCase())
  );

  // Pre-seeded high quality actionable Crypto News with sentiments & impact weight
  const newsList: MarketNews[] = [
    {
      id: 'news_1',
      title: 'Global Regulatory Standard Adopted by 15 Central Banks for Stablecoin Settlements',
      source: 'TechFinance Daily',
      time: '1h ago',
      category: 'REGULATORY',
      sentiment: 'positive',
      impact: 'HIGH',
      summary: 'Central banks globally coordinated an operational alignment allowing regulated institutions to transact directly using certified fiat-collateralized digital tokens, drastically cutting costs.'
    },
    {
      id: 'news_2',
      title: 'Decentralized Layer-2 Network Hashrate Hits New High as Yield Aggregators Rise',
      source: 'OnChain Insight',
      time: '3h ago',
      category: 'ADOPTION',
      sentiment: 'positive',
      impact: 'MEDIUM',
      summary: 'Total locked value under major L2 rollup systems expanded another 12% over the weekend, fueled by fresh smart contract upgrades expanding capital efficiency and security throughput.'
    },
    {
      id: 'news_3',
      title: 'Macro Economic Headwinds: Inflation Data Hints Potential Margin Optimization Shifts',
      source: 'MacroSenti Feed',
      time: '5h ago',
      category: 'MACRO',
      sentiment: 'neutral',
      impact: 'HIGH',
      summary: 'Upcoming indices signals suggest high sovereign bond yields may pressure risk-on assets, but underlying digital currency accumulation by macro funds continues to stay strong.'
    },
    {
      id: 'news_4',
      title: 'Whale Alerts Trace $420M Bitcoin Outflow From Key Cold-Vault Reserves',
      source: 'SentiBot Scanner',
      time: '7h ago',
      category: 'BULLISH',
      sentiment: 'positive',
      impact: 'HIGH',
      summary: 'Large institutional accumulation pools transferred key ledger positions into cold offline vaults, illustrating robust long-term confidence and declining exchange sell pressures.'
    },
    {
      id: 'news_5',
      title: 'Smart Contract Vulnerability Patched in Multi-Chain Bridge Protocol',
      source: 'SecurChain Lab',
      time: '12h ago',
      category: 'BEARISH',
      sentiment: 'negative',
      impact: 'MEDIUM',
      summary: 'An emergency hotfix was executed after whitehats flagged a logic fault in bridge collateral contracts. No assets were drawn, but user skepticism sparked brief local liquidations.'
    }
  ];

  const filteredNews = selectedNewsCategory === 'ALL'
    ? newsList
    : newsList.filter(news => news.category === selectedNewsCategory);

  // Premium Cryptofinance Analysis Websites Integration list
  const analysisResources = [
    { name: 'TradingView Charts', url: 'https://www.tradingview.com/markets/cryptocurrencies/prices-all', desc: 'Real-time interactive technical analysis charts & scripts.', provider: 'TradingView' },
    { name: 'Binance Market Analysis', url: 'https://www.binance.com/en/markets/overview', desc: 'Live spot & perpetual order book analytics.', provider: 'Binance' },
    { name: 'DefiLlama Stats', url: 'https://defillama.com', desc: 'Comprehensive TVL, protocol fee dashboards & stats.', provider: 'DefiLlama' },
    { name: 'Glassnode Studio', url: 'https://studio.glassnode.com/metrics', desc: 'On-chain accumulation ratios & transactional graphs.', provider: 'Glassnode' },
    { name: 'Messari Research', url: 'https://messari.io', desc: 'Institutional fundamentals, asset profiles & token supply tables.', provider: 'Messari' },
    { name: 'CoinMarketCap Analytics', url: 'https://coinmarketcap.com', desc: 'Global pricing indexes, trading volume rankings & supply metrics.', provider: 'CoinMarketCap' }
  ];

  const handleQuickTrade = (symbol: string) => {
    setSelectedSymbol(symbol.toUpperCase());
    setActiveTab('terminal');
  };

  return (
    <div className="space-y-6">
      {/* Upper Grid Area: Global Markets Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Market Cap */}
        <div className="p-4 rounded-xl bg-[#181a20] border border-[#2b2f36] flex flex-col justify-between shadow-sm">
          <div className="text-xs font-mono text-[#848e9c] uppercase tracking-wider">Total Crypto Cap</div>
          <p className="text-xl font-mono text-[#eaecef] font-bold mt-2">$2.94 Trillion</p>
          <div className="flex items-[#eaecef] gap-1.5 text-xs font-semibold text-green-500 mt-1">
            <ArrowUpRight className="w-4 h-4 text-green-500" />
            +4.38% (24h)
          </div>
        </div>

        {/* 24h Global Volume */}
        <div className="p-4 rounded-xl bg-[#181a20] border border-[#2b2f36] flex flex-col justify-between shadow-sm">
          <div className="text-xs font-mono text-[#848e9c] uppercase tracking-wider">24h Global Volume</div>
          <p className="text-xl font-mono text-[#eaecef] font-bold mt-2">$114.82 Billion</p>
          <span className="text-[#848e9c] text-[11px] font-mono mt-1">Normalized exchange activity</span>
        </div>

        {/* BTC Dominance */}
        <div className="p-4 rounded-xl bg-[#181a20] border border-[#2b2f36] flex flex-col justify-between shadow-sm">
          <div className="text-xs font-mono text-[#848e9c] uppercase tracking-wider">BTC Dominance</div>
          <p className="text-xl font-mono text-[#eaecef] font-semibold mt-2">56.4%</p>
          <div className="w-full bg-[#0b0e11] h-1.5 rounded-full mt-2.5 overflow-hidden border border-[#2b2f36]/30">
            <div className="bg-yellow-500 h-full rounded-full" style={{ width: '56.4%' }}></div>
          </div>
        </div>

        {/* Fear & Greed Index */}
        <div className="p-4 rounded-xl bg-[#181a20] border border-[#2b2f36] flex flex-col justify-between shadow-sm">
          <div className="text-xs font-mono text-[#848e9c] uppercase tracking-wider">Fear & Greed Index</div>
          <p className="text-xl font-mono text-yellow-500 font-bold mt-2">78 / 100</p>
          <div className="flex items-center gap-1.5 text-xs text-[#848e9c] mt-1">
            <Flame className="w-4 h-4 text-yellow-500 fill-yellow-500/20" />
            Extreme Greed Zone
          </div>
        </div>
      </div>

      {/* Main split: Table overview on the left, interactive fundamentals analysis resource sidebar on the right */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Live Prices Ticker Table: Grid cols 2 */}
        <div className="lg:col-span-2 bg-[#181a20] border border-[#2b2f36] rounded-2xl overflow-hidden shadow-xl">
          <div className="p-5 border-b border-[#2b2f36] bg-[#1a1d24] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h2 className="text-base text-[#eaecef] font-sans font-bold flex items-center gap-2">
                <Compass className="w-5 h-5 text-yellow-500 animate-spin" style={{ animationDuration: '8s' }} />
                Real-Time Spot Markets
              </h2>
              <p className="text-[11px] text-[#848e9c] mt-0.5">Live index tracks relative spot assets and volume activity</p>
            </div>

            {/* Search Input */}
            <div className="relative">
              <input
                type="text"
                placeholder="Search symbol (e.g. BTC, ETH)..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full sm:w-64 bg-[#0b0e11] border border-[#2b2f36] rounded-lg px-3.5 py-1.5 pl-9 text-xs text-[#eaecef] placeholder-slate-500 focus:outline-none focus:border-yellow-500 transition-colors"
              />
              <Search className="absolute left-3 top-2 w-3.5 h-3.5 text-slate-500" />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left font-sans text-xs">
              <thead>
                <tr className="bg-[#0b0e11] border-b border-[#2b2f36] text-[#848e9c] font-mono text-[10px] uppercase tracking-wider">
                  <th className="py-3 px-4"># Rank</th>
                  <th className="py-3 px-4">Asset Name</th>
                  <th className="py-3 px-4 text-right">Live Index Price</th>
                  <th className="py-3 px-4 text-right">24h Shift</th>
                  <th className="py-3 px-4 text-right">24h Vol</th>
                  <th className="py-3 px-4 text-center">Simulated Trading</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2b2f36]/40 bg-[#181a20]">
                {filteredCoins.map((coin) => {
                  const isPositive = coin.price_change_percentage_24h >= 0;
                  return (
                    <tr key={coin.id} className="hover:bg-[#2b2f36]/20 transition-colors">
                      <td className="py-3.5 px-4 text-[#848e9c] font-mono">#{coin.market_cap_rank}</td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5">
                          <img src={coin.image} alt={coin.name} className="w-6 h-6 rounded-full border border-[#2b2f36]/50" />
                          <div>
                            <span className="text-[#eaecef] font-semibold block">{coin.name}</span>
                            <span className="text-[10px] text-[#848e9c] font-mono uppercase">{coin.symbol}</span>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-right text-[#eaecef] font-mono font-medium">
                        ${coin.current_price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 6 })}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono">
                        <span className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-medium leading-none ${
                          isPositive ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'
                        }`}>
                          {isPositive ? '+' : ''}
                          {coin.price_change_percentage_24h.toFixed(2)}%
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right text-[#848e9c] font-mono">
                        ${coin.total_volume.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <button
                          onClick={() => handleQuickTrade(coin.symbol)}
                          className="px-2.5 py-1 text-[10px] font-mono font-medium text-yellow-500 bg-yellow-500/5 hover:bg-yellow-500/15 border border-yellow-500/25 rounded transition-all cursor-pointer"
                        >
                          TRADE {coin.symbol.toUpperCase()}
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {filteredCoins.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-[#848e9c] font-mono text-xs">
                      No matching assets found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Integration Websites & Fundamental analysis Panel */}
        <div className="bg-[#181a20] border border-[#2b2f36] rounded-2xl p-5 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-[#2b2f36] pb-3 mb-4">
              <h2 className="text-sm text-[#eaecef] font-sans font-bold flex items-center gap-1.5">
                <Grid className="w-4 h-4 text-yellow-500 animate-pulse" />
                Crypto Analytics Integration
              </h2>
              <span className="text-[9px] font-mono uppercase bg-[#2b2f36] px-2 py-0.5 border border-[#2b2f36] text-yellow-500 rounded-lg">Pro Tools</span>
            </div>
            
            <p className="text-[#848e9c] text-xs mb-4 leading-relaxed">
              We aggregate and sync data structures directly from global cryptocurrency analysts and technical authorities. Connect to deep technical metrics, indicators, and charts.
            </p>

            {/* Resources list cards */}
            <div className="space-y-2.5">
              {analysisResources.map((res) => (
                <a
                  key={res.name}
                  href={res.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block p-3 rounded-lg bg-[#0b0e11] border border-[#2b2f36]/60 hover:border-yellow-500/40 transition-all group"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-mono text-yellow-500 font-semibold group-hover:text-yellow-400">{res.name}</span>
                    <ExternalLink className="w-3 h-3 text-[#848e9c] group-hover:text-yellow-500 transition-colors" />
                  </div>
                  <p className="text-[10px] text-[#848e9c] mt-1 leading-snug">{res.desc}</p>
                  <span className="text-[8px] font-mono uppercase text-[#848e9c]/60 mt-1.5 block">Official Integrated Partner — {res.provider}</span>
                </a>
              ))}
            </div>
          </div>

          <div className="mt-5 p-3 rounded-lg bg-yellow-500/5 border border-yellow-500/10 text-center">
            <p className="text-[10px] text-[#848e9c] leading-relaxed">
              Need active visual alerts and smart trading signals? Open the <button onClick={() => setActiveTab('analysis')} className="text-yellow-500 hover:underline font-semibold font-sans cursor-pointer focus:outline-none">TradingView Advanced Panel</button> or explore our <button onClick={() => setActiveTab('chatbot')} className="text-yellow-500 hover:underline font-semibold font-sans cursor-pointer focus:outline-none">Gemini AI advisor</button>.
            </p>
          </div>
        </div>

      </div>

      {/* Grid: Live Analytical Sentiments & Alerts list at bottom */}
      <div className="bg-[#181a20] border border-[#2b2f36] rounded-2xl p-5 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-[#2b2f36] pb-3 mb-4 gap-3">
          <div>
            <h3 className="text-base text-[#eaecef] font-sans font-bold flex items-center gap-1.5">
              <Radio className="w-4 h-4 text-yellow-500 animate-pulse" />
              CryptoNex Real-time Analytical Feed
            </h3>
            <p className="text-[11px] text-[#848e9c]">Live sentiment analysis logs on macroeconomic, adoption and bullish signals</p>
          </div>
          
          {/* Categories filters */}
          <div className="flex items-center gap-1 flex-wrap">
            {['ALL', 'BULLISH', 'MACRO', 'AFFECT', 'REGULATORY', 'ADOPTION'].map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedNewsCategory(cat === 'AFFECT' ? 'BEARISH' : cat)}
                className={`px-2.5 py-1 text-[9px] font-mono rounded cursor-pointer ${
                  (selectedNewsCategory === cat || (cat === 'AFFECT' && selectedNewsCategory === 'BEARISH'))
                    ? 'bg-yellow-500/15 text-yellow-500 border border-yellow-500/30 font-semibold'
                    : 'bg-[#0b0e11] text-[#848e9c] hover:text-[#eaecef] border border-[#2b2f36]/40'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Custom Staggered Alerts grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredNews.map((news) => {
            const isPos = news.sentiment === 'positive';
            const isNeg = news.sentiment === 'negative';
            return (
              <div key={news.id} className="p-3.5 rounded-xl bg-[#0b0e11] border border-[#2b2f36]/60 hover:border-[#2b2f36] transition-colors flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[9px] font-mono uppercase bg-[#181a20] px-2 py-0.5 text-[#848e9c] border border-[#2b2f36] rounded">
                      {news.category}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span className={`text-[9px] font-mono uppercase font-semibold pl-1.5 pr-1.5 pt-0.5 pb-0.5 rounded ${
                        isPos ? 'bg-green-500/10 text-green-500' : isNeg ? 'bg-red-500/10 text-red-500' : 'bg-[#181a20] text-[#848e9c]'
                      }`}>
                        {news.sentiment.toUpperCase()} SENTIMENT
                      </span>
                      <span className={`text-[9px] font-mono leading-none font-bold ${
                        news.impact === 'HIGH' ? 'text-red-500' : 'text-[#848e9c]'
                      }`}>
                        IMPACT: {news.impact}
                      </span>
                    </div>
                  </div>
                  <h4 className="text-[#eaecef] text-xs font-semibold hover:text-yellow-500 transition-colors leading-snug">{news.title}</h4>
                  <p className="text-[11px] text-[#848e9c] mt-1 line-clamp-2 leading-relaxed">{news.summary}</p>
                </div>
                
                <div className="flex items-center justify-between border-t border-[#2b2f36]/40 mt-3 pt-2 text-[10px] text-[#848e9c]/80">
                  <span className="font-mono flex items-center gap-1 text-[#848e9c] font-semibold">
                    <Award className="w-3 h-3 text-yellow-500" />
                    {news.source}
                  </span>
                  <span className="font-mono text-[#848e9c]/60">{news.time}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
