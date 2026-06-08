export interface Coin {
  id: string;
  symbol: string;
  name: string;
  image: string;
  current_price: number;
  market_cap: number;
  market_cap_rank: number;
  fully_diluted_valuation: number | null;
  total_volume: number;
  high_24h: number;
  low_24h: number;
  price_change_24h: number;
  price_change_percentage_24h: number;
  market_cap_change_24h: number;
  market_cap_change_percentage_24h: number;
  circulating_supply: number;
  total_supply: number | null;
  max_supply: number | null;
  ath: number;
  ath_change_percentage: number;
  ath_date: string;
  atl: number;
  atl_change_percentage: number;
  atl_date: string;
  last_updated: string;
  price_change_percentage_1h_in_currency?: number;
  price_change_percentage_7d_in_currency?: number;
  sparkline_in_7d?: {
    price: number[];
  };
}

export interface GlobalStats {
  active_cryptocurrencies: number;
  upcoming_icos: number;
  ongoing_icos: number;
  ended_icos: number;
  markets: number;
  total_market_cap: Record<string, number>;
  total_volume: Record<string, number>;
  market_cap_percentage: Record<string, number>;
  market_cap_change_percentage_24h_usd: number;
  updated_at: number;
}

export interface TradeHistory {
  id: string;
  timestamp: string;
  symbol: string;
  side: 'BUY' | 'SELL' | 'LIQUIDATE' | 'CLOSE_LONG' | 'CLOSE_SHORT';
  price: number;
  amount: number;
  total: number;
  type: string;
  status: string;
}

export interface LeveragePosition {
  id: string;
  symbol: string;
  type: 'LONG' | 'SHORT';
  entryPrice: number;
  size: number;
  leverage: number;
  unrealizedPnl: number;
  margin: number;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
}

export interface MarketNews {
  id: string;
  title: string;
  source: string;
  time: string;
  category: 'REGULATORY' | 'BULLISH' | 'BEARISH' | 'ADOPTION' | 'MACRO';
  sentiment: 'positive' | 'negative' | 'neutral';
  impact: 'HIGH' | 'MEDIUM' | 'LOW';
  summary: string;
}
