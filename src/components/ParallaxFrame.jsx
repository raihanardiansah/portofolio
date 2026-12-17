import { useEffect, useRef } from 'react';

// ── ParallaxFrame (Subtle physical inner drift while scrolling through viewport) ──
export default function ParallaxFrame({ children, className = '', range = 10 }) {
  const outerRef = useRef(null);
  const innerRef = useRef(null);

  useEffect(() => {
    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!outer || !inner) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce), (pointer: coarse)').matches) return;

    let inView = false;
    let rafId = null;
    let current = 0;
    let target = 0;

    const computeTarget = () => {
      const rect = outer.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      // Normalized -1 (bottom of viewport) to +1 (top of viewport)
      const progress = Math.max(-1, Math.min(1, ((vh / 2) - (rect.top + rect.height / 2)) / (vh / 2 + rect.height / 2)));
      target = progress * range;
    };

    const tick = () => {
      rafId = null;
      if (!inView) return;
      current += (target - current) * 0.14;
      if (Math.abs(target - current) < 0.04) {
        current = target;
      }
      inner.style.transform = `translate3d(0, ${current.toFixed(2)}px, 0) scale(1.04)`;
      if (Math.abs(target - current) >= 0.04) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const onScroll = () => {
      if (!inView) return;
      computeTarget();
      if (rafId === null) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        if (inView) {
          computeTarget();
          if (rafId === null) rafId = requestAnimationFrame(tick);
        }
      },
      { rootMargin: '80px 0px' }
    );
    io.observe(outer);
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      io.disconnect();
      window.removeEventListener('scroll', onScroll);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [range]);

  return (
    <div ref={outerRef} className={`overflow-hidden ${className}`}>
      <div
        ref={innerRef}
        className="w-full h-full will-change-transform"
        style={{ transform: 'translate3d(0, 0, 0) scale(1.04)' }}
      >
        {children}
      </div>
    </div>
  );
}
