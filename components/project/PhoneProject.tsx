import type { MainProject, MainProjectId } from "@/lib/data";
import type { RepoStatus } from "@/lib/github";
import { EXTERNAL, cn } from "@/lib/cn";
import { LockIcon } from "../icons";
import { PhoneDemo } from "./PhoneDemo";

const X = (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
);

const TICK = (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m5 12 5 5 9-10" />
  </svg>
);

function ShopifyDrawing({ guarantee }: { guarantee: string }) {
  return (
    <>
      <span className="self-end rounded-[14px_14px_4px_14px] bg-white px-3 py-2 text-[14px]">Cancel my order #1042</span>
      <span className="max-w-[274px] self-start rounded-[14px_14px_14px_4px] bg-accent px-3 py-2 text-[14px] leading-[1.4] text-white">
        Cancel order #1042? Reply yes to confirm.
      </span>
      <span className="mt-0.5 flex items-center gap-1.5 self-start rounded-[10px] border border-[#cfe3f2] bg-white px-2.5 py-1.5 text-[13px] font-[650] text-accent-strong">
        <LockIcon size={14} strokeWidth={2.2} />
        {guarantee}
      </span>
    </>
  );
}

function OversoldDrawing() {
  const shopper = "rounded-[10px] bg-white py-2 text-center text-[13px] font-[650]";
  const server = "rounded-[10px] border border-dashed border-[#9cc3e0] bg-white py-[7px] text-center text-[13px]";
  return (
    <>
      <div className="grid grid-cols-3 items-center gap-2.5">
        <div className="flex flex-col gap-2">
          <span className={shopper}>Shopper A</span>
          <span className={shopper}>Shopper B</span>
        </div>
        <div className="flex flex-col gap-2">
          <span className={server}>Server 1</span>
          <span className={server}>Server 2</span>
        </div>
        <div className="flex flex-col gap-0.5 rounded-xl bg-head px-2 py-2.5 text-center text-white">
          <span className="text-[13px] opacity-80">Database</span>
          <span className="text-[14px] font-bold">1 item left</span>
        </div>
      </div>
      <span className="flex items-center gap-1.5 self-start rounded-[10px] border border-[#f3c4c7] bg-white px-2.5 py-1.5 text-[13px] font-[650] text-stop">
        {X}
        Both confirmed: 2 orders for 1 item
      </span>
    </>
  );
}

function ShortfallDrawing() {
  return (
    <>
      <span className="self-center rounded-[10px] bg-head px-3.5 py-2 text-[13px] font-[650] text-white">The agent&apos;s race test</span>
      <div className="grid grid-cols-2 gap-2.5">
        <div className="flex flex-col gap-1 rounded-xl bg-white px-3 py-2.5">
          <span className="text-[13px] text-dim">Shop as released</span>
          <span className="flex items-center gap-1.5 text-[14px] font-bold text-stop">
            {X}
            Rule broken
          </span>
        </div>
        <div className="flex flex-col gap-1 rounded-xl bg-white px-3 py-2.5">
          <span className="text-[13px] text-dim">Shop with the fix</span>
          <span className="flex items-center gap-1.5 text-[14px] font-bold text-go-text">
            {TICK}
            Rule held
          </span>
        </div>
      </div>
      <span className="self-center text-center text-[13px] font-semibold text-accent-strong">Only a test that does both counts as reproduced.</span>
    </>
  );
}

const GAP: Record<MainProjectId, string> = { shopify: "gap-2", oversold: "gap-3", shortfall: "gap-2.5" };

function Drawing({ project }: { project: MainProject }) {
  return (
    <div className={cn("flex flex-col bg-tint px-4 py-[18px] leading-[normal] text-head", GAP[project.id])} aria-hidden="true">
      {project.id === "shopify" ? <ShopifyDrawing guarantee={project.guarantees?.[0] ?? ""} /> : null}
      {project.id === "oversold" ? <OversoldDrawing /> : null}
      {project.id === "shortfall" ? <ShortfallDrawing /> : null}
    </div>
  );
}

function statusLine(status?: RepoStatus) {
  if (!status) return null;
  const parts: string[] = [];
  if (status.release) parts.push(`Release ${status.release.tag}`);
  if (status.ci) parts.push(status.ci.state === "passing" ? "CI passing" : status.ci.state === "failing" ? "CI failing" : "CI running");
  if (!parts.length) return null;
  const dot = !status.ci || status.ci.state === "passing" ? "bg-go" : status.ci.state === "failing" ? "bg-stop-dot" : "bg-slate-400";
  return { text: parts.join(", "), dot };
}

export function PhoneProject({ project, status, first }: { project: MainProject; status?: RepoStatus; first?: boolean }) {
  const live = statusLine(status);
  const tech = project.tech.join(", ") + (project.cost ? `. ${project.cost}.` : "");
  return (
    <div className="sm:hidden">
      {first ? (
        <div className="mb-6 flex flex-col gap-2">
          <h2 className="heading">Projects</h2>
          <p className="text-[16px] leading-normal text-soft">Each one comes with numbers you can check.</p>
        </div>
      ) : null}
      <article className="overflow-hidden rounded-[20px] border border-line bg-white text-head">
        <Drawing project={project} />
        <div className="flex flex-col p-5">
          <h3 className="text-[22px] font-extrabold leading-[1.15] font-stretch-112%">{project.name}</h3>
          <p className="mt-1.5 text-[15px] leading-[1.45] text-soft">{project.subtitle}</p>
          <p className="mt-1 text-[13px] leading-[normal] text-dim">{project.built}</p>
          <p className="mt-3.5 text-[17px] font-semibold leading-[1.45]">{project.hook}</p>
          <ul className="mt-4 border-t border-rule" aria-label={`${project.name} results`}>
            {project.cards.map((card) => (
              <li key={card.value} className="flex flex-col gap-0.5 border-b border-rule py-3.5 leading-[normal] last:border-b-0">
                <span className="text-[26px] font-extrabold font-stretch-112%">{card.value}</span>
                <span className="text-[14px] leading-[1.45] text-soft">{card.short}</span>
              </li>
            ))}
          </ul>
          <PhoneDemo project={project} />
          <ul className="mt-2.5 grid grid-cols-2 gap-2" aria-label={`${project.name} links`}>
            {project.links.map((link) => (
              <li key={link.label} className="last:odd:col-span-2">
                <a
                  href={link.href}
                  {...EXTERNAL}
                  className="flex h-11 items-center justify-center rounded-xl border border-line px-3 text-[15px] font-semibold text-accent-strong"
                >
                  {link.label}
                  <span className="sr-only">, {project.name}</span>
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-[14px] leading-normal text-dim">{tech}</p>
          {live ? (
            <p className="mt-1.5 flex items-center gap-2 text-[13px] leading-[normal] text-dim">
              <span className={cn("size-[7px] shrink-0 rounded-full", live.dot)} aria-hidden="true" />
              {live.text}
            </p>
          ) : null}
          {project.credit ? <p className="mt-3 rounded-xl bg-[#f4f8fb] px-3.5 py-3 text-[14px] leading-normal text-soft">{project.credit}</p> : null}
        </div>
      </article>
    </div>
  );
}
