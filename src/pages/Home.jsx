import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { usePortfolioData, useLanguage, useDarkMode, getLoc } from '../store';
import SiteLayout from '../components/SiteLayout';
import ExpCard from '../components/ExpCard';
import SplashScreen from '../components/SplashScreen';
import Globe3D from '../components/Globe3D';
import ProjectMedia from '../components/ProjectMedia';
import EditorialSection from '../components/EditorialSection';
import ParallaxFrame from '../components/ParallaxFrame';

const i18n = {
  en: {
    available: 'Available for work',
    focusLabel: 'Current Focus',
    focusYogya: 'Reset globe to Yogyakarta',
    viewCv: 'Resume / CV',
    stack: 'Tech Stack',
    experience: 'Experience',
    education: 'Education',
    certificates: 'Certificates & Honors',
    awardBadge: 'Honor',
    writing: 'Blog',
    allWriting: 'All posts',
    contact: 'Contact',
    learning: 'Exploring',
    viewDetail: 'Case study',
    hideDetail: 'Collapse',
    selectedWork: 'Selected Projects',
    of: 'of',
    seeAllProj: 'All projects',
    build: 'Open to software engineering roles, freelance web/mobile builds, and applied ML research collaboration.',
    catNames: {
      'Frontend': 'Frontend',
      'Mobile': 'Mobile',
      'Backend & Database': 'Backend & Data',
      'Data Science & AI': 'Data & ML',
      'Tools & Workflow': 'Tools',
    },
  },
  id: {
    available: 'Tersedia untuk kerja & kolaborasi',
    focusLabel: 'Fokus Saat Ini',
    focusYogya: 'Arahkan ke Yogyakarta',
    viewCv: 'Lihat CV',
    stack: 'Tech Stack',
    experience: 'Pengalaman',
    education: 'Pendidikan',
    certificates: 'Sertifikat & Penghargaan',
    awardBadge: 'Penghargaan',
    writing: 'Blog',
    allWriting: 'Semua artikel',
    contact: 'Kontak',
    learning: 'Eksplorasi',
    viewDetail: 'Lihat detail',
    hideDetail: 'Tutup',
    selectedWork: 'Proyek Terpilih',
    of: 'dari',
    seeAllProj: 'Semua proyek',
    build: 'Terbuka untuk posisi software engineering, pengerjaan aplikasi web/mobile freelance, maupun kolaborasi riset machine learning terapan.',
    catNames: {
      'Frontend': 'Frontend',
      'Mobile': 'Mobile',
      'Backend & Database': 'Backend & Data',
      'Data Science & AI': 'Data & ML',
      'Tools & Workflow': 'Tools',
    },
  },
  zh: {
    available: '可接受工作与合作',
    focusLabel: '当前重点',
    focusYogya: '定位日惹',
    viewCv: '简历 / CV',
    stack: '技术栈',
    experience: '经历',
    education: '教育',
    certificates: '证书与荣誉',
    awardBadge: '奖项',
    writing: '博客',
    allWriting: '全部文章',
    contact: '联系',
    learning: '探索中',
    viewDetail: '查看详情',
    hideDetail: '收起',
    selectedWork: '精选项目',
    of: '/',
    seeAllProj: '全部项目',
    build: '欢迎软件工程岗位、Web/移动端自由职业项目或应用机器学习研究合作。',
    catNames: {
      'Frontend': '前端',
      'Mobile': '移动端',
      'Backend & Database': '后端与数据库',
      'Data Science & AI': '数据与 ML',
      'Tools & Workflow': '开发工具',
    },
  },
  ja: {
    available: '仕事・共同研究の相談可能',
    focusLabel: '現在の注力事項',
    focusYogya: 'ジョグジャカルタへ移動',
    viewCv: '履歴書 / CV',
    stack: '技術スタック',
    experience: '経歴',
    education: '学歴',
    certificates: '資格・受賞',
    awardBadge: '受賞',
    writing: 'ブログ',
    allWriting: 'すべての記事',
    contact: '連絡先',
    learning: '学習中',
    viewDetail: '詳細を見る',
    hideDetail: '閉じる',
    selectedWork: '主なプロジェクト',
    of: '/',
    seeAllProj: 'すべてのプロジェクト',
    build: 'ソフトウェアエンジニア職、Web・モバイル開発の業務委託、応用機械学習の共同研究を受け付けています。',
    catNames: {
      'Frontend': 'フロントエンド',
      'Mobile': 'モバイル',
      'Backend & Database': 'バックエンド・DB',
      'Data Science & AI': 'データ・ML',
      'Tools & Workflow': 'ツール',
    },
  },
  ko: {
    available: '업무 및 협업 가능',
    focusLabel: '현재 집중 분야',
    focusYogya: '욕야카르타로 이동',
    viewCv: '이력서 / CV',
    stack: '기술 스택',
    experience: '경력',
    education: '학력',
    certificates: '자격증 및 수상',
    awardBadge: '수상',
    writing: '블로그',
    allWriting: '전체 글 보기',
    contact: '연락처',
    learning: '탐구 중',
    viewDetail: '자세히 보기',
    hideDetail: '접기',
    selectedWork: '주요 프로젝트',
    of: '/',
    seeAllProj: '전체 프로젝트',
    build: '소프트웨어 엔지니어링 포지션, 웹·모바일 프리랜서 프로젝트 및 응용 머신러닝 연구 협업을 환영합니다.',
    catNames: {
      'Frontend': '프론트엔드',
      'Mobile': '모바일',
      'Backend & Database': '백엔드 및 DB',
      'Data Science & AI': '데이터 및 ML',
      'Tools & Workflow': '도구',
    },
  },
};

