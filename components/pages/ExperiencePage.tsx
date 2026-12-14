"use client";

import { Fragment } from "react";
import { BYLD_SECTIONS, BYLD_TILES, EXPERIENCE, FOOD_FOREST_STEPS, type Job } from "@/lib/data";
import { clamp01, ease, loopTime, phase, useFigureClock, useMedia } from "@/lib/figure";
import { CalendarIcon, CheckIcon, LockIcon, PinIcon, SearchIcon } from "../icons";
import { SpotlightCard } from "../ui";
import { cn } from "@/lib/cn";

/** Oldest first: the light runs along the timeline in time order. */
const TIMELINE = [...EXPERIENCE].reverse();
const STOPS = TIMELINE.length;
const START = 300;
const LEG = 700;
const LIT_FOR = 900;
const UNTIL = START + LEG * (STOPS - 1) + LIT_FOR + 100;
const DESK = "(min-width: 1024px) and (min-height: 600px)";
const STRIP_LOOP = 3600;

function Rich({ text, strong = "font-bold text-ink" }: { text: string; strong?: string }) {
  return (
    <>
      {text.split("**").map((part, i) =>
        i % 2 === 1 ? (
          <strong key={i} className={strong}>
            {part}
          </strong>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        )
      )}
    </>
  );
}

/** Each strip loops on its own clock: it plays, holds its finished frame for a short pause, then plays again. */
function useStripClock(delay: number, loop: number) {
  const { ref, t, reduced } = useFigureClock<HTMLDivElement>({ page: "experience", replay: true });
  const local = reduced ? null : loopTime(t, delay, loop);
  const round = local === null ? -1 : Math.floor((t - delay) / loop);
  return { ref, local, round };
}

function pulse(local: number | null, start: number, length: number) {
  if (local === null) return 0;
  const u = (local - start) / length;
  return u <= 0 || u >= 1 ? 0 : Math.sin(Math.PI * u);
}

function mix(a: number[], b: number[], k: number) {
  const c = a.map((value, i) => value + (b[i] - value) * k);
  return `rgba(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${c[3].toFixed(3)})`;
}

/* ---------- ProfessorDM: search with word-prefix matching, an AI-assisted label, published answers only ---------- */

const QUERY = "art";

