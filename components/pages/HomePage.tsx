import { HOME } from "@/lib/data";
import { HomeActions } from "./HomeActions";
import { HomePhoto } from "./HomePhoto";
import { HomeStatus } from "./HomeStatus";

export function HomePage() {
  return (
    <section
      id="home"
      data-page
      aria-labelledby="home-title"
      className="page max-sm:pb-[2svh]! max-sm:pt-[calc(var(--nav-top)+var(--nav-h)+1.6svh)]!"
    >
      <div className="page-inner">
        <div className="grid flex-1 items-center gap-7 max-sm:flex max-sm:flex-col max-sm:items-stretch max-sm:gap-0 phone-short:min-h-[calc(100svh_-_var(--nav-top)_-_var(--nav-h)_+_0.4svh_+_118px)] phone-short:justify-between desk:mx-auto desk:min-h-0 desk:w-full desk:max-w-[clamp(1080px,152vh,1700px)] desk:grid-cols-[minmax(0,55fr)_minmax(0,45fr)] desk:gap-x-14 desk:gap-y-0">
          <div className="flex justify-center desk:order-last desk:justify-start">
            <HomePhoto />
          </div>
          <div className="min-w-0 max-sm:contents">
            <div className="max-sm:contents desk:w-fit desk:max-w-full">
            <p className="text-[17px] font-medium text-muted max-sm:mt-[1.9svh] max-sm:text-[15px] max-sm:leading-tight desk:text-[clamp(15px,2.3vh,26px)]">{HOME.hello}</p>
            <h1
              id="home-title"
              className="mt-1 text-[clamp(56px,17vw,84px)] font-black leading-[0.9] tracking-[-0.025em] text-ink max-sm:mt-[0.6svh] max-sm:text-[clamp(38px,7.8svh,62px)] phone-short:text-[clamp(38px,8.4svh,62px)] desk:mt-[clamp(2px,0.6vh,10px)] desk:text-[clamp(70px,13.4vh,200px)]"
              style={{ fontStretch: "125%" }}
            >
              <span className="block">{HOME.first}</span>
              <span className="block">{HOME.last}</span>
            </h1>
            <p
              className="mt-4 text-[22px] font-bold text-ink max-sm:mt-[1.4svh] max-sm:whitespace-nowrap max-sm:text-[length:min(22px,calc((100vw_-_2*var(--px))/18.7))] max-sm:leading-tight desk:mt-[clamp(10px,2vh,28px)] desk:text-[clamp(20px,3.2vh,40px)]"
              style={{ fontStretch: "112%" }}
            >
              {HOME.role}
            </p>
            <p className="mt-1.5 max-w-[34ch] text-[18px] leading-snug text-ink-2 max-sm:mt-[0.8svh] max-sm:max-w-none max-sm:text-[16px] max-sm:tracking-[-0.003em] desk:mt-[clamp(4px,0.9vh,12px)] desk:max-w-[40ch] desk:text-[clamp(16px,2.4vh,29px)]">
              {HOME.lede}
            </p>
            <div className="mt-5 max-sm:order-last max-sm:mt-[2svh] desk:mt-[clamp(12px,2.6vh,36px)] desk:w-0 desk:min-w-full">
              <HomeStatus />
            </div>
            <div className="mt-5 max-sm:mt-[2.2svh] desk:mt-[clamp(12px,2.6vh,36px)]">
              <HomeActions />
            </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
