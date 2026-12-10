"use client";

import { useEffect, useRef, useState } from "react";
import { SKILL_GROUPS, SKILL_TARGETS, type SkillTarget } from "@/lib/data";
import { useInView, usePhone, useReducedMotion, useRestartListener, useTicker } from "@/lib/figure";
import { ArrowRightIcon, PauseIcon, PlayIcon } from "../icons";
import { Segmented } from "../figures/StageControls";
import { Chip } from "../ui";
import { cn, EXTERNAL } from "@/lib/cn";

type Active =
  | { kind: "skill"; name: string }
  | { kind: "target"; id: SkillTarget }
  | { kind: "group"; name: string }
  | null;

type Curve = { key: string; x1: number; y1: number; yg: number; c1: number; c2: number; x2: number; y2: number };

const ALL_SKILLS = SKILL_GROUPS.flatMap((group) => group.skills);
const AUTO_SKILLS = ALL_SKILLS.filter((skill) => skill.targets.length > 0).map((skill) => skill.name);
const TARGET = new Map(SKILL_TARGETS.map((target) => [target.id, target]));
const AUTO_STEP = 2500;
const RESUME_AFTER = 6000;
const KINDS = [
  { kind: "project", list: "Projects", label: "Projects:" },
  { kind: "work", list: "Work", label: "Work:" },
  { kind: "school", list: "School", label: "School:" },
] as const;
const PANEL_LINK =
  "inline-flex h-11 items-center rounded-[14px] border-x-[3px] border-y-[5px] border-transparent bg-white bg-clip-padding px-3 text-[14px] font-semibold leading-tight text-accent-strong shadow-[inset_0_0_0_1px_rgba(2,132,199,0.32)] transition-colors hover:text-ink";

function revealBelow(panel: HTMLElement | null, smooth: boolean) {
  if (!panel) return;
  const box = panel.getBoundingClientRect();
  const root = getComputedStyle(document.documentElement);
  const top = (parseFloat(root.getPropertyValue("--nav-top")) || 0) + (parseFloat(root.getPropertyValue("--nav-h")) || 0) + 8;
  const bottom = window.innerHeight - 12;
  if (box.bottom <= bottom) return;
  const delta = Math.min(box.bottom - bottom, box.top - top);
  if (delta > 0) window.scrollBy({ top: delta, behavior: smooth ? "smooth" : "auto" });
}

