"use client";

import { useRef, useState } from "react";
import { SKILL_GROUPS, SKILL_TARGETS, type SkillTargetInfo } from "@/lib/data";
import { ChevronRightIcon } from "../icons";
import { Sheet, SheetClose, useSheet } from "../Sheet";
import { cn, EXTERNAL } from "@/lib/cn";

const KINDS = [
  { kind: "project", label: "Projects" },
  { kind: "work", label: "Work" },
  { kind: "school", label: "School" },
] as const;

const ALL_SKILLS = SKILL_GROUPS.flatMap((group) => group.skills);

function placesFor(name: string) {
  const skill = ALL_SKILLS.find((item) => item.name === name);
  return SKILL_TARGETS.filter((target) => skill?.targets.includes(target.id));
}

export function PhoneSkills() {
  const [open, setOpen] = useState<string | null>(null);
  const opener = useRef<HTMLButtonElement | null>(null);

  const show = (name: string, button: HTMLButtonElement) => {
    if (open) return;
    opener.current = button;
    setOpen(name);
  };

  const places = open ? placesFor(open) : [];
  const sections = KINDS.map(({ kind, label }) => ({ kind, label, rows: places.filter((target) => target.kind === kind) })).filter(
    ({ rows }) => rows.length > 0
  );

  return (
    <div className="mt-4 sm:hidden">
      <div className="flex flex-col rounded-[20px] border border-line bg-white px-[18px] py-1.5 leading-[normal] text-head">
        {SKILL_GROUPS.map((group) => (
          <div
            key={group.name}
            className="relative flex flex-col gap-2.5 py-3.5 before:absolute before:inset-x-0 before:top-0 before:h-px before:bg-rule first:before:hidden"
          >
            <h3 className="text-[15px] font-[750]">{group.name}</h3>
            <ul className="flex flex-wrap gap-2" aria-label={group.name}>
              {group.skills.map((skill) => {
                const on = open === skill.name;
                return (
                  <li key={skill.name}>
                    <button
                      type="button"
                      aria-haspopup="dialog"
                      onClick={(event) => show(skill.name, event.currentTarget)}
                      className={cn(
                        "flex h-10 items-center rounded-[10px] border px-3 text-[14px]",
                        on ? "border-accent bg-accent font-[650] text-white" : "border-line bg-mist font-medium text-head"
                      )}
                    >
                      {skill.name}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
      {open ? (
        <Sheet kind="bottom" labelledBy="skill-sheet-title" opener={opener} onExited={() => setOpen(null)}>
          <div className="flex shrink-0 flex-col px-5 pt-2.5">
            <span className="h-[5px] w-10 self-center rounded-[3px] bg-[#cfdce7]" aria-hidden="true" />
            <div className="mt-3 flex items-start justify-between gap-3 leading-[normal]">
              <div className="flex min-w-0 flex-col gap-0.5">
                <h2 id="skill-sheet-title" className="text-[24px] font-extrabold font-stretch-112%">
                  {open}
                </h2>
                <p className="text-[14px] text-dim">Where I used it</p>
              </div>
              <SheetClose />
            </div>
          </div>
          <div
            data-sheet-scroll
            className="flex min-h-0 flex-col overflow-y-auto overscroll-contain px-5 pb-[max(28px,env(safe-area-inset-bottom))] leading-[normal]"
          >
            {sections.map(({ kind, label, rows }, index) => (
              <div key={kind} className="flex flex-col">
                <h3 className={cn("text-[13px] font-bold text-accent-strong", index === 0 ? "mt-4" : "mt-3.5")}>{label}</h3>
                <ul className="mt-1 flex flex-col">
                  {rows.map((target) => (
                    <li key={target.id} className="border-b border-rule last:border-b-0">
                      <Row target={target} />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Sheet>
      ) : null}
    </div>
  );
}

function Row({ target }: { target: SkillTargetInfo }) {
  const { closeTo } = useSheet();
  const external = Boolean(target.external);
  return (
    <a
      href={target.href}
      {...(external ? EXTERNAL : {})}
      onClick={(event) => {
        if (external) return;
        event.preventDefault();
        closeTo(target.href);
      }}
      className="flex min-h-[46px] items-center justify-between gap-3 text-[16px] font-semibold text-head"
    >
      {target.name}
      <ChevronRightIcon size={16} strokeWidth={2} className="shrink-0 text-dim" />
    </a>
  );
}
