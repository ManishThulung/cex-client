import { AdminDashboard } from "@/components/admin-dashboard";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin overview | Halcyon",
  description: "Monitor platform-wide trades, fee revenue and risk on Halcyon.",
  robots: { index: false },
};

export default function AdminPage() {
  return <AdminDashboard />;
}
