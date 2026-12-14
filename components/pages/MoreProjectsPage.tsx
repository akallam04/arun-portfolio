import { MORE_PROJECTS, OPENAUTODATA } from "@/lib/data";
import { AutodataLoop } from "../figures/AutodataLoop";
import { GitHubIcon, PlayCircleIcon, SparkIcon } from "../icons";
import { Chip, SpotlightCard, TimeAgo } from "../ui";
import { EXTERNAL } from "@/lib/cn";

const LINK =
  "inline-flex items-center gap-1.5 rounded-xl border border-slate-900/[0.10] bg-white/65 px-2.5 py-1.5 text-[13px] font-semibold text-ink transition-colors hover:border-accent/40 hover:text-accent-strong desk:px-[clamp(9px,calc(var(--u)*1.3),14px)] desk:py-[clamp(4px,calc(var(--u)*0.75),9px)] desk:text-[length:clamp(12.5px,calc(var(--u)*1.6),16px)] tight:px-2 tight:py-[2px] tight:text-[12px] tight:leading-[18px]";


const CARD = "h-full rounded-[22px] bg-white/55 shadow-[0_14px_40px_rgba(30,80,150,0.10)] max-sm:hidden";

const ROW =
  "max-sm:relative max-sm:scroll-mt-20 max-sm:before:absolute max-sm:before:inset-x-[18px] max-sm:before:top-0 max-sm:before:h-px max-sm:before:bg-rule";

const TEXT_LINK = "flex h-11 items-center px-2.5 text-[15px] font-[650] text-accent-strong";

function PhoneLinks({ name, code, live }: { name: string; code: string; live?: { label: string; href: string } }) {
  return (
    <div className="-ml-2.5 flex gap-1">
      {live ? (
        <a href={live.href} {...EXTERNAL} className={TEXT_LINK}>
          {live.label}
          <span className="sr-only">, {name}</span>
        </a>
      ) : null}
      <a href={code} {...EXTERNAL} className={TEXT_LINK}>
        Code
        <span className="sr-only">, {name}</span>
      </a>
    </div>
  );
}

function PhoneRow({ name, line, code, live }: { name: string; line: string; code: string; live?: { label: string; href: string } }) {
  return (
    <div className="flex flex-col gap-1 px-[18px] pb-2 pt-4 leading-[normal] sm:hidden">
      <h3 className="text-[17px] font-[750] text-head">{name}</h3>
      <p className="text-[15px] leading-normal text-soft">{line}</p>
      <PhoneLinks name={name} code={code} live={live} />
    </div>
  );
}

function Bar({ label, value, tone }: { label: string; value: number; tone: string }) {
  return (
    <p className="flex items-center gap-2.5">
      <span className="w-[92px] shrink-0">{label}</span>
      <span className={`h-2 rounded ${tone}`} style={{ width: `${(value * 1.6).toFixed(1)}px` }} aria-hidden="true" />
      <span className="font-bold text-head">{value}</span>
    </p>
  );
}

function Links({
  name,
  code,
  live,
  updated,
}: {
  name: string;
  code: string;
  live?: { label: string; href: string };
  updated?: string;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2 tight:gap-x-1.5 tight:gap-y-1">
      {live ? (
        <a href={live.href} {...EXTERNAL} className={LINK}>
          <PlayCircleIcon size={14} className="text-accent-strong" />
          {live.label}
          <span className="sr-only">, {name}</span>
        </a>
      ) : null}
      <a href={code} {...EXTERNAL} className={LINK}>
        <GitHubIcon size={14} className="text-accent-strong" />
        Code
        <span className="sr-only">, {name}</span>
      </a>
      {updated ? (
        <span className="ml-auto text-[13px] text-muted desk:text-[length:clamp(12px,calc(var(--u)*1.5),15px)] tight:leading-4">
          <TimeAgo iso={updated} prefix="Updated " />
        </span>
      ) : null}
    </div>
  );
}

