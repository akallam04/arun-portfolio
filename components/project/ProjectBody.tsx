"use client";

import { useRef, useState, type ComponentType } from "react";
import type { MainProject, MainProjectId } from "@/lib/data";
import { usePhone, useReducedMotion } from "@/lib/figure";
import { OversoldStage } from "../figures/OversoldStage";
import { ShopifyStage } from "../figures/ShopifyStage";
import { ShortfallStage } from "../figures/ShortfallStage";
import { Chip } from "../ui";
import { cn } from "@/lib/cn";
import { ProofCard } from "./ProofCard";

export type StageApi = { pick: (card: number) => void };

export type StageProps = {
  label: string;
  onLit: (card: number) => void;
  api: React.RefObject<StageApi | null>;
};

const STAGES: Record<MainProjectId, ComponentType<StageProps>> = {
  shopify: ShopifyStage,
  oversold: OversoldStage,
  shortfall: ShortfallStage,
};

export function ProjectBody({ project }: { project: MainProject }) {
  const Stage = STAGES[project.id];
  const api = useRef<StageApi | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [lit, setLit] = useState(-1);
  const reduced = useReducedMotion();
  const phone = usePhone();

  const show = (card: number) => {
    api.current?.pick(card);
    const el = stage.current;
    if (!el) return;
    const box = el.getBoundingClientRect();
    const top = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
    if (box.top < top - 1 || box.bottom > window.innerHeight + 1) el.scrollIntoView({ block: "start" });
  };

  return (
    <div
      className={cn(
        "grid gap-4 desk:h-full desk:min-h-0 desk:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] desk:gap-[clamp(12px,calc(var(--u)*2),30px)]",
        project.guarantees && "tight:grid-rows-[minmax(0,1fr)_auto] tight:gap-y-2"
      )}
    >
      {/* On tight screens this column dissolves into the grid, so the guarantees fit one row under both columns. */}
      <div className="flex min-w-0 flex-col gap-3 max-sm:contents desk:min-h-0 desk:gap-[clamp(6px,calc(var(--u)*1.2),16px)] tight:contents">
        <div
          ref={stage}
          className="glass flex min-h-0 flex-col rounded-[26px] max-sm:scroll-mt-[calc(var(--nav-top)+var(--nav-h)+8px)] max-sm:rounded-[22px] desk:flex-1 tight:min-w-0"
          role="group"
          aria-label={project.stageLabel}
          data-tour-target
        >
          <Stage label={project.stageLabel} onLit={setLit} api={api} />
          <p className="sr-only">{project.stageSummary}</p>
        </div>
        {project.guarantees ? (
          <ul className="flex flex-wrap gap-2 max-sm:order-last max-sm:gap-1.5 tight:col-span-2 tight:row-start-2 tight:gap-1" aria-label="Three guarantees">
            {project.guarantees.map((item) => (
              <li key={item}>
                <Chip className="glass bg-white/55 font-semibold text-ink max-sm:py-0.5">{item}</Chip>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
      <ul
        className="no-scrollbar -mx-[var(--px)] flex snap-x snap-mandatory scroll-px-[var(--px)] gap-3 overflow-x-auto px-[var(--px)] pb-1 max-sm:mx-0 max-sm:snap-none max-sm:flex-col max-sm:gap-2.5 max-sm:overflow-visible max-sm:px-0 max-sm:pb-0 desk:mx-0 desk:grid desk:min-h-0 desk:snap-none desk:grid-rows-3 desk:gap-[clamp(8px,calc(var(--u)*1.4),18px)] tight:grid-rows-[repeat(3,minmax(min-content,1fr))] desk:overflow-visible desk:px-0 desk:pb-0 tight:col-start-2 tight:row-start-1"
        aria-label={`${project.name} results`}
      >
        {project.cards.map((card, i) => (
          <li key={card.label} className="w-[80%] shrink-0 snap-start max-sm:w-auto sm:w-[46%] desk:w-auto desk:min-h-0">
            <ProofCard
              card={card}
              lit={lit === i}
              onPick={reduced || phone ? undefined : () => api.current?.pick(i)}
              onTap={!reduced && phone ? () => show(i) : undefined}
              className="h-full"
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
