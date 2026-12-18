"use client";

import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { usePostApi } from "@/hooks/use-api";
import { formatNumber, type OrderType, type Side } from "@/lib/markets";
import { cn } from "@/lib/utils";
import { SpotDetail } from "@/types/spot";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Info, Loader2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { z } from "zod";

const ORDER_TYPES: { value: OrderType; label: string }[] = [
  { value: "limit", label: "Limit" },
  { value: "market", label: "Market" },
  { value: "stop", label: "Stop-limit" },
];

const PERCENTS = [25, 50, 75, 100];
const FEE_RATE = 0.001;

const decimal = z.string().trim();

function toNumber(v: string) {
  const n = Number(v.replace(/,/g, ""));
  return Number.isFinite(n) ? n : NaN;
}

function buildSchema(opts: {
  side: Side;
  type: OrderType;
  markPrice: number;
  base: number;
  quote: number;
  pair: SpotDetail;
}) {
  return z
    .object({ price: decimal, stopPrice: decimal, amount: decimal })
    .superRefine((v, ctx) => {
      const amount = toNumber(v.amount);
      const price = opts.type === "market" ? opts.markPrice : toNumber(v.price);

      if (opts.type !== "market" && !(price > 0)) {
        ctx.addIssue({
          code: "custom",
          path: ["price"],
          message: "Enter a price above 0",
        });
      }
      if (opts.type === "stop") {
        const stop = toNumber(v.stopPrice);
        if (!(stop > 0))
          ctx.addIssue({
            code: "custom",
            path: ["stopPrice"],
            message: "Enter a trigger price above 0",
          });
      }
      if (!(amount > 0)) {
        ctx.addIssue({
          code: "custom",
          path: ["amount"],
          message: `Enter an amount of ${opts.pair.base_asset.symbol}`,
        });
        return;
      }
      // const minAmount = 1 / 10 ** opts.pair.amountPrecision;
      const minAmount = 1 / 10 ** 2;

      if (amount < minAmount) {
        ctx.addIssue({
          code: "custom",
          path: ["amount"],
          message: `Minimum is ${minAmount} ${opts.pair.base_asset.symbol}`,
        });
        return;
      }
      if (opts.side === "Buy" && price > 0 && amount * price > opts.quote) {
        ctx.addIssue({
          code: "custom",
          path: ["amount"],
          message: `Insufficient ${opts.pair.quote_asset.symbol} balance`,
        });
      }
      if (opts.side === "Sell" && amount > opts.base) {
        ctx.addIssue({
          code: "custom",
          path: ["amount"],
          message: `Insufficient ${opts.pair.base_asset.symbol} balance`,
        });
      }
    });
}

type OrderValues = z.infer<ReturnType<typeof buildSchema>>;

