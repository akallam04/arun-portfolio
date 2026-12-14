"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import { useReducedMotion } from "@/lib/figure";
import { CloseIcon } from "./icons";
import { cn } from "@/lib/cn";

const ENTER_MS = 280;
const EXIT_MS = 240;

type SheetActions = { close: () => void; closeTo: (hash: string) => void; entered: boolean };

const SheetContext = createContext<SheetActions>({ close: () => {}, closeTo: () => {}, entered: false });

export function useSheet() {
  return useContext(SheetContext);
}

type SheetProps = {
  kind: "full" | "bottom";
  labelledBy: string;
  opener: RefObject<HTMLElement | null>;
  onExited: () => void;
  className?: string;
  children: ReactNode;
};

function focusTarget(target: HTMLElement) {
  if (target.tabIndex < 0 && !target.hasAttribute("tabindex")) {
    target.setAttribute("tabindex", "-1");
    target.addEventListener("blur", () => target.removeAttribute("tabindex"), { once: true });
  }
  target.focus({ preventScroll: true });
}

export function Sheet({ kind, labelledBy, opener, onExited, className, children }: SheetProps) {
  const reduced = useReducedMotion();
  const [token] = useState(() => Math.random().toString(36).slice(2));
  const [closing, setClosing] = useState(false);
  const [entered, setEntered] = useState(false);
  const sheet = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const goal = useRef<string | null>(null);
  const exited = useRef(onExited);
  useEffect(() => {
    exited.current = onExited;
  });

  useEffect(() => {
    if (window.history.state?.sheet !== token) window.history.pushState({ sheet: token }, "");
    const onPop = () => {
      if (window.history.state?.sheet !== token) setClosing(true);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [token]);

  useEffect(() => {
    const root = sheet.current;
    const body = document.body;
    const y = window.scrollY;
    const before = body.getAttribute("style");
    Object.assign(body.style, { position: "fixed", top: `-${y}px`, left: "0", right: "0", width: "100%" });
    const shut = Array.from(body.children).filter(
      (node): node is HTMLElement => node !== root && node instanceof HTMLElement && !node.inert
    );
    shut.forEach((node) => (node.inert = true));
    root?.querySelector<HTMLElement>("[data-sheet-close]")?.focus({ preventScroll: true });
    const returnTo = opener.current;
    return () => {
      shut.forEach((node) => (node.inert = false));
      if (before === null) body.removeAttribute("style");
      else body.setAttribute("style", before);
      const target = goal.current ? document.getElementById(goal.current) : null;
      if (target) {
        target.scrollIntoView({ block: "start", behavior: "instant" });
        focusTarget(target);
      } else {
        window.scrollTo({ top: y, behavior: "instant" });
        returnTo?.focus({ preventScroll: true });
      }
    };
  }, [opener]);

  useEffect(() => {
    const timer = window.setTimeout(() => setEntered(true), reduced ? 0 : ENTER_MS);
    return () => window.clearTimeout(timer);
  }, [reduced]);

  useEffect(() => {
    if (!closing) return;
    const timer = window.setTimeout(() => exited.current(), reduced ? 0 : EXIT_MS);
    return () => window.clearTimeout(timer);
  }, [closing, reduced]);

  const close = useCallback(() => {
    if (closing) return;
    if (window.history.state?.sheet === token) window.history.back();
    else setClosing(true);
  }, [closing, token]);

  const closeTo = useCallback(
    (hash: string) => {
      if (closing) return;
      goal.current = hash.replace(/^#/, "");
      window.history.replaceState(null, "", hash);
      setClosing(true);
    },
    [closing]
  );

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        close();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [close]);

  useEffect(() => {
    const node = panel.current;
    if (kind !== "bottom" || !node) return;
    let start = 0;
    let dy = 0;
    let state: "idle" | "maybe" | "drag" = "idle";
    const onStart = (event: TouchEvent) => {
      start = event.touches[0].clientY;
      dy = 0;
      state = "maybe";
    };
    const onMove = (event: TouchEvent) => {
      if (state === "idle") return;
      const delta = event.touches[0].clientY - start;
      if (state === "maybe") {
        const scroller = (event.target as Element).closest("[data-sheet-scroll]");
        if (delta > 6 && (!scroller || scroller.scrollTop <= 0)) state = "drag";
        else if (Math.abs(delta) > 6) state = "idle";
        else return;
      }
      if (state !== "drag") return;
      event.preventDefault();
      dy = Math.max(0, delta);
      node.style.transition = "none";
      node.style.transform = `translateY(${dy}px)`;
    };
    const onEnd = () => {
      if (state === "drag") {
        if (dy > Math.min(120, node.offsetHeight * 0.25)) {
          close();
        } else {
          node.style.transition = "transform 200ms ease";
          node.style.transform = "";
        }
      }
      state = "idle";
    };
    node.addEventListener("touchstart", onStart, { passive: true });
    node.addEventListener("touchmove", onMove, { passive: false });
    node.addEventListener("touchend", onEnd);
    node.addEventListener("touchcancel", onEnd);
    return () => {
      node.removeEventListener("touchstart", onStart);
      node.removeEventListener("touchmove", onMove);
      node.removeEventListener("touchend", onEnd);
      node.removeEventListener("touchcancel", onEnd);
    };
  }, [kind, close]);

  const actions = useMemo(() => ({ close, closeTo, entered }), [close, closeTo, entered]);

  return createPortal(
    <div ref={sheet} className="fixed inset-0 z-[120] sm:hidden">
      {kind === "bottom" ? (
        <div
          className={cn("absolute inset-0 bg-[rgba(11,37,64,0.38)]", closing ? "shade-out" : "shade-in")}
          onClick={close}
          aria-hidden="true"
        />
      ) : null}
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        className={cn(
          "absolute inset-x-0 bottom-0 flex flex-col bg-white text-head",
          kind === "full" ? "top-0" : "max-h-[calc(100%-24px)] rounded-t-[24px]",
          closing ? "sheet-out" : "sheet-in",
          className
        )}
      >
        <SheetContext.Provider value={actions}>{children}</SheetContext.Provider>
      </div>
    </div>,
    document.body
  );
}

export function SheetClose() {
  const { close } = useSheet();
  return (
    <button
      type="button"
      data-sheet-close
      onClick={close}
      aria-label="Close"
      className="grid size-11 shrink-0 place-items-center rounded-xl bg-mist text-head"
    >
      <CloseIcon size={18} strokeWidth={2.2} />
    </button>
  );
}
