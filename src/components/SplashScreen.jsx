import { useState, useRef, useEffect } from 'react';

// ── Splash Screen (click or press Esc/Space to skip) ─────────────
export default function SplashScreen({ onDone, greetingsData }) {
  const [text, setText] = useState('');
  const [phase, setPhase] = useState('in');
  const [tick, setTick] = useState(0);
  const [fadeOut, setFadeOut] = useState(false);
  const [ready, setReady] = useState(false);
  const pRef = useRef({ word: 0, phase: 'in', endDelay: false });

  const skip = () => {
    setFadeOut(true);
    setTimeout(onDone, 180);
  };

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      onDone();
      return;
    }
    const onKey = (e) => {
      if (e.key === 'Escape' || e.key === ' ' || e.key === 'Enter') skip();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onDone]);

  useEffect(() => {
    if (!ready) {
      const t = setTimeout(() => setReady(true), 120);
      return () => clearTimeout(t);
    }
    const p = pRef.current;
    if (p.word >= greetingsData.length) {
      if (!p.endDelay) {
        p.endDelay = true;
        const t = setTimeout(() => { setFadeOut(true); setTimeout(onDone, 250); }, 40);
        return () => clearTimeout(t);
      }
      return;
    }
    const t = setTimeout(() => {
      if (p.phase === 'in') { setText(greetingsData[p.word]); setPhase('show'); p.phase = 'hold'; }
      else if (p.phase === 'hold') { setPhase('out'); p.phase = 'out'; }
      else if (p.phase === 'out') { p.word++; setPhase('in'); p.phase = 'in'; }
      setTick(x => x + 1);
    }, p.phase === 'in' ? 95 : p.phase === 'hold' ? 150 : 65);
    return () => clearTimeout(t);
  }, [tick, onDone, ready, greetingsData]);

  return (
    <div
      onClick={skip}
      role="presentation"
      className={`fixed inset-0 z-[9999] flex items-center justify-center bg-[#0a0a0a] transition-opacity duration-250 cursor-pointer ${fadeOut ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
    >
      <div className="text-center overflow-hidden px-4 py-8">
        <p
          className="font-serif text-4xl md:text-6xl font-normal tracking-tight text-[#f4f4f5] leading-normal"
          style={{
            transform: phase === 'in' ? 'translateY(-24px)' : 'translateY(0px)',
            opacity: phase === 'show' || phase === 'hold' ? 1 : 0,
            transition: 'transform 0.2s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.16s ease',
          }}
        >
          {text}
        </p>
      </div>
      <span className="fixed bottom-6 text-[10px] font-mono uppercase tracking-[0.2em] text-zinc-600 select-none">
        Click anywhere to skip
      </span>
    </div>
  );
}