function SkillPanel({ name, panelRef }: { name: string; panelRef: React.RefObject<HTMLDivElement | null> }) {
  const skill = ALL_SKILLS.find((item) => item.name === name);
  const targets = (skill?.targets ?? []).flatMap((id) => {
    const target = TARGET.get(id);
    return target ? [target] : [];
  });
  return (
    <div ref={panelRef} className="mt-1 rounded-2xl border border-accent/25 bg-white/85 px-3 pb-1.5 pt-2.5">
      <p className="px-0.5 text-[15px] font-bold leading-tight text-ink">{name}</p>
      {targets.length ? (
        KINDS.map(({ kind, label }) => {
          const items = targets.filter((target) => target.kind === kind);
          if (!items.length) return null;
          return (
            <div key={kind} className="mt-1 flex flex-wrap items-center">
              <span className="mr-1 px-0.5 text-[13px] font-semibold text-muted">{label}</span>
              <ul className="contents">
                {items.map((target) => (
                  <li key={target.id} className="contents">
                    <a href={target.href} {...(target.external ? EXTERNAL : {})} className={PANEL_LINK}>
                      {target.name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          );
        })
      ) : (
        <p className="px-0.5 pb-1.5 pt-0.5 text-[15px] text-ink-2">not linked to a project on this site</p>
      )}
    </div>
  );
}

function same(a: Active, b: Active) {
  if (a === null || b === null) return a === b;
  if (a.kind !== b.kind) return false;
  if (a.kind === "target" && b.kind === "target") return a.id === b.id;
  return (a as { name: string }).name === (b as { name: string }).name;
}

function pairsFor(active: Active): [string, SkillTarget][] {
  if (!active) return [];
  if (active.kind === "skill") {
    const skill = ALL_SKILLS.find((item) => item.name === active.name);
    return (skill?.targets ?? []).map((id) => [active.name, id]);
  }
  if (active.kind === "target") {
    return ALL_SKILLS.filter((skill) => skill.targets.includes(active.id)).map((skill) => [skill.name, active.id]);
  }
  const group = SKILL_GROUPS.find((item) => item.name === active.name);
  return (group?.skills ?? []).flatMap((skill) => skill.targets.map((id) => [skill.name, id] as [string, SkillTarget]));
}

function bezier(curve: Curve, u: number) {
  const mid = (curve.c1 + curve.c2) / 2;
  const p0 = [curve.c1, curve.yg];
  const p1 = [mid, curve.yg];
  const p2 = [mid, curve.y2];
  const p3 = [curve.c2, curve.y2];
  const a = (1 - u) ** 3;
  const b = 3 * (1 - u) ** 2 * u;
  const c = 3 * (1 - u) * u ** 2;
  const d = u ** 3;
  return [a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]];
}

function Dots({ curves }: { curves: Curve[] }) {
  const now = useTicker(curves.length > 0);
  return (
    <>
      {curves.map((curve, i) => {
        const u = (((now / 1600 + i * 0.17) % 1) + 1) % 1;
        const [x, y] = bezier(curve, u);
        return (
          <g key={`${curve.key}-dot`}>
            <circle cx={x} cy={y} r={6} fill="#0ea5e9" opacity={0.18} />
            <circle cx={x} cy={y} r={2.8} fill="#0284c7" />
          </g>
        );
      })}
    </>
  );
}

export function SkillsPage() {
  const [hover, setHover] = useState<Active>(null);
  const [pinned, setPinned] = useState<Active>(null);
  const [userPaused, setUserPaused] = useState(false);
  const [idle, setIdle] = useState(true);
  const [note, setNote] = useState<SkillTarget | null>(null);
  const [curves, setCurves] = useState<Curve[]>([]);
  const mapRef = useRef<HTMLDivElement>(null);
  const channelRef = useRef<HTMLDivElement>(null);
  const skillRefs = useRef(new Map<string, HTMLElement>());
  const targetRefs = useRef(new Map<SkillTarget, HTMLElement>());
  const noteTimer = useRef<number | undefined>(undefined);
  const resumeTimer = useRef<number | undefined>(undefined);

  const [autoIndex, setAutoIndex] = useState(0);
  const reduced = useReducedMotion();
  const phone = usePhone();
  const [view, setView] = useState<"skill" | "target">("skill");
  const [openSkill, setOpenSkill] = useState<string | null>("Python");
  const [openTarget, setOpenTarget] = useState<SkillTarget | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const revealNext = useRef(false);
  const inView = useInView(mapRef);
  const touched = hover !== null || pinned !== null;
  const autoplay = !reduced && !userPaused && !touched && idle && !phone;

  useEffect(() => {
    if (!revealNext.current) return;
    revealNext.current = false;
    revealBelow(panelRef.current, !reduced);
  }, [openSkill, openTarget, view, reduced]);

  const tapSkill = (name: string) => {
    revealNext.current = true;
    setOpenSkill((current) => (current === name ? null : name));
  };

  const tapTarget = (id: SkillTarget) => {
    revealNext.current = true;
    setOpenTarget((current) => (current === id ? null : id));
  };

  useEffect(() => {
    if (!autoplay || !inView) return;
    const timer = window.setInterval(() => setAutoIndex((i) => (i + 1) % AUTO_SKILLS.length), AUTO_STEP);
    return () => window.clearInterval(timer);
  }, [autoplay, inView]);

  useRestartListener("skills", () => {
    setHover(null);
    setPinned(null);
    setUserPaused(false);
    setIdle(true);
    setAutoIndex(0);
    setView("skill");
    setOpenSkill("Python");
    setOpenTarget(null);
    window.clearTimeout(resumeTimer.current);
  });

  const busy = () => {
    window.clearTimeout(resumeTimer.current);
    setIdle(false);
  };
  const rest = () => {
    window.clearTimeout(resumeTimer.current);
    resumeTimer.current = window.setTimeout(() => setIdle(true), RESUME_AFTER);
  };
  useEffect(() => () => window.clearTimeout(resumeTimer.current), []);

  const autoSkill = AUTO_SKILLS[autoIndex];
  const active: Active = pinned ?? hover ?? (autoplay ? { kind: "skill", name: autoSkill } : null);
  const pairs = pairsFor(active);
  const litSkills = new Set(pairs.map(([skill]) => skill));
  const litTargets = new Set(pairs.map(([, id]) => id));
  if (active?.kind === "skill") litSkills.add(active.name);
  if (active?.kind === "target") litTargets.add(active.id);
  if (active?.kind === "group") SKILL_GROUPS.find((g) => g.name === active.name)?.skills.forEach((s) => litSkills.add(s.name));
  const anyLit = active !== null;
  const pairKey = pairs.map(([skill, id]) => `${skill}>${id}`).join("|");

  useEffect(() => {
    const measure = () => {
      const map = mapRef.current;
      const channel = channelRef.current;
      if (!map || !channel || !pairKey || channel.offsetWidth === 0) {
        setCurves([]);
        return;
      }
      const box = map.getBoundingClientRect();
      const lane = channel.getBoundingClientRect();
      const next: Curve[] = [];
      for (const key of pairKey.split("|")) {
        const [skill, id] = key.split(">") as [string, SkillTarget];
        const chip = skillRefs.current.get(skill);
        const from = chip?.getBoundingClientRect();
        const to = targetRefs.current.get(id)?.getBoundingClientRect();
        if (!chip || !from || !to || to.width === 0 || from.width === 0) continue;
        const row = chip.closest("ul");
        const gap = row ? parseFloat(getComputedStyle(row).rowGap) || 6 : 6;
        next.push({
          key,
          x1: from.right - box.left,
          y1: from.top + from.height / 2 - box.top,
          yg: from.bottom - box.top + gap / 2,
          c1: lane.left - box.left,
          c2: lane.right - box.left,
          x2: to.left - box.left - 3,
          y2: to.top + to.height / 2 - box.top,
        });
      }
      setCurves(next);
    };
    const frame = requestAnimationFrame(measure);
    const map = mapRef.current;
    const observer = new ResizeObserver(() => measure());
    if (map) observer.observe(map);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [pairKey]);

  const pointTo = (next: Active) => {
    busy();
    setHover(next);
    window.clearTimeout(noteTimer.current);
    if (next && next.kind !== "target") setNote(null);
    if (next?.kind === "target") {
      const id = next.id;
      noteTimer.current = window.setTimeout(() => setNote(id), 160);
    }
  };

  const focusTo = (next: Active) => {
    busy();
    setHover(next);
    window.clearTimeout(noteTimer.current);
    setNote(next?.kind === "target" ? next.id : null);
  };

  const pin = (next: Active) => {
    const unpin = same(pinned, next);
    setPinned(unpin ? null : next);
    if (unpin) rest();
    else busy();
    if (next?.kind !== "target") setNote(null);
    if (next?.kind === "target") setNote(next.id);
  };

  useEffect(() => () => window.clearTimeout(noteTimer.current), []);

  const noteTarget =
    active?.kind === "target" ? TARGET.get(active.id) : active === null && note ? TARGET.get(note) : undefined;
  const liveText =
    active?.kind === "skill"
      ? `${active.name}: ${pairs.map(([, id]) => TARGET.get(id)?.name).join(", ") || "not linked to a project"}`
      : active?.kind === "target"
        ? `${TARGET.get(active.id)?.name}: ${pairs.map(([skill]) => skill).join(", ")}`
        : "";

  const projects = SKILL_TARGETS.filter((target) => target.kind === "project");
  const work = SKILL_TARGETS.filter((target) => target.kind === "work");
  const school = SKILL_TARGETS.filter((target) => target.kind === "school");

  const targetItem = (target: (typeof SKILL_TARGETS)[number]) => {
    const lit = litTargets.has(target.id);
    return (
      <li key={target.id}>
        <a
          href={target.href}
          {...(target.external ? EXTERNAL : {})}
          ref={(node) => {
            if (node) targetRefs.current.set(target.id, node);
            else targetRefs.current.delete(target.id);
          }}
          onMouseEnter={() => pointTo({ kind: "target", id: target.id })}
          onFocus={() => focusTo({ kind: "target", id: target.id })}
          onBlur={() => {
                              setHover(null);
                              if (!pinned) rest();
                            }}
          className={cn(
            "skill-chip block whitespace-nowrap rounded-xl border px-3 py-1.5 text-[14px] font-semibold leading-tight transition-[opacity,background-color,border-color,color] duration-200 desk:px-[clamp(8px,1.2vh,15px)] desk:py-[clamp(2px,0.45vh,7px)] desk:text-[clamp(12.5px,1.62vh,17.5px)]",
            lit
              ? "border-accent bg-white text-accent-strong shadow-[0_0_0_3px_rgba(2,132,199,0.15)]"
              : anyLit
                ? "border-slate-900/[0.05] bg-white/85 text-ink/40"
                : "border-slate-900/[0.10] bg-white/85 text-ink hover:border-accent/40"
          )}
        >
          {target.name}
        </a>
      </li>
    );
  };

  return (
    <section id="skills" data-page aria-labelledby="skills-title" className="page max-sm:pb-7!">
      <div className="page-inner gap-4 max-sm:flex max-sm:flex-col max-sm:gap-3 desk:gap-[clamp(10px,2vh,28px)]">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
          <div>
            <h2 id="skills-title" className="heading text-[40px] text-ink desk:text-[clamp(40px,7.4vh,104px)]">
              Skills
            </h2>
            <p className="mt-2 text-[16px] text-ink-2 max-sm:hidden desk:mt-[clamp(4px,1vh,14px)] desk:text-[clamp(14px,2.1vh,24px)]">
              Point at a skill to see where I used it.
            </p>
            <p className="mt-1.5 text-[16px] text-ink-2 sm:hidden">Tap a skill to see where I used it.</p>
          </div>
          <div className="hidden min-w-0 items-center gap-3 lg:flex">
            <div className="glass-soft flex min-h-[40px] w-[clamp(320px,34vw,620px)] items-center rounded-[14px] px-3 py-1.5 desk:min-h-[clamp(36px,5.2vh,60px)] desk:px-[clamp(10px,1.4vh,16px)]">
              {noteTarget ? (
                <p className="text-[13px] leading-snug text-ink-2 desk:text-[clamp(12px,1.55vh,16.5px)]">
                  <span className="font-semibold text-ink">{noteTarget.name}.</span> {noteTarget.note}{" "}
                  <a
                    href={noteTarget.href}
                    {...(noteTarget.external ? EXTERNAL : {})}
                    className="inline-flex items-center gap-1 whitespace-nowrap font-semibold text-accent-strong hover:text-ink"
                  >
                    {noteTarget.external ? noteTarget.external.label : "Go to it"}
                    <ArrowRightIcon size={13} />
                  </a>
                </p>
              ) : (
                <p className="text-[13px] leading-snug text-muted desk:text-[clamp(12px,1.55vh,16.5px)]">
                  Point at a project, job or class to see its skills.
                </p>
              )}
            </div>
            {reduced ? null : (
              <div className="flex shrink-0 items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-muted desk:text-[clamp(12px,1.6vh,17px)]" aria-live="polite">
                  <span className={cn("h-2 w-2 rounded-full", autoplay ? "bg-good" : "bg-slate-400")} aria-hidden="true" />
                  {autoplay ? "Playing" : userPaused ? "Paused" : "Paused while you look"}
                </span>
                <button
                  type="button"
                  onClick={() => setUserPaused((value) => !value)}
                  aria-pressed={userPaused}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-900/[0.10] bg-white/75 px-2.5 py-1 text-[13px] font-semibold text-ink-2 transition-colors hover:border-accent/40 hover:text-accent-strong desk:text-[clamp(12px,1.6vh,17px)]"
                >
                  {userPaused ? <PlayIcon size={12} /> : <PauseIcon size={12} />}
                  {userPaused ? "Play" : "Pause"}
                </button>
              </div>
          )}
          </div>
        </div>

        <div className="sm:hidden">
          <Segmented
            label="Show skills"
            value={view}
            onChange={(next) => {
              setView(next);
              setOpenTarget(null);
            }}
            options={[
              { value: "skill", label: "By skill" },
              { value: "target", label: "Where I used them" },
            ]}
          />
        </div>

        <div
          ref={mapRef}
          data-tour-target
          className="glass relative grid gap-6 rounded-[26px] p-4 max-sm:rounded-[22px] max-sm:px-3.5 max-sm:pb-3 max-sm:pt-3.5 sm:p-6 lg:grid-cols-[minmax(0,1fr)_clamp(120px,9vw,220px)_minmax(250px,24%)] lg:gap-0 desk:min-h-0 desk:flex-1 desk:content-center desk:p-[clamp(16px,2.8vh,44px)]"
          onMouseLeave={() => {
            setHover(null);
            if (!pinned) rest();
          }}
        >
          <svg className="pointer-events-none absolute inset-0 z-0 hidden h-full w-full lg:block" aria-hidden="true">
            {curves.map((curve) => {
              const mid = (curve.c1 + curve.c2) / 2;
              const drop = `M${curve.x1} ${curve.y1} C${curve.x1 + 3.5} ${curve.y1}, ${curve.x1 + 2.5} ${curve.yg}, ${curve.x1 + 9} ${curve.yg}`;
              return (
                <path
                  key={curve.key}
                  d={`${drop} L${curve.c1} ${curve.yg} C${mid} ${curve.yg}, ${mid} ${curve.y2}, ${curve.c2} ${curve.y2} L${curve.x2} ${curve.y2}`}
                  fill="none"
                  stroke="#0284c7"
                  strokeOpacity={0.5}
                  strokeWidth={1.6}
                />
              );
            })}
            {reduced ? null : <Dots curves={curves} />}
          </svg>

          {phone && view === "target" ? (
            <div className="grid gap-3">
              {KINDS.map(({ kind, list }) => (
                <div key={kind}>
                  <h3 className="px-0.5 text-[13px] font-bold text-muted">{list}</h3>
                  <ul className="mt-1 grid gap-1">
                    {SKILL_TARGETS.filter((target) => target.kind === kind).map((target) => {
                      const open = openTarget === target.id;
                      const used = ALL_SKILLS.filter((skill) => skill.targets.includes(target.id)).map((skill) => skill.name);
                      return (
                        <li key={target.id}>
                          <button
                            type="button"
                            aria-expanded={open}
                            onClick={() => tapTarget(target.id)}
                            className={cn(
                              "flex min-h-11 w-full items-center justify-between gap-3 rounded-xl border px-3 py-2 text-left text-[15px] font-semibold leading-tight transition-colors",
                              open ? "border-accent bg-white text-accent-strong" : "border-slate-900/[0.10] bg-white/80 text-ink"
                            )}
                          >
                            {target.name}
                            <ArrowRightIcon size={15} className={cn("shrink-0 text-accent-strong transition-transform", open && "rotate-90")} />
                          </button>
                          {open ? (
                            <div ref={panelRef} className="mt-1 rounded-2xl border border-accent/25 bg-white/85 px-3 pb-0.5 pt-2.5">
                              <p className="text-[15px] leading-snug text-ink-2">{target.note}</p>
                              <ul className="mt-2 flex flex-wrap gap-1.5" aria-label={`Skills used in ${target.name}`}>
                                {used.map((name) => (
                                  <li key={name}>
                                    <Chip className="bg-white/90">{name}</Chip>
                                  </li>
                                ))}
                              </ul>
                              <a
                                href={target.href}
                                {...(target.external ? EXTERNAL : {})}
                                className="inline-flex min-h-11 items-center gap-1.5 text-[15px] font-semibold text-accent-strong hover:text-ink"
                              >
                                {target.external ? target.external.label : "Go to it"}
                                <ArrowRightIcon size={14} />
                              </a>
                            </div>
                          ) : null}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          ) : (
          <div className="relative z-[1] grid content-center gap-4 max-sm:gap-3 desk:gap-[clamp(8px,1.7vh,24px)]">
            {SKILL_GROUPS.map((group) => {
              const groupActive = active?.kind === "group" && active.name === group.name;
              const open = active?.kind === "skill" && group.skills.some((s) => s.name === active.name) ? active.name : null;
              const openTargets = open ? pairs.map(([, id]) => TARGET.get(id)?.name).filter(Boolean) : [];
              return (
                <div key={group.name}>
                  {phone ? (
                    <p className="px-0.5 text-[15px] font-bold text-ink">{group.name}</p>
                  ) : (
                  <button
                    type="button"
                    onClick={() => pin({ kind: "group", name: group.name })}
                    onFocus={() => focusTo({ kind: "group", name: group.name })}
                    onBlur={() => {
                              setHover(null);
                              if (!pinned) rest();
                            }}
                    aria-pressed={groupActive}
                    className={cn(
                      "rounded-lg px-1 text-[14px] font-bold transition-colors desk:text-[clamp(12.5px,1.75vh,19px)]",
                      groupActive ? "text-accent-strong" : "text-ink hover:text-accent-strong"
                    )}
                  >
                    {group.name}
                  </button>
                  )}
                  <ul className="mt-1.5 flex flex-wrap gap-1.5 max-sm:-mx-[3px] max-sm:mt-0 max-sm:gap-0 desk:mt-[clamp(3px,0.7vh,10px)] desk:gap-[clamp(5px,0.75vh,10px)]">
                    {group.skills.map((skill) => {
                      const lit = phone ? openSkill === skill.name : litSkills.has(skill.name);
                      const dim = phone ? false : anyLit;
                      return (
                        <li key={skill.name}>
                          <button
                            type="button"
                            ref={(node) => {
                              if (node) skillRefs.current.set(skill.name, node);
                              else skillRefs.current.delete(skill.name);
                            }}
                            aria-pressed={phone ? openSkill === skill.name : pinned?.kind === "skill" && pinned.name === skill.name}
                            onMouseEnter={phone ? undefined : () => pointTo({ kind: "skill", name: skill.name })}
                            onFocus={phone ? undefined : () => focusTo({ kind: "skill", name: skill.name })}
                            onBlur={
                              phone
                                ? undefined
                                : () => {
                                    setHover(null);
                                    if (!pinned) rest();
                                  }
                            }
                            onClick={() => (phone ? tapSkill(skill.name) : pin({ kind: "skill", name: skill.name }))}
                            className={cn(
                              "skill-chip flex h-[30px] items-center rounded-xl border px-2.5 text-[13.5px] font-medium transition-[opacity,background-color,border-color,color] duration-200 max-sm:h-11 max-sm:rounded-[14px] max-sm:border-x-[3px] max-sm:border-y-[5px] max-sm:border-transparent max-sm:bg-clip-padding max-sm:px-3 max-sm:text-[14px] desk:h-[clamp(26px,3.7vh,42px)] desk:px-[clamp(8px,1.2vh,14px)] desk:text-[clamp(12px,1.68vh,18px)]",
                              lit
                                ? "border-accent bg-accent text-white"
                                : dim
                                  ? "border-slate-900/[0.05] bg-white/85 text-ink-2/40"
                                  : "border-slate-900/[0.10] bg-white/85 text-ink-2 hover:border-accent/40 hover:text-ink max-sm:shadow-[inset_0_0_0_1px_rgba(15,23,42,0.12)]"
                            )}
                          >
                            {skill.name}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                  {phone ? (
                    openSkill && group.skills.some((skill) => skill.name === openSkill) ? (
                      <SkillPanel name={openSkill} panelRef={panelRef} />
                    ) : null
                  ) : open ? (
                    <p className="mt-2 rounded-xl border border-accent/25 bg-white/85 px-3 py-2 text-[14px] text-ink-2 lg:hidden">
                      <span className="font-semibold text-ink">{open}:</span>{" "}
                      {openTargets.length ? openTargets.join(", ") : "not linked to a project on this site"}
                    </p>
                  ) : null}
                </div>
              );
            })}
          </div>
          )}

          <div ref={channelRef} className="hidden lg:block" aria-hidden="true" />

          {phone ? null : (
          <div className="relative z-[1] flex flex-col justify-center gap-3 max-sm:hidden desk:gap-[clamp(5px,1.1vh,16px)]">
            <div>
              <h3 className="text-[13px] font-bold text-muted desk:text-[clamp(12px,1.5vh,16px)]">Projects</h3>
              <ul className="mt-1 grid gap-1.5 desk:mt-[clamp(2px,0.5vh,7px)] desk:gap-[clamp(2px,0.42vh,7px)]" aria-label="Projects">
                {projects.map(targetItem)}
              </ul>
            </div>
            <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-3">
              <h3 className="text-[13px] font-bold text-muted desk:text-[clamp(12px,1.5vh,16px)]">Work</h3>
              <h3 className="text-[13px] font-bold text-muted desk:text-[clamp(12px,1.5vh,16px)]">School</h3>
              <ul className="mt-1 grid gap-1.5 desk:mt-[clamp(2px,0.5vh,7px)] desk:gap-[clamp(2px,0.42vh,7px)]" aria-label="Work">
                {work.map(targetItem)}
              </ul>
              <ul className="mt-1 grid self-center desk:mt-[clamp(2px,0.5vh,7px)]" aria-label="School">
                {school.map(targetItem)}
              </ul>
            </div>
          </div>
          )}
          <p className="sr-only" aria-live="polite">
            {pinned || hover ? liveText : ""}
          </p>
        </div>
      </div>
    </section>
  );
}