/** Placeholder words only (the project is under NDA). Typing "art" matches "Article basics" at a word start, never inside "Starting out". */
function ProfessorDMStrip({ delay }: { delay: number }) {
  const { ref, local } = useStripClock(delay, STRIP_LOOP);
  const clear = local === null ? 0 : Math.min(phase(local, 0, 300), 1 - phase(local, 1100, 300));
  const typed = local === null ? QUERY.length : local < 300 ? QUERY.length : local < 450 ? 0 : local < 650 ? 1 : local < 850 ? 2 : 3;
  const queryOpacity = local !== null && local < 300 ? 1 - phase(local, 0, 300) : 1;
  const caret = local !== null && local >= 300 && local < 1250 && Math.floor(local / 260) % 2 === 0;
  const mark = local === null ? 1 : local < 300 ? 1 - phase(local, 0, 300) : phase(local, 1400, 300);
  const label = local === null ? 1 : local < 300 ? 1 - phase(local, 0, 300) : ease(phase(local, 1800, 350));
  const row = 1 - 0.82 * clear;
  return (
    <div ref={ref} className="flex h-full w-full flex-col justify-center gap-[3px] desk:gap-[clamp(3px,calc(var(--u)*0.5),6px)]" aria-hidden="true">
      <div className="flex h-[22px] items-center gap-1.5 rounded-lg border border-accent/40 bg-white px-2 shadow-[0_2px_8px_rgba(30,80,150,0.08)] desk:h-[clamp(20px,calc(var(--u)*3),32px)]">
        <SearchIcon size={12} className="shrink-0 text-accent-strong" />
        <span className="text-[12px] font-semibold text-ink desk:text-[length:clamp(12px,calc(var(--u)*1.55),16px)]" style={{ opacity: queryOpacity }}>
          {QUERY.slice(0, typed)}
        </span>
        <span className={cn("-ml-1 h-3 w-px bg-accent", caret ? "opacity-100" : "opacity-0")} />
      </div>
      <div
        className="flex h-[20px] items-center gap-2 rounded-md border border-slate-900/[0.08] bg-white/80 px-2 text-[12px] text-ink desk:h-[clamp(18px,calc(var(--u)*2.7),28px)] desk:text-[length:clamp(12px,calc(var(--u)*1.5),15.5px)]"
        style={{ opacity: row }}
      >
        <span className="min-w-0 truncate">
          <span
            className="rounded-[4px] font-semibold"
            style={{ background: `rgba(125,211,252,${0.55 * mark})`, color: mark > 0.5 ? "#0369a1" : undefined }}
          >
            Art
          </span>
          icle basics
        </span>
        <span
          className="ml-auto shrink-0 rounded-md border border-accent/40 bg-sky-50 px-1.5 text-[12px] font-semibold leading-[1.35] text-accent-strong desk:text-[length:clamp(12px,calc(var(--u)*1.4),14.5px)]"
          style={{ opacity: label, transform: `scale(${0.85 + 0.15 * label})` }}
        >
          AI-assisted
        </span>
      </div>
      <div
        className="flex h-[20px] items-center rounded-md border border-slate-900/[0.06] bg-white/60 px-2 text-[12px] text-ink desk:h-[clamp(18px,calc(var(--u)*2.7),28px)] desk:text-[length:clamp(12px,calc(var(--u)*1.5),15.5px)]"
        style={{ opacity: 0.45 * row + 0.03 }}
      >
        Starting out
      </div>
      <p className="mt-0.5 flex items-center gap-1 text-[12px] font-medium text-muted desk:text-[length:clamp(12px,calc(var(--u)*1.45),15px)]">
        <LockIcon size={11} className="shrink-0 text-accent-strong" />
        Published answers only
      </p>
    </div>
  );
}

/* ---------- BYLD: one codebase, 14 deployable files, only changed files re-pasted ---------- */

const BYLD_LINES = [12, 30, 48];
const BYLD_FILES = BYLD_TILES.length + BYLD_SECTIONS;
const MARK_AT = 2350;
/** Which two of the 14 files changed in each release. */
const CHANGED: [number, number][] = [
  [2, 8],
  [0, 12],
  [1, 5],
];

function changedIn(round: number) {
  return CHANGED[((round % CHANGED.length) + CHANGED.length) % CHANGED.length];
}

type FileState = "updated" | "same" | "pop";

function fileState(i: number, local: number | null, round: number): FileState {
  const before = changedIn(Math.max(0, round));
  const after = changedIn(round + 1);
  if (local === null) return changedIn(0).includes(i) ? "updated" : "same";
  const popAt = 650 + i * 110;
  if (pulse(local, popAt, 360) > 0.35) return "pop";
  if (local < popAt) return before.includes(i) ? "updated" : "same";
  if (local < MARK_AT) return "same";
  return after.includes(i) ? "updated" : "same";
}

