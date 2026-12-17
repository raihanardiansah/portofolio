import { useEffect, useRef, useState } from 'react';
import useScrollReveal from '../useScrollReveal';

// ── EditorialSection (2-column Swiss grid: left sticky label, right content) ──
export default function EditorialSection({ id, label, meta, children, className = '' }) {
  const ref = useRef(null);
  const [drawn, setDrawn] = useState(() => {
    if (typeof window === 'undefined') return true;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (drawn) return;
    const node = ref.current;
    if (!node) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setDrawn(true);
          io.disconnect();
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.06 }
    );
    io.observe(node);
    return () => io.disconnect();
  }, [drawn]);

  // Per-item scroll choreography (see useScrollReveal): each .reveal-* child enters on its own scroll.
  useScrollReveal(ref);

  return (
    <section
      ref={ref}
      id={id}
      aria-label={label}
      className={`relative pt-8 md:pt-10 scroll-mt-20 ${className}`}
    >
      {/* Top 1px hairline rule drawing left-to-right on scroll */}
      <span
        aria-hidden="true"
        className="block absolute top-0 left-0 right-0 h-px bg-zinc-200/80 dark:bg-zinc-800/90 origin-left"
        style={{
          transform: drawn ? 'scaleX(1)' : 'scaleX(0)',
          transition: 'transform 340ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      />

      <div className="grid grid-cols-1 md:grid-cols-[190px_1fr] lg:grid-cols-[230px_1fr] gap-5 md:gap-12 items-start">
        {/* Left Rail (sticky on desktop) */}
        <div
          className="md:sticky md:top-20 flex md:flex-col items-baseline md:items-start justify-between gap-2"
          style={{
            opacity: drawn ? 1 : 0.45,
            transform: drawn ? 'translateY(0)' : 'translateY(4px)',
            transition: 'opacity 220ms cubic-bezier(0.22, 1, 0.36, 1), transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          <h2 className="font-serif text-xl sm:text-2xl font-normal tracking-tight text-zinc-900 dark:text-zinc-100 leading-snug">
            {label}
          </h2>
          {meta && <div className="md:mt-1.5">{meta}</div>}
        </div>

        {/* Right Content Column — children drive their own content-aware choreography */}
        <div className="min-w-0">
          {children}
        </div>
      </div>
    </section>
  );
}
