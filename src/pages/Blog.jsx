import { useState, useEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { usePortfolioData, useLanguage, getLoc } from '../store';
import SiteLayout from '../components/SiteLayout';
import useScrollReveal from '../useScrollReveal';

export default function Blog() {
  const data = usePortfolioData();
  const lang = useLanguage();
  const [selectedTag, setSelectedTag] = useState('All');
  const pageRef = useRef(null);
  useScrollReveal(pageRef);

  useEffect(() => {
    document.title = `Blog | ${data.profile.name || 'Portfolio'}`;
  }, [data.profile.name]);

  const blogs = data.blogs || [];
  const publishedBlogs = useMemo(
    () => blogs.filter((b) => !b.draft).sort((a, b) => new Date(b.date) - new Date(a.date)),
    [blogs]
  );

  const allTags = useMemo(() => {
    const tags = new Set();
    publishedBlogs.forEach((b) => (b.tags || []).forEach((t) => tags.add(t)));
    return ['All', ...Array.from(tags).sort()];
  }, [publishedBlogs]);

  const filteredBlogs =
    selectedTag === 'All'
      ? publishedBlogs
      : publishedBlogs.filter((b) => (b.tags || []).includes(selectedTag));

  const dateLocale =
    lang === 'zh' ? 'zh-CN' : lang === 'ja' ? 'ja-JP' : lang === 'ko' ? 'ko-KR' : lang === 'id' ? 'id-ID' : 'en-GB';

  return (
    <SiteLayout>
      <div ref={pageRef} className="pt-12 sm:pt-16">
        <header className="mb-10">
          <p className="text-xs font-mono uppercase tracking-[0.14em] text-zinc-400 dark:text-zinc-500 mb-2">
            {publishedBlogs.length} {getLoc(lang, 'posts', 'artikel', '篇文章', '件の記事', '개의 글')}
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-normal tracking-tight text-zinc-900 dark:text-zinc-100">
            {getLoc(lang, 'Blog', 'Blog', '博客', 'ブログ', '블로그')}
          </h1>
          <p className="mt-2.5 text-sm text-zinc-600 dark:text-zinc-400 max-w-[520px] leading-relaxed">
            {getLoc(
              lang,
              'Field notes on web architecture, teaching programming labs, and UI engineering decisions.',
              'Catatan lapangan seputar arsitektur aplikasi web, pengalaman membimbing praktikum, dan keputusan desain antarmuka.',
              '关于 Web 架构、编程实验教学与界面工程实践的记录。',
              'Web 設計、プログラミング実習指導、UI 実装に関する記録。',
              '웹 아키텍처, 프로그래밍 실습 지도, UI 엔지니어링에 관한 기록입니다.'
            )}
          </p>
        </header>

        {allTags.length > 2 && (
          <div className="flex overflow-x-auto gap-5 border-b border-zinc-200/80 dark:border-zinc-800 pb-3 mb-4 scrollbar-hide">
            {allTags.map((tag) => {
              const active = selectedTag === tag;
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setSelectedTag(tag)}
                  className={`whitespace-nowrap text-xs font-mono pb-1 transition-colors cursor-pointer bg-transparent border-0 ${
                    active
                      ? 'text-zinc-900 dark:text-zinc-100 font-medium underline underline-offset-[14px] decoration-2'
                      : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
                  }`}
                >
                  {tag === 'All' ? getLoc(lang, 'All', 'Semua', '全部', 'すべて', '전체') : tag}
                </button>
              );
            })}
          </div>
        )}

        {filteredBlogs.length === 0 ? (
          <div className="py-16 text-zinc-500 dark:text-zinc-400 font-mono text-xs">
            {getLoc(lang, 'No matching posts.', 'Belum ada tulisan yang cocok.', '未找到文章。', '記事が見つかりません。', '게시물을 찾을 수 없습니다.')}
          </div>
        ) : (
          <div key={selectedTag} className="divide-y divide-zinc-200/70 dark:divide-zinc-800/80 border-b border-zinc-200/70 dark:border-zinc-800/80">
            {filteredBlogs.map((b, idx) => {
              const title = getLoc(lang, b.title, b.title_id, b.title_zh, b.title_ja, b.title_ko) || b.title;
              const excerpt = getLoc(lang, b.excerpt, b.excerpt_id, b.excerpt_zh, b.excerpt_ja, b.excerpt_ko);
              return (
                <article key={b.slug} className="py-6 reveal-item" style={{ '--d': `${Math.min(idx * 45, 180)}ms` }}>
                  <Link to={`/blog/${b.slug}`} className="group block no-underline">
                    {b.coverImage && (
                      <div className="w-full h-48 sm:h-60 overflow-hidden rounded-lg mb-4 border border-zinc-200/80 dark:border-zinc-800">
                        <img
                          src={b.coverImage}
                          alt={title}
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.015]"
                          loading="lazy"
                        />
                      </div>
                    )}

                    <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1.5 sm:gap-6 mb-2">
                      <h2 className="font-serif text-xl sm:text-2xl font-normal text-zinc-900 dark:text-zinc-100 group-hover:underline underline-offset-4 leading-snug">
                        {title}
                      </h2>
                      <time
                        dateTime={b.date}
                        className="text-xs font-mono text-zinc-400 dark:text-zinc-500 shrink-0 tabular-nums"
                      >
                        {new Date(b.date).toLocaleDateString(dateLocale, {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </time>
                    </div>

                    {excerpt && (
                      <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed line-clamp-2 mb-3 max-w-[640px]">
                        {excerpt}
                      </p>
                    )}

                    {b.tags && b.tags.length > 0 && (
                      <p className="text-[11px] font-mono text-zinc-400 dark:text-zinc-500">
                        {b.tags.join(' · ')}
                      </p>
                    )}
                  </Link>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </SiteLayout>
  );
}
