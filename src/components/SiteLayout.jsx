import { useState, useRef, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { usePortfolioData, useLanguage, setLanguage, useDarkMode } from '../store';
import CommandPalette from './CommandPalette';

const NAV_I18N = {
  en: {
    home: 'Home',
    work: 'Projects',
    exp: 'Experience',
    stack: 'Tech Stack',
    edu: 'Education',
    contact: 'Contact',
    gallery: 'Gallery',
    writing: 'Blog',
    cv: 'CV',
    top: 'Top ↑',
    quickJump: 'Quick jump',
  },
  id: {
    home: 'Beranda',
    work: 'Proyek',
    exp: 'Pengalaman',
    stack: 'Tech Stack',
    edu: 'Pendidikan',
    contact: 'Kontak',
    gallery: 'Galeri',
    writing: 'Blog',
    cv: 'CV',
    top: 'Ke atas ↑',
    quickJump: 'Navigasi cepat',
  },
  zh: {
    home: '首页',
    work: '项目',
    exp: '经历',
    stack: '技术栈',
    edu: '教育',
    contact: '联系',
    gallery: '画廊',
    writing: '博客',
    cv: '简历',
    top: '顶部 ↑',
    quickJump: '快捷命令',
  },
  ja: {
    home: 'ホーム',
    work: 'プロジェクト',
    exp: '経歴',
    stack: '技術スタック',
    edu: '学歴',
    contact: '連絡先',
    gallery: 'ギャラリー',
    writing: 'ブログ',
    cv: '履歴書',
    top: 'トップ ↑',
    quickJump: 'クイック移動',
  },
  ko: {
    home: '홈',
    work: '프로젝트',
    exp: '경력',
    stack: '기술 스택',
    edu: '학력',
    contact: '연락처',
    gallery: '갤러리',
    writing: '블로그',
    cv: '이력서',
    top: '위로 ↑',
    quickJump: '빠른 이동',
  },
};

const LANG_OPTIONS = [
  { code: 'en', label: 'English', short: 'EN' },
  { code: 'id', label: 'Indonesia', short: 'ID' },
  { code: 'zh', label: '中文', short: 'ZH' },
  { code: 'ja', label: '日本語', short: 'JA' },
  { code: 'ko', label: '한국어', short: 'KO' },
];

function DarkModeToggle({ toggleDark, dark }) {
  return (
    <button
      type="button"
      onClick={toggleDark}
      className="p-1.5 rounded-md text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-200/50 dark:hover:bg-zinc-800/60 transition-colors cursor-pointer bg-transparent border-0"
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      {dark ? (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="5" />
          <line x1="12" y1="1" x2="12" y2="3" />
          <line x1="12" y1="21" x2="12" y2="23" />
          <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
          <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
          <line x1="1" y1="12" x2="3" y2="12" />
          <line x1="21" y1="12" x2="23" y2="12" />
          <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
          <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
        </svg>
      ) : (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
        </svg>
      )}
    </button>
  );
}

function LanguageDropdown({ lang }) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setOpen(false);
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const current = LANG_OPTIONS.find((o) => o.code === lang) || LANG_OPTIONS[0];

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label="Select language"
        className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-mono text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-200/50 dark:hover:bg-zinc-800/60 transition-colors cursor-pointer bg-transparent border-0"
      >
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="10" />
          <line x1="2" y1="12" x2="22" y2="12" />
          <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
        </svg>
        <span>{current.short}</span>
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={`transition-transform duration-150 ${open ? 'rotate-180' : ''}`} aria-hidden="true">
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      {open && (
        <div
          role="listbox"
          aria-label="Languages"
          className="absolute right-0 mt-1.5 w-36 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-[var(--surface)] shadow-lg shadow-zinc-200/40 dark:shadow-black/50 p-1 z-50"
        >
          {LANG_OPTIONS.map((opt) => (
            <button
              key={opt.code}
              type="button"
              role="option"
              aria-selected={lang === opt.code}
              onClick={() => {
                setLanguage(opt.code);
                setOpen(false);
              }}
              className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs font-mono transition-colors cursor-pointer border-0 ${
                lang === opt.code
                  ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-medium'
                  : 'bg-transparent text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800'
              }`}
            >
              <span>{opt.label}</span>
              <span className="text-[10px] opacity-70">{opt.short}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function FooterClock({ timezone }) {
  const [time, setTime] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 15000);
    return () => clearInterval(timer);
  }, []);

  try {
    const str = new Intl.DateTimeFormat('en-GB', {
      timeZone: timezone || 'Asia/Jakarta',
      hour: '2-digit',
      minute: '2-digit',
    }).format(time);
    return <span className="tabular-nums">Yogyakarta · {str} WIB</span>;
  } catch {
    return null;
  }
}

export default function SiteLayout({
  children,
  activeSection = '',
  maxWidthClass = 'max-w-[1120px]',
}) {
  const data = usePortfolioData();
  const lang = useLanguage();
  const [dark, toggleDark] = useDarkMode();
  const [cmdOpen, setCmdOpen] = useState(false);
  const { pathname } = useLocation();
  const isHome = pathname === '/';
  const nav = NAV_I18N[lang] || NAV_I18N.en;
  const quickJumpShortcut =
    typeof navigator !== 'undefined' &&
    /Mac|iPhone|iPad|iPod/i.test(navigator.userAgentData?.platform || navigator.platform)
      ? '⌘K'
      : 'Ctrl+K';

  // Global Ctrl+K / Cmd+K shortcut
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Global scroll progress bar
  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const progress = document.getElementById('scroll-progress');
          if (progress) {
            const scrollTop = window.scrollY;
            const docHeight = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
            progress.style.transform = `scaleX(${Math.min(scrollTop / docHeight, 1)})`;
          }
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [pathname]);

  const homeAnchors = [
    { id: 'proj', label: nav.work },
    { id: 'exp', label: nav.exp },
    { id: 'stack', label: nav.stack },
    { id: 'edu', label: nav.edu },
    { id: 'contact', label: nav.contact },
  ];

  const routeLinks = [
    { to: '/', label: nav.home, active: false },
    { to: '/projects', label: nav.work, active: pathname.startsWith('/projects') },
    { to: '/gallery', label: nav.gallery, active: pathname.startsWith('/gallery') },
    { to: '/blog', label: nav.writing, active: pathname.startsWith('/blog') },
    { to: '/cv', label: nav.cv, active: pathname.startsWith('/cv') },
  ];

  const mobileSections = [
    { id: 'proj', label: nav.work },
    { id: 'exp', label: nav.exp },
    { id: 'stack', label: nav.stack },
    { id: 'edu', label: nav.edu },
    { id: 'contact', label: nav.contact },
  ];

  return (
    <div className={`min-h-screen overflow-x-clip bg-[var(--bg)] text-[var(--text)] antialiased ${isHome ? 'max-md:pb-20' : ''}`}>
      <div id="scroll-progress" aria-hidden="true" />

      <CommandPalette
        open={cmdOpen}
        onClose={() => setCmdOpen(false)}
        projects={data.projects || []}
        blogs={data.blogs || []}
        email={data.profile.email}
        dark={dark}
        toggleDark={toggleDark}
        lang={lang}
        setLanguage={setLanguage}
      />

      {/* Unified Sticky Top Bar */}
      <div className="sticky top-0 z-40 w-full bg-[var(--bg)]/88 backdrop-blur-md border-b border-zinc-200/70 dark:border-zinc-800/80">
        <header className={`${maxWidthClass} mx-auto px-5 h-13 flex items-center justify-between gap-3`}>
          {isHome ? (
            <a href="#home" className="font-serif text-base font-medium tracking-tight text-zinc-900 dark:text-zinc-100 no-underline shrink-0">
              {data.profile.name.split(' ')[0]}
            </a>
          ) : (
            <Link to="/" className="font-serif text-base font-medium tracking-tight text-zinc-900 dark:text-zinc-100 no-underline shrink-0">
              {data.profile.name.split(' ')[0]}
            </Link>
          )}

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-4 min-w-0" aria-label="Primary navigation">
            {isHome ? (
              <>
                {homeAnchors.map((item) => (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    className={`text-xs transition-colors no-underline ${
                      activeSection === item.id
                        ? 'text-zinc-900 dark:text-zinc-100 font-medium'
                        : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
                    }`}
                  >
                    {item.label}
                  </a>
                ))}
                <span className="text-zinc-300 dark:text-zinc-700 select-none" aria-hidden="true">/</span>
                <Link to="/gallery" className="text-xs text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors no-underline">
                  {nav.gallery}
                </Link>
                <Link to="/blog" className="text-xs text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors no-underline">
                  {nav.writing}
                </Link>
              </>
            ) : (
              routeLinks.map((r) => (
                <Link
                  key={r.to}
                  to={r.to}
                  className={`text-xs transition-colors no-underline ${
                    r.active
                      ? 'text-zinc-900 dark:text-zinc-100 font-medium'
                      : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
                  }`}
                >
                  {r.label}
                </Link>
              ))
            )}
          </nav>

          {/* Right Controls (Consistent across every route) */}
          <div className="flex items-center gap-1 shrink-0">
            <div className="flex md:hidden items-center gap-2.5 mr-1">
              {isHome ? (
                <>
                  <Link to="/gallery" className="text-xs text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 no-underline">
                    {nav.gallery}
                  </Link>
                  <Link to="/blog" className="text-xs text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 no-underline">
                    {nav.writing}
                  </Link>
                </>
              ) : (
                routeLinks.filter((r) => r.to !== '/').slice(0, 3).map((r) => (
                  <Link
                    key={r.to}
                    to={r.to}
                    className={`text-xs no-underline ${
                      r.active ? 'text-zinc-900 dark:text-zinc-100 font-medium' : 'text-zinc-500 dark:text-zinc-400'
                    }`}
                  >
                    {r.label}
                  </Link>
                ))
              )}
            </div>

            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              aria-label={nav.quickJump}
              title={`${nav.quickJump} (${quickJumpShortcut})`}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-mono text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-200/50 dark:hover:bg-zinc-800/60 transition-colors cursor-pointer bg-transparent border-0"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <span className="hidden sm:inline text-[11px]">{quickJumpShortcut}</span>
            </button>

            <LanguageDropdown lang={lang} />
            <DarkModeToggle toggleDark={toggleDark} dark={dark} />
          </div>
        </header>
      </div>

      {/* Mobile Bottom Anchor Bar on Home */}
      {isHome && (
        <nav
          className="fixed md:hidden bottom-3 left-1/2 -translate-x-1/2 w-[calc(100%-24px)] max-w-[390px] z-40 flex items-center justify-between gap-1 p-1.5 rounded-xl border border-zinc-200/90 dark:border-zinc-800 bg-[var(--surface)]/95 backdrop-blur-md shadow-lg shadow-zinc-300/20 dark:shadow-black/40"
          aria-label="Mobile section navigation"
        >
          {mobileSections.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              aria-label={`Go to ${s.label}`}
              aria-current={activeSection === s.id ? 'location' : undefined}
              className={`flex-1 min-w-0 flex items-center justify-center py-2 px-1 rounded-lg text-[10px] font-mono transition-colors no-underline ${
                activeSection === s.id
                  ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-medium'
                  : 'text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800'
              }`}
            >
              <span className="truncate max-w-full leading-tight">{s.label}</span>
            </a>
          ))}
        </nav>
      )}

      {/* Page Body */}
      <main className={`animate-page-enter ${maxWidthClass} mx-auto px-5`}>
        {children}

        {/* Unified Site Footer */}
        <footer className="mt-20 pt-8 pb-16 border-t border-zinc-200/70 dark:border-zinc-800/80">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-zinc-500 dark:text-zinc-400">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-3 gap-y-1">
              <span>© {new Date().getFullYear()} {data.profile.name}</span>
              <span className="text-zinc-300 dark:text-zinc-700">·</span>
              <FooterClock timezone={data.profile.timezone} />
            </div>
            <div className="flex items-center gap-5 flex-wrap justify-center">
              <Link to="/projects" className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors no-underline">{nav.work}</Link>
              <Link to="/gallery" className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors no-underline">{nav.gallery}</Link>
              <Link to="/blog" className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors no-underline">{nav.writing}</Link>
              <Link to="/cv" className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors no-underline">{nav.cv}</Link>
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="text-xs font-mono text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors cursor-pointer bg-transparent border-0 p-0"
              >
                {nav.top}
              </button>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}
