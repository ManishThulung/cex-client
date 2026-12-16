"use client";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Layers, Menu, X } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useEffect, useState } from "react";

const NAV_LINKS = ["Markets", "Trade", "Futures", "Earn", "Institutional"];

export default function RootLayout({ children }: LayoutProps<"/">) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <div className="relative min-h-screen overflow-x-clip">
      {/* Header */}
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-all duration-300",
          scrolled
            ? "border-b border-border bg-background/80 backdrop-blur-xl"
            : "border-b border-transparent",
        )}
      >
        <nav
          className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6"
          aria-label="Main"
        >
          <Link
            href="/"
            className="flex items-center gap-2.5"
            aria-label="Halcyon home"
          >
            <span className="relative flex size-8 items-center justify-center rounded-lg bg-foreground text-background">
              <Layers className="size-4" strokeWidth={2.5} />
            </span>
            <span className="text-lg font-semibold tracking-tight">
              Halcyon
            </span>
          </Link>

          <ul className="hidden items-center gap-1 md:flex">
            {NAV_LINKS.map((l) => (
              <li key={l}>
                <Link
                  href={
                    l.toLocaleLowerCase() == "markets"
                      ? "/markets"
                      : `#${l.toLowerCase()}`
                  }
                  className="rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
                >
                  {l}
                </Link>
              </li>
            ))}
          </ul>

          <div className="hidden items-center gap-2 md:flex">
            <Link
              href="/signin"
              className={cn(
                buttonVariants({ variant: "ghost" }),
                "h-9 px-4 hover:bg-secondary",
              )}
            >
              Log in
            </Link>
            <Link href="/signup" className={cn(buttonVariants(), "h-9 px-4")}>
              Sign up
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            className="flex size-10 items-center justify-center rounded-lg text-foreground md:hidden"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </nav>

        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="border-t border-border bg-background/95 px-4 pb-6 pt-2 backdrop-blur-xl md:hidden"
          >
            <ul className="flex flex-col">
              {NAV_LINKS.map((l) => (
                <li key={l}>
                  <Link
                    href={`#${l.toLowerCase()}`}
                    onClick={() => setMenuOpen(false)}
                    className="block py-3 text-base text-muted-foreground hover:text-foreground"
                  >
                    {l}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <Link
                href="/signin"
                className={cn(buttonVariants({ variant: "outline" }), "h-11")}
              >
                Log in
              </Link>
              <Link href="/signup" className={cn(buttonVariants(), "h-11")}>
                Sign up
              </Link>
            </div>
          </motion.div>
        )}
      </header>

      {children}
    </div>
  );
}
