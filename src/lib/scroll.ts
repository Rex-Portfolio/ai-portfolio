/**
 * On phones, bring what just happened into view, below the sticky top bar.
 * Browsers can drop a smooth scroll when the layout changes under it, so check
 * where the page settled and finish the job, unless the person took over.
 */
export function revealOnPhone(element: HTMLElement | null, gap = 72) {
  if (!element || window.innerWidth >= 1024) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const behavior: ScrollBehavior = reduce ? "instant" : "smooth";
  const takeover = new AbortController();
  for (const type of ["touchstart", "wheel", "keydown"]) {
    window.addEventListener(type, () => takeover.abort(), { passive: true, once: true, signal: takeover.signal });
  }

  const settle = () => {
    if (takeover.signal.aborted || !element.isConnected) return;
    const box = element.getBoundingClientRect();
    // Already fully visible: leave the page where it is.
    if (box.top >= gap - 2 && box.bottom <= window.innerHeight) return;
    // Taller than the screen, but already lined up at the top.
    if (Math.abs(box.top - gap) < 4) return;
    window.scrollTo({ top: window.scrollY + box.top - gap, behavior });
  };

  requestAnimationFrame(settle);
  let last = -1;
  let checks = 0;
  const timer = window.setInterval(() => {
    const moving = window.scrollY !== last;
    last = window.scrollY;
    if (!moving) settle();
    if (++checks >= 6 || takeover.signal.aborted) {
      window.clearInterval(timer);
      takeover.abort();
    }
  }, 200);
}
