import { api } from "@/api/config";
import { getSpots } from "@/api/server";
import { TradeTerminal } from "@/components/trade-page";
import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Trade BTC/USDT | Halcyon",
  description:
    "Spot trading terminal with live order book, candlestick chart and limit, market and stop-limit orders.",
};

async function getSpotBySymbol(symbol: string) {
  const { data } = await api.get(`/api/v1/markets/spots/${symbol}`);
  return data;
}

async function TradePage({ params }: { params: Promise<{ symbol: string }> }) {
  const { symbol } = await params;
  const { data } = await getSpotBySymbol(symbol);
  const { data: spots } = await getSpots();
  console.log(data, "dddd");
  return <TradeTerminal data={data} spots={spots} />;
}

export default function Page({
  params,
}: {
  params: Promise<{ symbol: string }>;
}) {
  return (
    <Suspense fallback={<div>Loading trade terminal...</div>}>
      <TradePage params={params} />
    </Suspense>
  );
}
