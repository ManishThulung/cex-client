"use client";

import {
  DashboardShell,
  Panel,
  StatCard,
  type NavItem,
} from "@/components/dashboard-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import {
  Activity,
  AlertTriangle,
  ArrowLeftRight,
  BarChart3,
  CircleDollarSign,
  Download,
  LayoutDashboard,
  Settings,
  ShieldAlert,
  Users,
  Wallet,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from "recharts";

const NAV: NavItem[] = [
  { label: "Overview", href: "/admin", icon: LayoutDashboard },
  { label: "Trades", href: "/admin#trades", icon: ArrowLeftRight },
  { label: "Revenue", href: "/admin#revenue", icon: CircleDollarSign },
  { label: "Users", href: "/admin#users", icon: Users },
  { label: "Risk", href: "/admin#risk", icon: ShieldAlert },
  { label: "Settings", href: "/admin#settings", icon: Settings },
];

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const PERIODS = { "7d": 7, "30d": 30, "90d": 90 } as const;
type Period = keyof typeof PERIODS;

function buildRevenue(days: number) {
  const rand = seeded(42);
  const end = new Date("2026-12-01");
  return Array.from({ length: days }, (_, i) => {
    const d = new Date(end);
    d.setDate(end.getDate() - (days - 1 - i));
    const trend = 1 + i / days / 2;
    return {
      date: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      spot: Math.round((180_000 + rand() * 90_000) * trend),
      futures: Math.round((260_000 + rand() * 140_000) * trend),
      other: Math.round((40_000 + rand() * 30_000) * trend),
    };
  });
}

const revenueConfig = {
  futures: { label: "Futures fees", color: "#d8cbb3" },
  spot: { label: "Spot fees", color: "#2f6bff" },
  other: { label: "Earn & withdrawals", color: "#7a7264" },
} satisfies ChartConfig;

const SOURCES = [
  { name: "futures", label: "Futures", value: 58, fill: "#d8cbb3" },
  { name: "spot", label: "Spot", value: 31, fill: "#2f6bff" },
  { name: "other", label: "Earn & other", value: 11, fill: "#7a7264" },
];

const sourceConfig = {
  value: { label: "Share" },
  futures: { label: "Futures", color: "#d8cbb3" },
  spot: { label: "Spot", color: "#2f6bff" },
  other: { label: "Earn & other", color: "#7a7264" },
} satisfies ChartConfig;

const HOURLY = Array.from({ length: 24 }, (_, h) => {
  const rand = seeded(h + 7);
  return {
    hour: `${String(h).padStart(2, "0")}:00`,
    volume: Math.round(40 + Math.sin((h - 6) / 3.8) * 25 + rand() * 30),
  };
});

const hourlyConfig = {
  volume: { label: "Volume ($M)", color: "#d8cbb3" },
} satisfies ChartConfig;

const MARKETS = [
  {
    pair: "BTC/USDT",
    type: "Perp",
    volume: 4_820_000_000,
    fees: 1_284_300,
    trades: 1_902_118,
    change: 2.41,
  },
  {
    pair: "ETH/USDT",
    type: "Perp",
    volume: 2_310_000_000,
    fees: 642_190,
    trades: 1_204_552,
    change: 1.87,
  },
  {
    pair: "BTC/USDT",
    type: "Spot",
    volume: 1_640_000_000,
    fees: 328_400,
    trades: 884_301,
    change: 2.38,
  },
  {
    pair: "SOL/USDT",
    type: "Perp",
    volume: 980_000_000,
    fees: 271_820,
    trades: 742_900,
    change: 6.12,
  },
  {
    pair: "ETH/USDT",
    type: "Spot",
    volume: 720_000_000,
    fees: 144_010,
    trades: 501_224,
    change: 1.83,
  },
  {
    pair: "XRP/USDT",
    type: "Spot",
    volume: 410_000_000,
    fees: 82_300,
    trades: 312_077,
    change: -1.94,
  },
];

const PAIRS = [
  { pair: "BTC/USDT", price: 98470 },
  { pair: "ETH/USDT", price: 3842 },
  { pair: "SOL/USDT", price: 241.58 },
  { pair: "XRP/USDT", price: 2.34 },
  { pair: "DOGE/USDT", price: 0.4118 },
];

