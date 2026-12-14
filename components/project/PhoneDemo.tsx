"use client";

import { useRef, useState } from "react";
import type { MainProject } from "@/lib/data";
import { SolidPlayIcon } from "../icons";
import { Sheet, SheetClose, useSheet } from "../Sheet";
import { STAGES, type StageApi } from "./ProjectBody";

const noop = () => {};

function DemoBody({ project }: { project: MainProject }) {
  const { entered } = useSheet();
  const api = useRef<StageApi | null>(null);
  const Stage = STAGES[project.id];
  return (
    <div className="-mx-3 mt-3 flex flex-col" role="group" aria-label={project.stageLabel}>
      {entered ? <Stage label={project.stageLabel} onLit={noop} api={api} /> : null}
      <p className="sr-only">{project.stageSummary}</p>
    </div>
  );
}

export function PhoneDemo({ project }: { project: MainProject }) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const titleId = `${project.id}-demo-title`;

  return (
    <>
      <button
        ref={button}
        type="button"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
        className="mt-1.5 flex h-12 items-center justify-center gap-2 rounded-xl bg-tint text-[16px] font-bold text-head"
      >
        <SolidPlayIcon size={16} />
        {project.demo}
      </button>
      {open ? (
        <Sheet kind="full" labelledBy={titleId} opener={button} onExited={() => setOpen(false)}>
          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain px-5 pb-[max(24px,env(safe-area-inset-bottom))] pt-[max(16px,env(safe-area-inset-top))]">
            <div className="flex items-center justify-between gap-3 leading-[normal]">
              <div className="flex min-w-0 flex-col gap-0.5">
                <p className="text-[13px] text-dim">{project.name}</p>
                <h2 id={titleId} className="text-[22px] font-extrabold text-head font-stretch-112%">
                  {project.demo}
                </h2>
              </div>
              <SheetClose />
            </div>
            <DemoBody project={project} />
          </div>
        </Sheet>
      ) : null}
    </>
  );
}
