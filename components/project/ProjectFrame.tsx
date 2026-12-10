import type { MainProject } from "@/lib/data";
import type { RepoStatus } from "@/lib/github";
import { CalendarIcon } from "../icons";
import { Chip, IconLinkButton } from "../ui";
import { LiveChips } from "./LiveChips";
import { ProjectBody } from "./ProjectBody";

export function ProjectFrame({ project, status }: { project: MainProject; status?: RepoStatus }) {
  const titleId = `${project.id}-title`;
  return (
    <section id={project.id} data-page aria-labelledby={titleId} className="page max-sm:pb-7! max-sm:pt-[calc(var(--nav-top)+var(--nav-h)+20px)]!">
      <div className="page-inner gap-4 max-sm:flex max-sm:flex-col desk:gap-[clamp(8px,1.6vh,24px)] tight:gap-2">
        {/* On tight screens the links wrap into a narrower block, so a long title keeps one line. */}
        <header className="flex flex-col gap-3 desk:flex-row desk:items-start desk:justify-between desk:gap-8 tight:gap-4">
          <div className="min-w-0">
            <h2 id={titleId} className="display text-[clamp(38px,11vw,52px)] text-ink max-sm:text-[10vw] desk:text-[clamp(38px,7.4vh,108px)]">
              {project.name}
            </h2>
            <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[15px] max-sm:mt-1.5 max-sm:block max-sm:leading-snug desk:mt-[clamp(4px,calc(var(--u)*0.9),12px)] desk:text-[length:clamp(13px,calc(var(--u)*1.95),22px)]">
              <span className="font-bold text-accent-strong max-sm:mr-3" style={{ fontStretch: "108%" }}>
                {project.subtitle}
              </span>
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-muted max-sm:align-top">
                <CalendarIcon size={14} />
                {project.built}
              </span>
            </p>
            <p className="mt-1.5 max-w-[70ch] text-[16px] leading-snug text-ink-2 max-sm:mt-1 desk:mt-[clamp(3px,calc(var(--u)*0.8),10px)] desk:text-[length:clamp(14px,calc(var(--u)*2.05),24px)]">
              {project.hook}
            </p>
            {project.line ? (
              <p className="mt-1 max-w-[96ch] text-[14.5px] leading-snug text-muted max-sm:text-[15px] desk:mt-[clamp(2px,calc(var(--u)*0.5),8px)] desk:text-[length:clamp(12.5px,calc(var(--u)*1.7),19px)]">
                {project.line}
              </p>
            ) : null}
          </div>
          <ul className="flex shrink-0 flex-wrap gap-2 max-sm:-mt-0.5 desk:max-w-[44%] desk:justify-end tight:max-w-[25%]" aria-label={`${project.name} links`}>
            {project.links.map((link) => (
              <li key={link.label}>
                <IconLinkButton href={link.href} label={link.label} icon={link.icon} srLabel={project.name} />
              </li>
            ))}
          </ul>
        </header>

        <div className="desk:min-h-0 desk:flex-1">
          <ProjectBody project={project} />
        </div>

        <footer className="flex flex-col gap-3 max-sm:gap-2 desk:flex-row desk:items-center desk:justify-between">
          <ul className="flex flex-wrap gap-2 max-sm:gap-1.5 tight:gap-1" aria-label={`${project.name} is built with`}>
            {project.tech.map((item) => (
              <li key={item}>
                <Chip>{item}</Chip>
              </li>
            ))}
            {project.extra?.map((item) => (
              <li key={item}>
                <Chip className="border-accent/25 bg-sky-50/80 font-semibold text-accent-strong">{item}</Chip>
              </li>
            ))}
          </ul>
          <LiveChips status={status} label={project.name} />
        </footer>
        {project.credit ? (
          <p className="text-[13px] leading-snug text-muted max-sm:-mt-1 max-sm:text-[15px] desk:-mt-[clamp(2px,calc(var(--u)*0.5),8px)] desk:text-[length:clamp(12px,calc(var(--u)*1.5),16px)]">
            {project.credit}
          </p>
        ) : null}
      </div>
    </section>
  );
}
