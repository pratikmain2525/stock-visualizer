export interface OHLCItem {
  underlying: string;
  starttimestamp: number;
  endtimestamp: number;
  open_price: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface ScreenerItem {
  underlying: string;
  start_price: number;
  end_price: number;
  change_pct: number;
  highest_price: number;
  lowest_price: number;
  total_volume: number;
  avg_volume: number;
}