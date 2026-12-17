import { useEffect, useState, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { usePortfolioData, useLanguage, getLoc } from '../store';
import { Share2 } from 'lucide-react';
import DOMPurify from 'dompurify';
import { Helmet } from 'react-helmet-async';
import SiteLayout from '../components/SiteLayout';
import { thumbOf, thumbSize, ratioOf } from '../imageMeta';

export default function ProjectDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const data = usePortfolioData();
  const lang = useLanguage();
  const [copied, setCopied] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(null);

  const project = (data.projects || []).find((item) => item.slug === slug);

  const openLightbox = (index) => setLightboxIndex(index);
  const closeLightbox = () => setLightboxIndex(null);

  const nextImage = useCallback(() => {
    setLightboxIndex((prev) =>
      prev === null || !project?.gallery ? null : (prev + 1) % project.gallery.length
    );
  }, [project]);

  const prevImage = useCallback(() => {
    setLightboxIndex((prev) =>
      prev === null || !project?.gallery
        ? null
        : (prev - 1 + project.gallery.length) % project.gallery.length
    );
  }, [project]);

  // Lock body scroll & handle keyboard navigation while lightbox is open
  useEffect(() => {
    if (lightboxIndex === null) {
      document.body.style.overflow = '';
      return;
    }
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowRight') nextImage();
      if (e.key === 'ArrowLeft') prevImage();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [lightboxIndex, nextImage, prevImage]);

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: project.title, url });
      } catch { /* user canceled */ }
    } else {
      navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  useEffect(() => {
    if (!project) {
      navigate('/projects', { replace: true });
    }
  }, [project, navigate]);

  if (!project) return null;

  const safeOverview = DOMPurify.sanitize(
    getLoc(
      lang,
      project.overview,
      project.overview_id,
      project.overview_zh,
      project.overview_ja,
      project.overview_ko
    ) || ''
  );

  const title = `${project.title} | ${data.profile.name || 'Portfolio'}`;
  const description =
    getLoc(lang, project.desc, project.desc_id, project.desc_zh, project.desc_ja, project.desc_ko) || '';
  const url = typeof window !== 'undefined' ? window.location.href : '';
  const ogImage = project.image || project.gallery?.[0] || '/og-image.svg';

  return (
    <SiteLayout>
      <Helmet>
        <title>{title}</title>
        <meta name="description" content={description} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:image" content={ogImage} />
        <meta property="og:url" content={url} />
        <meta name="twitter:title" content={title} />
        <meta name="twitter:description" content={description} />
        <meta name="twitter:image" content={ogImage} />
      </Helmet>

      <div className="pt-10 sm:pt-14">
        <Link
          to="/projects"
          className="inline-block text-xs font-mono text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 transition-colors mb-8 no-underline"
        >
          ← {getLoc(lang, 'All projects', 'Semua proyek', '全部项目', 'すべてのプロジェクト', '전체 프로젝트')}
        </Link>

        {/* Header */}
        <header className="mb-8">
          <h1 className="font-serif text-3xl sm:text-5xl font-normal tracking-tight text-zinc-900 dark:text-zinc-100 mb-5 leading-tight">
            {project.title}
          </h1>

          <div
            className="prose prose-zinc dark:prose-invert prose-sm sm:prose-base max-w-none text-zinc-700 dark:text-zinc-300 leading-relaxed break-words"
            dangerouslySetInnerHTML={{ __html: safeOverview }}
          />

          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 mt-6 text-xs font-mono text-zinc-500 dark:text-zinc-400">
            <span>{(project.tags || []).join(' · ')}</span>
            <span className="text-zinc-300 dark:text-zinc-700">·</span>
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 text-xs font-mono text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 transition-colors cursor-pointer bg-transparent border-0 p-0"
              aria-label="Share this project"
            >
              <Share2 size={12} />
              {copied
                ? getLoc(lang, 'Copied', 'Tersalin', '已复制', 'コピー完了', '복사됨')
                : getLoc(lang, 'Share', 'Bagikan', '分享', '共有', '공유')}
            </button>
          </div>
        </header>

        {/* Meta + Actions (Fixed grid layout without narrowing w-1/3 bug) */}
        <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-t border-b border-zinc-200/80 dark:border-zinc-800 py-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.14em] text-zinc-400 dark:text-zinc-500 font-mono mb-1">
              {getLoc(lang, 'Role', 'Peran', '角色', '担当', '역할')}
            </p>
            <p className="text-sm text-zinc-800 dark:text-zinc-200">
              {getLoc(lang, project.role, project.role_id, project.role_zh, project.role_ja, project.role_ko)}
            </p>
          </div>

          {(project.githubUrl || project.liveUrl) && (
            <div className="flex flex-wrap gap-2.5">
              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-md border border-zinc-300 dark:border-zinc-700 px-3.5 py-2 text-xs font-mono text-zinc-800 dark:text-zinc-200 hover:border-zinc-900 dark:hover:border-zinc-400 transition-colors no-underline"
                >
                  Source Code ↗
                </a>
              )}
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center rounded-md bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 px-3.5 py-2 text-xs font-mono font-medium hover:bg-zinc-700 dark:hover:bg-zinc-300 transition-colors no-underline"
                >
                  {project.liveLabel || 'Open live'} ↗
                </a>
              )}
            </div>
          )}
        </section>

        {/* Gallery */}
        {project.gallery?.length > 0 && (
          <section aria-labelledby="gallery-title" className="mt-12">
            <div className="flex items-baseline justify-between pb-3 mb-6 border-b border-zinc-200/80 dark:border-zinc-800">
              <h2 id="gallery-title" className="text-xs font-mono uppercase tracking-[0.12em] text-zinc-500 dark:text-zinc-400">
                {getLoc(lang, 'Screenshots', 'Screenshots', '界面预览', 'スクリーンショット', '스크린샷')}
              </h2>
              <span className="text-xs font-mono text-zinc-400 dark:text-zinc-500">
                {project.gallery.length}
              </span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {project.gallery.slice(0, 4).map((image, index) => {
                const isOverlay = index === 3 && project.gallery.length > 4;
                const remaining = project.gallery.length - 4;
                const isPortrait = (ratioOf(image) ?? 0) > 1.15;
                return (
                  <figure
                    key={`${image}-${index}`}
                    className={`self-start overflow-hidden rounded-lg border border-zinc-200/80 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900 m-0 relative cursor-pointer group ${
                      isPortrait ? 'aspect-[3/4]' : 'aspect-[16/10]'
                    }`}
                    onClick={() => openLightbox(index)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') openLightbox(index);
                    }}
                  >
                    <img
                      src={thumbOf(image)}
                      {...thumbSize(image)}
                      alt={`${project.title} preview ${index + 1}`}
                      className={`w-full h-full ${
                        isPortrait
                          ? 'object-contain'
                          : 'object-cover object-top transition-transform duration-300 group-hover:scale-[1.02]'
                      } ${isOverlay ? 'blur-[2px] brightness-75' : ''}`}
                      loading="lazy"
                    />

                    {isOverlay ? (
                      <div className="absolute inset-0 bg-black/45 hover:bg-black/55 transition-colors flex items-center justify-center">
                        <span className="text-white text-2xl font-mono">+{remaining}</span>
                      </div>
                    ) : (
                      <span className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/60 text-[10px] font-mono text-zinc-200">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                    )}
                  </figure>
                );
              })}
            </div>
          </section>
        )}
      </div>

      {/* Lightbox */}
      {lightboxIndex !== null && project.gallery[lightboxIndex] && createPortal(
        <div
          className="fixed inset-0 z-50 bg-black/92 backdrop-blur-xs flex items-center justify-center"
          onClick={closeLightbox}
          role="dialog"
          aria-modal="true"
          aria-label="Image lightbox"
        >
          <button
            type="button"
            className="absolute top-4 right-4 text-white p-2 hover:bg-white/10 rounded-full transition-colors cursor-pointer bg-transparent border-0"
            onClick={closeLightbox}
            aria-label="Close lightbox"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>

          <button
            type="button"
            className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 text-white p-2.5 hover:bg-white/10 rounded-full transition-colors cursor-pointer bg-transparent border-0"
            onClick={(e) => {
              e.stopPropagation();
              prevImage();
            }}
            aria-label="Previous image"
          >
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>

          <div className="max-w-[90vw] max-h-[90vh] flex flex-col items-center" onClick={(e) => e.stopPropagation()}>
            <img
              key={project.gallery[lightboxIndex]}
              src={project.gallery[lightboxIndex]}
              alt={`${project.title} preview ${lightboxIndex + 1}`}
              className="max-h-[80vh] max-w-full rounded-lg object-contain shadow-2xl"
            />
            <p className="mt-3 text-zinc-400 text-xs font-mono">
              {project.title} · {lightboxIndex + 1} / {project.gallery.length}
            </p>
          </div>

          <button
            type="button"
            className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 text-white p-2.5 hover:bg-white/10 rounded-full transition-colors cursor-pointer bg-transparent border-0"
            onClick={(e) => {
              e.stopPropagation();
              nextImage();
            }}
            aria-label="Next image"
          >
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
        </div>,
        document.body
      )}
    </SiteLayout>
  );
}
