"use client";

import { ChartContainer } from "@/components/ui/chart";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  INITIAL_BALANCES,
  PAIRS,
  formatNumber,
  seeded,
  type Pair,
  type PlacedOrder,
} from "@/lib/markets";
import { cn } from "@/lib/utils";
import { SpotDetail } from "@/types/spot";
import { ChevronDown, Star, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  ReferenceLine,
  XAxis,
} from "recharts";
import { OrderForm } from "./order-form";

type Candle = {
  t: string;
  open: number;
  close: number;
  high: number;
  low: number;
  range: [number, number];
};
type Trade = {
  id: number;
  price: number;
  amount: number;
  side: "buy" | "sell";
  time: string;
};

const INTERVALS = ["15m", "1H", "4H", "1D"];
const BOOK_DEPTH = 10;

function makeCandles(pair: Pair, seed: number): Candle[] {
  const rand = seeded(seed);
  const candles: Candle[] = [];
  let price = pair.price * 0.94;
  const vol = pair.price * 0.006;
  for (let i = 0; i < 48; i++) {
    const open = price;
    const drift = (pair.price - price) * 0.06;
    const close = open + drift + (rand() - 0.48) * vol * 2;
    const high = Math.max(open, close) + rand() * vol;
    const low = Math.min(open, close) - rand() * vol;
    const hour = (i % 24).toString().padStart(2, "0");
    candles.push({
      t: `${hour}:00`,
      open,
      close,
      high,
      low,
      range: [low, high],
    });
    price = close;
  }
  const last = candles[candles.length - 1];
  last.close = pair.price;
  last.high = Math.max(last.high, pair.price);
  last.low = Math.min(last.low, pair.price);
  last.range = [last.low, last.high];
  return candles;
}

function makeTrades(pair: Pair, seed: number): Trade[] {
  const rand = seeded(seed + 7);
  return Array.from({ length: 16 }, (_, i) => {
    const sec = 59 - i * 3;
    return {
      id: i,
      price: pair.price * (1 + (rand() - 0.5) * 0.0008),
      amount: (rand() * 2 + 0.01) * (100 / Math.max(pair.price, 1)) * 40,
      side: rand() > 0.5 ? "buy" : "sell",
      time: `14:32:${String(Math.max(sec, 0)).padStart(2, "0")}`,
    };
  });
}

function makeBook(mid: number, pair: SpotDetail, tick: number) {
  const rand = seeded(Math.floor(mid * 1000) + tick);
  const step = mid * 0.00004;
  const scale = 200 / Math.max(mid, 1);
  const asks = Array.from({ length: BOOK_DEPTH }, (_, i) => ({
    // price: Number((mid + step * (i + 1) * 1.6).toFixed(pair.pricePrecision)),
    price: Number((mid + step * (i + 1) * 1.6).toFixed(2)),
    size: (rand() * 6 + 0.2) * scale * 40,
  })).reverse();
  const bids = Array.from({ length: BOOK_DEPTH }, (_, i) => ({
    // price: Number((mid - step * (i + 1) * 1.6).toFixed(pair.pricePrecision)),
    price: Number((mid - step * (i + 1) * 1.6).toFixed(2)),
    size: (rand() * 6 + 0.2) * scale * 40,
  }));
  const max = Math.max(...asks.map((a) => a.size), ...bids.map((b) => b.size));
  return { asks, bids, max };
}

function CandleShape(props: {
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  payload?: Candle;
}) {
  const { x = 0, y = 0, width = 0, height = 0, payload } = props;
  if (!payload) return null;
  const top = height < 0 ? y + height : y;
  const h = Math.abs(height);
  const span = payload.high - payload.low;
  const ratio = span === 0 ? 0 : h / span;
  const bodyTop =
    top + (payload.high - Math.max(payload.open, payload.close)) * ratio;
  const bodyH = Math.max(1, Math.abs(payload.open - payload.close) * ratio);
  const color = payload.close >= payload.open ? "var(--up)" : "var(--down)";
  const cx = x + width / 2;
  return (
    <g>
      <line
        x1={cx}
        x2={cx}
        y1={top}
        y2={top + h}
        stroke={color}
        strokeWidth={1}
      />
      <rect
        x={x + width * 0.18}
        y={bodyTop}
        width={width * 0.64}
        height={bodyH}
        fill={color}
        rx={1}
      />
    </g>
  );
}