/** The build tool turns one codebase into 14 deployable files, and each release re-pastes only the changed ones. */
function ByldStrip({ delay }: { delay: number }) {
  const { ref, local, round } = useStripClock(delay, STRIP_LOOP);
  const source = pulse(local, 0, 380);
  return (
    <div ref={ref} className="flex h-full w-full flex-col justify-center gap-1.5 desk:gap-[clamp(4px,calc(var(--u)*0.8),10px)]" aria-hidden="true">
      <div className="grid grid-cols-[auto_22px_minmax(0,1fr)] items-center">
        <span
          className="max-w-[5.6em] rounded-lg border border-accent/40 bg-white px-2 py-1 text-center text-[12px] font-bold leading-tight text-accent-strong desk:text-[length:clamp(12px,calc(var(--u)*1.45),15px)]"
          style={{
            transform: `scale(${1 + 0.06 * source})`,
            boxShadow: source > 0 ? `0 0 0 ${4 * source}px rgba(14,165,233,${0.22 * source})` : undefined,
          }}
        >
          One codebase
        </span>
        <svg viewBox="0 0 22 60" className="h-[48px] w-[22px] overflow-visible" preserveAspectRatio="none">
          {BYLD_LINES.map((y) => (
            <line key={y} x1="0" y1="30" x2="22" y2={y} stroke="#0284c7" strokeOpacity="0.5" strokeWidth="1.4" />
          ))}
          {local !== null
            ? BYLD_LINES.map((y, j) => {
                const u = phase(local, 150 + j * 70, 520);
                if (u <= 0 || u >= 1) return null;
                const k = ease(u);
                return <circle key={y} cx={22 * k} cy={30 + (y - 30) * k} r="2.6" fill="#0284c7" />;
              })
            : null}
        </svg>
        <div className="grid min-w-0 gap-1">
          <div className="flex flex-wrap gap-1">
            {BYLD_TILES.map((tile, i) => {
              const state = fileState(i, local, round);
              return (
                <span
                  key={tile}
                  className={cn(
                    "rounded-md border px-1.5 py-0.5 text-[12px] font-semibold transition-[background-color,border-color,color] duration-200 desk:text-[length:clamp(12px,calc(var(--u)*1.4),15px)]",
                    state === "same"
                      ? "border-accent/30 bg-sky-50 text-accent-strong/75"
                      : "border-accent bg-accent text-white"
                  )}
                  style={{ transform: `scale(${1 + 0.08 * pulse(local, 650 + i * 110, 360)})` }}
                >
                  {tile}
                </span>
              );
            })}
          </div>
          <div className="flex flex-wrap gap-1">
            {Array.from({ length: BYLD_SECTIONS }, (_, s) => {
              const i = BYLD_TILES.length + s;
              const state = fileState(i, local, round);
              return (
                <span
                  key={s}
                  className={cn(
                    "block h-3.5 w-3.5 rounded-[4px] border transition-[background-color,border-color] duration-200 desk:h-[clamp(11px,calc(var(--u)*1.6),17px)] desk:w-[clamp(11px,calc(var(--u)*1.6),17px)]",
                    state === "same" ? "border-accent/40 bg-accent/25" : state === "pop" ? "border-accent-strong bg-accent-strong" : "border-accent bg-accent"
                  )}
                  style={{ transform: `scale(${1 + 0.22 * pulse(local, 650 + i * 110, 360)})` }}
                />
              );
            })}
          </div>
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5 text-[12px] desk:text-[length:clamp(12px,calc(var(--u)*1.4),15px)]">
        <span className="font-semibold text-ink-2">{BYLD_FILES} deployable files</span>
        <span className="flex items-center gap-2 text-muted">
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-[3px] bg-accent" />
            Updated
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-[3px] border border-accent/40 bg-accent/25" />
            Same
          </span>
        </span>
      </div>
    </div>
  );
}

/* ---------- Food Forest mini: scrape, normalize, search ---------- */

const FOOD_AT = [15, 50, 85];
const FOOD_TRAVEL = 2200;

