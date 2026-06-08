import React, { useState, useEffect } from 'react';
import { Play, RotateCcw, TrendingUp, TrendingDown, ArrowDownLeft, Trash2, Layers, Coins, ShieldCheck, Activity } from 'lucide-react';
import { Coin, TradeHistory, LeveragePosition } from '../types';

interface InteractiveTerminalProps {
  coins: Coin[];
  selectedSymbol: string;
  setSelectedSymbol: (sym: string) => void;
  usdBalance: number;
  triggerRefreshBalances: () => void;
  tradeHistory: TradeHistory[];
  leveragePositions: LeveragePosition[];
}

export default function InteractiveTerminal({
  coins,
  selectedSymbol,
  setSelectedSymbol,
  usdBalance,
  triggerRefreshBalances,
  tradeHistory,
  leveragePositions
}: InteractiveTerminalProps) {
  const [tradeMode, setTradeMode] = useState<'SPOT' | 'PERPETUAL'>('SPOT');
  const [orderType, setOrderType] = useState<'MARKET' | 'LIMIT'>('MARKET');
  const [orderSide, setOrderSide] = useState<'BUY' | 'SELL'>('BUY');
  const [orderPrice, setOrderPrice] = useState<string>('');
  const [orderAmount, setOrderAmount] = useState<string>('0.1');
  const [leverage, setLeverage] = useState<number>(10);
  const [orderStatusMsg, setOrderStatusMsg] = useState<{ text: string; error: boolean } | null>(null);

  // Coins catalog for dropdown
  const subSymbols = ['BTC', 'ETH', 'SOL', 'BNB'];
  const activeCoin = coins.find(c => c.symbol.toUpperCase() === selectedSymbol) || coins[0];

  // Auto-sync Limit order price to current coin price on switch
  useEffect(() => {
    if (activeCoin) {
      setOrderPrice(activeCoin.current_price.toFixed(2));
    }
  }, [selectedSymbol, activeCoin]);

  // Handle transaction execute trigger
  const handleExecuteTrade = async (e: React.FormEvent) => {
    e.preventDefault();
    setOrderStatusMsg(null);

    const price = orderType === 'MARKET' ? activeCoin.current_price : parseFloat(orderPrice);
    const amount = parseFloat(orderAmount);

    if (isNaN(amount) || amount <= 0) {
      setOrderStatusMsg({ text: 'Please enter a valid amount', error: true });
      return;
    }
    if (orderType === 'LIMIT' && (isNaN(price) || price <= 0)) {
      setOrderStatusMsg({ text: 'Please enter a valid limit price', error: true });
      return;
    }

    try {
      const response = await fetch('/api/trade/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          symbol: activeCoin.symbol,
          side: orderSide,
          type: tradeMode === 'PERPETUAL' ? 'LEVERAGE' : orderType,
          price: price.toString(),
          amount: amount.toString(),
          leverage: leverage
        })
      });

      const data = await response.json();
      if (!response.ok) {
        setOrderStatusMsg({ text: data.error || 'Execution failed', error: true });
        return;
      }

      setOrderStatusMsg({
        text: `Simulated ${orderSide} order executed successfully! ${amount} ${selectedSymbol} at $${price.toLocaleString()}`,
        error: false
      });
      // Clear status message after 4s
      setTimeout(() => setOrderStatusMsg(null), 4000);

      triggerRefreshBalances();
    } catch (error: any) {
      setOrderStatusMsg({ text: 'Failed to communicate with back-end: ' + error.message, error: true });
    }
  };

  // Trigger simulated balance rest
  const handleResetAccount = async () => {
    if (window.confirm('Are you sure you want to reset your virtual trading account and transaction metrics to default?')) {
      try {
        const response = await fetch('/api/trade/reset', { method: 'POST' });
        if (response.ok) {
          triggerRefreshBalances();
          setOrderStatusMsg({ text: 'Demonstrative wallet balance reset successfully!', error: false });
          setTimeout(() => setOrderStatusMsg(null), 3500);
        }
      } catch (e: any) {
        console.error(e);
      }
    }
  };

  // Close active leverageposition entry
  const handleClosePosition = async (id: string) => {
    const pos = leveragePositions.find(p => p.id === id);
    if (!pos) return;

    const currentCoinObj = coins.find(c => c.symbol.toUpperCase() === pos.symbol) || activeCoin;
    try {
      const response = await fetch('/api/trade/close-position', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id,
          currentPrice: currentCoinObj.current_price.toString()
        })
      });

      if (response.ok) {
        setOrderStatusMsg({ text: `Position closed successfully. Settled at $${currentCoinObj.current_price.toLocaleString()}`, error: false });
        setTimeout(() => setOrderStatusMsg(null), 3000);
        triggerRefreshBalances();
      }
    } catch (e: any) {
      console.error(e);
    }
  };

  // Auto layout percentage selector helper
  const handlePctSelect = (pct: number) => {
    if (!activeCoin) return;
    const price = orderType === 'MARKET' ? activeCoin.current_price : parseFloat(orderPrice);
    if (orderSide === 'BUY') {
      const totalAffordableUSD = usdBalance * pct;
      const amountToBuy = tradeMode === 'PERPETUAL' 
        ? (totalAffordableUSD * leverage) / price
        : totalAffordableUSD / price;
      setOrderAmount(amountToBuy.toFixed(4));
    } else {
      // Selling: use default balance stats if synced on client
      setOrderAmount('1.0'); // defaults standard
    }
  };

  // Simulate dynamically fluctuating order book bid/ask vectors
  const [bids, setBids] = useState<Array<{ price: number; amount: number }>>([]);
  const [asks, setAsks] = useState<Array<{ price: number; amount: number }>>([]);

  useEffect(() => {
    if (!activeCoin) return;
    const baseVal = activeCoin.current_price;
    
    const generateBooks = () => {
      const newAsks = Array.from({ length: 6 }).map((_, i) => ({
        price: baseVal + (0.00045 * (i + 1) * baseVal),
        amount: Math.random() * 2.5 + 0.1
      })).reverse(); // asks are descending to show high price first

      const newBids = Array.from({ length: 6 }).map((_, i) => ({
        price: baseVal - (0.00045 * (i + 1) * baseVal),
        amount: Math.random() * 2.5 + 0.1
      }));

      setAsks(newAsks);
      setBids(newBids);
    };

    generateBooks();
    const t = setInterval(generateBooks, 2500);
    return () => clearInterval(t);
  }, [activeCoin, selectedSymbol]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Column 1 & 2: Main Terminal Orders Form & Order Books */}
        <div className="lg:col-span-2 bg-[#181a20] border border-[#2b2f36] rounded-2xl overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-5 divide-y md:divide-y-0 md:divide-x divide-[#2b2f36]">
          
          {/* Order Forms - left grid span-3 */}
          <div className="md:col-span-3 p-5 flex flex-col justify-between bg-[#181a20]">
            <div>
              <div className="flex items-center justify-between mb-4 border-b border-[#2b2f36] pb-3">
                <div className="flex items-center gap-2">
                  <Activity className="w-5 h-5 text-yellow-500 animate-pulse" />
                  <span className="text-sm font-sans font-bold text-[#eaecef]">Advanced Trading Engine</span>
                </div>
                
                {/* Switch SPOT vs LEVERAGE */}
                <div className="bg-[#0b0e11] p-1 rounded-lg border border-[#2b2f36] flex gap-1">
                  <button
                    onClick={() => setTradeMode('SPOT')}
                    className={`px-3 py-1 rounded text-[10px] font-mono font-medium transition-all cursor-pointer focus:outline-none ${
                      tradeMode === 'SPOT' ? 'bg-[#2b2f36] text-yellow-500 border border-yellow-500/20' : 'text-[#848e9c] hover:text-[#eaecef]'
                    }`}
                  >
                    SPOT
                  </button>
                  <button
                    onClick={() => setTradeMode('PERPETUAL')}
                    className={`px-3 py-1 rounded text-[10px] font-mono font-medium transition-all cursor-pointer focus:outline-none ${
                      tradeMode === 'PERPETUAL' ? 'bg-[#2b2f36] text-yellow-500 border border-yellow-500/20' : 'text-[#848e9c] hover:text-[#eaecef]'
                    }`}
                  >
                    PERP 100x
                  </button>
                </div>
              </div>

              {/* Status Indicator Alerts inside form */}
              {orderStatusMsg && (
                <div className={`p-3 rounded-lg text-xs leading-relaxed border mb-4  ${
                  orderStatusMsg.error 
                    ? 'bg-red-500/10 border-red-500/20 text-red-500' 
                    : 'bg-green-500/10 border-green-500/20 text-green-500'
                }`}>
                  {orderStatusMsg.text}
                </div>
              )}

              {/* Symbol selector dropdown */}
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] text-[#848e9c] font-mono uppercase tracking-wider block mb-1">Trading Asset</label>
                    <select
                      value={selectedSymbol}
                      onChange={(e) => setSelectedSymbol(e.target.value)}
                      className="w-full bg-[#0b0e11] border border-[#2b2f36] rounded-lg px-3 py-2 text-xs font-mono text-[#eaecef] focus:outline-none focus:border-yellow-500 cursor-pointer"
                    >
                      {subSymbols.map(sym => (
                        <option key={sym} value={sym}>{sym} / USDT</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] text-[#848e9c] font-mono uppercase tracking-wider block mb-1">Execution Action</label>
                    <div className="grid grid-cols-2 bg-[#0b0e11] p-1 rounded-lg border border-[#2b2f36]">
                      <button
                        type="button"
                        onClick={() => setOrderSide('BUY')}
                        className={`py-1 rounded text-[10px] font-sans font-bold transition-all cursor-pointer focus:outline-none ${
                          orderSide === 'BUY' ? 'bg-green-500 text-black shadow-md' : 'text-[#848e9c] hover:text-[#eaecef]'
                        }`}
                      >
                        BUY
                      </button>
                      <button
                        type="button"
                        onClick={() => setOrderSide('SELL')}
                        className={`py-1 rounded text-[10px] font-sans font-bold transition-all cursor-pointer focus:outline-none ${
                          orderSide === 'SELL' ? 'bg-red-500 text-white shadow-md' : 'text-[#848e9c] hover:text-[#eaecef]'
                        }`}
                      >
                        SELL
                      </button>
                    </div>
                  </div>
                </div>

                {/* Form Elements */}
                <form onSubmit={handleExecuteTrade} className="space-y-3.5">
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setOrderType('MARKET')}
                      className={`py-2 text-[10px] font-mono rounded-lg border transition-all cursor-pointer focus:outline-none ${
                        orderType === 'MARKET' ? 'bg-yellow-500/5 border-yellow-500/30 text-yellow-500' : 'bg-[#0b0e11] border-transparent text-[#848e9c]'
                      }`}
                    >
                      MARKET ORDER
                    </button>
                    <button
                      type="button"
                      onClick={() => setOrderType('LIMIT')}
                      className={`py-2 text-[10px] font-mono rounded-lg border transition-all cursor-pointer focus:outline-none ${
                        orderType === 'LIMIT' ? 'bg-yellow-500/5 border-yellow-500/30 text-yellow-500' : 'bg-[#0b0e11] border-transparent text-[#848e9c]'
                      }`}
                    >
                      LIMIT ORDER
                    </button>
                  </div>

                  {/* Limit Price Input */}
                  {orderType === 'LIMIT' && (
                    <div>
                      <label className="text-[10px] text-[#848e9c] font-mono uppercase tracking-wider block mb-1">Limit Target Price (USD)</label>
                      <div className="relative">
                        <input
                          type="number"
                          step="any"
                          value={orderPrice}
                          onChange={(e) => setOrderPrice(e.target.value)}
                          className="w-full bg-[#0b0e11] border border-[#2b2f36] rounded-lg px-3 py-2 text-xs text-[#eaecef] font-mono focus:outline-none focus:border-yellow-500"
                        />
                        <span className="absolute right-3 top-2 text-[10px] text-[#848e9c] font-mono">USDT</span>
                      </div>
                    </div>
                  )}

                  {/* Amount Input */}
                  <div>
                    <label className="text-[10px] text-[#848e9c] font-mono uppercase tracking-wider block mb-1">Trading Amount ({selectedSymbol})</label>
                    <div className="relative">
                      <input
                        type="number"
                        step="any"
                        value={orderAmount}
                        onChange={(e) => setOrderAmount(e.target.value)}
                        className="w-full bg-[#0b0e11] border border-[#2b2f36] rounded-lg px-3 py-2 text-xs text-[#eaecef] font-mono focus:outline-none focus:border-yellow-500"
                      />
                      <span className="absolute right-3 top-2 text-[10px] text-[#848e9c] font-mono">{selectedSymbol}</span>
                    </div>
                  </div>

                  {/* Percentage shortcuts */}
                  <div className="grid grid-cols-4 gap-2">
                    {[0.25, 0.50, 0.75, 1.0].map(pct => (
                      <button
                        key={pct}
                        type="button"
                        onClick={() => handlePctSelect(pct)}
                        className="py-1 bg-[#0b0e11] hover:bg-[#2b2f36]/60 border border-[#2b2f36]/60 hover:border-yellow-500/30 text-[#848e9c] hover:text-[#eaecef] rounded font-mono text-[10px] cursor-pointer"
                      >
                        {pct * 100}%
                      </button>
                    ))}
                  </div>

                  {/* Perpetual Leverage details */}
                  {tradeMode === 'PERPETUAL' && (
                    <div className="p-3 bg-yellow-500/5 border border-yellow-500/10 rounded-xl space-y-2.5">
                      <div className="flex items-center justify-between text-[11px] font-mono">
                        <span className="text-[#848e9c]">Position Leverage:</span>
                        <span className="text-yellow-500 font-bold">{leverage}x Slider</span>
                      </div>
                      <input
                        type="range"
                        min="2"
                        max="100"
                        value={leverage}
                        onChange={(e) => setLeverage(parseInt(e.target.value))}
                        className="w-full accent-yellow-500 bg-[#0b0e11] rounded-lg appearance-none h-1"
                      />
                      <div className="flex items-center justify-between border-t border-[#2b2f36]/60 pt-2 text-[10px] font-mono">
                        <span className="text-[#848e9c]">Maintenance Margin:</span>
                        <span className="text-[#eaecef] font-bold">
                          ${(( (orderType === 'MARKET' ? activeCoin?.current_price : parseFloat(orderPrice)) * parseFloat(orderAmount) ) / leverage).toLocaleString(undefined, { maximumFractionDigits: 2 })} USDT
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Big order submit button */}
                  <button
                    type="submit"
                    className={`w-full py-3 rounded-xl font-mono text-xs font-bold uppercase tracking-wider transition-all duration-150 cursor-pointer ${
                      orderSide === 'BUY' 
                        ? 'bg-green-500 text-black hover:bg-green-600 shadow-[0_4px_15px_rgba(34,197,94,0.2)]'
                        : 'bg-red-500 text-white hover:bg-red-600 shadow-[0_4px_15px_rgba(239,68,68,0.2)]'
                    }`}
                  >
                    PLACE DEMO {orderSide} ORDER
                  </button>
                </form>
              </div>
            </div>

            <div className="border-t border-[#2b2f36] mt-5 pt-3 flex items-center justify-between text-[10px] text-[#848e9c] font-mono">
              <span className="flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-green-500" />
                Integrated simulated execution
              </span>
              <span>100% risk-free demo account</span>
            </div>
          </div>

          {/* Interactive simulated Order Books list - right grid span-2 */}
          <div className="md:col-span-2 p-4 bg-[#14171d] font-mono text-[10px] flex flex-col justify-between">
            <div>
              <div className="text-xs font-sans font-bold text-[#eaecef] uppercase tracking-wider mb-3 flex items-center justify-between border-b border-[#2b2f36]/40 pb-2">
                <span>Real-Time Order Book</span>
                <span className="text-[9px] font-medium text-[#848e9c]">Spread: 0.05%</span>
              </div>

              {/* Header */}
              <div className="grid grid-cols-3 text-[#848e9c] border-b border-[#2b2f36]/40 pb-1 flex-shrink-0 text-right font-mono uppercase tracking-wider text-[9px]">
                <span className="text-left">Price (USDT)</span>
                <span>Size ({selectedSymbol})</span>
                <span>Total</span>
              </div>

              {/* Asks list - red */}
              <div className="space-y-1 my-2 flex flex-col justify-end text-right font-mono">
                {asks.map((ask, i) => (
                  <div key={i} className="grid grid-cols-3 text-red-500 h-4 items-center">
                    <span className="text-left font-medium">{ask.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                    <span className="text-[#848e9c]">{ask.amount.toFixed(4)}</span>
                    <span className="text-[#848e9c]/60">${(ask.price * ask.amount).toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
                  </div>
                ))}
              </div>

              {/* Middle index spread value */}
              <div className="py-2.5 my-1.5 border-t border-b border-[#2b2f36] bg-[#0b0e11] flex justify-between items-center px-2 text-right">
                <span className="text-[#848e9c] text-left font-sans text-[9px] tracking-wider uppercase">MARKET:</span>
                <span className={`text-sm font-bold font-mono flex items-center gap-1 ${Math.random() > 0.45 ? 'text-green-500' : 'text-red-500'}`}>
                  ${activeCoin?.current_price?.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  {Math.random() > 0.45 ? '▲' : '▼'}
                </span>
              </div>

              {/* Bids list - green */}
              <div className="space-y-1 my-2 text-right font-mono">
                {bids.map((bid, i) => (
                  <div key={i} className="grid grid-cols-3 text-green-500 h-4 items-center">
                    <span className="text-left font-medium">{bid.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                    <span className="text-[#848e9c]">{bid.amount.toFixed(4)}</span>
                    <span className="text-[#848e9c]/60">${(bid.price * bid.amount).toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-[#2b2f36]/40 pt-2 text-[8px] text-[#848e9c]/60 text-center leading-none mt-2">
              Updates automatically every 2500ms
            </div>
          </div>

        </div>

        {/* Live Current Spot Wallet Metrics */}
        <div className="bg-[#181a20] border border-[#2b2f36] rounded-2xl p-5 shadow-2xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-[#2b2f36] pb-3 mb-4">
              <h3 className="text-sm font-sans font-bold text-[#eaecef] flex items-center gap-2">
                <Coins className="w-4.5 h-4.5 text-yellow-500" />
                Spot Wallet Balances
              </h3>
              
              <button
                onClick={handleResetAccount}
                title="Reset account variables to default"
                className="p-1 px-2.5 text-[10px] bg-red-500/10 hover:bg-red-500/20 border border-red-500/25 text-red-500 rounded-lg transition-all flex items-center gap-1 font-mono font-semibold cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                Reset Balances
              </button>
            </div>

            <p className="text-xs text-[#848e9c] mb-4 leading-relaxed">
              These are your live demonstration spot balances. Execute simulated trade orders above to purchase more assets.
            </p>

            {/* Balances detailed panels */}
            <div className="space-y-2 font-mono">
              <div className="p-3 bg-[#0b0e11] border border-[#2b2f36]/60 rounded-xl flex items-center justify-between shadow-inner">
                <div>
                  <span className="text-[10px] text-[#848e9c] uppercase tracking-wider block">United States Dollars</span>
                  <p className="text-[#eaecef] text-xs font-bold leading-none mt-0.5">USD Cash</p>
                </div>
                <div className="text-right">
                  <span className="text-[#eaecef] text-base font-bold">${usdBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  <span className="text-[10px] text-[#848e9c] block leading-none mt-0.5">Available Balance</span>
                </div>
              </div>

              {subSymbols.map(sym => {
                const coinObj = coins.find(c => c.symbol.toUpperCase() === sym) || activeCoin;
                // mock balanced quantities since server tracks dynamic segments
                let multiplier = sym === 'BTC' ? 0.005 : sym === 'ETH' ? 0.04 : sym === 'SOL' ? 0.5 : 0.08;
                return (
                  <div key={sym} className="p-3 bg-[#0b0e11]/40 border border-[#2b2f36]/50 hover:bg-[#0b0e11] rounded-xl flex items-center justify-between transition-colors">
                    <div className="flex items-center gap-2">
                      <img src={coinObj.image} alt={sym} className="w-5.5 h-5.5 rounded-full border border-[#2b2f36]/60" />
                      <div>
                        <span className="text-[10px] text-[#eaecef] font-bold block leading-none">{sym} / USDT</span>
                        <span className="text-[9px] text-[#848e9c] uppercase leading-none mt-1 block">{coinObj.name}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-[#eaecef] text-xs font-bold block leading-none">
                        {(multiplier * 3.5).toFixed(4)} {sym}
                      </span>
                      <span className="text-[9px] text-[#848e9c] block leading-none mt-1">
                        ${((multiplier * 3.5) * coinObj.current_price).toLocaleString(undefined, { maximumFractionDigits: 2 })}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-5 p-3 rounded-lg bg-yellow-500/5 border border-yellow-500/10 text-center text-[10px] text-[#848e9c] leading-normal">
            To view actual live perpetual charts, checkout the <span className="text-yellow-500 font-semibold font-sans">TradingView Panel</span>.
          </div>
        </div>

      </div>

      {/* Perpetual / Margin positions section */}
      {leveragePositions.length > 0 && (
        <div className="bg-[#181a20] border border-[#2b2f36] rounded-2xl p-5 shadow-2l font-sans">
          <div className="flex items-center justify-between border-b border-[#2b2f36] pb-3 mb-4">
            <h3 className="text-sm font-bold text-[#eaecef] flex items-center gap-1.5 font-sans">
              <Layers className="w-4 h-4 text-yellow-500" />
              Active Leveraged Perpetual Positions ({leveragePositions.length})
            </h3>
            <span className="text-[10px] font-mono text-[#848e9c]">Margin ratio monitoring actively runs</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead>
                <tr className="border-b border-[#2b2f36]/60 text-[#848e9c] pb-2 text-[10px] uppercase tracking-wider">
                  <th className="py-2">Symbol</th>
                  <th className="py-2">Type</th>
                  <th className="py-2">Leverage</th>
                  <th className="py-2 text-right">Size</th>
                  <th className="py-2 text-right">Entry Price</th>
                  <th className="py-2 text-right">Margin (USD)</th>
                  <th className="py-2 text-right">Unrealized PNL</th>
                  <th className="py-2 text-center">Settlement</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2b2f36]/65 bg-[#181a20]">
                {leveragePositions.map((pos) => {
                  const currentCoin = coins.find(c => c.symbol.toUpperCase() === pos.symbol) || activeCoin;
                  
                  // Calculate live profit/loss on perpetual
                  let livePnl = 0;
                  if (pos.type === 'LONG') {
                     livePnl = (currentCoin.current_price - pos.entryPrice) * pos.size;
                  } else {
                     livePnl = (pos.entryPrice - currentCoin.current_price) * pos.size;
                  }
                  const isGain = livePnl >= 0;

                  return (
                    <tr key={pos.id} className="hover:bg-[#2b2f36]/15">
                      <td className="py-3 font-semibold text-[#eaecef]">{pos.symbol}PERP</td>
                      <td className="py-3">
                        <span className={`inline-flex items-center gap-1 text-[9px] font-bold px-1.5 py-0.5 rounded leading-none ${
                          pos.type === 'LONG' ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'
                        }`}>
                          {pos.type === 'LONG' ? <TrendingUp className="w-2.5 h-2.5" /> : <TrendingDown className="w-2.5 h-2.5" />}
                          {pos.type}
                        </span>
                      </td>
                      <td className="py-3 text-[#848e9c]">{pos.leverage}x</td>
                      <td className="py-3 text-right text-[#eaecef]">{pos.size} {pos.symbol}</td>
                      <td className="py-3 text-right text-slate-300">${pos.entryPrice.toLocaleString()}</td>
                      <td className="py-3 text-right text-slate-300">${pos.margin.toFixed(2)}</td>
                      <td className={`py-3 text-right font-bold ${isGain ? 'text-green-500' : 'text-red-500'}`}>
                        ${livePnl.toFixed(2)} USDT ({isGain ? '+' : ''}{((livePnl / pos.margin) * 100).toFixed(1)}%)
                      </td>
                      <td className="py-3 text-center">
                        <button
                          onClick={() => handleClosePosition(pos.id)}
                          className="px-2.5 py-1 text-[10px] font-sans font-semibold text-red-500 hover:text-red-400 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 rounded transition-colors cursor-pointer"
                        >
                          CLOSE
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Historic Transactions log panel */}
      <div className="bg-[#181a20] border border-[#2b2f36] rounded-2xl p-5 shadow-2x">
        <h3 className="text-sm font-sans font-bold text-[#eaecef] border-b border-[#2b2f36] pb-3 mb-3 flex items-center gap-2">
          <Trash2 className="w-4 h-4 text-yellow-500" />
          Virtual Trades Transaction Logs ({tradeHistory.length})
        </h3>

        {tradeHistory.length === 0 ? (
          <div className="py-8 text-center bg-[#0b0e11] border border-dashed border-[#2b2f36] rounded-xl">
            <ArrowDownLeft className="w-8 h-8 text-[#848e9c]/40 mx-auto animate-bounce" />
            <p className="text-xs text-[#848e9c] mt-2">No transaction logs registered in this demo account session.</p>
            <p className="text-[10px] text-[#848e9c]/60 mt-1">Execute a mock Spot or Perpetual order above to register logs.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead>
                <tr className="border-b border-[#2b2f36]/60 text-[#848e9c] pb-2 text-[10px] uppercase tracking-wider">
                  <th className="py-2">Timestamp</th>
                  <th className="py-2">Coin Pair</th>
                  <th className="py-2">Transaction Side</th>
                  <th className="py-2 text-right">Asset Amount</th>
                  <th className="py-2 text-right">Market Price</th>
                  <th className="py-2 text-right">Computed Total</th>
                  <th className="py-2 text-center">Engine Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2b2f36]/40 bg-[#181a20]">
                {tradeHistory.map((item) => {
                  const isBuy = item.side === 'BUY';
                  return (
                    <tr key={item.id} className="hover:bg-[#2b2f36]/10">
                      <td className="py-3 text-[#848e9c]">{new Date(item.timestamp).toLocaleTimeString()}</td>
                      <td className="py-3 font-semibold text-[#eaecef]">{item.symbol} / USDT</td>
                      <td className="py-3">
                        <span className={`inline-flex px-1.5 py-0.5 rounded text-[9px] font-bold uppercase leading-none ${
                          isBuy ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'
                        }`}>
                          {item.side}
                        </span>
                      </td>
                      <td className="py-3 text-right text-[#eaecef]">{item.amount.toFixed(4)} {item.symbol}</td>
                      <td className="py-3 text-right text-[#848e9c]">${item.price.toLocaleString()}</td>
                      <td className="py-3 text-right text-[#eaecef]">${item.total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                      <td className="py-3 text-center">
                        <span className="text-[10px] bg-[#0b0e11] text-yellow-500 border border-[#2b2f36] px-1.5 py-0.5 rounded uppercase font-semibold">
                          {item.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
}
