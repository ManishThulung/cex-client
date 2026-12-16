"use client";

import { ArrowLeft, BadgeCheck, Layers, ShieldCheck } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";

const TICKS = [
  { pair: "BTC/USDT", price: "98,421.32", change: "+2.41%", up: true },
  { pair: "ETH/USDT", price: "3,842.17", change: "+1.87%", up: true },
  { pair: "SOL/USDT", price: "241.58", change: "+6.12%", up: true },
  { pair: "XRP/USDT", price: "2.34", change: "-1.94%", up: false },
];

export function AuthShell({
  title,
  description,
  children,
  footer,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
  footer: React.ReactNode;
}) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <main className="relative flex flex-col px-4 py-8 sm:px-10">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-2.5"
            aria-label="Halcyon home"
          >
            <span className="flex size-8 items-center justify-center rounded-lg bg-foreground text-background">
              <Layers className="size-4" strokeWidth={2.5} />
            </span>
            <span className="text-lg font-semibold tracking-tight">
              Halcyon
            </span>
          </Link>
          <Link
            href="/"
            className="flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-4" /> Back home
          </Link>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-12"
        >
          <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
          <p className="mt-2 text-sm text-muted-foreground">{description}</p>
          <div className="mt-8">{children}</div>
          <div className="mt-8 text-center text-sm text-muted-foreground">
            {footer}
          </div>
        </motion.div>

        <p className="text-center text-xs text-muted-foreground">
          Protected by end-to-end encryption and passkey support.
        </p>
      </main>

      <aside className="relative hidden overflow-hidden border-l border-border bg-card lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 [background-image:linear-gradient(to_right,rgb(216_203_179/0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgb(216_203_179/0.06)_1px,transparent_1px)] [background-size:48px_48px] [mask-image:radial-gradient(ellipse_at_top_right,black,transparent_75%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 size-96 rounded-full bg-primary/15 blur-3xl"
        />

        <div className="relative flex gap-3">
          <span className="flex items-center gap-1.5 rounded-full border border-border bg-background/60 px-3 py-1 text-xs text-muted-foreground">
            <BadgeCheck className="size-3.5 text-foreground" /> 1:1 reserves
          </span>
          <span className="flex items-center gap-1.5 rounded-full border border-border bg-background/60 px-3 py-1 text-xs text-muted-foreground">
            <ShieldCheck className="size-3.5 text-foreground" /> SOC 2 Type II
          </span>
        </div>

        <div className="relative">
          <ul className="space-y-3" aria-label="Market snapshot">
            {TICKS.map((t, i) => (
              <motion.li
                key={t.pair}
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{
                  delay: 0.3 + i * 0.1,
                  duration: 0.6,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="flex items-center justify-between rounded-xl border border-border bg-background/60 px-5 py-4 backdrop-blur"
              >
                <span className="font-medium">{t.pair}</span>
                <span className="flex items-center gap-4 font-mono text-sm tabular-nums">
                  {t.price}
                  <span className={t.up ? "text-up" : "text-down"}>
                    {t.change}
                  </span>
                </span>
              </motion.li>
            ))}
          </ul>
          <blockquote className="mt-12">
            <p className="text-balance font-serif text-3xl italic leading-snug">
              {
                '"The calmest, fastest exchange I\u2019ve ever traded on. Execution just disappears."'
              }
            </p>
            <footer className="mt-4 text-sm text-muted-foreground">
              Maya Chen, quant trader
            </footer>
          </blockquote>
        </div>
      </aside>
    </div>
  );
}
