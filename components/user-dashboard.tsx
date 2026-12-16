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
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import {
  ArrowDownToLine,
  ArrowLeftRight,
  ArrowUpFromLine,
  Clock,
  Coins,
  Eye,
  EyeOff,
  History,
  LayoutDashboard,
  Percent,
  Settings,
  TrendingUp,
  Wallet,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";

const NAV: NavItem[] = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { label: "Assets", href: "/dashboard#assets", icon: Wallet },
  { label: "Orders", href: "/dashboard#orders", icon: ArrowLeftRight },
  { label: "History", href: "/dashboard#history", icon: History },
  { label: "Earn", href: "/dashboard#earn", icon: Percent },
  { label: "Settings", href: "/dashboard#settings", icon: Settings },
];

const ASSETS = [
  {
    symbol: "BTC",
    name: "Bitcoin",
    amount: 0.8421,
    price: 98470.35,
    change: 2.41,
  },
  {
    symbol: "ETH",
    name: "Ethereum",
    amount: 6.215,
    price: 3842.17,
    change: 1.87,
  },
  { symbol: "SOL", name: "Solana", amount: 84.5, price: 241.58, change: 6.12 },
  { symbol: "USDT", name: "Tether", amount: 12480.22, price: 1, change: 0.01 },
  { symbol: "XRP", name: "XRP", amount: 2100, price: 2.34, change: -1.94 },
  { symbol: "AVAX", name: "Avalanche", amount: 42, price: 52.19, change: 3.05 },
];

type Order = {
  id: string;
  pair: string;
  type: "Limit" | "Stop";
  side: "Buy" | "Sell";
  price: number;
  amount: number;
  filled: number;
  time: string;
};

const INITIAL_ORDERS: Order[] = [
  {
    id: "o1",
    pair: "BTC/USDT",
    type: "Limit",
    side: "Buy",
    price: 96500,
    amount: 0.15,
    filled: 0,
    time: "Dec 1, 09:12",
  },
  {
    id: "o2",
    pair: "ETH/USDT",
    type: "Limit",
    side: "Sell",
    price: 4100,
    amount: 2,
    filled: 35,
    time: "Dec 1, 08:47",
  },
  {
    id: "o3",
    pair: "SOL/USDT",
    type: "Stop",
    side: "Sell",
    price: 220,
    amount: 20,
    filled: 0,
    time: "Nov 30, 22:03",
  },
  {
    id: "o4",
    pair: "AVAX/USDT",
    type: "Limit",
    side: "Buy",
    price: 48.5,
    amount: 50,
    filled: 12,
    time: "Nov 30, 17:31",
  },
];

const HISTORY = [
  {
    pair: "BTC/USDT",
    side: "Buy",
    price: 94210.5,
    amount: 0.25,
    pnl: 1065.0,
    status: "Filled",
    time: "Nov 29, 14:02",
  },
  {
    pair: "SOL/USDT",
    side: "Buy",
    price: 198.4,
    amount: 40,
    pnl: 1727.2,
    status: "Filled",
    time: "Nov 27, 10:44",
  },
  {
    pair: "ETH/USDT",
    side: "Sell",
    price: 3920.0,
    amount: 1.5,
    pnl: -116.75,
    status: "Filled",
    time: "Nov 25, 19:18",
  },
  {
    pair: "XRP/USDT",
    side: "Buy",
    price: 2.51,
    amount: 1000,
    pnl: -170.0,
    status: "Filled",
    time: "Nov 22, 08:09",
  },
  {
    pair: "DOGE/USDT",
    side: "Sell",
    price: 0.44,
    amount: 5000,
    pnl: 0,
    status: "Cancelled",
    time: "Nov 20, 12:30",
  },
];

const TRANSFERS = [
  {
    type: "Deposit",
    asset: "USDT",
    amount: "5,000.00",
    network: "TRC20",
    status: "Completed",
    time: "Nov 28, 11:20",
  },
  {
    type: "Withdrawal",
    asset: "ETH",
    amount: "0.5000",
    network: "Ethereum",
    status: "Completed",
    time: "Nov 24, 16:05",
  },
  {
    type: "Deposit",
    asset: "BTC",
    amount: "0.1000",
    network: "Bitcoin",
    status: "Pending",
    time: "Dec 1, 07:58",
  },
];

const EARN = [
  { asset: "USDT", apy: 8.4, staked: 5000, earned: 34.12 },
  { asset: "SOL", apy: 6.9, staked: 30, earned: 1.62 },
  { asset: "ETH", apy: 3.6, staked: 2, earned: 0.0058 },
];

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const RANGES = { "1W": 7, "1M": 30, "3M": 90 } as const;
type Range = keyof typeof RANGES;

