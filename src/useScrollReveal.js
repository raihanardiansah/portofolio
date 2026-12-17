import { useEffect } from 'react';

const SELECTOR = '.reveal-item, .reveal-line, .reveal-dot';

// Per-item scroll choreography. Every .reveal-* element inside `ref` enters when IT reaches the
// viewport. Items entering together keep their authored relative stagger (--d); a solitary item
// has no delay. Revealed state is a data attribute (not a class) so React className updates can
// never wipe it. A MutationObserver picks up elements mounted later (filters, "show all", lazy lists).
// The ref must point at an element that stays mounted for the lifetime of the page.
export default function useScrollReveal(ref) {
  useEffect(() => {
    const root = ref.current;
    if (!root || typeof IntersectionObserver === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const seen = new WeakSet();

    const io = new IntersectionObserver(
      (entries) => {
        const hits = entries.filter((e) => e.isIntersecting);
        if (hits.length === 0) return;
        const delays = hits.map((e) => Number(e.target.dataset.d0) || 0);
        const base = Math.min(...delays);
        hits.forEach((entry, i) => {
          entry.target.style.setProperty('--d', `${Math.max(0, delays[i] - base)}ms`);
          entry.target.setAttribute('data-in', 'true');
          io.unobserve(entry.target);
        });
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.05 }
    );

    const register = (el) => {
      if (seen.has(el)) return;
      seen.add(el);
      el.dataset.d0 = String(parseFloat(el.style.getPropertyValue('--d')) || 0);
      io.observe(el);
    };
    const scan = () => root.querySelectorAll(SELECTOR).forEach(register);

    scan();
    const mo = new MutationObserver(scan);
    mo.observe(root, { childList: true, subtree: true });

    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, [ref]);
}