/** From the line: pipelines collect and normalize company data for a search engine. */
function FoodForestMini({ delay }: { delay: number }) {
  const { ref, local } = useStripClock(delay, STRIP_LOOP);
  const u = local === null ? 1 : clamp01(local / FOOD_TRAVEL);
  const moving = local !== null && local < FOOD_TRAVEL + 160;
  const dot = local === null ? 0 : Math.min(phase(local, 0, 160), 1 - phase(local, FOOD_TRAVEL, 160));
  const x = FOOD_AT[0] + (FOOD_AT[2] - FOOD_AT[0]) * ease(u);
  const near = FOOD_AT.findIndex((at) => Math.abs(at - x) < 9);
  const land = pulse(local, FOOD_TRAVEL - 60, 420);
  return (
    <div ref={ref} className="relative flex h-full w-full items-center justify-between" aria-hidden="true">
      <span className="absolute top-1/2 h-[2px] -translate-y-1/2 rounded-full bg-accent/30" style={{ left: `${FOOD_AT[0]}%`, right: `${100 - FOOD_AT[2]}%` }} />
      {moving && dot > 0 ? (
        <span
          className="absolute top-1/2 z-0 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent shadow-[0_0_0_4px_rgba(14,165,233,0.22),0_0_12px_3px_rgba(14,165,233,0.45)]"
          style={{ left: `${x}%`, opacity: dot }}
        />
      ) : null}
      {FOOD_FOREST_STEPS.map((step, i) => {
        const last = i === FOOD_FOREST_STEPS.length - 1;
        const active = moving && near === i && !last;
        return (
          <span
            key={step}
            className={cn(
              "relative z-[1] whitespace-nowrap rounded-md border px-1.5 py-0.5 text-[12px] font-semibold transition-[background-color,border-color,color,transform] duration-200 desk:text-[length:clamp(12px,calc(var(--u)*1.4),15px)]",
              last
                ? "border-accent bg-accent text-white"
                : active
                  ? "border-accent bg-white text-accent-strong shadow-[0_0_0_3px_rgba(14,165,233,0.18)]"
                  : "border-accent/40 bg-sky-50 text-accent-strong"
            )}
            style={{ transform: `scale(${last ? 1 + 0.1 * land : active ? 1.06 : 1})` }}
          >
            {step}
          </span>
        );
      })}
    </div>
  );
}

/* ---------- Prodigy mini: an admin adds an employee row, saves it, and it joins the list ---------- */

const PRODIGY_WIDTHS: [number, number][] = [
  [46, 26],
  [38, 30],
  [42, 22],
  [34, 28],
  [48, 24],
];
const NEW_BG = [224, 242, 254, 0.95];
const BASE_BG = [255, 255, 255, 0.7];
const NEW_BORDER = [2, 132, 199, 0.45];
const BASE_BORDER = [20, 48, 74, 0.08];
const NEW_BAR = [2, 132, 199, 0.5];
const BASE_BAR = [20, 48, 74, 0.15];

function rowWidths(index: number) {
  const n = PRODIGY_WIDTHS.length;
  return PRODIGY_WIDTHS[((index % n) + n) % n];
}

