export function lockPage(keep: Element | null) {
  const { body, documentElement: root } = document;
  const y = window.scrollY;
  const before = body.getAttribute("style");
  const overflow = root.style.overflowY;
  if (window.innerWidth > root.clientWidth) root.style.overflowY = "scroll";
  Object.assign(body.style, { position: "fixed", top: `-${y}px`, left: "0", right: "0", width: "100%" });
  const shut = Array.from(body.children).filter(
    (node): node is HTMLElement => node instanceof HTMLElement && !node.contains(keep) && !node.inert
  );
  shut.forEach((node) => (node.inert = true));
  return () => {
    shut.forEach((node) => (node.inert = false));
    if (before === null) body.removeAttribute("style");
    else body.setAttribute("style", before);
    root.style.overflowY = overflow;
    window.scrollTo({ top: y, behavior: "instant" });
  };
}
