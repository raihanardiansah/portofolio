import { useEffect, useRef, useState } from 'react';
import createGlobe from 'cobe';

// Yogyakarta coordinates & camera angle centered on Indonesia
const YOGYAKARTA = [-7.7956, 110.3695];
const INITIAL_PHI = 2.79;

export default function Globe3D({ dark, labelFocus = 'Reset to Yogyakarta', sublabel = null }) {
  const outerRef = useRef(null);
  const metaRef = useRef(null);
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const globeRef = useRef(null);
  const pointerDown = useRef(null);
  const dragOffset = useRef(0);
  const velocity = useRef(0);
  const clockRef = useRef(0);
  const scrollTargetRef = useRef(0);
  const scrollCurrentRef = useRef(0);
  const resetAnimRef = useRef(false);
  const visibleRef = useRef(true);
  const darkRef = useRef(dark);
  const [isDragging, setIsDragging] = useState(false);

  darkRef.current = dark;

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = container.offsetWidth || 290;

    const getThemeOpts = (isDark) =>
      isDark
        ? {
            dark: 1,
            diffuse: 1.3,
            mapBrightness: 5.8,
            mapBaseBrightness: 0.09,
            baseColor: [0.3, 0.3, 0.32],
            glowColor: [0.13, 0.13, 0.14],
            markerColor: [0.13, 0.77, 0.45],
          }
        : {
            dark: 0,
            diffuse: 1.15,
            mapBrightness: 5.2,
            mapBaseBrightness: 0.04,
            baseColor: [0.95, 0.95, 0.94],
            glowColor: [0.92, 0.92, 0.91],
            markerColor: [0.08, 0.65, 0.38],
          };

    const globe = createGlobe(canvas, {
      devicePixelRatio: Math.min(window.devicePixelRatio || 1, 2),
      width,
      height: width,
      phi: INITIAL_PHI,
      theta: -0.06,
      mapSamples: 18000,
      scale: 1.08,
      markerElevation: 0.02,
      markers: [
        { location: YOGYAKARTA, size: 0.05, color: [0.13, 0.77, 0.45] },
      ],
      ...getThemeOpts(darkRef.current),
    });

    globeRef.current = globe;

    const ro = new ResizeObserver(() => {
      if (!container) return;
      const nextW = container.offsetWidth;
      if (nextW && Math.abs(nextW - width) > 2) {
        width = nextW;
        globe.update({ width, height: width });
      }
    });
    ro.observe(container);

    const io = new IntersectionObserver(
      ([entry]) => {
        visibleRef.current = entry.isIntersecting;
      },
      { threshold: 0.05 }
    );
    io.observe(container);

    const onScroll = () => {
      if (prefersReducedMotion) return;
      scrollTargetRef.current = Math.min(window.scrollY / 520, 1);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    let rafId;
    const animate = () => {
      if (visibleRef.current || scrollTargetRef.current > 0) {
        if (resetAnimRef.current) {
          dragOffset.current *= 0.86;
          if (Math.abs(dragOffset.current) < 0.003) {
            dragOffset.current = 0;
            resetAnimRef.current = false;
          }
        } else if (pointerDown.current === null) {
          if (!prefersReducedMotion) {
            clockRef.current += 0.007;
          }
          if (Math.abs(velocity.current) > 0.0001) {
            dragOffset.current += velocity.current;
            velocity.current *= 0.92;
          }
        }

        // Keep globe stationary on screen while zooming whole sphere & fading out smoothly
        scrollCurrentRef.current += (scrollTargetRef.current - scrollCurrentRef.current) * 0.14;
        const sp = scrollCurrentRef.current;
        const ease = sp * (2 - sp);

        if (outerRef.current && !prefersReducedMotion) {
          const pinY = Math.min(window.scrollY, 520);
          const wholeScale = 1 + ease * 0.9;
          const opacity = Math.max(0, 1 - Math.pow(sp, 1.4) * 1.15);
          outerRef.current.style.transform = `translate3d(0, ${pinY.toFixed(1)}px, 0) scale(${wholeScale.toFixed(3)})`;
          outerRef.current.style.opacity = opacity.toFixed(3);
          outerRef.current.style.pointerEvents = sp > 0.12 ? 'none' : '';
        }

        if (metaRef.current && !prefersReducedMotion) {
          const metaOpacity = Math.max(0, 1 - window.scrollY / 90);
          metaRef.current.style.opacity = metaOpacity.toFixed(3);
          metaRef.current.style.pointerEvents = metaOpacity < 0.1 ? 'none' : '';
        }

        if (sp < 0.99) {
          const sway = prefersReducedMotion ? 0 : Math.sin(clockRef.current) * 0.32 * (1 - ease);
          globe.update({
            phi: INITIAL_PHI + sway + dragOffset.current * (1 - ease * 0.7),
            theta: -0.06 - ease * 0.08,
            scale: 1.04,
          });
        }
      }
      rafId = requestAnimationFrame(animate);
    };
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      ro.disconnect();
      io.disconnect();
      globe.destroy();
      globeRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!globeRef.current) return;
    globeRef.current.update(
      dark
        ? {
            dark: 1,
            diffuse: 1.3,
            mapBrightness: 5.8,
            mapBaseBrightness: 0.09,
            baseColor: [0.3, 0.3, 0.32],
            glowColor: [0.13, 0.13, 0.14],
            markerColor: [0.13, 0.77, 0.45],
          }
        : {
            dark: 0,
            diffuse: 1.15,
            mapBrightness: 5.2,
            mapBaseBrightness: 0.04,
            baseColor: [0.95, 0.95, 0.94],
            glowColor: [0.92, 0.92, 0.91],
            markerColor: [0.08, 0.65, 0.38],
          }
    );
  }, [dark]);

  const onPointerDown = (e) => {
    resetAnimRef.current = false;
    pointerDown.current = e.clientX;
    velocity.current = 0;
    setIsDragging(true);
  };

  const onPointerUp = () => {
    pointerDown.current = null;
    setIsDragging(false);
  };

  const onPointerMove = (e) => {
    if (pointerDown.current === null) return;
    const delta = e.clientX - pointerDown.current;
    pointerDown.current = e.clientX;
    const step = delta / 180;
    dragOffset.current += step;
    velocity.current = step * 0.4;
  };

  const focusYogyakarta = () => {
    velocity.current = 0;
    resetAnimRef.current = true;
  };

  return (
    <div className="relative flex flex-col items-center justify-center select-none">
      <div ref={outerRef} className="will-change-transform">
        <div
          ref={containerRef}
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onPointerLeave={onPointerUp}
          onPointerMove={onPointerMove}
          onDoubleClick={focusYogyakarta}
          className={`relative w-[228px] h-[228px] sm:w-[290px] sm:h-[290px] ${
            isDragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
          style={{ touchAction: 'pan-y' }}
        >
          <canvas
            ref={canvasRef}
            aria-label="Interactive 3D globe pinned at Yogyakarta, Indonesia"
            className="w-full h-full block"
          />
        </div>
      </div>

      <div ref={metaRef} className="relative z-10 mt-1.5 flex flex-col items-center">
        <button
          type="button"
          onClick={focusYogyakarta}
          title={labelFocus}
          className="text-[11px] font-mono tabular-nums text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors bg-transparent border-0 cursor-pointer p-0"
        >
          7.80°S, 110.37°E
        </button>
        {sublabel && (
          <span className="text-[11px] font-mono tabular-nums text-zinc-400 dark:text-zinc-500 mt-0.5">
            {sublabel}
          </span>
        )}
      </div>
    </div>
  );
}