/** From the line: an Employee Management System with admin-only CRUD. */
function ProdigyMini({ delay }: { delay: number }) {
  const { ref, local, round } = useStripClock(delay, STRIP_LOOP);
  const pressed = local !== null && local > 60 && local < 280;
  const grow = local === null ? 1 : ease(phase(local, 260, 500));
  const saved = local === null ? 0 : Math.min(phase(local, 760, 200), 1 - phase(local, 1500, 400));
  const settle = local === null ? 1 : ease(phase(local, 1100, 800));
  const top = round + 1;
  const sliding = local !== null && grow < 1;
  const rows = sliding ? [top, top - 1, top - 2] : [top, top - 1];
  return (
    <div ref={ref} className="flex h-full w-full flex-col justify-center gap-1" aria-hidden="true">
      <div className="flex shrink-0 items-center justify-between gap-1">
        <span className="text-[12px] font-bold text-ink desk:text-[length:clamp(12px,calc(var(--u)*1.4),14.5px)]">Employees</span>
        <span className="flex items-center gap-1">
          <span className="rounded-md border border-slate-900/10 bg-white/70 px-1 text-[12px] font-semibold leading-[1.4] text-muted desk:text-[length:clamp(12px,calc(var(--u)*1.35),14px)]">
            Admin only
          </span>
          <span
            className={cn(
              "rounded-md px-1 text-[12px] font-semibold leading-[1.4] text-white transition-colors desk:text-[length:clamp(12px,calc(var(--u)*1.35),14px)]",
              pressed ? "bg-accent-strong" : "bg-accent"
            )}
            style={{ transform: pressed ? "scale(0.94)" : undefined }}
          >
            + Add
          </span>
        </span>
      </div>
      <div className="h-[calc(var(--row)*2+3px)] shrink-0 overflow-hidden [--row:15px] desk:[--row:clamp(14px,calc(var(--u)*2.2),22px)]">
        {rows.map((index, i) => {
          const fresh = i === 0;
          const [a, b] = rowWidths(index);
          const k = fresh ? settle : 1;
          return (
            <div
              key={index}
              className="flex items-center gap-2 overflow-hidden rounded-md border px-2"
              style={{
                height: fresh ? `calc(var(--row) * ${grow})` : "var(--row)",
                marginTop: i === 0 ? 0 : i === 1 ? `${3 * grow}px` : "3px",
                opacity: fresh ? grow : 1,
                borderColor: mix(NEW_BORDER, BASE_BORDER, k),
                background: mix(NEW_BG, BASE_BG, k),
              }}
            >
              <span className="h-1.5 min-w-0 rounded-full" style={{ width: `${a}%`, background: mix(NEW_BAR, BASE_BAR, k) }} />
              <span className="h-1.5 min-w-0 rounded-full" style={{ width: `${b}%`, background: mix(NEW_BAR, BASE_BAR, k * 0.9 + 0.1) }} />
              {fresh ? (
                <span
                  className="ml-auto inline-flex shrink-0 items-center gap-0.5 text-[12px] font-semibold leading-none text-good-strong desk:text-[length:clamp(12px,calc(var(--u)*1.35),14px)]"
                  style={{ opacity: saved }}
                >
                  <CheckIcon size={10} />
                  Saved
                </span>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ---------- Cards ---------- */

function Meta({ job, compact }: { job: Job; compact?: boolean }) {
  return (
    <p
      className={cn(
        "flex flex-wrap items-center gap-x-3 gap-y-0.5 text-muted tight:gap-x-2",
        compact ? "text-[13px] desk:text-[length:clamp(12px,calc(var(--u)*1.55),17px)]" : "text-[14px] desk:text-[length:clamp(12.5px,calc(var(--u)*1.7),19px)] tight:text-[length:clamp(12px,calc(var(--u)*1.7),19px)]"
      )}
    >
      <span className="inline-flex items-center gap-1">
        <PinIcon size={13} />
        {job.place}
      </span>
      <span className="inline-flex items-center gap-1">
        <CalendarIcon size={13} className="text-accent-strong" />
        {job.dates}
      </span>
    </p>
  );
}

function Bullets({ job }: { job: Job }) {
  return (
    <ul className="grid content-start gap-1.5 text-[14px] leading-snug text-ink-2 desk:gap-[clamp(2px,calc(var(--u)*0.55),8px)] desk:text-[length:clamp(12.5px,calc(var(--u)*1.72),19px)] tight:gap-0.5 tight:text-[length:clamp(12px,calc(var(--u)*1.72),19px)] tight:leading-[1.3]">
      {job.lines.map((line) => (
        <li key={line} className="flex gap-2">
          <span className="mt-[0.55em] h-1.5 w-1.5 shrink-0 rounded-full bg-accent/60" aria-hidden="true" />
          <span>
            <Rich text={line} />
          </span>
        </li>
      ))}
    </ul>
  );
}

function FullCard({ job, lit, delay, glow }: { job: Job; lit: boolean; delay: number; glow: boolean }) {
  return (
    <SpotlightCard
      data-lit={lit}
      data-tour-target={glow ? "" : undefined}
      className="h-full rounded-[22px] bg-white/55 shadow-[0_14px_40px_rgba(30,80,150,0.10)]"
      contentClassName="flex h-full flex-col gap-3 p-4 desk:gap-[clamp(6px,calc(var(--u)*1.2),16px)] desk:px-[clamp(14px,calc(var(--u)*2.2),30px)] desk:py-[clamp(10px,calc(var(--u)*1.7),24px)] tight:gap-1.5 tight:px-2.5 tight:py-2"
    >
      <span className="lit-layer pointer-events-none absolute inset-0 rounded-[22px]" />
      <div className="relative grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center desk:gap-[clamp(10px,1.6vw,28px)] tight:gap-2">
        <div className="min-w-0">
          <h3
            className="text-[19px] font-extrabold leading-tight text-ink desk:text-[length:clamp(15px,calc(var(--u)*2.45),30px)]"
            style={{ fontStretch: "112%" }}
          >
            {job.role}
          </h3>
          <p className="mt-0.5 text-[15px] font-semibold text-accent-strong desk:mt-[clamp(1px,calc(var(--u)*0.4),6px)] desk:text-[length:clamp(13px,calc(var(--u)*1.85),20px)]">
            {job.company}
          </p>
          <div className="mt-1 desk:mt-[clamp(2px,calc(var(--u)*0.6),8px)]">
            <Meta job={job} />
          </div>
        </div>
        {/* On tight screens the strip narrows so the role keeps its room. BYLD's stays 10px wider and may grow taller, since its tiles wrap. */}
        <div
          className={cn(
            "flex min-h-[96px] items-center rounded-2xl border border-slate-900/[0.06] bg-sky-50/40 px-3 py-2 sm:w-[300px] desk:h-[clamp(92px,calc(var(--u)*15.5),168px)] desk:w-[clamp(296px,calc(var(--u)*40),440px)] desk:px-[clamp(8px,calc(var(--u)*1.3),16px)] desk:py-[clamp(5px,calc(var(--u)*1),12px)]",
            job.id === "byld" ? "tight:h-auto tight:w-[clamp(250px,24.2vw,296px)]" : "tight:w-[clamp(240px,23.2vw,296px)]"
          )}
        >
          {job.id === "professordm" ? <ProfessorDMStrip delay={delay} /> : <ByldStrip delay={delay} />}
        </div>
      </div>
      <div className="relative">
        <Bullets job={job} />
      </div>
    </SpotlightCard>
  );
}

function CompactCard({ job, lit, delay }: { job: Job; lit: boolean; delay: number }) {
  return (
    <SpotlightCard
      data-lit={lit}
      className="h-full rounded-[20px] bg-white/55 shadow-[0_10px_30px_rgba(30,80,150,0.09)]"
      contentClassName="flex h-full flex-col gap-3 p-4 sm:flex-row sm:items-center desk:gap-[clamp(10px,1.4vw,22px)] desk:px-[clamp(12px,calc(var(--u)*1.9),26px)] desk:py-[clamp(8px,calc(var(--u)*1.3),18px)] tight:gap-2 tight:px-2.5 tight:py-2"
    >
      <span className="lit-layer pointer-events-none absolute inset-0 rounded-[20px]" />
      <div className="relative flex h-[68px] shrink-0 items-center rounded-2xl border border-slate-900/[0.06] bg-sky-50/40 px-2.5 py-1 sm:w-[210px] desk:h-[clamp(64px,calc(var(--u)*10),108px)] desk:w-[clamp(210px,calc(var(--u)*32),320px)] desk:px-[clamp(8px,calc(var(--u)*1.2),14px)] tight:w-[clamp(204px,16.4vw,210px)]">
        {job.id === "foodforest" ? <FoodForestMini delay={delay} /> : <ProdigyMini delay={delay} />}
      </div>
      <div className="relative min-w-0">
        <h3 className="text-[16px] leading-tight desk:text-[length:clamp(13px,calc(var(--u)*2),23px)]">
          <span className="font-extrabold text-ink" style={{ fontStretch: "110%" }}>
            {job.role}
          </span>{" "}
          <span className="whitespace-nowrap font-semibold text-accent-strong">{job.company}</span>
        </h3>
        <div className="mt-0.5 desk:mt-[clamp(1px,calc(var(--u)*0.35),5px)]">
          <Meta job={job} compact />
        </div>
        <p className="mt-1 text-[14px] leading-snug text-ink-2 desk:mt-[clamp(2px,calc(var(--u)*0.6),8px)] desk:text-[length:clamp(12.5px,calc(var(--u)*1.7),19px)] tight:text-[length:clamp(12px,calc(var(--u)*1.7),19px)] tight:leading-[1.3]">
          {job.lines[0]}
        </p>
      </div>
    </SpotlightCard>
  );
}

export function ExperiencePage() {
  const { ref, t, reduced } = useFigureClock<HTMLDivElement>({ until: UNTIL, page: "experience", replay: true });
  const desk = useMedia(DESK, true);

  const arrive = (i: number) => START + i * LEG;
  const travel = reduced ? 1 : clamp01((t - START) / (LEG * (STOPS - 1)));
  const leg = Math.min(STOPS - 2, Math.floor(travel * (STOPS - 1)));
  const along = (leg + ease(travel * (STOPS - 1) - leg)) / (STOPS - 1);
  const running = !reduced && t >= START - 100 && t < START + LEG * (STOPS - 1) + 250;
  const stopOf = (job: Job) => TIMELINE.findIndex((item) => item.id === job.id);
  const lit = (job: Job) => !reduced && t >= arrive(stopOf(job)) - 60 && t < arrive(stopOf(job)) + LIT_FOR;
  const delay = (job: Job) => (desk ? arrive(stopOf(job)) : START);
  const pos = (f: number) => `calc(8px + (100% - 16px) * ${f})`;

  /** The date line. It sits under the heading, except on the smallest screens, where it moves up beside it. */
  const timeline = (extra: string) => (
    <div className={cn("relative h-[48px] shrink-0 desk:h-[clamp(34px,calc(var(--u)*5),54px)]", extra)} aria-hidden="true">
      {TIMELINE.map((job, i) => {
        const f = i / (STOPS - 1);
        const reached = reduced || t >= arrive(i) - 60;
        return (
          <span
            key={job.id}
            className={cn(
              "absolute whitespace-nowrap text-[12px] font-semibold transition-colors duration-300 desk:top-0 desk:text-[length:clamp(12px,calc(var(--u)*1.6),17px)]",
              i % 2 === 1 ? "bottom-0 desk:bottom-auto" : "top-0",
              i === 0 ? "" : i === STOPS - 1 ? "-translate-x-full" : "-translate-x-1/2",
              reached ? "text-accent-strong" : "text-muted"
            )}
            style={{ left: i === 0 ? 0 : i === STOPS - 1 ? "100%" : pos(f) }}
          >
            {job.start}
          </span>
        );
      })}
      <div className="absolute inset-x-0 top-1/2 h-4 -translate-y-1/2 desk:bottom-[clamp(2px,calc(var(--u)*0.4),6px)] desk:top-auto desk:translate-y-0">
        <span className="absolute top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-slate-900/[0.10]" style={{ left: 8, right: 8 }} />
        <span
          className="absolute top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-accent/70"
          style={{ left: 8, width: `calc((100% - 16px) * ${along})` }}
        />
        {TIMELINE.map((job, i) => {
          const reached = reduced || t >= arrive(i) - 60;
          const flash = lit(job);
          return (
            <span
              key={job.id}
              className={cn(
                "absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 bg-white transition-colors duration-300",
                reached ? "border-accent" : "border-slate-900/25"
              )}
              style={{ left: pos(i / (STOPS - 1)) }}
            >
              {flash ? <span className="absolute inset-[2px] rounded-full bg-accent" /> : null}
            </span>
          );
        })}
        {running ? (
          <span
            className="absolute top-1/2 z-[1] h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent shadow-[0_0_0_6px_rgba(14,165,233,0.22),0_0_18px_6px_rgba(14,165,233,0.45)]"
            style={{ left: pos(along) }}
          />
        ) : null}
      </div>
    </div>
  );

  const full = EXPERIENCE.filter((job) => !job.earlier);
  const earlier = EXPERIENCE.filter((job) => job.earlier);

  return (
    <section id="experience" data-page aria-labelledby="experience-title" className="page">
      <div className="page-inner gap-3 desk:gap-[clamp(8px,1.8vh,26px)] tight:gap-2">
        <div className="cramped:flex cramped:items-end cramped:gap-8">
          <h2 id="experience-title" className="heading text-[40px] text-ink desk:text-[clamp(40px,7.4vh,104px)]">
            Experience
          </h2>
          {timeline("hidden min-w-0 flex-1 cramped:block")}
        </div>
        <div
          ref={ref}
          className="flex flex-col gap-3 max-sm:hidden desk:min-h-0 desk:flex-1 desk:justify-center-safe desk:gap-[clamp(6px,calc(var(--u)*1.4),20px)] tight:gap-1.5"
        >
          {timeline("cramped:hidden")}

          <ol className="grid gap-3 desk:grid-cols-2 desk:gap-[clamp(10px,1.5vw,26px)] tight:gap-3 cramped:grid-cols-[minmax(0,1.03fr)_minmax(0,0.97fr)]">
            {full.map((job) => (
              <li key={job.id} className="min-w-0">
                <FullCard job={job} lit={lit(job)} delay={delay(job)} glow={job.id === "professordm" || job.id === "byld"} />
              </li>
            ))}
          </ol>

          <div className="flex flex-col gap-2 desk:gap-[clamp(4px,calc(var(--u)*0.8),10px)] tight:gap-1">
            <h3 className="text-[13px] font-bold text-muted desk:text-[length:clamp(12px,calc(var(--u)*1.6),17px)]">Earlier</h3>
            <ol className="grid gap-3 desk:grid-cols-2 desk:gap-[clamp(10px,1.5vw,26px)] tight:gap-3">
              {earlier.map((job) => (
                <li key={job.id} className="min-w-0">
                  <CompactCard job={job} lit={lit(job)} delay={delay(job)} />
                </li>
              ))}
            </ol>
          </div>
        </div>
        <div className="mt-6 flex flex-col gap-4 leading-[normal] text-head sm:hidden">
          {full.map((job) => (
            <article key={job.id} className="flex flex-col rounded-[20px] border border-line bg-white p-5">
              {job.dates.endsWith("Present") ? (
                <span className="mb-2.5 self-start rounded-lg bg-[#e4f5ec] px-2 py-1 text-[13px] font-[650] text-go-text">Now</span>
              ) : null}
              <h3 className="text-[20px] font-extrabold leading-[1.2] font-stretch-112%">{job.role}</h3>
              <p className="mt-1 text-[16px] font-[650]">{job.company}</p>
              <p className="mt-0.5 text-[14px] text-dim">
                {job.dates}, {job.place}
              </p>
              <ul className="mt-3.5 flex list-disc flex-col gap-2.5 pl-[18px] text-[15px] leading-[1.55] text-body">
                {job.lines.map((line) => (
                  <li key={line}>
                    <Rich text={line} strong="font-bold" />
                  </li>
                ))}
              </ul>
            </article>
          ))}
          <h3 className="mt-4 text-[19px] font-extrabold font-stretch-112%">Earlier</h3>
          <ul className="rounded-[20px] border border-line bg-white">
            {earlier.map((job) => (
              <li
                key={job.id}
                className="relative flex flex-col gap-[3px] px-[18px] py-4 before:absolute before:inset-x-[18px] before:top-0 before:h-px before:bg-rule first:before:hidden"
              >
                <h4 className="text-[16px] font-[750]">
                  {job.role}, {job.company}
                </h4>
                <p className="text-[14px] text-dim">
                  {job.dates}, {job.place}
                </p>
                {job.lines.map((line) => (
                  <p key={line} className="mt-1 text-[15px] leading-normal text-soft">
                    <Rich text={line} strong="font-bold" />
                  </p>
                ))}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
