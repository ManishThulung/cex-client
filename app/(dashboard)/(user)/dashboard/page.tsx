import { UserDashboard } from "@/components/user-dashboard";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dashboard | Halcyon",
  description:
    "Your balances, currencies, open orders and trade history on Halcyon.",
  robots: { index: false },
};

export default function DashboardPage() {
  return <UserDashboard />;
}