function CopyIcon({ copied }) {
  const props = { width: 14, height: 14, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };
  if (copied) return <svg {...props}><polyline points="20 6 9 17 4 12" /></svg>;
  return <svg {...props}><rect x="9" y="9" width="13" height="13" rx="2" ry="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></svg>;
}

function StackIcon({ slug, dark, size = 14 }) {
  const [failed, setFailed] = useState(false);
  const color = dark ? 'd4d4d8' : '3f3f46';
  if (failed) return null;
  return (
    <img
      src={`https://cdn.simpleicons.org/${slug}/${color}`}
      alt=""
      aria-hidden="true"
      width={size}
      height={size}
      style={{ width: size, height: size }}
      className="object-contain shrink-0 opacity-80"
      onError={() => setFailed(true)}
    />
  );
}

function CompactClock({ timezone }) {
  const [time, setTime] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  try {
    const str =
      new Intl.DateTimeFormat('en-GB', {
        timeZone: timezone || 'Asia/Jakarta',
        hour: '2-digit',
        minute: '2-digit',
      }).format(time) + ' WIB';
    return <span className="tabular-nums">{str}</span>;
  } catch {
    return null;
  }
}

const CERT_LIMIT = 4;
function CertList({ certs, lang, awardLabel }) {
  const [showAll, setShowAll] = useState(false);
  const visible = showAll ? certs : certs.slice(0, CERT_LIMIT);
  const hasMore = certs.length > CERT_LIMIT;

  const isAwardItem = (cert) => {
    const raw = `${cert.title || ''} ${cert.title_id || ''}`.toLowerCase();
    return /juara|winner|award|champion|1st|2nd|3rd|finalist/.test(raw);
  };

  return (
    <div>
      <div className="divide-y divide-zinc-200/70 dark:divide-zinc-800/80 border-b border-zinc-200/70 dark:border-zinc-800/80">
        {visible.map((cert, i) => {
          const isAward = isAwardItem(cert);
          const title = getLoc(lang, cert.title, cert.title_id, cert.title_zh, cert.title_ja, cert.title_ko) || cert.title;
          const issuer = getLoc(lang, cert.issuer, cert.issuer_id, cert.issuer_zh, cert.issuer_ja, cert.issuer_ko) || cert.issuer;
          return (
            <div
              key={i}
              className="py-3 px-2.5 -mx-2.5 rounded-md flex items-baseline justify-between gap-4 hover:bg-zinc-100/70 dark:hover:bg-zinc-900/60 transition-colors duration-150 reveal-item"
              style={{ '--d': `${Math.min(i * 28, 140)}ms` }}
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                    {title}
                  </span>
                  {isAward && (
                    <span className="px-1.5 py-0.5 rounded-xs text-[11px] font-mono border border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300">
                      {awardLabel}
                    </span>
                  )}
                </div>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                  {issuer}
                </p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                {cert.date && (
                  <span className="text-xs font-mono tabular-nums text-zinc-400 dark:text-zinc-500">
                    {cert.date}
                  </span>
                )}
                {cert.credentialUrl && (
                  <a
                    href={cert.credentialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group/link inline-flex text-xs font-mono text-zinc-600 dark:text-zinc-300 hover:text-black dark:hover:text-white transition-colors no-underline"
                    aria-label={`Verify ${title}`}
                  >
                    <span className="inline-block transition-transform duration-150 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5">↗</span>
                  </a>
                )}
              </div>
            </div>
          );
        })}
      </div>
      {hasMore && (
        <button
          type="button"
          onClick={() => setShowAll((v) => !v)}
          className="mt-3 text-xs font-mono text-zinc-500 dark:text-zinc-400 hover:text-black dark:hover:text-white transition-colors bg-transparent border-0 cursor-pointer p-0"
        >
          {showAll
            ? getLoc(lang, 'Show less ↑', 'Lebih sedikit ↑', '收起 ↑', '閉じる ↑', '접기 ↑')
            : getLoc(lang, `Show all (${certs.length}) →`, `Tampilkan semua (${certs.length}) →`, `全部 (${certs.length}) →`, `すべて (${certs.length}) →`, `전체 (${certs.length}) →`)}
        </button>
      )}
    </div>
  );
}

function LeadProjectCard({ project, lang, t }) {
  const overview =
    getLoc(lang, project.overview, project.overview_id, project.overview_zh, project.overview_ja, project.overview_ko) ||
    getLoc(lang, project.desc, project.desc_id, project.desc_zh, project.desc_ja, project.desc_ko) ||
    '';
  const cleanOverview = overview.replace(/<[^>]+>/g, '');

  return (
    <article className="group grid grid-cols-1 md:grid-cols-[1.18fr_1fr] gap-6 pb-8 border-b border-zinc-200/80 dark:border-zinc-800/80 items-center reveal-item" style={{ '--d': '0ms' }}>
      <Link
        to={`/projects/${project.slug}`}
        className="block rounded-lg overflow-hidden border border-zinc-200/80 dark:border-zinc-800 no-underline"
      >
        <ParallaxFrame range={10}>
          <ProjectMedia project={project} aspectClass="aspect-[16/10]" />
        </ParallaxFrame>
      </Link>

      <div className="flex flex-col justify-between">
        <div>
          <p className="text-[11px] font-mono text-zinc-400 dark:text-zinc-500 mb-1.5">
            {getLoc(lang, project.role, project.role_id, project.role_zh, project.role_ja, project.role_ko)}
          </p>
          <Link to={`/projects/${project.slug}`} className="no-underline text-inherit">
            <h3 className="font-serif text-xl sm:text-2xl font-normal tracking-tight text-zinc-900 dark:text-zinc-100 mb-2.5 group-hover:underline underline-offset-4">
              {project.title}
            </h3>
          </Link>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed mb-4">
            {cleanOverview}
          </p>
          <p className="text-xs font-mono text-zinc-400 dark:text-zinc-500 mb-4">
            {(project.tags || []).join(' · ')}
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs font-mono">
          <Link
            to={`/projects/${project.slug}`}
            className="group/cta inline-flex items-center gap-1 text-zinc-900 dark:text-zinc-100 hover:underline underline-offset-4 no-underline font-medium"
          >
            <span>{t.viewDetail}</span>
            <span className="inline-block transition-transform duration-150 group-hover/cta:translate-x-0.5">→</span>
          </Link>
          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group/cta inline-flex items-center gap-1 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors no-underline"
            >
              <span>Source</span>
              <span className="inline-block transition-transform duration-150 group-hover/cta:translate-x-0.5 group-hover/cta:-translate-y-0.5">↗</span>
            </a>
          )}
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group/cta inline-flex items-center gap-1 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors no-underline"
            >
              <span>{project.liveLabel || 'Live'}</span>
              <span className="inline-block transition-transform duration-150 group-hover/cta:translate-x-0.5 group-hover/cta:-translate-y-0.5">↗</span>
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

function GridProjectCard({ project, lang, index = 0 }) {
  return (
    <Link
      to={`/projects/${project.slug}`}
      className="group flex flex-col no-underline text-inherit reveal-item"
      style={{ '--d': `${Math.min(index * 45 + 45, 190)}ms` }}
    >
      <div className="rounded-lg overflow-hidden border border-zinc-200/80 dark:border-zinc-800 mb-3 transition-colors duration-200 group-hover:border-zinc-400 dark:group-hover:border-zinc-600">
        <ParallaxFrame range={8}>
          <ProjectMedia project={project} aspectClass="aspect-[16/10]" />
        </ParallaxFrame>
      </div>

      <div className="flex items-baseline justify-between gap-2 mb-1">
        <h3 className="font-serif text-lg font-normal text-zinc-900 dark:text-zinc-100 group-hover:underline underline-offset-4">
          {project.title}
        </h3>
        <span className="inline-block text-xs font-mono text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-zinc-100 transition-[color,transform] duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 shrink-0">
          ↗
        </span>
      </div>

      <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed line-clamp-2 mb-2">
        {getLoc(lang, project.desc, project.desc_id, project.desc_zh, project.desc_ja, project.desc_ko)}
      </p>

      <p className="text-[11px] font-mono text-zinc-400 dark:text-zinc-500 mt-auto">
        {(project.tags || []).slice(0, 4).join(' · ')}
      </p>
    </Link>
  );
}

let hasShownSplash = false;

export default function Home() {
  const data = usePortfolioData();
  const lang = useLanguage();
  const [dark] = useDarkMode();
  const t = i18n[lang] || i18n.en;
  const currentFocus = getLoc(
    lang,
    data.profile.currentFocus,
    data.profile.currentFocus_id,
    data.profile.currentFocus_zh,
    data.profile.currentFocus_ja,
    data.profile.currentFocus_ko
  );

  const [splashDone, setSplashDone] = useState(() => {
    if (hasShownSplash) return true;
    try {
      return sessionStorage.getItem('portfolio_splash_seen') === '1';
    } catch {
      return false;
    }
  });

  const finishSplash = () => {
    hasShownSplash = true;
    try {
      sessionStorage.setItem('portfolio_splash_seen', '1');
    } catch { /* ignore */ }
    setSplashDone(true);
  };

  const [activeSection, setActiveSection] = useState('home');
  const [avatarFlipped, setAvatarFlipped] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const location = useLocation();

  useEffect(() => {
    if (location.hash) {
      const el = document.querySelector(location.hash);
      if (el) setTimeout(() => el.scrollIntoView({ behavior: 'smooth' }), 80);
    }
  }, [location.hash]);

  useEffect(() => {
    if (data.profile.name) {
      document.title = `${data.profile.name} | Software & Web Developer`;
      let metaDesc = document.querySelector('meta[name="description"]');
      if (!metaDesc) {
        metaDesc = document.createElement('meta');
        metaDesc.name = 'description';
        document.head.appendChild(metaDesc);
      }
      const bioArr = getLoc(lang, data.profile.bio, data.profile.bio_id, data.profile.bio_zh, data.profile.bio_ja, data.profile.bio_ko);
      if (Array.isArray(bioArr) && bioArr[0]) {
        metaDesc.setAttribute('content', bioArr[0]);
      }
    }
  }, [data.profile.name, data.profile.bio, data.profile.bio_id, lang]);

  // Scroll Spy
  useEffect(() => {
    if (!splashDone) return;
    const ids = ['home', 'proj', 'exp', 'stack', 'edu', 'contact'];

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: '-25% 0px -65% 0px', threshold: 0 }
    );

    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [splashDone]);

  const copyToClipboard = async (text, id) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const area = document.createElement('textarea');
        area.value = text;
        area.setAttribute('readonly', '');
        area.style.cssText = 'position:fixed;opacity:0;';
        document.body.appendChild(area);
        area.select();
        document.execCommand('copy');
        area.remove();
      }
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      setCopiedId(null);
    }
  };

  if (!splashDone) return <SplashScreen onDone={finishSplash} greetingsData={data.greetings} />;

  const featuredProjects = (data.projects || []).filter((p) => p.featured);
  const displayProjects = (featuredProjects.length > 0 ? featuredProjects : data.projects || []).slice(0, 5);
  const leadProject = displayProjects[0];
  const gridProjects = displayProjects.slice(1, 5);

  const publishedBlogs = (data.blogs || [])
    .filter((b) => !b.draft)
    .sort((a, b) => new Date(b.date) - new Date(a.date));
  const recentWriting = publishedBlogs.slice(0, 3);

  const contactItems = [
    { id: 'email', label: data.profile.email, href: `mailto:${data.profile.email}`, copyText: data.profile.email },
    ...(data.profile.whatsapp
      ? [{
          id: 'whatsapp',
          label: data.profile.whatsapp,
          href: `https://wa.me/${(data.profile.whatsapp || '').replace(/[^0-9]/g, '')}`,
          copyText: data.profile.whatsapp,
        }]
      : []),
    { id: 'github', label: `github.com/${data.profile.github}`, href: `https://github.com/${data.profile.github}`, copyText: `https://github.com/${data.profile.github}` },
    { id: 'linkedin', label: `linkedin.com/in/${data.profile.linkedin}`, href: `https://linkedin.com/in/${data.profile.linkedin}`, copyText: `https://linkedin.com/in/${data.profile.linkedin}` },
  ];

  const dateLocale =
    lang === 'zh' ? 'zh-CN' : lang === 'ja' ? 'ja-JP' : lang === 'ko' ? 'ko-KR' : lang === 'id' ? 'id-ID' : 'en-GB';

  return (
    <SiteLayout activeSection={activeSection}>
      {/* 1. Full-Height Editorial Intro (Desktop) + Monochrome 3D Globe */}
      <section id="home" className="pt-12 pb-16 md:py-10 md:min-h-[calc(100svh-52px)] flex flex-col justify-between scroll-mt-20">
        <div className="hidden md:block h-4" aria-hidden="true" />

        <div className="grid grid-cols-1 md:grid-cols-[1fr_296px] gap-8 md:gap-14 items-center my-auto">
          <div className="relative z-10 max-w-[660px]">
            <div className="flex items-center gap-4 mb-5 hero-in" style={{ animationDelay: '0ms' }}>
              <button
                type="button"
                onClick={() => setAvatarFlipped((f) => !f)}
                title={avatarFlipped ? 'Show photo' : 'Flip avatar'}
                aria-label="Toggle avatar"
                style={{ perspective: '600px' }}
                className="w-16 h-16 shrink-0 relative bg-transparent border-0 p-0 cursor-pointer rounded-full group"
              >
                <div
                  style={{
                    width: '100%',
                    height: '100%',
                    position: 'relative',
                    transformStyle: 'preserve-3d',
                    transition: 'transform 0.45s cubic-bezier(0.4,0.2,0.2,1)',
                    transform: avatarFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
                  }}
                >
                  <img
                    src={`https://github.com/${data.profile.github}.png?size=240`}
                    alt={data.profile.name}
                    width="64"
                    height="64"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = '/avatar-fallback.svg';
                    }}
                    style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
                    className="absolute inset-0 w-full h-full rounded-full object-cover border border-zinc-300 dark:border-zinc-700 grayscale-[65%] contrast-[1.04] group-hover:grayscale-0 transition-[filter] duration-300"
                  />
                  <img
                    src={`https://api.dicebear.com/9.x/pixel-art/svg?seed=${encodeURIComponent(data.profile.name)}&size=128&backgroundColor=e4e4e7`}
                    alt="Pixel art avatar"
                    width="64"
                    height="64"
                    style={{
                      backfaceVisibility: 'hidden',
                      WebkitBackfaceVisibility: 'hidden',
                      transform: 'rotateY(180deg)',
                    }}
                    className="absolute inset-0 w-full h-full rounded-full object-cover border border-zinc-300 dark:border-zinc-700"
                  />
                </div>
              </button>

              <div>
                <h1 className="font-serif text-3xl sm:text-[42px] font-normal tracking-[-0.02em] text-zinc-900 dark:text-zinc-100 leading-[1.12]">
                  {data.profile.name}
                </h1>
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-zinc-500 dark:text-zinc-400 mt-1">
                  {data.profile.availableForWork && (
                    <>
                      <span className="text-zinc-700 dark:text-zinc-300">
                        {t.available}
                      </span>
                      <span>·</span>
                    </>
                  )}
                  <span>{data.profile.location}</span>
                </div>
              </div>
            </div>

            {/* Bio prose */}
            <p className="text-sm sm:text-[15px] text-zinc-700 dark:text-zinc-300 leading-7 mb-5 hero-in" style={{ animationDelay: '50ms' }}>
              {(getLoc(lang, data.profile.bio, data.profile.bio_id, data.profile.bio_zh, data.profile.bio_ja, data.profile.bio_ko) || []).join(' ')}
            </p>

            {currentFocus && (
              <div className="pl-3.5 border-l border-zinc-300 dark:border-zinc-700 mb-6 hero-in" style={{ animationDelay: '90ms' }}>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-900 dark:text-zinc-200 font-medium mr-2">
                    {t.focusLabel}:
                  </span>
                  {currentFocus}
                </p>
              </div>
            )}

            {/* Primary Links */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-mono hero-in" style={{ animationDelay: '130ms' }}>
              <Link
                to="/cv"
                className="group inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-medium hover:bg-zinc-700 dark:hover:bg-zinc-300 transition-colors no-underline"
              >
                <span>{t.viewCv}</span>
                <span className="inline-block transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">↗</span>
              </Link>
              <a
                href={`https://github.com/${data.profile.github}`}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-1 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors no-underline"
              >
                <span>GitHub</span>
                <span className="inline-block transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">↗</span>
              </a>
              <a
                href={`https://linkedin.com/in/${data.profile.linkedin}`}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-1 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors no-underline"
              >
                <span>LinkedIn</span>
                <span className="inline-block transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">↗</span>
              </a>
              {data.profile.email && (
                <a
                  href={`mailto:${data.profile.email}`}
                  className="text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors no-underline"
                >
                  Email
                </a>
              )}
            </div>
          </div>

          {/* 3D Globe pinned at Yogyakarta */}
          <div className="flex flex-col items-center justify-center max-md:pt-2 hero-in" style={{ animationDelay: '110ms' }}>
            <Globe3D
              dark={dark}
              labelFocus={t.focusYogya}
              sublabel={<CompactClock timezone={data.profile.timezone} />}
            />
          </div>
        </div>

        {/* Subtle bottom scroll cue on desktop */}
        <div className="hidden md:flex items-center justify-between pt-8 relative z-10">
          <a
            href="#proj"
            className="group inline-flex items-center gap-1.5 text-xs font-mono text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors no-underline"
          >
            <span>{t.selectedWork}</span>
            <span className="inline-block transition-transform duration-200 group-hover:translate-y-0.5">↓</span>
          </a>
        </div>
      </section>

      {/* Main Content Flow — 2-Column Editorial Swiss Grid */}
      <div className="relative z-10 space-y-16 md:space-y-20">
        {/* 2. Selected Work */}
        <EditorialSection
          id="proj"
          label={t.selectedWork}
          meta={
            <span className="text-xs font-mono tabular-nums text-zinc-400 dark:text-zinc-500">
              {displayProjects.length} {t.of} {(data.projects || []).length}
            </span>
          }
        >
          <div className="space-y-8">
            {leadProject && <LeadProjectCard project={leadProject} lang={lang} t={t} />}

            {gridProjects.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-9">
                {gridProjects.map((p, idx) => (
                  <GridProjectCard key={p.slug} project={p} lang={lang} index={idx} />
                ))}
              </div>
            )}
          </div>

          <div className="mt-8 pt-4 border-t border-zinc-200/60 dark:border-zinc-800/70 flex justify-end reveal-item" style={{ '--d': '160ms' }}>
            <Link
              to="/projects"
              className="group inline-flex items-center gap-1 text-xs font-mono text-zinc-700 dark:text-zinc-300 hover:text-black dark:hover:text-white hover:underline underline-offset-4 transition-colors no-underline"
            >
              <span>{t.seeAllProj} ({(data.projects || []).length})</span>
              <span className="inline-block transition-transform duration-150 group-hover:translate-x-0.5">→</span>
            </Link>
          </div>
        </EditorialSection>

        {/* 3. Experience */}
        <EditorialSection id="exp" label={t.experience}>
          <div>
            {(data.experiences || []).map((exp, idx) => (
              <ExpCard key={`${exp.title}-${idx}`} {...exp} t={t} lang={lang} defaultOpen={idx === 0} index={idx} />
            ))}
          </div>
        </EditorialSection>

        {/* 4. Curated Stack & Tools */}
        <EditorialSection id="stack" label={t.stack}>
          <div className="divide-y divide-zinc-200/70 dark:divide-zinc-800/80 border-b border-zinc-200/70 dark:border-zinc-800/80">
            {Object.entries(data.stack || {}).map(([cat, items], idx) => (
              <div
                key={cat}
                className={`${idx === 0 ? 'pb-3.5' : 'py-3.5'} grid grid-cols-1 sm:grid-cols-[140px_1fr] gap-2 sm:gap-6 items-baseline reveal-item`}
                style={{ '--d': `${Math.min(idx * 28, 140)}ms` }}
              >
                <span className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
                  {t.catNames?.[cat] || cat}
                </span>
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                  {items.map((item) => (
                    <span
                      key={item.name}
                      className="inline-flex items-center gap-1.5 text-sm text-zinc-800 dark:text-zinc-200"
                    >
                      <StackIcon slug={item.icon} dark={dark} size={14} />
                      {item.name}
                    </span>
                  ))}
                </div>
              </div>
            ))}

            {(data.currentlyLearning || []).length > 0 && (
              <div className="py-3.5 grid grid-cols-1 sm:grid-cols-[140px_1fr] gap-2 sm:gap-6 items-baseline reveal-item" style={{ '--d': '155ms' }}>
                <span className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
                  {t.learning}
                </span>
                <p className="text-sm text-zinc-600 dark:text-zinc-400">
                  {data.currentlyLearning.join(' · ')}
                </p>
              </div>
            )}
          </div>
        </EditorialSection>

        {/* 5. Education */}
        <EditorialSection id="edu" label={t.education}>
          <div>
            {(data.educations || []).map((edu, idx) => (
              <ExpCard key={`${edu.title}-${idx}`} {...edu} t={t} lang={lang} index={idx} />
            ))}
          </div>
        </EditorialSection>

        {/* 6. Certificates & Honors */}
        {(data.certificates || []).length > 0 && (
          <EditorialSection id="certs" label={t.certificates}>
            <CertList certs={data.certificates} lang={lang} awardLabel={t.awardBadge} />
          </EditorialSection>
        )}

        {/* 7. Blog */}
        {recentWriting.length > 0 && (
          <EditorialSection
            id="blog"
            label={t.writing}
            meta={
              <span className="text-xs font-mono tabular-nums text-zinc-400 dark:text-zinc-500">
                {recentWriting.length} {t.of} {publishedBlogs.length}
              </span>
            }
          >
            <div className="divide-y divide-zinc-200/70 dark:divide-zinc-800/80 border-b border-zinc-200/70 dark:border-zinc-800/80">
              {recentWriting.map((post, idx) => {
                const postTitle = getLoc(lang, post.title, post.title_id, post.title_zh, post.title_ja, post.title_ko) || post.title;
                const postExcerpt = getLoc(lang, post.excerpt, post.excerpt_id, post.excerpt_zh, post.excerpt_ja, post.excerpt_ko);
                return (
                  <Link
                    key={post.slug}
                    to={`/blog/${post.slug}`}
                    className={`group ${idx === 0 ? 'pb-3.5 pt-2' : 'py-3.5'} px-2.5 -mx-2.5 rounded-md flex flex-col sm:flex-row sm:items-baseline justify-between gap-1.5 sm:gap-6 no-underline hover:bg-zinc-100/70 dark:hover:bg-zinc-900/60 transition-colors duration-150 reveal-item`}
                    style={{ '--d': `${Math.min(idx * 35, 120)}ms` }}
                  >
                    <div className="min-w-0 flex-1">
                      <h3 className="font-serif text-lg font-normal text-zinc-900 dark:text-zinc-100 group-hover:underline underline-offset-4 leading-snug">
                        {postTitle}
                      </h3>
                      {postExcerpt && (
                        <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-1 mt-1">
                          {postExcerpt}
                        </p>
                      )}
                    </div>
                    <time
                      dateTime={post.date}
                      className="text-xs font-mono text-zinc-400 dark:text-zinc-500 shrink-0 tabular-nums"
                    >
                      {new Date(post.date).toLocaleDateString(dateLocale, {
                        year: 'numeric',
                        month: 'short',
                      })}
                    </time>
                  </Link>
                );
              })}
            </div>

            <div className="mt-4 flex justify-end reveal-item" style={{ '--d': '120ms' }}>
              <Link
                to="/blog"
                className="group inline-flex items-center gap-1 text-xs font-mono text-zinc-700 dark:text-zinc-300 hover:text-black dark:hover:text-white hover:underline underline-offset-4 transition-colors no-underline"
              >
                <span>{t.allWriting} ({publishedBlogs.length})</span>
                <span className="inline-block transition-transform duration-150 group-hover:translate-x-0.5">→</span>
              </Link>
            </div>
          </EditorialSection>
        )}

        {/* 8. Contact */}
        <EditorialSection id="contact" label={t.contact}>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-5 max-w-[540px] leading-relaxed reveal-item" style={{ '--d': '0ms' }}>
            {t.build}
          </p>

          <div className="divide-y divide-zinc-200/70 dark:divide-zinc-800/80 border-t border-b border-zinc-200/70 dark:border-zinc-800/80">
            {contactItems.map((c, idx) => (
              <div
                key={c.id}
                className="py-3 px-2.5 -mx-2.5 rounded-md flex items-center justify-between gap-4 text-xs font-mono hover:bg-zinc-100/70 dark:hover:bg-zinc-900/60 transition-colors duration-150 reveal-item"
                style={{ '--d': `${Math.min(idx * 28 + 30, 140)}ms` }}
              >
                <span className="text-zinc-400 dark:text-zinc-500 uppercase w-24 shrink-0">
                  {c.id}
                </span>
                <a
                  href={c.href}
                  target={c.id === 'email' ? undefined : '_blank'}
                  rel={c.id === 'email' ? undefined : 'noopener noreferrer'}
                  className="min-w-0 flex-1 truncate text-zinc-800 dark:text-zinc-200 hover:underline underline-offset-4 no-underline"
                >
                  {c.label}
                </a>
                <button
                  type="button"
                  onClick={() => copyToClipboard(c.copyText, c.id)}
                  className="shrink-0 p-1 rounded text-zinc-400 dark:text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors cursor-pointer border-0 bg-transparent flex items-center justify-center"
                  aria-label={`Copy ${c.id}`}
                  title={`Copy ${c.id}`}
                >
                  <CopyIcon copied={copiedId === c.id} />
                </button>
              </div>
            ))}
          </div>
        </EditorialSection>
      </div>
    </SiteLayout>
  );
}