export function MoreProjectsPage({
  pushed,
  external,
}: {
  pushed: Record<string, string>;
  external: Record<string, string>;
}) {
  const [cefr, ...rest] = MORE_PROJECTS;
  return (
    <section id="more-projects" data-page aria-labelledby="more-projects-title" className="page">
      <div className="page-inner gap-4 desk:gap-[clamp(10px,2.2vh,32px)] tight:gap-2">
        <h2 id="more-projects-title" className="heading text-[40px] text-ink desk:text-[clamp(40px,7.4vh,104px)]">
          More projects
        </h2>
        <ul className="grid gap-4 max-sm:mt-3 max-sm:gap-0 max-sm:rounded-[20px] max-sm:border max-sm:border-line max-sm:bg-white sm:grid-cols-2 desk:min-h-0 desk:flex-1 desk:grid-cols-12 desk:grid-rows-[minmax(0,1.35fr)_minmax(0,1fr)] desk:gap-[clamp(10px,calc(var(--u)*1.9),26px)] tight:grid-rows-[minmax(0,1.2fr)_minmax(0,1fr)] tight:gap-2">
          <li id={OPENAUTODATA.id} className="min-h-0 max-sm:scroll-mt-20 sm:col-span-2 desk:col-span-8">
            <SpotlightCard
              data-tour-target
              className={CARD}
              contentClassName="grid h-full gap-4 p-5 desk:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] desk:grid-rows-[minmax(0,1fr)_auto] desk:gap-x-[clamp(14px,2.2vw,40px)] desk:gap-y-[clamp(6px,calc(var(--u)*1.2),16px)] desk:p-[clamp(12px,calc(var(--u)*2.2),30px)] tight:gap-y-1.5 tight:px-3 tight:py-2.5"
            >
              <div className="min-w-0 desk:self-center">
                <p className="inline-flex items-center gap-1.5 rounded-lg border border-accent/30 bg-sky-50/80 px-2 py-0.5 text-[12.5px] font-semibold text-accent-strong desk:text-[length:clamp(12px,calc(var(--u)*1.5),16px)] tight:py-px tight:leading-4">
                  <SparkIcon size={13} />
                  {OPENAUTODATA.badge}
                </p>
                <h3
                  className="mt-2 text-[26px] font-extrabold leading-tight tracking-[-0.01em] text-ink desk:mt-[clamp(3px,calc(var(--u)*0.9),12px)] desk:text-[length:clamp(21px,calc(var(--u)*4),54px)] tight:mt-[3px]"
                  style={{ fontStretch: "114%" }}
                >
                  {OPENAUTODATA.name}
                </h3>
                <p className="mt-1 text-[16px] font-semibold leading-snug text-ink desk:text-[length:clamp(13.5px,calc(var(--u)*2),23px)]">
                  {OPENAUTODATA.tagline}
                </p>
                <p className="mt-1.5 text-[14.5px] leading-snug text-ink-2 desk:mt-[clamp(3px,calc(var(--u)*0.7),10px)] desk:text-[length:clamp(12.5px,calc(var(--u)*1.72),19px)] tight:mt-[3px] tight:text-[12px] tight:leading-[1.3]">
                  {OPENAUTODATA.line}
                </p>
                <p className="mt-1.5 text-[13px] leading-snug text-muted desk:mt-[clamp(3px,calc(var(--u)*0.7),10px)] desk:text-[length:clamp(12px,calc(var(--u)*1.55),17px)] tight:mt-[3px] tight:leading-[1.3]">
                  {OPENAUTODATA.team} {OPENAUTODATA.part}
                </p>
              </div>
              <div className="glass-soft flex min-w-0 flex-col justify-center-safe rounded-[18px] p-3 desk:p-[clamp(7px,calc(var(--u)*1.4),20px)] tight:px-2 tight:py-1">
                <p className="mb-1.5 text-[12.5px] font-semibold text-ink desk:mb-[clamp(2px,calc(var(--u)*0.8),10px)] desk:text-[length:clamp(12px,calc(var(--u)*1.55),17px)] tight:mb-[3px] tight:leading-4">
                  One question through the loop
                </p>
                <AutodataLoop />
              </div>
              <div className="flex flex-wrap items-center gap-2 desk:col-span-2">
                <ul className="flex flex-wrap gap-1.5 tight:gap-1" aria-label={`${OPENAUTODATA.name} is built with`}>
                  {OPENAUTODATA.tech.map((item) => (
                    <li key={item}>
                      <Chip>{item}</Chip>
                    </li>
                  ))}
                </ul>
                <div className="min-w-[12rem] flex-1">
                  <Links
                    name={OPENAUTODATA.name}
                    code={OPENAUTODATA.code}
                    live={OPENAUTODATA.live}
                    updated={external[OPENAUTODATA.repo]}
                  />
                </div>
              </div>
            </SpotlightCard>
            <div className="flex flex-col gap-1.5 px-[18px] pb-2.5 pt-[18px] leading-[normal] sm:hidden">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
                <h3 className="text-[17px] font-[750] text-head">{OPENAUTODATA.name}</h3>
                <span className="rounded-lg bg-tint px-2 py-1 text-[13px] font-[650] text-accent-strong">{OPENAUTODATA.badge}</span>
              </div>
              <p className="text-[15px] leading-normal text-soft">{OPENAUTODATA.phoneLine}</p>
              <div className="mt-1.5 flex flex-col gap-1.5 text-[13px] text-soft">
                <Bar label="Small model" value={OPENAUTODATA.small} tone="bg-[#9cc3e0]" />
                <Bar label="Large model" value={OPENAUTODATA.large} tone="bg-accent" />
                <p className="text-dim">Judge score out of 100 on kept questions</p>
              </div>
              <PhoneLinks name={OPENAUTODATA.name} code={OPENAUTODATA.code} live={OPENAUTODATA.live} />
            </div>
          </li>

          <li id={cefr.id} className={`min-h-0 sm:col-span-2 desk:col-span-4 ${ROW}`}>
            <SpotlightCard
              className={CARD}
              contentClassName="flex h-full flex-col justify-between gap-4 p-5 desk:gap-[clamp(10px,calc(var(--u)*1.8),24px)] desk:p-[clamp(14px,calc(var(--u)*2.6),34px)]"
            >
              <div>
                <h3
                  className="text-[24px] font-extrabold leading-tight tracking-[-0.01em] text-ink desk:text-[length:clamp(20px,calc(var(--u)*3.6),46px)]"
                  style={{ fontStretch: "114%" }}
                >
                  {cefr.name}
                </h3>
                <p className="mt-2 max-w-[40ch] text-[16px] leading-snug text-ink-2 desk:text-[length:clamp(14px,calc(var(--u)*2.2),25px)]">
                  {cefr.line}
                </p>
              </div>
              <div className="flex flex-col gap-2.5 desk:gap-[clamp(6px,calc(var(--u)*1.2),14px)]">
                <ul className="flex flex-wrap gap-1.5 tight:gap-1" aria-label={`${cefr.name} is built with`}>
                  {cefr.tech.map((item) => (
                    <li key={item}>
                      <Chip>{item}</Chip>
                    </li>
                  ))}
                </ul>
                <Links name={cefr.name} code={cefr.code} live={cefr.live} updated={pushed[cefr.repo]} />
              </div>
            </SpotlightCard>
            <PhoneRow name={cefr.name} line={cefr.line} code={cefr.code} live={cefr.live} />
          </li>

          {rest.map((project) => (
            <li key={project.id} id={project.id} className={`min-h-0 desk:col-span-3 ${ROW}`}>
              <SpotlightCard
                className={CARD}
                contentClassName="flex h-full flex-col justify-between gap-3 p-4 desk:gap-[clamp(6px,calc(var(--u)*1.3),18px)] desk:p-[clamp(12px,calc(var(--u)*2.1),28px)] tight:gap-1.5 tight:px-3 tight:py-2.5"
              >
                <div>
                  <h3
                    className="text-[19px] font-extrabold leading-tight text-ink desk:text-[length:clamp(15px,calc(var(--u)*2.35),30px)] tight:leading-[1.2]"
                    style={{ fontStretch: "112%" }}
                  >
                    {project.name}
                  </h3>
                  <p className="mt-1.5 text-[14.5px] leading-snug text-ink-2 desk:mt-[clamp(3px,calc(var(--u)*0.8),10px)] desk:text-[length:clamp(12.5px,calc(var(--u)*1.7),18px)] tight:mt-[3px] tight:text-[12px] tight:leading-[1.3]">
                    {project.line}
                  </p>
                </div>
                <div className="flex flex-col gap-2 desk:gap-[clamp(5px,calc(var(--u)*0.9),12px)] tight:gap-1">
                  <ul className="flex flex-wrap gap-1.5 tight:gap-1" aria-label={`${project.name} is built with`}>
                    {project.tech.map((item) => (
                      <li key={item}>
                        <Chip>{item}</Chip>
                      </li>
                    ))}
                  </ul>
                  <Links name={project.name} code={project.code} live={project.live} updated={pushed[project.repo]} />
                </div>
              </SpotlightCard>
              <PhoneRow name={project.name} line={project.line} code={project.code} live={project.live} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
