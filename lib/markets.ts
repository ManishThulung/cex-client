export type Pair = {
  id: string;
  base: string;
  quote: string;
  name: string;
  price: number;
  change: number;
  pricePrecision: number;
  amountPrecision: number;
};

export const PAIRS: Pair[] = [
  {
    id: "BTC_USDT",
    base: "BTC",
    quote: "USDT",
    name: "Bitcoin",
    price: 98470.35,
    change: 2.41,
    pricePrecision: 1,
    amountPrecision: 4,
  },
  {
    id: "ETH_USDT",
    base: "ETH",
    quote: "USDT",
    name: "Ethereum",
    price: 3842.17,
    change: 1.87,
    pricePrecision: 2,
    amountPrecision: 3,
  },
  {
    id: "SOL_USDT",
    base: "SOL",
    quote: "USDT",
    name: "Solana",
    price: 241.58,
    change: 6.12,
    pricePrecision: 2,
    amountPrecision: 2,
  },
  {
    id: "XRP_USDT",
    base: "XRP",
    quote: "USDT",
    name: "XRP",
    price: 2.34,
    change: -1.94,
    pricePrecision: 4,
    amountPrecision: 0,
  },
];

export const INITIAL_BALANCES: Record<string, number> = {
  USDT: 12480.22,
  USDC: 12480.22,
  USD: 1,
  BTC: 0.8421,
  ETH: 6.215,
  SOL: 84.5,
  XRP: 2100,
};

export type Side = "buy" | "sell";
export type OrderType = "limit" | "market" | "stop";

export type PlacedOrder = {
  id: string;
  pair: string;
  side: Side;
  type: OrderType;
  price: number;
  stopPrice?: number;
  amount: number;
  filled: number;
  status: "Open" | "Filled" | "Cancelled";
  time: string;
};

export function formatNumber(value: number, decimals: number) {
  return value.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function seeded(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}
