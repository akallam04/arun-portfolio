"use client";

import type { ProofCard as Card } from "@/lib/data";
import { ArrowUpIcon } from "../icons";
import { SpotlightCard } from "../ui";
import { cn } from "@/lib/cn";

export function ProofCard({
  card,
  lit,
  onPick,
  onTap,
  className,
}: {
  card: Card;
  lit: boolean;
  onPick?: () => void;
  onTap?: () => void;
  className?: string;
}) {
  return (
    <SpotlightCard
      data-lit={lit}
      tabIndex={onPick || onTap ? 0 : undefined}
      role={onTap ? "button" : undefined}
      onClick={onTap}
      onKeyDown={
        onTap
          ? (event) => {
              if (event.key !== "Enter" && event.key !== " ") return;
              event.preventDefault();
              onTap();
            }
          : undefined
      }
      onMouseEnter={onPick}
      onFocus={onPick}
      className={cn(
        "rounded-[20px] bg-white/55 shadow-[0_14px_40px_rgba(30,80,150,0.10)] outline-offset-2",
        onTap && "cursor-pointer select-none",
        className
      )}
      contentClassName={cn(
        "flex h-full flex-col justify-center px-4 py-3.5 max-sm:flex-row max-sm:flex-wrap max-sm:items-baseline max-sm:justify-start max-sm:gap-x-2.5 max-sm:px-3.5 max-sm:py-3 desk:px-[clamp(14px,calc(var(--u)*2),26px)] desk:py-[clamp(10px,calc(var(--u)*1.7),22px)] tight:px-3 tight:py-2"
      )}
    >
      <span className="lit-layer pointer-events-none absolute inset-0 rounded-[20px]" />
      <p
        className={cn(
          "relative text-[13px] font-semibold leading-snug text-accent-strong max-sm:order-2 desk:text-[length:clamp(12px,calc(var(--u)*1.6),17px)] tight:leading-[1.3]",
          onTap && "max-sm:pr-9"
        )}
      >
        {card.label}
      </p>
      <p
        className="relative mt-1 text-[30px] font-extrabold leading-none tracking-[-0.02em] text-ink tabular-nums max-sm:order-1 max-sm:mt-0 max-sm:text-[26px] desk:mt-[clamp(3px,calc(var(--u)*0.7),10px)] desk:text-[length:clamp(24px,calc(var(--u)*4.5),60px)] tight:mt-0.5"
        style={{ fontStretch: "116%" }}
      >
        {card.value}
      </p>
      <p className="relative mt-1.5 text-[14px] leading-snug text-ink-2 max-sm:order-3 max-sm:mt-1 max-sm:basis-full max-sm:text-[15px] desk:mt-[clamp(4px,calc(var(--u)*0.8),10px)] desk:text-[length:clamp(12.5px,calc(var(--u)*1.72),19px)] tight:mt-[3px] tight:text-[12px] tight:leading-[1.3]">
        {card.text}
      </p>
      {onTap ? (
        <span className="absolute right-3 top-3 grid h-7 w-7 place-items-center rounded-full bg-sky-100/80 text-accent-strong">
          <ArrowUpIcon size={14} />
        </span>
      ) : null}
    </SpotlightCard>
  );
}
