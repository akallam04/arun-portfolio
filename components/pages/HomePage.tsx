import { HOME, PROFILE } from "@/lib/data";
import { EXTERNAL } from "@/lib/cn";
import { FileTextIcon, GitHubLineIcon, LinkedInLineIcon, MailIcon } from "../icons";
import { HomeActions } from "./HomeActions";
import { HomePhoto } from "./HomePhoto";
import { HomeStatus } from "./HomeStatus";

const ICON_BUTTON = "grid size-12 shrink-0 place-items-center rounded-xl border border-line bg-white text-head";

export function HomePage() {
  return (
    <section id="home" data-page aria-labelledby="home-title" className="page">
      <div className="page-inner">
        <div className="grid flex-1 items-center gap-7 max-sm:flex max-sm:flex-col max-sm:items-stretch max-sm:gap-0 desk:mx-auto desk:min-h-0 desk:w-full desk:max-w-[clamp(1080px,152vh,1700px)] desk:grid-cols-[minmax(0,55fr)_minmax(0,45fr)] desk:gap-x-14 desk:gap-y-0">
          <div className="flex justify-center desk:order-last desk:justify-start">
            <HomePhoto />
          </div>
          <div className="min-w-0">
            <div className="desk:w-fit desk:max-w-full">
            <p className="text-[17px] font-medium text-muted max-sm:mt-[22px] max-sm:text-[15px] max-sm:leading-[normal] max-sm:text-soft desk:text-[clamp(15px,2.3vh,26px)]">{HOME.hello}</p>
            <h1
              id="home-title"
              className="mt-1 text-[clamp(56px,17vw,84px)] font-black leading-[0.9] tracking-[-0.025em] text-ink max-sm:text-[46px] max-sm:leading-[0.95] max-sm:font-extrabold max-sm:tracking-[-0.5px] max-sm:text-head desk:mt-[clamp(2px,0.6vh,10px)] desk:text-[clamp(70px,13.4vh,200px)]"
              style={{ fontStretch: "125%" }}
            >
              <span className="block">{HOME.first}</span>
              <span className="block">{HOME.last}</span>
            </h1>
            <p
              className="mt-4 text-[22px] font-bold text-ink max-sm:mt-3.5 max-sm:text-[17px] max-sm:leading-[normal] max-sm:font-[650] max-sm:text-head max-sm:font-stretch-normal! desk:mt-[clamp(10px,2vh,28px)] desk:text-[clamp(20px,3.2vh,40px)]"
              style={{ fontStretch: "112%" }}
            >
              {HOME.role}
            </p>
            <p className="mt-1.5 max-w-[34ch] text-[18px] leading-snug text-ink-2 max-sm:max-w-none max-sm:text-[16px] max-sm:leading-normal max-sm:text-soft desk:mt-[clamp(4px,0.9vh,12px)] desk:max-w-[40ch] desk:text-[clamp(16px,2.4vh,29px)]">
              {HOME.lede}
            </p>
            <div className="mt-5 max-sm:hidden desk:mt-[clamp(12px,2.6vh,36px)] desk:w-0 desk:min-w-full">
              <HomeStatus />
            </div>
            <div className="mt-5 max-sm:hidden desk:mt-[clamp(12px,2.6vh,36px)]">
              <HomeActions />
            </div>
            <div className="mt-4 flex items-start gap-2.5 leading-[normal] sm:hidden">
              <span className="mt-1.5 size-[9px] shrink-0 rounded-full bg-go shadow-[0_0_0_4px_rgba(19,138,82,0.14)]" aria-hidden="true" />
              <p className="flex flex-col gap-0.5">
                <span className="text-[15px] font-[650] text-head">{PROFILE.open}</span>
                <span className="text-[14px] text-dim">{HOME.status.title}</span>
              </p>
            </div>
            <div className="mt-[22px] flex gap-2.5 sm:hidden">
              <a
                href={PROFILE.resume}
                {...EXTERNAL}
                className="flex h-12 min-w-0 flex-1 items-center justify-center gap-2 rounded-xl bg-accent text-[16px] font-bold text-white"
              >
                <FileTextIcon size={18} strokeWidth={2} />
                Resume
              </a>
              <a href={PROFILE.github} {...EXTERNAL} aria-label="GitHub" className={ICON_BUTTON}>
                <GitHubLineIcon size={20} />
              </a>
              <a href={PROFILE.linkedin} {...EXTERNAL} aria-label="LinkedIn" className={ICON_BUTTON}>
                <LinkedInLineIcon size={20} />
              </a>
              <a href={`mailto:${PROFILE.email}`} aria-label="Email" className={ICON_BUTTON}>
                <MailIcon size={20} />
              </a>
            </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
