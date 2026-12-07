"use client";

import type { ProofCard as Card } from "@/lib/data";
import { SpotlightCard } from "../ui";
import { cn } from "@/lib/cn";

export function ProofCard({
  card,
  lit,
  onPick,
  className,
}: {
  card: Card;
  lit: boolean;
  onPick?: () => void;
  className?: string;
}) {
  return (
    <SpotlightCard
      data-lit={lit}
      tabIndex={onPick ? 0 : undefined}
      onMouseEnter={onPick}
      onFocus={onPick}
      className={cn(
        "rounded-[20px] bg-white/55 shadow-[0_14px_40px_rgba(30,80,150,0.10)] outline-offset-2",
        className
      )}
      contentClassName="flex h-full flex-col justify-center px-4 py-3.5 desk:px-[clamp(14px,calc(var(--u)*2),26px)] desk:py-[clamp(10px,calc(var(--u)*1.7),22px)] tight:px-3 tight:py-2"
    >
      <span className="lit-layer pointer-events-none absolute inset-0 rounded-[20px]" />
      <p className="relative text-[13px] font-semibold leading-snug text-accent-strong desk:text-[length:clamp(12px,calc(var(--u)*1.6),17px)] tight:leading-[1.3]">
        {card.label}
      </p>
      <p
        className="relative mt-1 text-[30px] font-extrabold leading-none tracking-[-0.02em] text-ink tabular-nums desk:mt-[clamp(3px,calc(var(--u)*0.7),10px)] desk:text-[length:clamp(24px,calc(var(--u)*4.5),60px)] tight:mt-0.5"
        style={{ fontStretch: "116%" }}
      >
        {card.value}
      </p>
      <p className="relative mt-1.5 text-[14px] leading-snug text-ink-2 desk:mt-[clamp(4px,calc(var(--u)*0.8),10px)] desk:text-[length:clamp(12.5px,calc(var(--u)*1.72),19px)] tight:mt-[3px] tight:text-[12px] tight:leading-[1.3]">
        {card.text}
      </p>
    </SpotlightCard>
  );
}
