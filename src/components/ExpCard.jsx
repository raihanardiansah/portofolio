import { useState } from 'react';
import { getLoc } from '../store';

// ── ExpCard (Smart Expandable Timeline — no dead accordion when points are empty) ──
export default function ExpCard({
  title, title_id, title_zh, title_ja, title_ko,
  role, role_id, role_zh, role_ja, role_ko,
  period, location,
  description, description_id, description_zh, description_ja, description_ko,
  points, points_id, points_zh, points_ja, points_ko,
  tags, logo, t, lang, defaultOpen = false, index = 0
}) {
  const stepDelay = Math.min(index * 45, 160);
  const localizedTitle = getLoc(lang, title, title_id, title_zh, title_ja, title_ko) || title;
  const localizedRole = getLoc(lang, role, role_id, role_zh, role_ja, role_ko);
  const localizedDesc = getLoc(lang, description, description_id, description_zh, description_ja, description_ko);
  const localizedPoints = getLoc(lang, points, points_id, points_zh, points_ja, points_ko) || [];

  const hasExpandableDetails = localizedPoints.length > 0;
  const [open, setOpen] = useState(defaultOpen && hasExpandableDetails);

  const renderLogo = () => {
    if (logo) {
      if (logo.startsWith('http')) {
        return (
          <img
            src={logo}
            alt={`${localizedTitle} logo`}
            className="w-9 h-9 rounded-lg object-contain p-1 bg-zinc-100 dark:bg-zinc-200/90 ring-1 ring-zinc-900/8 dark:ring-white/10 shrink-0"
          />
        );
      }
      return (
        <div className="w-9 h-9 rounded-lg flex items-center justify-center font-mono text-xs font-semibold ring-1 ring-zinc-900/8 dark:ring-white/10 bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shrink-0">
          {logo}
        </div>
      );
    }
    return (
      <div className="w-9 h-9 rounded-lg flex items-center justify-center ring-1 ring-zinc-900/8 dark:ring-white/10 bg-zinc-100 dark:bg-zinc-800/90 text-zinc-500 dark:text-zinc-400 shrink-0">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
          <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
        </svg>
      </div>
    );
  };

  // Static timeline row for entries without hidden bullet points (e.g., Education)
  if (!hasExpandableDetails) {
    return (
      <article className="relative pl-6 sm:pl-7 py-3 group">
        <div
          className="absolute left-[6px] sm:left-[8px] top-9 bottom-[-12px] w-px bg-zinc-200 dark:bg-zinc-800 group-last:hidden reveal-line"
          style={{ '--d': `${stepDelay + 35}ms` }}
        />
        <div
          className="absolute left-[3px] sm:left-[5px] top-[26px] w-[7px] h-[7px] rounded-full bg-zinc-400 dark:bg-zinc-600 outline outline-4 outline-[var(--bg)] reveal-dot"
          style={{ '--d': `${stepDelay}ms` }}
        />

        <div
          className="flex items-start justify-between gap-4 reveal-item"
          style={{ '--d': `${stepDelay + 20}ms` }}
        >
          <div className="flex items-start gap-3.5 min-w-0 flex-1">
            {renderLogo()}
            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 leading-snug">
                {localizedTitle}
              </h3>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-0.5">
                {localizedRole}
                {location && <span className="hidden sm:inline"> · {location}</span>}
              </p>
              {location && (
                <p className="sm:hidden text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                  {location}
                </p>
              )}
              {localizedDesc && (
                <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed mt-2">
                  {localizedDesc}
                </p>
              )}
              {(tags || []).length > 0 && (
                <p className="text-[11px] font-mono text-zinc-400 dark:text-zinc-500 mt-2">
                  {tags.join(' · ')}
                </p>
              )}
            </div>
          </div>

          <span className="text-xs text-zinc-500 dark:text-zinc-400 font-mono tabular-nums shrink-0 pt-0.5">
            {period}
          </span>
        </div>
      </article>
    );
  }

  // Interactive expandable row for entries with bullet points (Experience)
  return (
    <article className="relative pl-6 sm:pl-7 py-2 group">
      <div
        className="absolute left-[6px] sm:left-[8px] top-9 bottom-[-10px] w-px bg-zinc-200 dark:bg-zinc-800 group-last:hidden reveal-line"
        style={{ '--d': `${stepDelay + 35}ms` }}
      />
      <div
        className={`absolute left-[3px] sm:left-[5px] top-[26px] w-[7px] h-[7px] rounded-full outline outline-4 outline-[var(--bg)] reveal-dot ${
          open
            ? 'bg-zinc-900 dark:bg-zinc-100'
            : 'bg-zinc-400 dark:bg-zinc-600 group-hover:bg-zinc-600 dark:group-hover:bg-zinc-400'
        }`}
        style={{ '--d': `${stepDelay}ms` }}
      />

      <div className="reveal-item" style={{ '--d': `${stepDelay + 20}ms` }}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-label={`${open ? t?.hideDetail || 'Collapse' : t?.viewDetail || 'Expand'} ${localizedTitle}`}
        className="w-full flex items-start justify-between gap-3 text-left hover:bg-zinc-100/70 dark:hover:bg-zinc-800/35 transition-colors duration-150 rounded-lg p-2 -ml-2 cursor-pointer bg-transparent border-0"
      >
        <div className="flex items-start gap-3.5 min-w-0 flex-1">
          {renderLogo()}

          <div className="min-w-0 flex-1">
            <span className="block text-sm font-semibold text-zinc-900 dark:text-zinc-100 leading-snug">
              {localizedTitle}
            </span>
            <span className="block text-xs text-zinc-600 dark:text-zinc-400 mt-0.5">
              {localizedRole}
              {location && <span className="hidden sm:inline"> · {location}</span>}
            </span>
            {location && (
              <span className="block sm:hidden text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                {location}
              </span>
            )}
            {!open && localizedDesc && (
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1.5 line-clamp-1">
                {localizedDesc}
              </p>
            )}
          </div>
        </div>

        <span className="flex items-center gap-2 shrink-0 pt-0.5">
          <span className="text-xs text-zinc-500 dark:text-zinc-400 font-mono tabular-nums">{period}</span>
          <span
            className={`inline-flex items-center justify-center w-5 h-5 rounded text-zinc-400 dark:text-zinc-500 group-hover:text-zinc-900 dark:group-hover:text-zinc-100 transition-transform duration-200 ${
              open ? 'rotate-180 text-zinc-900 dark:text-zinc-100' : ''
            }`}
            aria-hidden="true"
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </span>
        </span>
      </button>

      <div
        className="grid transition-all duration-200 ease-out"
        style={{ gridTemplateRows: open ? '1fr' : '0fr', opacity: open ? 1 : 0 }}
      >
        <div className="overflow-hidden">
          <div className="pt-2 pb-2 pl-[50px]">
            {localizedDesc && (
              <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed mb-3">
                {localizedDesc}
              </p>
            )}
            <ul className="space-y-1.5 mb-3">
              {localizedPoints.map((p, i) => (
                <li key={i} className="flex items-baseline gap-2.5 text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                  <span className="text-zinc-400 dark:text-zinc-500 shrink-0 leading-none">·</span>
                  <span>{p}</span>
                </li>
              ))}
            </ul>
            {(tags || []).length > 0 && (
              <p className="text-[11px] font-mono text-zinc-400 dark:text-zinc-500">
                {tags.join(' · ')}
              </p>
            )}
          </div>
        </div>
      </div>
      </div>
    </article>
  );
}