export function OrderForm({
  pair,
  markPrice,
  balances,
  pickedPrice,
  // onPlace,
}: {
  pair: SpotDetail;
  markPrice: number;
  balances: { base: number; quote: number };
  pickedPrice: { value: number; id: number } | null;
  // onPlace: (
  //   order: Omit<PlacedOrder, "id" | "time" | "status" | "filled">,
  // ) => void;
}) {
  const [side, setSide] = useState<Side>("Buy");
  const [type, setType] = useState<OrderType>("limit");
  const [confirmation, setConfirmation] = useState<string | null>(null);

  const auth = usePostApi<any>("/api/v1/orders");

  const schema = useMemo(
    () =>
      buildSchema({
        side,
        type,
        markPrice,
        base: balances.base,
        quote: balances.quote,
        pair,
      }),
    [side, type, markPrice, balances.base, balances.quote, pair],
  );

  const form = useForm<OrderValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      // price: markPrice.toFixed(pair.pricePrecision),
      price: markPrice.toFixed(2),
      stopPrice: "",
      amount: "",
    },
    mode: "onSubmit",
    reValidateMode: "onChange",
  });

  const [priceValue, amountValue] = useWatch({
    control: form.control,
    name: ["price", "amount"],
  });

  useEffect(() => {
    form.reset({
      // price: pair.price.toFixed(pair.pricePrecision),
      price: "2.99",
      stopPrice: "",
      amount: "",
    });
    // Reset only when the market changes, not on every price tick.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pair.base_asset.symbol]);

  useEffect(() => {
    if (!pickedPrice) return;
    if (type === "market") setType("limit");
    form.setValue("price", pickedPrice.value.toFixed(2), {
      shouldValidate: form.formState.isSubmitted,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pickedPrice]);

  const effectivePrice = type === "market" ? markPrice : toNumber(priceValue);
  const amount = toNumber(amountValue);
  const total = effectivePrice > 0 && amount > 0 ? effectivePrice * amount : 0;
  const fee = total * FEE_RATE;
  const available = side === "Buy" ? balances.quote : balances.base;
  const availableAsset =
    side === "Buy" ? pair.quote_asset.symbol : pair.base_asset.symbol;

  function applyPercent(pct: number) {
    const ref = effectivePrice > 0 ? effectivePrice : markPrice;
    const raw =
      side === "Buy"
        ? (balances.quote * (pct / 100)) / ref
        : balances.base * (pct / 100);
    // const factor = 10 ** pair.amountPrecision;
    const factor = 10 ** 2;
    const floored = Math.floor(raw * factor) / factor;
    form.setValue("amount", floored.toFixed(2), {
      shouldValidate: form.formState.isSubmitted,
    });
  }

  // todo: create order continue
  async function onSubmit(values: OrderValues) {
    const amt = toNumber(values.amount);

    try {
      await auth.mutateAsync({
        volume: amt,
        price: values.price,
        side,
        symbol: pair.symbol,
      });
      setConfirmation(
        `${type === "market" ? "Filled" : "Placed"}: ${side === "Buy" ? "Buy" : "Sell"} ${formatNumber(amt, 2)} ${pair.base_asset.symbol}`,
      );
      form.reset({ price: values.price, stopPrice: "", amount: "" });
    } catch (error) {
      console.error("order create failed:", error);
    }

    // onPlace({
    //   pair: `${pair.base_asset.symbol}/${pair.quote_asset.symbol}`,
    //   side,
    //   type,
    //   price,
    //   stopPrice: type === "stop" ? toNumber(values.stopPrice) : undefined,
    //   amount: amt,
    // });
  }

  const isBuy = side === "Buy";
  const fieldClass = "h-11 bg-background pr-16 font-mono";

  return (
    <section
      aria-labelledby="order-form-title"
      className="flex flex-col rounded-2xl border border-border bg-card"
    >
      <h2 id="order-form-title" className="sr-only">
        Place order
      </h2>

      <div
        role="radiogroup"
        aria-label="Order side"
        className="grid grid-cols-2 gap-1 p-3 pb-0"
      >
        {(["Buy", "Sell"] as const).map((s) => (
          <button
            key={s}
            type="button"
            role="radio"
            aria-checked={side === s}
            onClick={() => {
              setSide(s);
              form.clearErrors();
            }}
            className={cn(
              "relative h-10 rounded-lg text-sm font-medium transition-colors",
              side === s
                ? s === "Buy"
                  ? "text-background"
                  : "text-background"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {side === s && (
              <motion.span
                layoutId="side-pill"
                className={cn(
                  "absolute inset-0 rounded-lg",
                  s === "Buy" ? "bg-up" : "bg-down",
                )}
                transition={{ type: "spring", stiffness: 420, damping: 34 }}
              />
            )}
            <span className="relative">
              {s === "Buy"
                ? `Buy ${pair.base_asset.symbol}`
                : `Sell ${pair.base_asset.symbol}`}
            </span>
          </button>
        ))}
      </div>

      <div
        role="tablist"
        aria-label="Order type"
        className="flex gap-4 border-b border-border px-4 pt-4"
      >
        {ORDER_TYPES.map((t) => (
          <button
            key={t.value}
            type="button"
            role="tab"
            aria-selected={type === t.value}
            onClick={() => {
              setType(t.value);
              form.clearErrors();
            }}
            className={cn(
              "relative pb-3 text-sm transition-colors",
              type === t.value
                ? "text-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {t.label}
            {type === t.value && (
              <motion.span
                layoutId="type-underline"
                className="absolute inset-x-0 -bottom-px h-0.5 rounded-full bg-foreground"
              />
            )}
          </button>
        ))}
      </div>

      <form
        onSubmit={form.handleSubmit(onSubmit)}
        noValidate
        className="flex flex-col gap-5 p-4"
      >
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted-foreground">Available</span>
          <span className="font-mono">
            {/* {formatNumber(available, side === "Buy" ? 2 : pair.amountPrecision)}{" "} */}
            {formatNumber(available, side === "Buy" ? 2 : 2)} {availableAsset}
          </span>
        </div>

        <FieldGroup className="gap-4">
          <AnimatePresence initial={false}>
            {type === "stop" && (
              <motion.div
                key="stop"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <Controller
                  name="stopPrice"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor="order-stop">
                        Trigger price
                      </FieldLabel>
                      <div className="relative">
                        <Input
                          {...field}
                          id="order-stop"
                          inputMode="decimal"
                          autoComplete="off"
                          placeholder="0.00"
                          aria-invalid={fieldState.invalid}
                          className={fieldClass}
                        />
                        <Unit>{pair.quote_asset.symbol}</Unit>
                      </div>
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />
              </motion.div>
            )}
          </AnimatePresence>

          <Controller
            name="price"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="order-price">
                  {type === "stop" ? "Limit price" : "Price"}
                </FieldLabel>
                <div className="relative">
                  {type === "market" ? (
                    <Input
                      id="order-price"
                      disabled
                      value="Best market price"
                      className="h-11 bg-background pr-16 text-muted-foreground"
                    />
                  ) : (
                    <Input
                      {...field}
                      id="order-price"
                      inputMode="decimal"
                      autoComplete="off"
                      placeholder="0.00"
                      aria-invalid={fieldState.invalid}
                      className={fieldClass}
                    />
                  )}
                  <Unit>{pair.quote_asset.symbol}</Unit>
                </div>
                {fieldState.invalid && type !== "market" && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          <Controller
            name="amount"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="order-amount">Amount</FieldLabel>
                <div className="relative">
                  <Input
                    {...field}
                    id="order-amount"
                    inputMode="decimal"
                    autoComplete="off"
                    placeholder="0.00"
                    aria-invalid={fieldState.invalid}
                    className={fieldClass}
                  />
                  <Unit>{pair.base_asset.symbol}</Unit>
                </div>
                <div
                  className="grid grid-cols-4 gap-1.5"
                  aria-label="Use a percentage of available balance"
                  role="group"
                >
                  {PERCENTS.map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => applyPercent(p)}
                      className="h-7 rounded-md border border-border text-xs text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground"
                    >
                      {p}%
                    </button>
                  ))}
                </div>
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />
        </FieldGroup>

        <dl className="flex flex-col gap-2 rounded-xl bg-background/60 p-3 text-xs">
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Total</dt>
            <dd className="font-mono">
              {formatNumber(total, 2)} {pair.quote_asset.symbol}
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="flex items-center gap-1 text-muted-foreground">
              Est. fee
              <Info className="size-3" aria-hidden="true" />
              <span className="sr-only">0.1% taker fee</span>
            </dt>
            <dd className="font-mono">
              {formatNumber(fee, 2)} {pair.quote_asset.symbol}
            </dd>
          </div>
        </dl>

        <button
          type="submit"
          disabled={form.formState.isSubmitting}
          className={cn(
            "relative flex h-11 items-center justify-center gap-2 overflow-hidden rounded-xl text-sm font-semibold text-background transition-[filter,transform] hover:brightness-110 active:scale-[0.99] disabled:opacity-70",
            isBuy ? "bg-up" : "bg-down",
          )}
        >
          {form.formState.isSubmitting ? (
            <>
              <Loader2 className="size-4 animate-spin" /> Placing order
            </>
          ) : (
            `${isBuy ? "Buy" : "Sell"} ${pair.base_asset.symbol}`
          )}
        </button>

        <FieldDescription className="text-center text-xs">
          Maker 0.02% · Taker 0.10%
        </FieldDescription>

        <div aria-live="polite" className="min-h-0">
          <AnimatePresence>
            {confirmation && (
              <motion.p
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="flex items-center gap-2 rounded-lg border border-up/30 bg-up/10 px-3 py-2 text-xs text-up"
              >
                <CheckCircle2 className="size-4 shrink-0" />
                {confirmation}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </form>
    </section>
  );
}

function Unit({ children }: { children: React.ReactNode }) {
  return (
    <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs text-muted-foreground">
      {children}
    </span>
  );
}
