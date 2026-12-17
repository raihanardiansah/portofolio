import { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { getLoc } from '../store';

const CMD_I18N = {
  en: {
    placeholder: 'Search pages, projects, or actions...',
    empty: 'No matching results.',
    footerHint: '↑↓ navigate · ↵ open',
    groups: {
      pages: 'Pages',
      sections: 'On Home',
      projects: 'Projects',
      writing: 'Blog',
      prefs: 'Actions',
      lang: 'Language',
    },
    home: 'Home',
    allProjects: 'Projects',
    gallery: 'Gallery',
    writing: 'Blog',
    cv: 'CV',
    secWork: 'Selected Projects',
    secExp: 'Experience',
    secStack: 'Tech Stack',
    secEdu: 'Education',
    secCerts: 'Certificates & Honors',
    secBlog: 'Blog',
    secContact: 'Contact',
    lightMode: 'Switch to Light Mode',
    darkMode: 'Switch to Dark Mode',
    themeHint: 'Theme',
    copyEmail: 'Copy Email',
    copyHint: 'Copy',
    switchLang: 'Language',
  },
  id: {
    placeholder: 'Cari halaman, proyek, atau pengaturan...',
    empty: 'Tidak ada hasil yang cocok.',
    footerHint: '↑↓ pilih · ↵ buka',
    groups: {
      pages: 'Halaman',
      sections: 'Bagian Beranda',
      projects: 'Proyek',
      writing: 'Blog',
      prefs: 'Tindakan',
      lang: 'Bahasa',
    },
    home: 'Beranda',
    allProjects: 'Proyek',
    gallery: 'Galeri',
    writing: 'Blog',
    cv: 'CV',
    secWork: 'Proyek Terpilih',
    secExp: 'Pengalaman',
    secStack: 'Tech Stack',
    secEdu: 'Pendidikan',
    secCerts: 'Sertifikat & Penghargaan',
    secBlog: 'Blog',
    secContact: 'Kontak',
    lightMode: 'Ganti ke Mode Terang',
    darkMode: 'Ganti ke Mode Gelap',
    themeHint: 'Tema',
    copyEmail: 'Salin Email',
    copyHint: 'Salin',
    switchLang: 'Bahasa',
  },
  zh: {
    placeholder: '搜索页面、项目或设置...',
    empty: '未找到匹配结果。',
    footerHint: '↑↓ 选择 · ↵ 打开',
    groups: {
      pages: '页面',
      sections: '首页分区',
      projects: '项目',
      writing: '博客',
      prefs: '操作',
      lang: '语言',
    },
    home: '首页',
    allProjects: '项目',
    gallery: '画廊',
    writing: '博客',
    cv: '简历',
    secWork: '精选项目',
    secExp: '经历',
    secStack: '技术栈',
    secEdu: '教育',
    secCerts: '证书与荣誉',
    secBlog: '博客',
    secContact: '联系',
    lightMode: '切换至浅色模式',
    darkMode: '切换至深色模式',
    themeHint: '主题',
    copyEmail: '复制邮箱',
    copyHint: '复制',
    switchLang: '语言',
  },
  ja: {
    placeholder: 'ページ、プロジェクト、設定を検索...',
    empty: '一致する結果がありません。',
    footerHint: '↑↓ 移動 · ↵ 開く',
    groups: {
      pages: 'ページ',
      sections: 'ホーム内セクション',
      projects: 'プロジェクト',
      writing: 'ブログ',
      prefs: 'アクション',
      lang: '言語',
    },
    home: 'ホーム',
    allProjects: 'プロジェクト',
    gallery: 'ギャラリー',
    writing: 'ブログ',
    cv: '履歴書',
    secWork: '主なプロジェクト',
    secExp: '経歴',
    secStack: '技術スタック',
    secEdu: '学歴',
    secCerts: '資格・受賞',
    secBlog: 'ブログ',
    secContact: '連絡先',
    lightMode: 'ライトモードに切り替え',
    darkMode: 'ダークモードに切り替え',
    themeHint: 'テーマ',
    copyEmail: 'メールアドレスをコピー',
    copyHint: 'コピー',
    switchLang: '言語',
  },
  ko: {
    placeholder: '페이지, 프로젝트 또는 설정 검색...',
    empty: '일치하는 결과가 없습니다.',
    footerHint: '↑↓ 이동 · ↵ 열기',
    groups: {
      pages: '페이지',
      sections: '홈 섹션',
      projects: '프로젝트',
      writing: '블로그',
      prefs: '작업',
      lang: '언어',
    },
    home: '홈',
    allProjects: '프로젝트',
    gallery: '갤러리',
    writing: '블로그',
    cv: '이력서',
    secWork: '주요 프로젝트',
    secExp: '경력',
    secStack: '기술 스택',
    secEdu: '학력',
    secCerts: '자격증 및 수상',
    secBlog: '블로그',
    secContact: '연락처',
    lightMode: '라이트 모드로 전환',
    darkMode: '다크 모드로 전환',
    themeHint: '테마',
    copyEmail: '이메일 복사',
    copyHint: '복사',
    switchLang: '언어',
  },
};

export default function CommandPalette({
  open,
  onClose,
  projects = [],
  blogs = [],
  email,
  dark,
  toggleDark,
  lang,
  setLanguage,
}) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef(null);
  const listRef = useRef(null);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const L = CMD_I18N[lang] || CMD_I18N.en;

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 15);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  const items = useMemo(() => {
    const jumpSection = (id) => {
      onClose();
      if (pathname === '/') {
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      } else {
        navigate(`/#${id}`);
      }
    };

    const go = (path) => {
      onClose();
      navigate(path);
    };

    const copyEmail = async () => {
      if (!email) return;
      try {
        await navigator.clipboard.writeText(email);
      } catch { /* ignore */ }
      onClose();
    };

    const publishedBlogs = (blogs || []).filter((b) => !b.draft);

    const base = [
      { id: 'page-home', group: L.groups.pages, label: L.home, hint: '/', action: () => go('/') },
      { id: 'page-projects', group: L.groups.pages, label: L.allProjects, hint: '/projects', action: () => go('/projects') },
      { id: 'page-gallery', group: L.groups.pages, label: L.gallery, hint: '/gallery', action: () => go('/gallery') },
      { id: 'page-blog', group: L.groups.pages, label: L.writing, hint: '/blog', action: () => go('/blog') },
      { id: 'page-cv', group: L.groups.pages, label: L.cv, hint: '/cv', action: () => go('/cv') },

      { id: 'sec-proj', group: L.groups.sections, label: L.secWork, hint: '#proj', action: () => jumpSection('proj') },
      { id: 'sec-exp', group: L.groups.sections, label: L.secExp, hint: '#exp', action: () => jumpSection('exp') },
      { id: 'sec-stack', group: L.groups.sections, label: L.secStack, hint: '#stack', action: () => jumpSection('stack') },
      { id: 'sec-edu', group: L.groups.sections, label: L.secEdu, hint: '#edu', action: () => jumpSection('edu') },
      { id: 'sec-certs', group: L.groups.sections, label: L.secCerts, hint: '#certs', action: () => jumpSection('certs') },
      { id: 'sec-blog', group: L.groups.sections, label: L.secBlog, hint: '#blog', action: () => jumpSection('blog') },
      { id: 'sec-contact', group: L.groups.sections, label: L.secContact, hint: '#contact', action: () => jumpSection('contact') },

      ...projects.slice(0, 6).map((p) => ({
        id: `proj-${p.slug}`,
        group: L.groups.projects,
        label: p.title,
        hint: (p.tags || []).slice(0, 2).join(' · '),
        action: () => go(`/projects/${p.slug}`),
      })),

      ...publishedBlogs.slice(0, 3).map((b) => ({
        id: `blog-${b.slug}`,
        group: L.groups.writing,
        label: getLoc(lang, b.title, b.title_id, b.title_zh, b.title_ja, b.title_ko) || b.title,
        hint: b.date,
        action: () => go(`/blog/${b.slug}`),
      })),

      {
        id: 'act-theme',
        group: L.groups.prefs,
        label: dark ? L.lightMode : L.darkMode,
        hint: L.themeHint,
        action: () => {
          toggleDark();
          onClose();
        },
      },
      ...(email
        ? [
            {
              id: 'act-email',
              group: L.groups.prefs,
              label: `${L.copyEmail} (${email})`,
              hint: L.copyHint,
              action: copyEmail,
            },
          ]
        : []),
      ...[
        { code: 'en', name: 'English' },
        { code: 'id', name: 'Bahasa Indonesia' },
        { code: 'zh', name: '中文' },
        { code: 'ja', name: '日本語' },
        { code: 'ko', name: '한국어' },
      ]
        .filter((l) => l.code !== lang)
        .map((l) => ({
          id: `lang-${l.code}`,
          group: L.groups.lang,
          label: `${L.switchLang}: ${l.name}`,
          hint: l.code.toUpperCase(),
          action: () => {
            setLanguage(l.code);
            onClose();
          },
        })),
    ];

    const q = query.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q) ||
        (item.hint && item.hint.toLowerCase().includes(q))
    );
  }, [projects, blogs, email, dark, toggleDark, lang, setLanguage, onClose, navigate, pathname, query, L]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  // Keep active item scrolled into view during keyboard navigation
  useEffect(() => {
    if (!open || !listRef.current) return;
    const activeEl = listRef.current.querySelector(`[data-cmd-idx="${activeIndex}"]`);
    if (activeEl) {
      activeEl.scrollIntoView({ block: 'nearest' });
    }
  }, [activeIndex, open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((i) => (items.length ? (i + 1) % items.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((i) => (items.length ? (i - 1 + items.length) % items.length : 0));
      } else if (e.key === 'Enter' && items[activeIndex]) {
        e.preventDefault();
        items[activeIndex].action();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, items, activeIndex, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      onClick={onClose}
      className="fixed inset-0 z-[100] bg-black/45 backdrop-blur-xs flex items-start justify-center pt-[12vh] px-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[500px] rounded-lg border border-zinc-200 dark:border-zinc-800 bg-[var(--surface)] shadow-2xl overflow-hidden"
      >
        <div className="flex items-center gap-3 px-4 py-3 border-b border-zinc-200/80 dark:border-zinc-800">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className="text-zinc-400 shrink-0" aria-hidden="true">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={L.placeholder}
            className="w-full bg-transparent border-0 outline-none focus:outline-none focus:ring-0 shadow-none text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 font-sans"
          />
          <button
            type="button"
            onClick={onClose}
            className="px-1.5 py-0.5 text-[10px] font-mono rounded border border-zinc-200 dark:border-zinc-700 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 bg-transparent cursor-pointer shrink-0"
          >
            ESC
          </button>
        </div>

        <div ref={listRef} className="max-h-[330px] overflow-y-auto p-1.5">
          {items.length === 0 ? (
            <div className="py-10 text-center text-xs font-mono text-zinc-500">
              {L.empty}
            </div>
          ) : (
            items.map((item, idx) => {
              const showGroup = idx === 0 || items[idx - 1].group !== item.group;
              const active = idx === activeIndex;
              return (
                <div key={item.id}>
                  {showGroup && (
                    <div className="px-2.5 pt-2.5 pb-1 text-[10px] font-mono uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                      {item.group}
                    </div>
                  )}
                  <button
                    type="button"
                    data-cmd-idx={idx}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={item.action}
                    className={`w-full flex items-center justify-between gap-3 px-3 py-2 rounded-md text-left text-xs transition-colors cursor-pointer border-0 ${
                      active
                        ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900'
                        : 'bg-transparent text-zinc-700 dark:text-zinc-300'
                    }`}
                  >
                    <span className="font-medium truncate">{item.label}</span>
                    {item.hint && (
                      <span
                        className={`font-mono text-[10px] shrink-0 ${
                          active ? 'text-zinc-300 dark:text-zinc-600' : 'text-zinc-400 dark:text-zinc-500'
                        }`}
                      >
                        {item.hint}
                      </span>
                    )}
                  </button>
                </div>
              );
            })
          )}
        </div>

        <div className="px-4 py-2 border-t border-zinc-200/70 dark:border-zinc-800 flex items-center justify-between text-[10px] font-mono text-zinc-400 dark:text-zinc-500">
          <span>{L.footerHint}</span>
          <span>Ctrl + K</span>
        </div>
      </div>
    </div>
  );
}