export function TradeTerminal({
  data,
  spots,
}: {
  data: SpotDetail;
  spots: SpotDetail[];
}) {
  const [pairMenuOpen, setPairMenuOpen] = useState(false);
  const [interval, setIntervalLabel] = useState("1H");
  const [candles, setCandles] = useState<Candle[]>(() =>
    makeCandles(PAIRS[0], 11),
  );
  const [trades, setTrades] = useState<Trade[]>(() => makeTrades(PAIRS[0], 11));
  const [price, setPrice] = useState(PAIRS[0].price);
  const [prevPrice, setPrevPrice] = useState(PAIRS[0].price);
  const [tick, setTick] = useState(0);
  const [balances, setBalances] = useState(INITIAL_BALANCES);
  const [orders, setOrders] = useState<PlacedOrder[]>([
    {
      id: "seed-1",
      pair: "BTC/USDT",
      side: "Buy",
      type: "limit",
      price: 96500,
      amount: 0.05,
      filled: 0,
      status: "Open",
      time: "Dec 1, 09:12",
    },
    {
      id: "seed-2",
      pair: "ETH/USDT",
      side: "Sell",
      type: "limit",
      price: 4100,
      amount: 1.2,
      filled: 35,
      status: "Open",
      time: "Dec 1, 08:47",
    },
  ]);
  const [history, setHistory] = useState<PlacedOrder[]>([
    {
      id: "h-1",
      pair: "SOL/USDT",
      side: "Buy",
      type: "market",
      price: 198.4,
      amount: 40,
      filled: 100,
      status: "Filled",
      time: "Nov 27, 10:44",
    },
  ]);
  const [pickedPrice, setPickedPrice] = useState<{
    value: number;
    id: number;
  } | null>(null);

  // useEffect(() => {
  //   const id = window.setInterval(() => {
  //     setPrice((p) => {
  //       const next = p * (1 + (Math.random() - 0.5) * 0.0014);
  //       setPrevPrice(p);
  //       setCandles((cs) => {
  //         const copy = cs.slice();
  //         const last = { ...copy[copy.length - 1] };
  //         last.close = next;
  //         last.high = Math.max(last.high, next);
  //         last.low = Math.min(last.low, next);
  //         last.range = [last.low, last.high];
  //         copy[copy.length - 1] = last;
  //         return copy;
  //       });
  //       setTrades((ts) =>
  //         [
  //           {
  //             id: Date.now(),
  //             price: next,
  //             amount:
  //               (Math.random() * 2 + 0.01) * (100 / Math.max(next, 1)) * 40,
  //             side: next >= p ? ("buy" as const) : ("sell" as const),
  //             time: new Date().toLocaleTimeString("en-GB", { hour12: false }),
  //           },
  //           ...ts,
  //         ].slice(0, 16),
  //       );
  //       return next;
  //     });
  //     setTick((t) => t + 1);
  //   }, 1600);
  //   return () => window.clearInterval(id);
  // }, [pair.base]);

  // function selectPair(next: Pair) {
  //   const seed = PAIRS.indexOf(next) * 31 + 11;
  //   setPair(next);
  //   setPrice(next.price);
  //   setPrevPrice(next.price);
  //   setCandles(makeCandles(next, seed));
  //   setTrades(makeTrades(next, seed));
  //   setPairMenuOpen(false);
  // }

  const book = useMemo(() => makeBook(price, data, tick), [price, data, tick]);
  const yDomain = useMemo(() => {
    const lows = candles.map((c) => c.low);
    const highs = candles.map((c) => c.high);
    const min = Math.min(...lows);
    const max = Math.max(...highs);
    const pad = (max - min) * 0.08;
    return [min - pad, max + pad];
  }, [candles]);

  const up = price >= prevPrice;
  // const dayChange = pair.change + ((price - pair.price) / pair.price) * 100;
  const dayChange = 33;
  const high24 = Math.max(...candles.slice(-24).map((c) => c.high));
  const low24 = Math.min(...candles.slice(-24).map((c) => c.low));
  const pairLabel = `${data.base_asset.symbol}/${data.quote_asset.symbol}`;

  function placeOrder(
    o: Omit<PlacedOrder, "id" | "time" | "status" | "filled">,
  ) {
    const time = new Date().toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
    const order: PlacedOrder = {
      ...o,
      id: crypto.randomUUID(),
      time,
      filled: 0,
      status: "Open",
    };
    const [base, quote] = o.pair.split("/");
    const cost = o.price * o.amount;

    if (o.type === "market") {
      setBalances((b) => ({
        ...b,
        [base]: b[base] + (o.side === "Buy" ? o.amount : -o.amount),
        [quote]: b[quote] + (o.side === "Buy" ? -cost * 1.001 : cost * 0.999),
      }));
      setHistory((h) => [{ ...order, filled: 100, status: "Filled" }, ...h]);
    } else {
      setBalances((b) => ({
        ...b,
        ...(o.side === "Buy"
          ? { [quote]: b[quote] - cost }
          : { [base]: b[base] - o.amount }),
      }));
      setOrders((os) => [order, ...os]);
    }
  }

  function cancelOrder(order: PlacedOrder) {
    const [base, quote] = order.pair.split("/");
    const remaining = order.amount * (1 - order.filled / 100);
    setBalances((b) => ({
      ...b,
      ...(order.side === "Buy"
        ? { [quote]: b[quote] + remaining * order.price }
        : { [base]: b[base] + remaining }),
    }));
    setOrders((os) => os.filter((x) => x.id !== order.id));
    setHistory((h) => [{ ...order, status: "Cancelled" }, ...h]);
  }

  const stats = [
    {
      label: "24h change",
      value: `${dayChange >= 0 ? "+" : ""}${dayChange.toFixed(2)}%`,
      tone: dayChange >= 0 ? "text-up" : "text-down",
    },
    { label: "24h high", value: formatNumber(high24, 2) },
    { label: "24h low", value: formatNumber(low24, 2) },
    {
      label: "24h volume",
      value: `${formatNumber((3 * 41200) / 1e6, 1)}M`,
    },
    // { label: "24h high", value: formatNumber(high24, pair.pricePrecision) },
    // { label: "24h low", value: formatNumber(low24, pair.pricePrecision) },
    // {
    //   label: "24h volume",
    //   value: `${formatNumber((pair.price * 41200) / 1e6, 1)}M`,
    // },
  ];

  return (
    <main className="flex flex-1 flex-col gap-3 p-3 pt-16 pb-10 sm:pt-20 lg:pb-14">
      <section
        aria-label="Market summary"
        className="flex flex-wrap items-center gap-x-8 gap-y-3 rounded-2xl border border-border bg-card px-4 py-3"
      >
        <div className="relative">
          <button
            type="button"
            onClick={() => setPairMenuOpen((v) => !v)}
            aria-expanded={pairMenuOpen}
            aria-haspopup="listbox"
            className="flex items-center gap-2.5 rounded-lg py-1 pr-2 text-left transition-colors hover:bg-muted/50"
          >
            <span className="flex size-9 items-center justify-center rounded-full bg-muted font-mono text-[10px] font-semibold">
              {data.base_asset.symbol}
            </span>
            <span>
              <span className="flex items-center gap-1 font-semibold">
                {data.symbol}
                <ChevronDown className="size-4 text-muted-foreground" />
              </span>
              <span className="block text-xs text-muted-foreground">
                {pairLabel} · Spot
              </span>
            </span>
          </button>
          <AnimatePresence>
            {pairMenuOpen && (
              <motion.ul
                role="listbox"
                aria-label="Select market"
                initial={{ opacity: 0, y: -6, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.98 }}
                transition={{ duration: 0.15 }}
                className="absolute left-0 top-full z-40 mt-2 w-64 overflow-hidden rounded-xl border border-border bg-popover p-1 shadow-2xl"
              >
                {spots.map((p) => (
                  <li key={p.symbol}>
                    {/* <button
                      type="button"
                      role="option"
                      aria-selected={p.base_asset.symbol === data.base_asset.symbol}
                      // onClick={() => selectPair(p)}
                      className={cn(
                        "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors hover:bg-muted",
                        // p.base_asset.symbol === data.base_asset.symbol && "bg-muted",
                      )}
                    > */}
                    <Link
                      href={`/trade/${p.symbol}`}
                      aria-selected={
                        p.base_asset.symbol === data.base_asset.symbol
                      }
                      // onClick={() => selectPair(p)}
                      className={cn(
                        "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors hover:bg-muted",
                        // p.base_asset.symbol === data.base_asset.symbol && "bg-muted",
                      )}
                    >
                      <Star
                        className="size-3.5 text-muted-foreground"
                        aria-hidden="true"
                      />
                      <span className="font-medium">
                        {p.base_asset.symbol}/{p.quote_asset.symbol}
                      </span>
                      <span className="ml-auto font-mono text-xs">
                        {/* {formatNumber(p.price, p.pricePrecision)} */}
                        30
                      </span>
                      {/* <span
                        className={cn(
                          "w-14 text-right font-mono text-xs",
                          p.change >= 0 ? "text-up" : "text-down",
                        )}
                      >
                        {p.change >= 0 ? "+" : ""}
                        {p.change.toFixed(2)}%
                      </span> */}
                    </Link>

                    {/* </button> */}
                  </li>
                ))}
              </motion.ul>
            )}
          </AnimatePresence>
        </div>

        {/* <div aria-live="off">
          <motion.p
            key={Math.round(price * 10 ** pair.pricePrecision)}
            initial={{ opacity: 0.6 }}
            animate={{ opacity: 1 }}
            className={cn(
              "font-mono text-xl font-semibold",
              up ? "text-up" : "text-down",
            )}
          >
            {formatNumber(price, pair.pricePrecision)}
          </motion.p>
          <p className="text-xs text-muted-foreground">Mark price</p>
        </div> */}

        <dl className="flex flex-wrap gap-x-8 gap-y-2">
          {stats.map((s) => (
            <div key={s.label}>
              <dt className="text-xs text-muted-foreground">{s.label}</dt>
              <dd className={cn("font-mono text-sm", s.tone)}>{s.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1fr)_17rem_20rem]">
        <section
          aria-label={`${pairLabel} price chart`}
          className="flex min-h-[380px] flex-col rounded-2xl border border-border bg-card lg:min-h-[560px]"
        >
          <div className="flex items-center gap-1 border-b border-border px-4 py-2.5">
            {INTERVALS.map((i) => (
              <button
                key={i}
                type="button"
                onClick={() => setIntervalLabel(i)}
                aria-pressed={interval === i}
                className={cn(
                  "rounded-md px-2.5 py-1 text-xs transition-colors",
                  interval === i
                    ? "bg-muted text-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {i}
              </button>
            ))}
            {/* <span className="ml-auto hidden font-mono text-xs text-muted-foreground sm:inline">
              O {formatNumber(candles.at(-1)!.open, pair.pricePrecision)} H{" "}
              {formatNumber(candles.at(-1)!.high, pair.pricePrecision)} L{" "}
              {formatNumber(candles.at(-1)!.low, pair.pricePrecision)}
            </span> */}
          </div>
          <div className="flex-1 p-2">
            <ChartContainer
              config={{ range: { label: "Price" } }}
              className="aspect-auto h-full min-h-[320px] w-full"
            >
              <ComposedChart
                data={candles}
                margin={{ top: 12, right: 4, bottom: 0, left: 4 }}
              >
                <CartesianGrid vertical={false} strokeDasharray="3 6" />
                <XAxis
                  dataKey="t"
                  tickLine={false}
                  axisLine={false}
                  minTickGap={40}
                  fontSize={11}
                />
                {/* <YAxis
                  orientation="right"
                  domain={yDomain}
                  tickLine={false}
                  axisLine={false}
                  width={64}
                  fontSize={11}
                  tickFormatter={(v: number) =>
                    formatNumber(
                      v,
                      pair.pricePrecision > 2 ? pair.pricePrecision : 0,
                    )
                  }
                /> */}
                <ReferenceLine
                  y={price}
                  stroke={up ? "var(--up)" : "var(--down)"}
                  strokeDasharray="4 4"
                />
                <Bar
                  dataKey="range"
                  shape={<CandleShape />}
                  isAnimationActive={false}
                />
              </ComposedChart>
            </ChartContainer>
          </div>
        </section>

        <section
          aria-label="Order book"
          className="flex flex-col rounded-2xl border border-border bg-card lg:row-span-2"
        >
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <h2 className="text-sm font-medium">Order book</h2>
            <span className="text-xs text-muted-foreground">Tap a price</span>
          </div>
          <div className="grid grid-cols-2 px-4 pt-2 text-[11px] text-muted-foreground">
            <span>Price ({data.quote_asset.symbol})</span>
            <span className="text-right">Size ({data.base_asset.symbol})</span>
          </div>
          <ul className="flex flex-col px-2 pt-1">
            {book.asks.map((a) => (
              <BookRow
                key={`a-${a.price}`}
                side="sell"
                price={a.price}
                size={a.size}
                max={book.max}
                pair={data}
                onPick={(v) => setPickedPrice({ value: v, id: Date.now() })}
              />
            ))}
          </ul>
          {/* <div className="mx-4 my-2 flex items-center gap-2 border-y border-border py-2.5">
            <span
              className={cn(
                "flex items-center gap-1 font-mono text-base font-semibold",
                up ? "text-up" : "text-down",
              )}
            >
              {up ? (
                <ArrowUp className="size-4" aria-hidden="true" />
              ) : (
                <ArrowDown className="size-4" aria-hidden="true" />
              )}
              {formatNumber(price, pair.pricePrecision)}
            </span>
            <span className="ml-auto text-[11px] text-muted-foreground">
              Spread{" "}
              {formatNumber(
                book.asks.at(-1)!.price - book.bids[0].price,
                pair.pricePrecision,
              )}
            </span>
          </div> */}
          <ul className="flex flex-col px-2 pb-3">
            {book.bids.map((b) => (
              <BookRow
                key={`b-${b.price}`}
                side="buy"
                price={b.price}
                size={b.size}
                max={book.max}
                pair={data}
                onPick={(v) => setPickedPrice({ value: v, id: Date.now() })}
              />
            ))}
          </ul>
        </section>

        <div className="flex flex-col gap-3 lg:row-span-2">
          <OrderForm
            pair={data}
            markPrice={price}
            balances={{
              base: balances[data.base_asset.symbol],
              quote: balances[data.quote_asset.symbol],
            }}
            pickedPrice={pickedPrice}
            // onPlace={placeOrder}
          />

          <section
            aria-label="Recent trades"
            className="flex flex-col rounded-2xl border border-border bg-card"
          >
            <h2 className="border-b border-border px-4 py-3 text-sm font-medium">
              Recent trades
            </h2>
            <div className="grid grid-cols-3 px-4 pt-2 text-[11px] text-muted-foreground">
              <span>Price</span>
              <span className="text-right">Amount</span>
              <span className="text-right">Time</span>
            </div>
            <ul className="flex max-h-64 flex-col overflow-hidden px-4 pb-3 pt-1">
              <AnimatePresence initial={false}>
                {trades.slice(0, 10).map((t) => (
                  <motion.li
                    key={t.id}
                    layout
                    initial={{
                      opacity: 0,
                      backgroundColor: "rgba(216,203,179,0.08)",
                    }}
                    animate={{
                      opacity: 1,
                      backgroundColor: "rgba(216,203,179,0)",
                    }}
                    transition={{ duration: 0.6 }}
                    className="grid grid-cols-3 py-1 font-mono text-xs"
                  >
                    {/* <span
                      className={t.side === "buy" ? "text-up" : "text-down"}
                    >
                      {formatNumber(t.price, pair.pricePrecision)}
                    </span>
                    <span className="text-right">
                      {formatNumber(
                        t.amount,
                        Math.min(pair.amountPrecision + 1, 4),
                      )}
                    </span> */}
                    <span className="text-right text-muted-foreground">
                      {t.time}
                    </span>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          </section>
        </div>

        <section
          aria-label="Your orders"
          className="rounded-2xl border border-border bg-card lg:col-start-1 lg:row-start-2"
        >
          <Tabs defaultValue="open" className="gap-0">
            <div className="border-b border-border px-4 py-2.5">
              <TabsList>
                <TabsTrigger value="open">
                  Open orders ({orders.length})
                </TabsTrigger>
                <TabsTrigger value="history">History</TabsTrigger>
                <TabsTrigger value="balances">Balances</TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="open" className="overflow-x-auto">
              {orders.length === 0 ? (
                <p className="px-4 py-10 text-center text-sm text-muted-foreground">
                  No open orders. Place a limit order to see it here.
                </p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="pl-4">Pair</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Side</TableHead>
                      <TableHead className="text-right">Price</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                      <TableHead className="text-right">Filled</TableHead>
                      <TableHead className="hidden text-right 2xl:table-cell">
                        Time
                      </TableHead>
                      <TableHead className="pr-4 text-right">
                        <span className="sr-only">Actions</span>
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <AnimatePresence initial={false}>
                      {orders.map((o) => (
                        <motion.tr
                          key={o.id}
                          layout
                          initial={{ opacity: 0, x: -8 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: 8 }}
                          className="border-b border-border transition-colors hover:bg-muted/40"
                        >
                          <TableCell className="pl-4 font-medium">
                            {o.pair}
                          </TableCell>
                          <TableCell className="capitalize text-muted-foreground">
                            {o.type === "stop" ? "Stop-limit" : o.type}
                          </TableCell>
                          <TableCell
                            className={
                              o.side === "Buy" ? "text-up" : "text-down"
                            }
                          >
                            {o.side === "Buy" ? "Buy" : "Sell"}
                          </TableCell>
                          <TableCell className="text-right font-mono">
                            {formatNumber(o.price, o.price < 10 ? 4 : 2)}
                          </TableCell>
                          <TableCell className="text-right font-mono">
                            {o.amount}
                          </TableCell>
                          <TableCell className="text-right font-mono">
                            {o.filled}%
                          </TableCell>
                          <TableCell className="hidden text-right text-muted-foreground 2xl:table-cell">
                            {o.time}
                          </TableCell>
                          <TableCell className="pr-4 text-right">
                            <button
                              type="button"
                              onClick={() => cancelOrder(o)}
                              className="inline-flex items-center gap-1 rounded-md border border-border px-2 py-1 text-xs text-muted-foreground transition-colors hover:border-down/50 hover:text-down"
                            >
                              <X className="size-3" aria-hidden="true" />
                              Cancel
                              <span className="sr-only">
                                {o.side} order for {o.pair}
                              </span>
                            </button>
                          </TableCell>
                        </motion.tr>
                      ))}
                    </AnimatePresence>
                  </TableBody>
                </Table>
              )}
            </TabsContent>

            <TabsContent value="history" className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="pl-4">Pair</TableHead>
                    <TableHead>Side</TableHead>
                    <TableHead className="text-right">Price</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                    <TableHead className="text-right">Status</TableHead>
                    <TableHead className="hidden pr-4 text-right sm:table-cell">
                      Time
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {history.map((o) => (
                    <TableRow key={o.id}>
                      <TableCell className="pl-4 font-medium">
                        {o.pair}
                      </TableCell>
                      <TableCell
                        className={o.side === "Buy" ? "text-up" : "text-down"}
                      >
                        {o.side === "Buy" ? "Buy" : "Sell"}
                      </TableCell>
                      <TableCell className="text-right font-mono">
                        {formatNumber(o.price, o.price < 10 ? 4 : 2)}
                      </TableCell>
                      <TableCell className="text-right font-mono">
                        {o.amount}
                      </TableCell>
                      <TableCell
                        className={cn(
                          "text-right",
                          o.status === "Filled"
                            ? "text-up"
                            : "text-muted-foreground",
                        )}
                      >
                        {o.status}
                      </TableCell>
                      <TableCell className="hidden pr-4 text-right text-muted-foreground sm:table-cell">
                        {o.time}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TabsContent>

            <TabsContent value="balances" className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="pl-4">Asset</TableHead>
                    <TableHead className="pr-4 text-right">Available</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {Object.entries(balances).map(([asset, amount]) => (
                    <TableRow key={asset}>
                      <TableCell className="pl-4 font-medium">
                        {asset}
                      </TableCell>
                      <TableCell className="pr-4 text-right font-mono">
                        {formatNumber(amount, asset === "USDT" ? 2 : 4)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TabsContent>
          </Tabs>
        </section>
      </div>
    </main>
  );
}

function BookRow({
  side,
  price,
  size,
  max,
  pair,
  onPick,
}: {
  side: "buy" | "sell";
  price: number;
  size: number;
  max: number;
  pair: SpotDetail;
  onPick: (price: number) => void;
}) {
  return (
    <li>
      <button
        type="button"
        onClick={() => onPick(price)}
        // aria-label={`Use price ${formatNumber(price, pair.pricePrecision)}`}
        className="relative grid w-full grid-cols-2 rounded px-2 py-[3px] font-mono text-xs transition-colors hover:bg-muted/60"
      >
        <span
          aria-hidden="true"
          className={cn(
            "absolute inset-y-0 right-0 rounded transition-[width] duration-500",
            side === "buy" ? "bg-up/10" : "bg-down/10",
          )}
          style={{ width: `${(size / max) * 100}%` }}
        />
        {/* <span
          className={cn(
            "relative text-left",
            side === "buy" ? "text-up" : "text-down",
          )}
        >
          {formatNumber(price, pair.pricePrecision)}
        </span>
        <span className="relative text-right">
          {formatNumber(size, Math.min(pair.amountPrecision, 4))}
        </span> */}
      </button>
    </li>
  );
}
