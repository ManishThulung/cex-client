"use client";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Bolt,
  ChartCandlestick,
  Code2,
  Coins,
  Fingerprint,
  Layers,
  Lock,
  ShieldCheck,
  Sparkles,
  Wallet,
} from "lucide-react";
import {
  animate,
  motion,
  useInView,
  useScroll,
  useTransform,
} from "motion/react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

type Coin = {
  symbol: string;
  name: string;
  price: number;
  change: number;
  volume: string;
  seed: number;
};

const COINS: Coin[] = [
  {
    symbol: "BTC",
    name: "Bitcoin",
    price: 98421.32,
    change: 2.41,
    volume: "$38.2B",
    seed: 11,
  },
  {
    symbol: "ETH",
    name: "Ethereum",
    price: 3842.17,
    change: 1.87,
    volume: "$19.6B",
    seed: 23,
  },
  {
    symbol: "SOL",
    name: "Solana",
    price: 241.58,
    change: 6.12,
    volume: "$6.4B",
    seed: 37,
  },
  {
    symbol: "BNB",
    name: "BNB",
    price: 712.4,
    change: -0.62,
    volume: "$2.1B",
    seed: 41,
  },
  {
    symbol: "XRP",
    name: "XRP",
    price: 2.34,
    change: -1.94,
    volume: "$4.8B",
    seed: 53,
  },
  {
    symbol: "DOGE",
    name: "Dogecoin",
    price: 0.4121,
    change: 4.7,
    volume: "$3.3B",
    seed: 67,
  },
  {
    symbol: "AVAX",
    name: "Avalanche",
    price: 52.18,
    change: 3.05,
    volume: "$1.2B",
    seed: 71,
  },
  {
    symbol: "LINK",
    name: "Chainlink",
    price: 27.96,
    change: -2.33,
    volume: "$980M",
    seed: 83,
  },
  {
    symbol: "SUI",
    name: "Sui",
    price: 4.82,
    change: 9.41,
    volume: "$1.6B",
    seed: 97,
  },
  {
    symbol: "TON",
    name: "Toncoin",
    price: 6.47,
    change: 0.88,
    volume: "$540M",
    seed: 103,
  },
];

function seededSeries(seed: number, length: number, trend: number) {
  let s = seed;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
  const values: number[] = [];
  let v = 50;
  for (let i = 0; i < length; i++) {
    v += (rand() - 0.5) * 8 + trend * 0.6;
    values.push(v);
  }
  return values;
}

function toPath(values: number[], width: number, height: number) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  return values
    .map((v, i) => {
      const x = (i / (values.length - 1)) * width;
      const y = height - ((v - min) / (max - min || 1)) * height;
      return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
}

function formatPrice(p: number) {
  return p >= 1
    ? p.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })
    : p.toLocaleString("en-US", {
        minimumFractionDigits: 4,
        maximumFractionDigits: 4,
      });
}

function Sparkline({
  seed,
  up,
  className,
}: {
  seed: number;
  up: boolean;
  className?: string;
}) {
  const d = useMemo(
    () => toPath(seededSeries(seed, 28, up ? 1 : -1), 100, 32),
    [seed, up],
  );
  return (
    <svg
      viewBox="0 0 100 32"
      className={cn("h-8 w-24", className)}
      aria-hidden="true"
      preserveAspectRatio="none"
    >
      <path
        d={d}
        fill="none"
        strokeWidth={1.5}
        className={up ? "stroke-up" : "stroke-down"}
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

function CoinBadge({ symbol }: { symbol: string }) {
  return (
    <span
      aria-hidden="true"
      className="flex size-8 shrink-0 items-center justify-center rounded-full border border-border bg-secondary font-mono text-[10px] font-semibold tracking-tight"
    >
      {symbol.slice(0, 3)}
    </span>
  );
}

function Counter({
  to,
  prefix = "",
  suffix = "",
  decimals = 0,
}: {
  to: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const controls = animate(0, to, {
      duration: 2,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: setValue,
    });
    return () => controls.stop();
  }, [inView, to]);
  return (
    <span ref={ref} className="tabular-nums">
      {prefix}
      {value.toLocaleString("en-US", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      })}
      {suffix}
    </span>
  );
}

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] as const },
};

