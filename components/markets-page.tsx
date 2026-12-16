"use client";

import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { ISpot } from "@/types/spot";
import { ArrowUpRight, Search, Sparkles } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";

const FILTERS = ["All markets", "Gainers", "Losers"] as const;
type Filter = (typeof FILTERS)[number];

export function MarketsPage({ data }: { data: ISpot[] }) {
  // const [selectedPair, setSelectedPair] = useState<Pair>(PAIRS[0]);
  const [filter, setFilter] = useState<Filter>("All markets");
  const [query, setQuery] = useState("");
  // const [balances, setBalances] = useState(INITIAL_BALANCES);
  // const [lastOrder, setLastOrder] = useState<PlacedOrder | null>(null);

  const filteredData = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return data.filter((pair) => {
      const matchesQuery =
        !normalized ||
        `${pair.base_symbol} ${pair.name} ${pair.quote_symbol}`
          .toLowerCase()
          .includes(normalized);
      return matchesQuery;

      // const matchesFilter =
      //   filter === "All markets" ||
      //   (filter === "Gainers" ? pair.change >= 0 : pair.change < 0);
      // return matchesQuery && matchesFilter;
    });
  }, [filter, query]);

  // const marketTone = selectedPair.change >= 0 ? "text-up" : "text-down";

  return (
    <div className="min-h-screen bg-background pt-16 pb-10 sm:pt-20 lg:pb-14">
      <main className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 px-4 py-6 sm:px-6 lg:py-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-2 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
              <Sparkles className="size-3.5" aria-hidden="true" /> Spot markets
            </p>
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Find your next trade
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
              Browse token markets and place a buy or sell order without leaving
              the page.
            </p>
          </div>
          <p className="text-xs text-muted-foreground">Demo market data</p>
        </div>

        {/* <section
          aria-label="Market overview"
          className="flex flex-wrap gap-x-10 gap-y-4 border-y border-border py-4"
        >
          <OverviewStat
            label="Markets"
            value={String(PAIRS.length).padStart(2, "0")}
          />
          <OverviewStat label="Quote currency" value="USDT" />
          <OverviewStat
            label="Top mover"
            value="SOL"
            detail="+6.12%"
            tone="text-up"
          />
          <OverviewStat
            label="Your quote balance"
            // value={`${formatNumber(balances.USDT, 2)} USDT`}
            value={`44 USDT`}
          />
        </section> */}

        {/* <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]"> */}
        <section
          aria-labelledby="markets-heading"
          className="min-w-0 overflow-hidden rounded-2xl border border-border bg-card"
        >
          <div className="flex flex-col gap-4 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 id="markets-heading" className="font-medium">
                Token markets
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Select a pair to load it into the order form.
              </p>
            </div>
            <label className="relative block w-full sm:max-w-xs">
              <span className="sr-only">Search tokens</span>
              <Search
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search token or pair"
                className="h-10 bg-background pl-9"
              />
            </label>
          </div>

          <div
            className="flex gap-1 border-b border-border px-4 py-2"
            role="group"
            aria-label="Filter markets"
          >
            {FILTERS.map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={filter === item}
                onClick={() => setFilter(item)}
                className={cn(
                  "rounded-md px-3 py-1.5 text-xs transition-colors",
                  filter === item
                    ? "bg-muted text-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead>
                <tr className="text-xs text-muted-foreground">
                  <th scope="col" className="px-4 py-3 font-normal">
                    Asset / Pair
                  </th>
                  <th scope="col" className="px-4 py-3 text-right font-normal">
                    Last price
                  </th>
                  <th scope="col" className="px-4 py-3 text-right font-normal">
                    24h change
                  </th>
                  <th scope="col" className="px-4 py-3 text-right font-normal">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredData.map((pair) => {
                  // const active = selectedPair.base === pair.base;
                  return (
                    <tr
                      key={pair.id}
                      className={cn(
                        "border-t border-border transition-colors hover:bg-muted/30",
                        // active && "bg-muted/30",
                      )}
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3 text-left">
                          {/* <span className="flex size-9 items-center justify-center rounded-full bg-muted text-[10px] font-semibold">
                            {pair.base_symbol}
                          </span> */}
                          <Image
                            src={pair.image_url}
                            height={36}
                            width={36}
                            alt={pair.name}
                            className="size-9 rounded-full"
                          />
                          <span>
                            <span className="block font-medium">
                              {pair.name}
                            </span>
                            <span className="block text-xs text-muted-foreground">
                              {pair.symbol}
                            </span>
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right">
                        {/* {formatNumber(pair.price, pair.pricePrecision)} */}
                        $33.00
                      </td>
                      <td
                        className={cn(
                          "px-4 py-3 text-right text-up",
                          // pair.change >= 0 ? "text-up" : "text-down",
                        )}
                      >
                        <span className="inline-flex items-center justify-end gap-1">
                          {/* {pair.change >= 0 ? (
                            <ArrowUpRight
                              className="size-3.5"
                              aria-hidden="true"
                            />
                          ) : (
                            <ArrowDownRight
                              className="size-3.5"
                              aria-hidden="true"
                            />
                          )}
                          {pair.change > 0 ? "+" : ""}
                          {pair.change.toFixed(2)}% */}
                          <ArrowUpRight
                            className="size-3.5"
                            aria-hidden="true"
                          />
                          + 0.89
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Link
                          href={`/trade/${pair.symbol}`}
                          className={cn(
                            "rounded-md px-3 py-1.5 text-xs font-medium transition-colors hover:bg-foreground hover:text-background",
                          )}
                        >
                          Trade
                        </Link>
                      </td>
                    </tr>
                  );
                })}
                {filteredData.length === 0 && (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-4 py-12 text-center text-sm text-muted-foreground"
                    >
                      No tokens match that search.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <p className="border-t border-border px-4 py-3 text-xs text-muted-foreground">
            Prices shown are sample data for the demo and are not connected to a
            live exchange.
          </p>
        </section>

        {/* <aside className="flex flex-col gap-4 lg:sticky lg:top-20">
            <div className="flex items-center justify-between rounded-xl border border-border bg-card px-4 py-3">
              <div>
                <p className="text-xs text-muted-foreground">Selected market</p>
                <p className="mt-1 font-medium">
                  {selectedPair.base}/{selectedPair.quote}
                </p>
              </div>
              <div className="text-right">
                <p className= text-sm">
                  {formatNumber(
                    selectedPair.price,
                    selectedPair.pricePrecision,
                  )}
                </p>
                <p className={cn( text-xs", marketTone)}>
                  {selectedPair.change > 0 ? "+" : ""}
                  {selectedPair.change.toFixed(2)}%
                </p>
              </div>
            </div>
            <OrderForm
              key={selectedPair.base}
              pair={selectedPair}
              markPrice={selectedPair.price}
              balances={{
                base: balances[selectedPair.base],
                quote: balances[selectedPair.quote],
              }}
              pickedPrice={null}
              onPlace={placeOrder}
            />
            {lastOrder && (
              <div
                aria-live="polite"
                className="rounded-xl border border-border bg-card px-4 py-3 text-xs"
              >
                <p className="font-medium">Latest order · {lastOrder.status}</p>
                <p className="mt-1 text-muted-foreground">
                  {lastOrder.side === "buy" ? "Buy" : "Sell"}{" "}
                  {formatNumber(lastOrder.amount, selectedPair.amountPrecision)}{" "}
                  {lastOrder.pair.split("/")[0]} · {lastOrder.type}
                </p>
              </div>
            )}
          </aside> */}
        {/* </div> */}
      </main>
    </div>
  );
}

function OverviewStat({
  label,
  value,
  detail,
  tone,
}: {
  label: string;
  value: string;
  detail?: string;
  tone?: string;
}) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className={cn("mt-1 text-sm font-medium", tone)}>
        {value}
        {detail && <span className="ml-2 text-xs">{detail}</span>}
      </p>
    </div>
  );
}
