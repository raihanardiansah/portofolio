import { useState } from 'react';
import { thumbOf, ratioOf } from '../imageMeta';

// ── ProjectMedia (Consistent editorial framing for web, single-mobile & multi-mobile apps) ──
export default function ProjectMedia({ project, aspectClass = 'aspect-[16/10]' }) {
  const [imgFailed, setImgFailed] = useState(false);

  const gallery = project.gallery || [];
  const primarySrc = project.image || gallery[0];
  const secondarySrc = gallery[2] || gallery[1] || null;
  const primary = primarySrc ? thumbOf(primarySrc) : null;
  const secondary = secondarySrc ? thumbOf(secondarySrc) : null;

  // Orientation is known up-front from the generated manifest; onLoad only covers unknown images.
  const knownRatio = primarySrc ? ratioOf(primarySrc) : null;
  const [loadedPortrait, setLoadedPortrait] = useState(false);
  const isPortrait = knownRatio !== null ? knownRatio > 1.15 : loadedPortrait;

  const handleLoad = (e) => {
    const { naturalWidth, naturalHeight } = e.currentTarget;
    if (naturalHeight > naturalWidth * 1.15) {
      setLoadedPortrait(true);
    }
  };

  // Typographic archive specimen plate for projects without screenshots
  if (!primary || imgFailed) {
    return (
      <div
        className={`relative ${aspectClass} w-full overflow-hidden bg-zinc-100/90 dark:bg-zinc-900 flex flex-col justify-between p-4 select-none`}
      >
        <div className="flex items-center justify-between text-[10px] font-mono text-zinc-400 dark:text-zinc-500">
          <span>/{project.slug}</span>
          <span>{(project.tags || [])[0] || 'Code'}</span>
        </div>
        <div>
          <p className="font-serif text-lg text-zinc-700 dark:text-zinc-300 leading-snug">
            {project.title}
          </p>
          <p className="text-[10px] font-mono text-zinc-400 dark:text-zinc-500 mt-1">
            {(project.tags || []).join(' · ')}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative ${aspectClass} w-full overflow-hidden bg-zinc-100 dark:bg-zinc-900 saturate-[0.88] group-hover:saturate-100 transition-[filter] duration-300`}
    >
      {isPortrait ? (
        secondary ? (
          // Multi-screen mobile app (e.g. Bolatix): balanced 2-up showcase
          <div className="w-full h-full flex items-center justify-center gap-3 px-4 py-3 bg-zinc-100 dark:bg-zinc-900">
            <img
              src={primary}
              alt={project.title}
              loading="lazy"
              decoding="async"
              className="h-[94%] w-auto rounded-md object-contain shadow-xs border border-zinc-200/90 dark:border-zinc-800 bg-white transition-transform duration-200 group-hover:-translate-y-0.5"
            />
            <img
              src={secondary}
              alt={`${project.title} preview 2`}
              loading="lazy"
              decoding="async"
              className="h-[94%] w-auto rounded-md object-contain shadow-xs border border-zinc-200/90 dark:border-zinc-800 bg-white transition-transform duration-200 group-hover:translate-y-0.5"
            />
          </div>
        ) : (
          // Single-screen mobile app (e.g. Svarga Cafe): upper-device showcase emerging from bottom edge
          <div className="w-full h-full flex items-end justify-center pt-3.5 px-6 bg-zinc-100 dark:bg-zinc-900 overflow-hidden">
            <img
              src={primary}
              alt={project.title}
              loading="lazy"
              decoding="async"
              className="w-[62%] max-w-[235px] h-full object-cover object-top rounded-t-xl shadow-md transition-transform duration-200 group-hover:-translate-y-1"
            />
          </div>
        )
      ) : (
        // Landscape web app: full crisp frame with subtle inner ring for dark-on-dark screenshots (e.g. Caffe)
        <div className="w-full h-full relative">
          <img
            src={primary}
            alt={project.title}
            loading="lazy"
            decoding="async"
            onLoad={handleLoad}
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover object-top transition-transform duration-300 ease-out group-hover:scale-[1.015]"
          />
          <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-black/5 dark:ring-white/8" />
        </div>
      )}
    </div>
  );
}