export default function LandingPage() {
  const [marketTab, setMarketTab] = useState<"popular" | "gainers" | "losers">(
    "popular",
  );
  const [prices, setPrices] = useState(() => COINS.map((c) => c.price));
  const [flash, setFlash] = useState<Record<number, "up" | "down">>({});
  const [book, setBook] = useState(() => ({
    asks: [0.42, 0.18, 0.77, 0.31, 0.56, 0.24].map((size, i) => ({
      price: 98440 + (6 - i) * 3.5,
      size,
    })),
    bids: [0.61, 0.29, 0.88, 0.14, 0.47, 0.35].map((size, i) => ({
      price: 98418 - i * 3.5,
      size,
    })),
  }));

  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroY = useTransform(scrollYProgress, [0, 1], [0, 120]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  useEffect(() => {
    const id = window.setInterval(() => {
      const nextFlash: Record<number, "up" | "down"> = {};
      setPrices((prev) =>
        prev.map((p, i) => {
          if (Math.random() > 0.45) return p;
          const delta = p * (Math.random() - 0.48) * 0.002;
          nextFlash[i] = delta >= 0 ? "up" : "down";
          return p + delta;
        }),
      );
      setFlash(nextFlash);
      setBook((prev) => ({
        asks: prev.asks.map((r) => ({
          ...r,
          size: Math.max(
            0.05,
            Math.min(1, r.size + (Math.random() - 0.5) * 0.25),
          ),
        })),
        bids: prev.bids.map((r) => ({
          ...r,
          size: Math.max(
            0.05,
            Math.min(1, r.size + (Math.random() - 0.5) * 0.25),
          ),
        })),
      }));
    }, 1400);
    return () => window.clearInterval(id);
  }, []);

  const heroChart = useMemo(() => {
    const values = seededSeries(7, 60, 1.2);
    const line = toPath(values, 400, 160);
    return { line, area: `${line} L400,160 L0,160 Z` };
  }, []);

  const marketRows = useMemo(() => {
    const rows = COINS.map((c, i) => ({ ...c, index: i }));
    if (marketTab === "gainers")
      return [...rows].sort((a, b) => b.change - a.change).slice(0, 6);
    if (marketTab === "losers")
      return [...rows].sort((a, b) => a.change - b.change).slice(0, 6);
    return rows.slice(0, 6);
  }, [marketTab]);

  return (
    <>
      <section ref={heroRef} className="relative pt-32 pb-20 sm:pt-40 lg:pb-28">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 [background-image:linear-gradient(to_right,rgb(216_203_179/0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgb(216_203_179/0.06)_1px,transparent_1px)] [background-size:56px_56px] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_0%,black,transparent)]"
        />
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.6, ease: "easeOut" }}
          className="pointer-events-none absolute left-1/2 top-0 h-[520px] w-[900px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(216_203_179/0.12),transparent)] blur-2xl"
        />

        <motion.div
          style={{ y: heroY, opacity: heroOpacity }}
          className="relative mx-auto grid max-w-7xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-[1.1fr_1fr]"
        >
          <div>
            <motion.a
              href="#futures"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="group inline-flex items-center gap-2 rounded-full border border-border bg-card/60 py-1 pl-1 pr-3 text-xs text-muted-foreground backdrop-blur transition-colors hover:text-foreground"
            >
              <span className="rounded-full bg-foreground px-2 py-0.5 font-medium text-background">
                New
              </span>
              Perpetual futures now live with up to 50x
              <ArrowRight className="size-3 transition-transform group-hover:translate-x-0.5" />
            </motion.a>

            <h1 className="mt-6 text-balance text-5xl font-semibold leading-[1.02] tracking-tighter sm:text-6xl lg:text-7xl">
              {["Trade", "crypto", "with"].map((w, i) => (
                <motion.span
                  key={w}
                  initial={{ opacity: 0, y: 28, filter: "blur(8px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  transition={{
                    duration: 0.8,
                    delay: 0.1 + i * 0.08,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="mr-[0.25em] inline-block"
                >
                  {w}
                </motion.span>
              ))}
              <motion.span
                initial={{ opacity: 0, y: 28, filter: "blur(8px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={{
                  duration: 0.8,
                  delay: 0.34,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="inline-block animate-shine bg-[linear-gradient(110deg,#d8cbb3_35%,#fff6e4_50%,#d8cbb3_65%)] bg-[length:200%_100%] bg-clip-text font-serif italic text-transparent"
              >
                clarity.
              </motion.span>
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.45 }}
              className="mt-6 max-w-xl text-pretty text-lg leading-relaxed text-muted-foreground"
            >
              Spot, futures and earn on one calm, lightning-fast exchange. Deep
              liquidity across 400+ markets, fees from 0.02%, and reserves you
              can verify on-chain.
            </motion.p>

            <motion.form
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.55 }}
              onSubmit={(e) => {
                e.preventDefault();
                const email = new FormData(e.currentTarget).get("email");
                window.location.href = `/signup${email ? `?email=${encodeURIComponent(String(email))}` : ""}`;
              }}
              className="mt-8 flex max-w-md flex-col gap-2 sm:flex-row"
            >
              <label htmlFor="hero-email" className="sr-only">
                Email address
              </label>
              <input
                id="hero-email"
                name="email"
                type="email"
                placeholder="Email address"
                autoComplete="email"
                className="h-12 flex-1 rounded-xl border border-input bg-card px-4 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
              <button
                type="submit"
                className={cn(buttonVariants(), "h-12 rounded-xl px-6 text-sm")}
              >
                Get started
                <ArrowRight className="size-4" />
              </button>
            </motion.form>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.7 }}
              className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground"
            >
              <span className="flex items-center gap-1.5">
                <BadgeCheck className="size-4 text-foreground" /> 1:1 proof of
                reserves
              </span>
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="size-4 text-foreground" /> SOC 2 Type II
              </span>
              <span className="flex items-center gap-1.5">
                <Bolt className="size-4 text-foreground" /> 2µs matching
              </span>
            </motion.div>
          </div>

          {/* Trading terminal preview */}
          <motion.div
            initial={{ opacity: 0, y: 40, rotateX: 12 }}
            animate={{ opacity: 1, y: 0, rotateX: 0 }}
            transition={{
              duration: 1.1,
              delay: 0.3,
              ease: [0.16, 1, 0.3, 1],
            }}
            style={{ transformPerspective: 1200 }}
            className="relative"
          >
            <div
              aria-hidden="true"
              className="absolute -inset-px rounded-2xl bg-gradient-to-b from-foreground/20 via-transparent to-transparent"
            />
            <div className="relative overflow-hidden rounded-2xl border border-border bg-card shadow-2xl shadow-black/40">
              <div className="flex items-center justify-between border-b border-border px-5 py-4">
                <div className="flex items-center gap-3">
                  <CoinBadge symbol="BTC" />
                  <div>
                    <p className="text-sm font-medium">BTC / USDT</p>
                    <p className="text-xs text-muted-foreground">Perpetual</p>
                  </div>
                </div>
                <div className="text-right">
                  <p
                    className={cn(
                      "font-mono text-lg font-semibold tabular-nums transition-colors duration-500",
                      flash[0] === "down"
                        ? "text-down"
                        : flash[0] === "up"
                          ? "text-up"
                          : "",
                    )}
                  >
                    {formatPrice(prices[0])}
                  </p>
                  <p className="font-mono text-xs text-up">+2.41%</p>
                </div>
              </div>

              <div className="grid sm:grid-cols-[1fr_168px]">
                <div className="relative p-5">
                  <div className="mb-3 flex gap-1 text-xs text-muted-foreground">
                    {["1H", "4H", "1D", "1W"].map((t, i) => (
                      <span
                        key={t}
                        className={cn(
                          "rounded-md px-2 py-1",
                          i === 2 && "bg-secondary text-foreground",
                        )}
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                  <svg
                    viewBox="0 0 400 160"
                    className="h-44 w-full"
                    aria-label="Bitcoin price chart trending upward"
                    role="img"
                    preserveAspectRatio="none"
                  >
                    <defs>
                      <linearGradient
                        id="hero-area"
                        x1="0"
                        x2="0"
                        y1="0"
                        y2="1"
                      >
                        <stop
                          offset="0%"
                          stopColor="#d8cbb3"
                          stopOpacity="0.22"
                        />
                        <stop
                          offset="100%"
                          stopColor="#d8cbb3"
                          stopOpacity="0"
                        />
                      </linearGradient>
                    </defs>
                    {[40, 80, 120].map((y) => (
                      <line
                        key={y}
                        x1="0"
                        x2="400"
                        y1={y}
                        y2={y}
                        stroke="rgb(216 203 179 / 0.07)"
                        strokeDasharray="3 5"
                      />
                    ))}
                    <motion.path
                      d={heroChart.area}
                      fill="url(#hero-area)"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 1, delay: 1.4 }}
                    />
                    <motion.path
                      d={heroChart.line}
                      fill="none"
                      stroke="#d8cbb3"
                      strokeWidth={2}
                      vectorEffect="non-scaling-stroke"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{
                        duration: 2,
                        delay: 0.6,
                        ease: "easeInOut",
                      }}
                    />
                  </svg>
                </div>

                <div className="border-t border-border p-4 font-mono text-[11px] sm:border-l sm:border-t-0">
                  <div className="mb-2 flex justify-between text-muted-foreground">
                    <span>Price</span>
                    <span>Size</span>
                  </div>
                  <ul className="space-y-0.5" aria-label="Asks">
                    {book.asks.map((r) => (
                      <li
                        key={r.price}
                        className="relative flex justify-between py-0.5 tabular-nums"
                      >
                        <span
                          aria-hidden="true"
                          className="absolute inset-y-0 right-0 bg-down/10 transition-all duration-700"
                          style={{ width: `${r.size * 100}%` }}
                        />
                        <span className="relative text-down">
                          {r.price.toFixed(1)}
                        </span>
                        <span className="relative">{r.size.toFixed(3)}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="my-2 border-y border-border py-1.5 text-center text-sm font-semibold tabular-nums">
                    {formatPrice(prices[0])}
                  </p>
                  <ul className="space-y-0.5" aria-label="Bids">
                    {book.bids.map((r) => (
                      <li
                        key={r.price}
                        className="relative flex justify-between py-0.5 tabular-nums"
                      >
                        <span
                          aria-hidden="true"
                          className="absolute inset-y-0 right-0 bg-up/10 transition-all duration-700"
                          style={{ width: `${r.size * 100}%` }}
                        />
                        <span className="relative text-up">
                          {r.price.toFixed(1)}
                        </span>
                        <span className="relative">{r.size.toFixed(3)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 border-t border-border p-4">
                <div className="flex h-10 items-center justify-center rounded-lg bg-up/15 text-sm font-medium text-up">
                  Buy / Long
                </div>
                <div className="flex h-10 items-center justify-center rounded-lg bg-down/15 text-sm font-medium text-down">
                  Sell / Short
                </div>
              </div>
            </div>

            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 1.6, duration: 0.6 }}
              className="absolute -left-6 top-28 hidden items-center gap-3 rounded-xl border border-border bg-popover/90 p-3 pr-5 shadow-xl backdrop-blur sm:flex"
            >
              <span className="flex size-9 items-center justify-center rounded-lg bg-secondary">
                <Sparkles className="size-4" />
              </span>
              <div>
                <p className="text-xs text-muted-foreground">Order filled</p>
                <p className="text-sm font-medium">0.25 BTC @ market</p>
              </div>
            </motion.div>
          </motion.div>
        </motion.div>
      </section>

      <section
        aria-label="Live prices"
        className="border-y border-border bg-card/40"
      >
        <div className="group relative flex overflow-hidden py-4 [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
          <div className="flex shrink-0 animate-marquee gap-10 pr-10 group-hover:[animation-play-state:paused]">
            {[...COINS, ...COINS].map((c, i) => (
              <div
                key={`${c.symbol}-${i}`}
                className="flex shrink-0 items-center gap-3 text-sm"
                aria-hidden={i >= COINS.length}
              >
                <span className="font-medium">{c.symbol}/USDT</span>
                <span className="font-mono tabular-nums text-muted-foreground">
                  {formatPrice(prices[i % COINS.length])}
                </span>
                <span
                  className={cn(
                    "font-mono text-xs",
                    c.change >= 0 ? "text-up" : "text-down",
                  )}
                >
                  {c.change >= 0 ? "+" : ""}
                  {c.change.toFixed(2)}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* <section
        id="markets"
        className="mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-32"
      >
        <motion.div
          {...fadeUp}
          className="flex flex-col justify-between gap-6 md:flex-row md:items-end"
        >
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
              Markets
            </p>
            <h2 className="mt-3 text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
              Catch every move.
            </h2>
            <p className="mt-4 max-w-lg text-muted-foreground">
              Real-time prices across the assets that matter, streamed straight
              from our matching engine.
            </p>
          </div>
          <div
            role="tablist"
            aria-label="Market filters"
            className="inline-flex rounded-xl border border-border bg-card p-1"
          >
            {(["popular", "gainers", "losers"] as const).map((t) => (
              <button
                key={t}
                role="tab"
                type="button"
                aria-selected={marketTab === t}
                onClick={() => setMarketTab(t)}
                className={cn(
                  "relative rounded-lg px-4 py-2 text-sm capitalize transition-colors",
                  marketTab === t
                    ? "text-background"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {marketTab === t && (
                  <motion.span
                    layoutId="market-tab"
                    className="absolute inset-0 rounded-lg bg-foreground"
                    transition={{
                      type: "spring",
                      bounce: 0.2,
                      duration: 0.5,
                    }}
                  />
                )}
                <span className="relative">{t}</span>
              </button>
            ))}
          </div>
        </motion.div>

        <motion.div
          {...fadeUp}
          className="mt-10 overflow-hidden rounded-2xl border border-border bg-card"
        >
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs text-muted-foreground">
                  <th scope="col" className="px-6 py-4 font-normal">
                    Asset
                  </th>
                  <th scope="col" className="px-6 py-4 text-right font-normal">
                    Price
                  </th>
                  <th scope="col" className="px-6 py-4 text-right font-normal">
                    24h
                  </th>
                  <th
                    scope="col"
                    className="hidden px-6 py-4 text-right font-normal md:table-cell"
                  >
                    Volume
                  </th>
                  <th scope="col" className="px-6 py-4 text-right font-normal">
                    7d
                  </th>
                  <th scope="col" className="px-6 py-4">
                    <span className="sr-only">Action</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {marketRows.map((c, i) => (
                  <motion.tr
                    key={`${marketTab}-${c.symbol}`}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05, duration: 0.4 }}
                    className="group border-b border-border last:border-0 transition-colors hover:bg-secondary/50"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <CoinBadge symbol={c.symbol} />
                        <div>
                          <p className="font-medium">{c.symbol}</p>
                          <p className="text-xs text-muted-foreground">
                            {c.name}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td
                      className={cn(
                        "px-6 py-4 text-right font-mono tabular-nums transition-colors duration-500",
                        flash[c.index] === "up" && "text-up",
                        flash[c.index] === "down" && "text-down",
                      )}
                    >
                      ${formatPrice(prices[c.index])}
                    </td>
                    <td
                      className={cn(
                        "px-6 py-4 text-right font-mono",
                        c.change >= 0 ? "text-up" : "text-down",
                      )}
                    >
                      {c.change >= 0 ? "+" : ""}
                      {c.change.toFixed(2)}%
                    </td>
                    <td className="hidden px-6 py-4 text-right font-mono text-muted-foreground md:table-cell">
                      {c.volume}
                    </td>
                    <td className="px-6 py-4">
                      <Sparkline
                        seed={c.seed}
                        up={c.change >= 0}
                        className="ml-auto"
                      />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link
                        href="/signup"
                        className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-1.5 text-xs transition-colors hover:bg-foreground hover:text-background"
                      >
                        Trade <span className="sr-only">{c.name}</span>
                      </Link>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      </section> */}

      <section
        id="trade"
        className="mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-32"
      >
        <motion.div {...fadeUp} className="max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
            Platform
          </p>
          <h2 className="mt-3 text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
            One account. Every way to trade.
          </h2>
        </motion.div>

        <div className="mt-12 grid gap-4 md:grid-cols-6">
          {[
            {
              id: "spot",
              icon: ChartCandlestick,
              title: "Spot trading",
              body: "400+ pairs with a pro-grade order book, advanced order types and TradingView charts built in.",
              span: "md:col-span-4",
              visual: "chart",
            },
            {
              id: "futures",
              icon: Bolt,
              title: "Perpetual futures",
              body: "Up to 50x leverage with unified cross-margin.",
              span: "md:col-span-2",
              visual: "leverage",
            },
            {
              id: "earn",
              icon: Coins,
              title: "Earn",
              body: "Flexible and locked yield on idle assets. Up to 14% APR.",
              span: "md:col-span-2",
              visual: "apr",
            },
            {
              id: "wallet",
              icon: Wallet,
              title: "Instant deposits",
              body: "Fund with card, bank or 60+ networks in seconds.",
              span: "md:col-span-2",
              visual: "none",
            },
            {
              id: "api",
              icon: Code2,
              title: "Built for builders",
              body: "REST, WebSocket and FIX APIs with co-location for market makers.",
              span: "md:col-span-2",
              visual: "code",
            },
          ].map((f, i) => (
            <motion.article
              key={f.id}
              id={
                f.id === "futures"
                  ? "futures"
                  : f.id === "earn"
                    ? "earn"
                    : undefined
              }
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{
                duration: 0.6,
                delay: i * 0.06,
                ease: [0.16, 1, 0.3, 1],
              }}
              onMouseMove={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                e.currentTarget.style.setProperty(
                  "--x",
                  `${e.clientX - r.left}px`,
                );
                e.currentTarget.style.setProperty(
                  "--y",
                  `${e.clientY - r.top}px`,
                );
              }}
              className={cn(
                "group relative overflow-hidden rounded-2xl border border-border bg-card p-6 sm:p-8",
                f.span,
              )}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100 [background:radial-gradient(400px_circle_at_var(--x)_var(--y),rgb(216_203_179/0.08),transparent_60%)]"
              />
              <div className="relative flex h-full flex-col">
                <span className="flex size-10 items-center justify-center rounded-xl border border-border bg-secondary">
                  <f.icon className="size-5" />
                </span>
                <h3 className="mt-6 text-xl font-semibold tracking-tight">
                  {f.title}
                </h3>
                <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
                  {f.body}
                </p>

                {f.visual === "chart" && (
                  <div
                    className="mt-8 flex h-28 items-end gap-1.5"
                    aria-hidden="true"
                  >
                    {seededSeries(19, 32, 0.8).map((v, j) => (
                      <motion.span
                        key={j}
                        initial={{ height: 0 }}
                        whileInView={{
                          height: `${Math.max(12, Math.min(100, v + 20))}%`,
                        }}
                        viewport={{ once: true }}
                        transition={{
                          duration: 0.8,
                          delay: j * 0.02,
                          ease: "easeOut",
                        }}
                        className={cn(
                          "flex-1 rounded-sm",
                          j % 5 === 2
                            ? "bg-down/40"
                            : "bg-foreground/25 group-hover:bg-foreground/40",
                        )}
                      />
                    ))}
                  </div>
                )}
                {f.visual === "leverage" && (
                  <div className="mt-8" aria-hidden="true">
                    <div className="flex justify-between font-mono text-xs text-muted-foreground">
                      <span>1x</span>
                      <span>25x</span>
                      <span>50x</span>
                    </div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-secondary">
                      <motion.div
                        initial={{ width: "0%" }}
                        whileInView={{ width: "62%" }}
                        viewport={{ once: true }}
                        transition={{
                          duration: 1.4,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        className="h-full rounded-full bg-foreground"
                      />
                    </div>
                    <p className="mt-3 font-mono text-3xl font-semibold">31x</p>
                  </div>
                )}
                {f.visual === "apr" && (
                  <p
                    className="mt-8 font-mono text-5xl font-semibold tracking-tight"
                    aria-hidden="true"
                  >
                    <Counter to={14.2} decimals={1} suffix="%" />
                  </p>
                )}
                {f.visual === "code" && (
                  <pre
                    className="mt-6 overflow-hidden rounded-lg border border-border bg-background p-3 font-mono text-[11px] leading-relaxed text-muted-foreground"
                    aria-hidden="true"
                  >
                    <span className="text-foreground">ws</span>.subscribe(
                    <span className="text-up">{"'book.BTC'"}</span>){"\n"}
                    <span className="text-foreground">await</span> order.place(
                    {"{"} side: <span className="text-up">{"'buy'"}</span> {"}"}
                    )
                  </pre>
                )}
              </div>
            </motion.article>
          ))}
        </div>
      </section>

      <section className="border-y border-border bg-card/40">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-y-10 px-4 py-16 sm:px-6 lg:grid-cols-4">
          {[
            {
              label: "24h trading volume",
              node: <Counter to={76.4} decimals={1} prefix="$" suffix="B" />,
            },
            {
              label: "Registered users",
              node: <Counter to={42} suffix="M+" />,
            },
            {
              label: "Countries supported",
              node: <Counter to={180} suffix="+" />,
            },
            {
              label: "Lowest taker fee",
              node: <Counter to={0.02} decimals={2} suffix="%" />,
            },
          ].map((s) => (
            <div key={s.label} className="border-l border-border pl-6">
              <p className="font-mono text-3xl font-semibold tracking-tight sm:text-4xl">
                {s.node}
              </p>
              <p className="mt-2 text-sm text-muted-foreground">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section
        id="institutional"
        className="mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-32"
      >
        <div className="grid items-center gap-16 lg:grid-cols-2">
          <motion.div {...fadeUp}>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
              Security
            </p>
            <h2 className="mt-3 text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
              Your assets. Verifiably yours.
            </h2>
            <p className="mt-4 max-w-lg text-pretty leading-relaxed text-muted-foreground">
              95% of funds sit in geographically distributed cold storage. Every
              balance is backed 1:1 and published in a Merkle-tree proof you can
              check yourself, every month.
            </p>
            <ul className="mt-10 space-y-6">
              {[
                {
                  icon: Lock,
                  title: "MPC cold custody",
                  body: "Multi-party computation removes single points of failure.",
                },
                {
                  icon: Fingerprint,
                  title: "Passkeys & 2FA",
                  body: "Phishing-resistant sign-in and withdrawal allow-lists.",
                },
                {
                  icon: ShieldCheck,
                  title: "$1B protection fund",
                  body: "An insurance reserve held for extreme events.",
                },
              ].map((item) => (
                <li key={item.title} className="flex gap-4">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-border bg-card">
                    <item.icon className="size-5" />
                  </span>
                  <div>
                    <p className="font-medium">{item.title}</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {item.body}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </motion.div>

          <motion.div
            {...fadeUp}
            className="relative mx-auto flex aspect-square w-full max-w-md items-center justify-center"
          >
            {[1, 0.78, 0.56].map((s, i) => (
              <motion.div
                key={s}
                aria-hidden="true"
                animate={{ rotate: i % 2 === 0 ? 360 : -360 }}
                transition={{
                  duration: 40 + i * 12,
                  repeat: Infinity,
                  ease: "linear",
                }}
                className="absolute rounded-full border border-dashed border-foreground/15"
                style={{ width: `${s * 100}%`, height: `${s * 100}%` }}
              >
                <span className="absolute left-1/2 top-0 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-foreground/60" />
              </motion.div>
            ))}
            <div className="relative flex flex-col items-center rounded-3xl border border-border bg-card px-10 py-8 text-center shadow-2xl shadow-black/40">
              <ShieldCheck className="size-10" strokeWidth={1.5} />
              <p className="mt-4 font-mono text-4xl font-semibold">
                <Counter to={128} suffix="%" />
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Reserve ratio
              </p>
              <p className="mt-4 rounded-full border border-border px-3 py-1 font-mono text-[11px] text-muted-foreground">
                Audited Nov 2026
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-24 sm:px-6 sm:pb-32">
        <motion.h2
          {...fadeUp}
          className="text-balance text-center text-4xl font-semibold tracking-tight sm:text-5xl"
        >
          Start trading in minutes.
        </motion.h2>
        <ol className="relative mt-14 grid gap-6 md:grid-cols-3">
          {[
            {
              title: "Create your account",
              body: "Sign up with email in under 30 seconds.",
            },
            {
              title: "Verify & deposit",
              body: "Complete quick KYC and fund with card, bank or crypto.",
            },
            {
              title: "Place your first trade",
              body: "Buy, sell or go long with zero fees for 30 days.",
            },
          ].map((step, i) => (
            <motion.li
              key={step.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: i * 0.12 }}
              className="rounded-2xl border border-border bg-card p-8"
            >
              <span className="font-mono text-sm text-muted-foreground">
                0{i + 1}
              </span>
              <h3 className="mt-6 text-xl font-semibold tracking-tight">
                {step.title}
              </h3>
              <p className="mt-2 text-sm text-muted-foreground">{step.body}</p>
            </motion.li>
          ))}
        </ol>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-24 sm:px-6">
        <motion.div
          {...fadeUp}
          className="relative overflow-hidden rounded-3xl border border-border bg-card px-6 py-20 text-center sm:px-16"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 [background-image:radial-gradient(rgb(216_203_179/0.12)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-32 left-1/2 h-64 w-[640px] -translate-x-1/2 rounded-full bg-primary/20 blur-3xl"
          />
          <div className="relative">
            <h2 className="mx-auto max-w-2xl text-balance text-4xl font-semibold tracking-tight sm:text-6xl">
              The calmest way to trade crypto.
            </h2>
            <p className="mx-auto mt-5 max-w-lg text-muted-foreground">
              Join 42 million traders. Get up to $100 in trading credits when
              you sign up today.
            </p>
            <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                href="/signup"
                className={cn(buttonVariants(), "h-12 rounded-xl px-8 text-sm")}
              >
                Create free account
                <ArrowUpRight className="size-4" />
              </Link>
              <Link
                href="/signin"
                className={cn(
                  buttonVariants({ variant: "outline" }),
                  "h-12 rounded-xl border-border bg-transparent px-8 text-sm hover:bg-secondary",
                )}
              >
                I already have an account
              </Link>
            </div>
          </div>
        </motion.div>
      </section>

      <footer className="border-t border-border">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 md:grid-cols-[1.5fr_repeat(3,1fr)]">
          <div>
            <Link href="/" className="flex items-center gap-2.5">
              <span className="flex size-8 items-center justify-center rounded-lg bg-foreground text-background">
                <Layers className="size-4" strokeWidth={2.5} />
              </span>
              <span className="text-lg font-semibold tracking-tight">
                Halcyon
              </span>
            </Link>
            <p className="mt-4 max-w-xs text-sm text-muted-foreground">
              Digital asset trading, designed for clarity. Crypto is volatile —
              trade responsibly.
            </p>
          </div>
          {[
            { title: "Products", links: ["Spot", "Futures", "Earn", "API"] },
            { title: "Company", links: ["About", "Careers", "Blog", "Press"] },
            {
              title: "Support",
              links: ["Help center", "Fees", "Proof of reserves", "Status"],
            },
          ].map((col) => (
            <div key={col.title}>
              <p className="text-sm font-medium">{col.title}</p>
              <ul className="mt-4 space-y-3">
                {col.links.map((l) => (
                  <li key={l}>
                    <Link
                      href="#"
                      className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {l}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="border-t border-border">
          <div className="mx-auto flex max-w-7xl flex-col justify-between gap-2 px-4 py-6 text-xs text-muted-foreground sm:flex-row sm:px-6">
            <p>© 2026 Halcyon Exchange. All rights reserved.</p>
            <p>Prices shown are illustrative.</p>
          </div>
        </div>
      </footer>
    </>
  );
}
