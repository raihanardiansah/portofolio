import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import { usePortfolioData, useLanguage, getLoc } from '../store';
import SiteLayout from '../components/SiteLayout';
import { thumbOf, ratioOf, thumbSize } from '../imageMeta';
import useScrollReveal from '../useScrollReveal';

// Column count follows the breakpoint, so columns are built in JS instead of CSS `columns`.
// CSS columns re-balance every time items are appended, which makes already-loaded images jump between columns.
function useColumnCount() {
  const query = '(min-width: 768px)';
  const [count, setCount] = useState(() => (window.matchMedia(query).matches ? 3 : 2));
  useEffect(() => {
    const mq = window.matchMedia(query);
    const onChange = () => setCount(mq.matches ? 3 : 2);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return count;
}

export default function Gallery() {
  const data = usePortfolioData();
  const [filter, setFilter] = useState('All');
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const lang = useLanguage();

  useEffect(() => {
    document.title = `Gallery | ${data.profile.name || 'Portfolio'}`;
  }, [data.profile.name]);

  const projectsWithGallery = useMemo(
    () => (data.projects || []).filter((p) => p.gallery && p.gallery.length > 0),
    [data.projects]
  );
  const standaloneGallery = useMemo(() => data.gallery || [], [data.gallery]);

  const allImages = useMemo(
    () => [
      ...projectsWithGallery.flatMap((p) =>
        p.gallery.map((src) => ({ src, caption: p.title, project: p.title }))
      ),
      ...standaloneGallery.map((g) => ({
        src: g.src,
        caption: g.caption,
        alt: g.alt,
        project: 'Standalone',
      })),
    ],
    [projectsWithGallery, standaloneGallery]
  );

  const categories = useMemo(
    () => [
      'All',
      ...projectsWithGallery.map((p) => p.title),
      ...(standaloneGallery.length > 0 ? ['Standalone'] : []),
    ],
    [projectsWithGallery, standaloneGallery]
  );

  // Stable identity: lightbox effects must not re-fire on unrelated re-renders.
  const filteredImages = useMemo(
    () => (filter === 'All' ? allImages : allImages.filter((img) => img.project === filter)),
    [allImages, filter]
  );

  const columnCount = useColumnCount();
  const pageRef = useRef(null);
  useScrollReveal(pageRef);

  const openLightbox = (index) => setLightboxIndex(index);
  const closeLightbox = () => setLightboxIndex(null);

  const [lightboxLoaded, setLightboxLoaded] = useState(false);
  const [lightboxError, setLightboxError] = useState(false);

  const currentImage = lightboxIndex !== null ? filteredImages[lightboxIndex] : null;
  const nextImageSrc = lightboxIndex !== null ? filteredImages[lightboxIndex + 1]?.src : null;
  const prevImageSrc = lightboxIndex !== null ? filteredImages[lightboxIndex - 1]?.src : null;
  const lightboxImgRef = useRef(null);

  useEffect(() => {
    setLightboxLoaded(false);
    setLightboxError(false);
    const img = lightboxImgRef.current;
    if (!img || !img.complete) return;
    setLightboxLoaded(true);
    if (img.naturalWidth === 0) setLightboxError(true);
  }, [currentImage]);

  useEffect(() => {
    [nextImageSrc, prevImageSrc].forEach((src) => {
      if (!src) return;
      const preload = new Image();
      preload.src = src;
    });
  }, [nextImageSrc, prevImageSrc]);

  const sentinelRef = useRef(null);

  const nextImage = useCallback(() => {
    setLightboxIndex((prev) => (prev === null ? null : (prev + 1) % filteredImages.length));
  }, [filteredImages.length]);

  const prevImage = useCallback(() => {
    setLightboxIndex((prev) =>
      prev === null ? null : (prev - 1 + filteredImages.length) % filteredImages.length
    );
  }, [filteredImages.length]);

  useEffect(() => {
    setLightboxIndex((prev) => {
      if (prev === null) return null;
      if (filteredImages.length === 0) return null;
      return prev >= filteredImages.length ? filteredImages.length - 1 : prev;
    });
  }, [filteredImages.length]);

  // Lock body scroll & handle keyboard controls while lightbox is open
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

  const [visibleCount, setVisibleCount] = useState(12);

  // Place each image into the currently shortest column. Placement of earlier items never depends on
  // later ones, so appending more images on scroll does not move anything that is already on screen.
  const columns = useMemo(() => {
    const cols = Array.from({ length: columnCount }, () => ({ height: 0, items: [] }));
    filteredImages.slice(0, visibleCount).forEach((img, index) => {
      const ratio = ratioOf(img.src) ?? 0.625;
      let target = cols[0];
      for (const c of cols) if (c.height < target.height) target = c;
      target.items.push({ img, index });
      target.height += ratio + 0.14; // 0.14 approximates the caption row
    });
    return cols.map((c) => c.items);
  }, [filteredImages, visibleCount, columnCount]);

  const handleFilterChange = (cat) => {
    if (cat === filter) return;
    setFilter(cat);
    setLightboxIndex(null);
    setVisibleCount(12);
  };

  useEffect(() => {
    if (visibleCount >= filteredImages.length) return;
    const sentinel = sentinelRef.current;
    if (!sentinel) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0].isIntersecting) return;
        observer.disconnect();
        setVisibleCount((prev) => Math.min(prev + 6, filteredImages.length));
      },
      { rootMargin: '400px 0px', threshold: 0 }
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [visibleCount, filteredImages.length]);

  return (
    <SiteLayout>
      <div ref={pageRef} className="pt-12 sm:pt-16">
        <header className="mb-10 max-w-[640px]">
          <p className="text-xs font-mono uppercase tracking-[0.14em] text-zinc-400 dark:text-zinc-500 mb-2">
            {filteredImages.length} {getLoc(lang, 'images', 'gambar', '张图像', '枚の画像', '개의 이미지')}
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-normal tracking-tight text-zinc-900 dark:text-zinc-100">
            {getLoc(lang, 'Gallery', 'Galeri', '画廊', 'ギャラリー', '갤러리')}
          </h1>
          <p className="mt-2.5 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
            {getLoc(
              lang,
              'Screens, workflows, and visual artifacts across shipped web and mobile software.',
              'Kumpulan tampilan layar dan alur antarmuka dari aplikasi web maupun mobile yang telah dibangun.',
              '已交付 Web 与移动应用的界面截图与交互流程归档。',
              '開発した Web およびモバイルソフトウェアの画面アーカイブ。',
              '구축한 웹 및 모바일 애플리케이션의 화면 및 워크플로우 아카이브입니다.'
            )}
          </p>
        </header>

        {/* Clean Hairline Filter Row */}
        <div className="flex overflow-x-auto gap-5 border-b border-zinc-200/80 dark:border-zinc-800 pb-3 mb-8 scrollbar-hide">
          {categories.map((cat) => {
            const active = filter === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => handleFilterChange(cat)}
                className={`whitespace-nowrap text-xs font-mono pb-1 transition-colors cursor-pointer bg-transparent border-0 ${
                  active
                    ? 'text-zinc-900 dark:text-zinc-100 font-medium underline underline-offset-[14px] decoration-2'
                    : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
                }`}
              >
                {cat === 'All'
                  ? getLoc(lang, 'All', 'Semua', '全部', 'すべて', '전체')
                  : cat === 'Standalone'
                    ? getLoc(lang, 'Other', 'Lainnya', '其他', 'その他', '기타')
                    : cat}
              </button>
            );
          })}
        </div>

        {filteredImages.length === 0 ? (
          <div className="py-16 text-zinc-500 dark:text-zinc-400 font-mono text-xs">
            {getLoc(lang, 'No images available.', 'Belum ada gambar.', '暂无图片。', '画像がありません。', '이미지가 없습니다.')}
          </div>
        ) : (
          <div key={filter}>
            <div className="flex gap-4 items-start">
              {columns.map((col, colIdx) => (
                <div key={colIdx} className="flex-1 min-w-0 flex flex-col gap-4">
                  {col.map(({ img, index }) => {
                    const size = thumbSize(img.src);
                    const eager = index < 3;
                    return (
                      <figure
                        key={`${img.src}-${index}`}
                        onClick={() => openLightbox(index)}
                        role="button"
                        tabIndex={0}
                        aria-label={`View ${img.caption} image ${index + 1}`}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') openLightbox(index);
                        }}
                        className="m-0 cursor-pointer group reveal-item"
                        style={{ '--d': `${(index % 6) * 35}ms` }}
                      >
                        <div className="rounded-lg overflow-hidden border border-zinc-200/80 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900 transition-colors group-hover:border-zinc-400 dark:group-hover:border-zinc-600">
                          <img
                            src={thumbOf(img.src)}
                            {...size}
                            alt={img.alt || img.caption}
                            className="w-full h-auto block saturate-[0.9] group-hover:saturate-100 transition-[filter] duration-300"
                            loading={eager ? 'eager' : 'lazy'}
                            fetchPriority={eager ? 'high' : 'auto'}
                            decoding="async"
                            onError={(e) => {
                              // Thumbnail missing: fall back to the original once.
                              if (e.currentTarget.src.endsWith(img.src)) return;
                              e.currentTarget.src = img.src;
                            }}
                          />
                        </div>
                        <figcaption className="mt-1.5 flex items-center justify-between gap-2 text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
                          <span className="truncate">{img.caption}</span>
                          <span className="text-zinc-400 dark:text-zinc-600 shrink-0">
                            {String(index + 1).padStart(2, '0')}
                          </span>
                        </figcaption>
                      </figure>
                    );
                  })}
                </div>
              ))}
            </div>

            {visibleCount < filteredImages.length && (
              <div ref={sentinelRef} className="h-10 mt-6 flex items-center justify-center">
                <div className="w-4 h-4 border border-zinc-300 dark:border-zinc-700 border-t-zinc-800 dark:border-t-zinc-200 rounded-full animate-spin" />
              </div>
            )}
          </div>
        )}
      </div>

      {/* Lightbox */}
      {lightboxIndex !== null && currentImage && createPortal(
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
            {lightboxError ? (
              <div className="h-[50vh] w-[75vw] max-w-2xl bg-zinc-900 border border-zinc-800 rounded-lg flex items-center justify-center p-8">
                <span className="text-xs font-mono text-zinc-400">
                  {getLoc(lang, 'Image unavailable', 'Gambar tidak tersedia', '图片不可用', '画像を読み込めません', '이미지를 불러올 수 없습니다')}
                </span>
              </div>
            ) : (
              <div className="relative min-h-[180px] flex items-center justify-center">
                {!lightboxLoaded && (
                  <div className="absolute inset-0 flex items-center justify-center" aria-hidden="true">
                    <div className="w-6 h-6 border border-white/25 border-t-white rounded-full animate-spin" />
                  </div>
                )}
                <img
                  key={currentImage.src}
                  ref={lightboxImgRef}
                  src={currentImage.src}
                  alt={currentImage.alt || currentImage.caption}
                  className={`max-h-[80vh] max-w-full rounded-lg object-contain shadow-2xl transition-opacity duration-150 ${
                    lightboxLoaded ? 'opacity-100' : 'opacity-0'
                  }`}
                  decoding="async"
                  onLoad={() => setLightboxLoaded(true)}
                  onError={() => {
                    setLightboxLoaded(true);
                    setLightboxError(true);
                  }}
                />
              </div>
            )}
            <p className="mt-3 text-zinc-400 text-xs font-mono">
              {currentImage.caption} · {lightboxIndex + 1} / {filteredImages.length}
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
