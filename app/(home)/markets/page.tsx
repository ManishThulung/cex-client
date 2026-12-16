import { getSpots } from "@/api/server";
import { MarketsPage } from "@/components/markets-page";
import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Markets | Halcyon",
  description:
    "Browse crypto markets, compare token prices and place simulated buy or sell orders.",
};

async function MarketPage() {
  const { data } = await getSpots();
  return <MarketsPage data={data} />;
}

export default async function page() {
  return (
    <Suspense fallback={<div>loading...</div>}>
      <MarketPage />
    </Suspense>
  );
}