function buildPortfolio(days: number, end: number) {
  const rand = seeded(days * 13);
  const points: { date: string; value: number }[] = [];
  let v = end * (days === 7 ? 0.95 : days === 30 ? 0.86 : 0.7);
  const step = (end - v) / days;
  const last = new Date("2026-12-01");
  for (let i = 0; i < days; i++) {
    const d = new Date(last);
    d.setDate(last.getDate() - (days - 1 - i));
    v += step + (rand() - 0.5) * end * 0.025;
    points.push({
      date: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      value: Math.round(i === days - 1 ? end : v),
    });
  }
  return points;
}

const portfolioConfig = {
  value: { label: "Portfolio", color: "#d8cbb3" },
} satisfies ChartConfig;

const usd = (n: number, digits = 2) =>
  n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });

export function UserDashboard() {
  const [hidden, setHidden] = useState(false);
  const [range, setRange] = useState<Range>("1M");
  const [orders, setOrders] = useState(INITIAL_ORDERS);

  const total = ASSETS.reduce((s, a) => s + a.amount * a.price, 0);
  const portfolio = useMemo(
    () => buildPortfolio(RANGES[range], Math.round(total)),
    [range, total],
  );
  const startValue = portfolio[0].value;
  const pnl = total - startValue;
  const mask = (s: string) => (hidden ? "••••••" : s);

  return (
    <DashboardShell
      nav={NAV}
      role="Pro"
      user={{ name: "Jordan Reyes", email: "jordan@reyes.io" }}
      title="Welcome back, Jordan"
      subtitle="Here's how your portfolio is doing today."
      actions={
        <>
          <Button size="sm" className="h-9">
            <ArrowDownToLine className="size-4" /> Deposit
          </Button>
          <Button size="sm" variant="outline" className="h-9">
            <ArrowUpFromLine className="size-4" /> Withdraw
          </Button>
          <Button size="sm" variant="outline" className="h-9">
            <ArrowLeftRight className="size-4" /> Trade
          </Button>
        </>
      }
    >
      <div className="grid gap-4 xl:grid-cols-3">
        <section className="relative overflow-hidden rounded-2xl border border-border bg-card p-5 xl:col-span-2">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-20 -top-24 size-72 rounded-full bg-foreground/5 blur-3xl"
          />
          <div className="relative flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                Estimated balance
                <button
                  type="button"
                  onClick={() => setHidden((h) => !h)}
                  aria-label={hidden ? "Show balance" : "Hide balance"}
                  className="transition-colors hover:text-foreground"
                >
                  {hidden ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
                </button>
              </div>
              <p className="mt-2 font-mono text-3xl font-semibold tracking-tight sm:text-4xl">
                {mask(usd(total))}
              </p>
              <p
                className={cn(
                  "mt-1 text-sm",
                  pnl >= 0 ? "text-up" : "text-down",
                )}
              >
                {mask(`${pnl >= 0 ? "+" : ""}${usd(pnl)}`)} (
                {((pnl / startValue) * 100).toFixed(2)}%){" "}
                <span className="text-muted-foreground">past {range}</span>
              </p>
            </div>
            <Tabs value={range} onValueChange={(v) => setRange(v as Range)}>
              <TabsList>
                {Object.keys(RANGES).map((r) => (
                  <TabsTrigger key={r} value={r}>
                    {r}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </div>
          <ChartContainer
            config={portfolioConfig}
            className="relative mt-6 aspect-auto h-56 w-full sm:h-64"
          >
            <AreaChart data={portfolio} margin={{ left: 0, right: 8, top: 8 }}>
              <defs>
                <linearGradient id="fill-portfolio" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#d8cbb3" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="#d8cbb3" stopOpacity={0} />
                </linearGradient>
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
              <YAxis hide domain={["dataMin - 2000", "dataMax + 1000"]} />
              <ChartTooltip
                content={
                  <ChartTooltipContent
                    indicator="line"
                    formatter={(v) => usd(Number(v))}
                  />
                }
              />
              <Area
                dataKey="value"
                type="monotone"
                stroke="var(--color-value)"
                strokeWidth={2}
                fill="url(#fill-portfolio)"
              />
            </AreaChart>
          </ChartContainer>
        </section>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1">
          <StatCard
            index={0}
            icon={TrendingUp}
            label="Realized PnL (30d)"
            value={mask("+$2,505.45")}
            delta="+12.8%"
          />
          <StatCard
            index={1}
            icon={Clock}
            label="Open orders"
            value={String(orders.length)}
            delta={`${usd(
              orders.reduce((s, o) => s + o.price * o.amount, 0),
              0,
            )} locked`}
          />
          <StatCard
            index={2}
            icon={Coins}
            label="Earn rewards (30d)"
            value={mask("$58.40")}
            delta="+4.2%"
            className="sm:col-span-2 xl:col-span-1"
          />
        </div>
      </div>

      <Panel
        title="Your currencies"
        description={`${ASSETS.length} assets across spot wallet`}
      >
        <div id="assets" className="scroll-mt-28">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Asset</TableHead>
                <TableHead className="text-right">Balance</TableHead>
                <TableHead className="hidden text-right sm:table-cell">
                  Price
                </TableHead>
                <TableHead className="hidden text-right md:table-cell">
                  24h
                </TableHead>
                <TableHead className="hidden w-40 lg:table-cell">
                  Allocation
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {ASSETS.map((a, i) => {
                const value = a.amount * a.price;
                const share = (value / total) * 100;
                return (
                  <motion.tr
                    key={a.symbol}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.04 * i }}
                    className="border-b border-border transition-colors hover:bg-muted/40"
                  >
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <span className="flex size-9 items-center justify-center rounded-full border border-border bg-background text-[10px] font-semibold">
                          {a.symbol}
                        </span>
                        <div>
                          <p className="font-medium">{a.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {a.symbol}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <p className="font-mono">{mask(usd(value))}</p>
                      <p className="font-mono text-xs text-muted-foreground">
                        {mask(
                          a.amount.toLocaleString("en-US", {
                            maximumFractionDigits: 4,
                          }),
                        )}{" "}
                        {a.symbol}
                      </p>
                    </TableCell>
                    <TableCell className="hidden text-right font-mono sm:table-cell">
                      {usd(a.price)}
                    </TableCell>
                    <TableCell
                      className={cn(
                        "hidden text-right font-mono md:table-cell",
                        a.change >= 0 ? "text-up" : "text-down",
                      )}
                    >
                      {a.change >= 0 ? "+" : ""}
                      {a.change}%
                    </TableCell>
                    <TableCell className="hidden lg:table-cell">
                      <div className="flex items-center gap-3">
                        <Progress
                          value={share}
                          className="h-1.5 bg-muted [&>div]:bg-foreground"
                          aria-label={`${a.name} allocation`}
                        />
                        <span className="w-10 text-right font-mono text-xs text-muted-foreground">
                          {share.toFixed(1)}%
                        </span>
                      </div>
                    </TableCell>
                  </motion.tr>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </Panel>

      <div className="grid gap-4 xl:grid-cols-3">
        <Panel
          title="Orders"
          description="Manage open orders and review past trades"
          className="xl:col-span-2"
        >
          <Tabs defaultValue="open" id="orders" className="scroll-mt-28">
            <TabsList>
              <TabsTrigger value="open">Open ({orders.length})</TabsTrigger>
              <TabsTrigger value="history">Trade history</TabsTrigger>
              <TabsTrigger value="transfers">Transfers</TabsTrigger>
            </TabsList>

            <TabsContent value="open" className="mt-4">
              {orders.length === 0 ? (
                <p className="py-10 text-center text-sm text-muted-foreground">
                  No open orders. Your next trade is a click away.
                </p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <TableHead>Market</TableHead>
                      <TableHead className="text-right">Price</TableHead>
                      <TableHead className="hidden text-right sm:table-cell">
                        Amount
                      </TableHead>
                      <TableHead className="hidden w-32 md:table-cell">
                        Filled
                      </TableHead>
                      <TableHead className="w-10">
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
                          exit={{ opacity: 0, x: 24 }}
                          transition={{ duration: 0.25 }}
                          className="border-b border-border"
                        >
                          <TableCell>
                            <p className="font-medium">{o.pair}</p>
                            <p className="text-xs">
                              <span
                                className={
                                  o.side === "Buy" ? "text-up" : "text-down"
                                }
                              >
                                {o.side}
                              </span>
                              <span className="text-muted-foreground">
                                {" "}
                                · {o.type} · {o.time}
                              </span>
                            </p>
                          </TableCell>
                          <TableCell className="text-right font-mono">
                            {usd(o.price)}
                          </TableCell>
                          <TableCell className="hidden text-right font-mono sm:table-cell">
                            {o.amount}
                          </TableCell>
                          <TableCell className="hidden md:table-cell">
                            <div className="flex items-center gap-2">
                              <Progress
                                value={o.filled}
                                className="h-1.5 bg-muted [&>div]:bg-foreground"
                                aria-label="Filled"
                              />
                              <span className="font-mono text-xs text-muted-foreground">
                                {o.filled}%
                              </span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Button
                              size="icon"
                              variant="ghost"
                              className="size-8 text-muted-foreground hover:text-down"
                              aria-label={`Cancel ${o.pair} order`}
                              onClick={() =>
                                setOrders((prev) =>
                                  prev.filter((x) => x.id !== o.id),
                                )
                              }
                            >
                              <X className="size-4" />
                            </Button>
                          </TableCell>
                        </motion.tr>
                      ))}
                    </AnimatePresence>
                  </TableBody>
                </Table>
              )}
            </TabsContent>

            <TabsContent value="history" className="mt-4">
              <Table id="history">
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead>Market</TableHead>
                    <TableHead className="hidden text-right sm:table-cell">
                      Price
                    </TableHead>
                    <TableHead className="hidden text-right md:table-cell">
                      Amount
                    </TableHead>
                    <TableHead className="text-right">PnL</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {HISTORY.map((h) => (
                    <TableRow key={h.pair + h.time}>
                      <TableCell>
                        <p className="font-medium">{h.pair}</p>
                        <p className="text-xs">
                          <span
                            className={
                              h.side === "Buy" ? "text-up" : "text-down"
                            }
                          >
                            {h.side}
                          </span>
                          <span className="text-muted-foreground">
                            {" "}
                            · {h.time}
                          </span>
                        </p>
                      </TableCell>
                      <TableCell className="hidden text-right font-mono sm:table-cell">
                        {usd(h.price)}
                      </TableCell>
                      <TableCell className="hidden text-right font-mono md:table-cell">
                        {h.amount}
                      </TableCell>
                      <TableCell className="text-right">
                        {h.status === "Cancelled" ? (
                          <Badge
                            variant="outline"
                            className="text-muted-foreground"
                          >
                            Cancelled
                          </Badge>
                        ) : (
                          <span
                            className={cn(
                              "font-mono",
                              h.pnl >= 0 ? "text-up" : "text-down",
                            )}
                          >
                            {mask(`${h.pnl >= 0 ? "+" : ""}${usd(h.pnl)}`)}
                          </span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TabsContent>

            <TabsContent value="transfers" className="mt-4">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead>Type</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                    <TableHead className="hidden sm:table-cell">
                      Network
                    </TableHead>
                    <TableHead className="text-right">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {TRANSFERS.map((t) => (
                    <TableRow key={t.time}>
                      <TableCell>
                        <p className="flex items-center gap-2 font-medium">
                          {t.type === "Deposit" ? (
                            <ArrowDownToLine className="size-3.5 text-up" />
                          ) : (
                            <ArrowUpFromLine className="size-3.5 text-down" />
                          )}
                          {t.type}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {t.time}
                        </p>
                      </TableCell>
                      <TableCell className="text-right font-mono">
                        {mask(t.amount)} {t.asset}
                      </TableCell>
                      <TableCell className="hidden text-muted-foreground sm:table-cell">
                        {t.network}
                      </TableCell>
                      <TableCell className="text-right">
                        <Badge
                          variant="outline"
                          className={
                            t.status === "Completed"
                              ? "border-up/30 text-up"
                              : "text-muted-foreground"
                          }
                        >
                          {t.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TabsContent>
          </Tabs>
        </Panel>

        <Panel title="Earn" description="Flexible savings, paid daily">
          <ul id="earn" className="scroll-mt-28 space-y-3">
            {EARN.map((e) => (
              <li
                key={e.asset}
                className="flex items-center gap-3 rounded-xl border border-border bg-background/40 p-3"
              >
                <span className="flex size-9 items-center justify-center rounded-full border border-border text-[10px] font-semibold">
                  {e.asset}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">
                    {mask(e.staked.toLocaleString())} {e.asset}
                  </p>
                  <p className="text-xs text-up">
                    +{mask(String(e.earned))} {e.asset} earned
                  </p>
                </div>
                <span className="font-mono text-sm">{e.apy}% APY</span>
              </li>
            ))}
          </ul>
          <Button variant="outline" className="mt-4 w-full">
            Explore Earn products
          </Button>
        </Panel>
      </div>
    </DashboardShell>
  );
}