type Trade = {
  id: number;
  pair: string;
  side: "Buy" | "Sell";
  price: number;
  size: number;
  fee: number;
  user: string;
  time: string;
};

function makeTrade(id: number): Trade {
  const rand = seeded(id * 9973 + 1);
  const p = PAIRS[Math.floor(rand() * PAIRS.length)];
  const price = p.price * (1 + (rand() - 0.5) * 0.002);
  const notional = 500 + rand() * 120_000;
  return {
    id,
    pair: p.pair,
    side: rand() > 0.48 ? "Buy" : "Sell",
    price,
    size: notional / price,
    fee: notional * 0.0004,
    user: `u_${(100000 + Math.floor(rand() * 899999)).toString(36)}`,
    time: `13:36:${String(id * 6).padStart(2, "0")}`,
  };
}

const ALERTS = [
  {
    level: "high",
    title: "Whale withdrawal pending review",
    meta: "412.5 BTC to external wallet",
    time: "2m ago",
  },
  {
    level: "medium",
    title: "Unusual wash-trade pattern",
    meta: "3 linked accounts on DOGE/USDT",
    time: "18m ago",
  },
  {
    level: "low",
    title: "Insurance fund rebalanced",
    meta: "+$2.4M from liquidations",
    time: "1h ago",
  },
];

const usd = (n: number, digits = 0) =>
  n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: digits,
  });
const compact = (n: number) =>
  n.toLocaleString("en-US", {
    notation: "compact",
    maximumFractionDigits: 2,
    style: "currency",
    currency: "USD",
  });

export function AdminDashboard() {
  const [period, setPeriod] = useState<Period>("30d");
  const revenue = useMemo(() => buildRevenue(PERIODS[period]), [period]);
  const totalRevenue = revenue.reduce(
    (s, d) => s + d.spot + d.futures + d.other,
    0,
  );

  const [trades, setTrades] = useState<Trade[]>(() =>
    Array.from({ length: 8 }, (_, i) => makeTrade(8 - i)),
  );
  useEffect(() => {
    let next = 9;
    const id = setInterval(() => {
      const t = makeTrade(next++);
      setTrades((prev) =>
        [
          {
            ...t,
            time: new Date().toLocaleTimeString("en-US", { hour12: false }),
          },
          ...prev,
        ].slice(0, 8),
      );
    }, 2200);
    return () => clearInterval(id);
  }, []);

  return (
    <DashboardShell
      nav={NAV}
      role="Admin"
      user={{ name: "Ava Lindqvist", email: "ava@halcyon.exchange" }}
      title="Platform overview"
      subtitle="Monitor trading activity, fee revenue and risk across Halcyon."
      actions={
        <>
          <Tabs value={period} onValueChange={(v) => setPeriod(v as Period)}>
            <TabsList>
              {Object.keys(PERIODS).map((p) => (
                <TabsTrigger key={p} value={p}>
                  {p}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
          <Button variant="outline" size="sm" className="h-9">
            <Download className="size-4" /> Export
          </Button>
        </>
      }
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          index={0}
          icon={CircleDollarSign}
          label={`Fee revenue (${period})`}
          value={compact(totalRevenue)}
          delta="+18.4%"
        />
        <StatCard
          index={1}
          icon={BarChart3}
          label="24h trading volume"
          value="$10.88B"
          delta="+6.2%"
        />
        <StatCard
          index={2}
          icon={Users}
          label="Active traders (24h)"
          value="284,912"
          delta="+3.1%"
        />
        <StatCard
          index={3}
          icon={Wallet}
          label="Open interest"
          value="$3.41B"
          delta="-1.2%"
          up={false}
        />
      </div>

      <div id="revenue" className="grid scroll-mt-28 gap-4 xl:grid-cols-3">
        <Panel
          title="Profit from fees"
          description={`Daily net fee revenue, last ${PERIODS[period]} days`}
          className="xl:col-span-2"
          action={
            <span className="font-mono text-sm text-up">
              {compact(totalRevenue)}
            </span>
          }
        >
          <ChartContainer
            config={revenueConfig}
            className="aspect-auto h-64 w-full sm:h-72"
          >
            <AreaChart data={revenue} margin={{ left: 0, right: 8, top: 8 }}>
              <defs>
                {Object.entries(revenueConfig).map(([key, c]) => (
                  <linearGradient
                    key={key}
                    id={`fill-${key}`}
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="0%" stopColor={c.color} stopOpacity={0.35} />
                    <stop offset="100%" stopColor={c.color} stopOpacity={0} />
                  </linearGradient>
                ))}
              </defs>
              <CartesianGrid
                vertical={false}
                stroke="rgb(216 203 179 / 0.08)"
              />
              <XAxis
                dataKey="date"
                tickLine={false}
                axisLine={false}
                minTickGap={32}
                tickMargin={8}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                width={48}
                tickFormatter={(v) =>
                  v >= 1_000_000
                    ? `$${(v / 1_000_000).toFixed(1)}M`
                    : `$${Math.round(v / 1000)}k`
                }
              />
              <ChartTooltip content={<ChartTooltipContent indicator="dot" />} />
              <Area
                dataKey="other"
                type="monotone"
                stackId="a"
                stroke="var(--color-other)"
                fill="url(#fill-other)"
                strokeWidth={1.5}
              />
              <Area
                dataKey="spot"
                type="monotone"
                stackId="a"
                stroke="var(--color-spot)"
                fill="url(#fill-spot)"
                strokeWidth={1.5}
              />
              <Area
                dataKey="futures"
                type="monotone"
                stackId="a"
                stroke="var(--color-futures)"
                fill="url(#fill-futures)"
                strokeWidth={1.5}
              />
            </AreaChart>
          </ChartContainer>
        </Panel>

        <Panel title="Revenue by product" description="Share of total fees">
          <ChartContainer
            config={sourceConfig}
            className="mx-auto aspect-square h-52"
          >
            <PieChart>
              <ChartTooltip
                content={<ChartTooltipContent nameKey="name" hideLabel />}
              />
              <Pie
                data={SOURCES}
                dataKey="value"
                nameKey="name"
                innerRadius={58}
                outerRadius={84}
                strokeWidth={3}
                stroke="var(--card)"
              >
                {SOURCES.map((s) => (
                  <Cell key={s.name} fill={s.fill} />
                ))}
              </Pie>
            </PieChart>
          </ChartContainer>
          <ul className="mt-4 space-y-2.5">
            {SOURCES.map((s) => (
              <li key={s.name} className="flex items-center gap-3 text-sm">
                <span
                  className="size-2.5 rounded-full"
                  style={{ background: s.fill }}
                />
                <span className="text-muted-foreground">{s.label}</span>
                <span className="ml-auto font-mono">{s.value}%</span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <div id="trades" className="grid scroll-mt-28 gap-4 xl:grid-cols-3">
        <Panel
          title="Live trades"
          description="Platform-wide fills, streaming"
          className="xl:col-span-2"
          action={
            <span className="flex items-center gap-2 text-xs text-muted-foreground">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-up opacity-75" />
                <span className="relative inline-flex size-2 rounded-full bg-up" />
              </span>
              Live
            </span>
          }
        >
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Time</TableHead>
                <TableHead>Market</TableHead>
                <TableHead>Side</TableHead>
                <TableHead className="text-right">Price</TableHead>
                <TableHead className="hidden text-right sm:table-cell">
                  Size
                </TableHead>
                <TableHead className="hidden md:table-cell">User</TableHead>
                <TableHead className="text-right">Fee</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <AnimatePresence initial={false}>
                {trades.map((t) => (
                  <motion.tr
                    key={t.id}
                    layout
                    initial={{
                      opacity: 0,
                      backgroundColor: "rgb(216 203 179 / 0.08)",
                    }}
                    animate={{
                      opacity: 1,
                      backgroundColor: "rgb(216 203 179 / 0)",
                    }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.6 }}
                    className="border-b border-border"
                  >
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      {t.time}
                    </TableCell>
                    <TableCell className="font-medium">{t.pair}</TableCell>
                    <TableCell
                      className={t.side === "Buy" ? "text-up" : "text-down"}
                    >
                      {t.side}
                    </TableCell>
                    <TableCell className="text-right font-mono">
                      {t.price.toLocaleString("en-US", {
                        maximumFractionDigits: t.price < 10 ? 4 : 2,
                      })}
                    </TableCell>
                    <TableCell className="hidden text-right font-mono sm:table-cell">
                      {t.size.toFixed(4)}
                    </TableCell>
                    <TableCell className="hidden font-mono text-xs text-muted-foreground md:table-cell">
                      {t.user}
                    </TableCell>
                    <TableCell className="text-right font-mono text-up">
                      +{usd(t.fee, 2)}
                    </TableCell>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </TableBody>
          </Table>
        </Panel>

        <Panel title="Hourly volume" description="Today, all markets">
          <ChartContainer
            config={hourlyConfig}
            className="aspect-auto h-64 w-full"
          >
            <BarChart data={HOURLY} margin={{ left: -16, right: 0 }}>
              <CartesianGrid
                vertical={false}
                stroke="rgb(216 203 179 / 0.08)"
              />
              <XAxis
                dataKey="hour"
                tickLine={false}
                axisLine={false}
                interval={5}
                tickMargin={8}
              />
              <YAxis tickLine={false} axisLine={false} width={40} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar
                dataKey="volume"
                fill="var(--color-volume)"
                radius={[4, 4, 0, 0]}
                fillOpacity={0.85}
              />
            </BarChart>
          </ChartContainer>
        </Panel>
      </div>

      <div id="users" className="grid scroll-mt-28 gap-4 xl:grid-cols-3">
        <Panel
          title="Top markets by profit"
          description="Last 24 hours"
          className="xl:col-span-2"
        >
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Market</TableHead>
                <TableHead className="text-right">Volume</TableHead>
                <TableHead className="hidden text-right sm:table-cell">
                  Trades
                </TableHead>
                <TableHead className="hidden text-right md:table-cell">
                  24h
                </TableHead>
                <TableHead className="text-right">Fees earned</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {MARKETS.map((m) => (
                <TableRow key={m.pair + m.type}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{m.pair}</span>
                      <Badge
                        variant="outline"
                        className="text-[10px] text-muted-foreground"
                      >
                        {m.type}
                      </Badge>
                    </div>
                  </TableCell>
                  <TableCell className="text-right font-mono">
                    {compact(m.volume)}
                  </TableCell>
                  <TableCell className="hidden text-right font-mono sm:table-cell">
                    {m.trades.toLocaleString()}
                  </TableCell>
                  <TableCell
                    className={cn(
                      "hidden text-right font-mono md:table-cell",
                      m.change >= 0 ? "text-up" : "text-down",
                    )}
                  >
                    {m.change >= 0 ? "+" : ""}
                    {m.change}%
                  </TableCell>
                  <TableCell className="text-right font-mono text-up">
                    {usd(m.fees)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Panel>

        <Panel
          title="Risk alerts"
          description="Requires attention"
          action={<Activity className="size-4 text-muted-foreground" />}
        >
          <ul id="risk" className="scroll-mt-28 space-y-3">
            {ALERTS.map((a) => (
              <li
                key={a.title}
                className="flex gap-3 rounded-xl border border-border bg-background/40 p-3"
              >
                <span
                  className={cn(
                    "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg",
                    a.level === "high" && "bg-down/15 text-down",
                    a.level === "medium" && "bg-foreground/10 text-foreground",
                    a.level === "low" && "bg-up/15 text-up",
                  )}
                >
                  <AlertTriangle className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">{a.title}</p>
                  <p className="text-xs text-muted-foreground">{a.meta}</p>
                </div>
                <span className="shrink-0 text-xs text-muted-foreground">
                  {a.time}
                </span>
              </li>
            ))}
          </ul>
          <Button variant="outline" className="mt-4 w-full">
            Open risk console
          </Button>
        </Panel>
      </div>
    </DashboardShell>
  );
}
