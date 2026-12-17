import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { usePortfolioData, useLanguage, getLoc } from '../store';
import { Share2 } from 'lucide-react';
import DOMPurify from 'dompurify';
import { Helmet } from 'react-helmet-async';
import hljs from 'highlight.js';
import 'highlight.js/styles/atom-one-dark.css';
import SiteLayout from '../components/SiteLayout';

export default function BlogDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const data = usePortfolioData();
  const lang = useLanguage();
  const [copied, setCopied] = useState(false);

  const blog = (data.blogs || []).find((item) => item.slug === slug && !item.draft);

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: blog.title, url });
      } catch { /* user canceled */ }
    } else {
      navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  useEffect(() => {
    if (!blog) {
      navigate('/blog', { replace: true });
    }
  }, [blog, navigate]);

  const safeContent = blog
    ? DOMPurify.sanitize(
        getLoc(lang, blog.content, blog.content_id, blog.content_zh, blog.content_ja, blog.content_ko) || ''
      )
    : '';

  useEffect(() => {
    if (safeContent) {
      document.querySelectorAll('pre').forEach((block) => {
        hljs.highlightElement(block);
      });
    }
  }, [safeContent]);

  if (!blog) return null;

  const localizedTitle = getLoc(lang, blog.title, blog.title_id, blog.title_zh, blog.title_ja, blog.title_ko) || blog.title;
  const title = `${localizedTitle} | ${data.profile.name || 'Portfolio'}`;
  const excerpt = getLoc(lang, blog.excerpt, blog.excerpt_id, blog.excerpt_zh, blog.excerpt_ja, blog.excerpt_ko);
  const url = typeof window !== 'undefined' ? window.location.href : '';
  const ogImage = blog.coverImage || '/og-image.svg';

  const dateLocale =
    lang === 'zh' ? 'zh-CN' : lang === 'ja' ? 'ja-JP' : lang === 'ko' ? 'ko-KR' : lang === 'id' ? 'id-ID' : 'en-GB';

  return (
    <SiteLayout>
      <Helmet>
        <title>{title}</title>
        <meta name="description" content={excerpt} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={excerpt} />
        <meta property="og:image" content={ogImage} />
        <meta property="og:url" content={url} />
        <meta name="twitter:title" content={title} />
        <meta name="twitter:description" content={excerpt} />
        <meta name="twitter:image" content={ogImage} />
      </Helmet>

      <div className="pt-10 sm:pt-14 max-w-[680px]">
        <Link
          to="/blog"
          className="inline-block text-xs font-mono text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 transition-colors mb-8 no-underline"
        >
          ← {getLoc(lang, 'All posts', 'Semua artikel', '全部文章', 'すべての記事', '전체 글')}
        </Link>

        {blog.coverImage && (
          <img
            src={blog.coverImage}
            alt={localizedTitle}
            className="w-full h-48 sm:h-72 object-cover rounded-lg mb-8 border border-zinc-200/80 dark:border-zinc-800"
          />
        )}

        <header className="mb-10 pb-6 border-b border-zinc-200/80 dark:border-zinc-800">
          <h1 className="font-serif text-3xl sm:text-4xl font-normal tracking-tight text-zinc-900 dark:text-zinc-100 leading-tight mb-4">
            {localizedTitle}
          </h1>
          <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-zinc-500 dark:text-zinc-400">
            <time dateTime={blog.date} className="tabular-nums">
              {new Date(blog.date).toLocaleDateString(dateLocale, {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </time>
            {blog.tags && blog.tags.length > 0 && (
              <>
                <span>·</span>
                <span>{blog.tags.join(' · ')}</span>
              </>
            )}
            <span>·</span>
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors cursor-pointer bg-transparent border-0 p-0 text-xs font-mono text-zinc-500 dark:text-zinc-400"
              aria-label="Share this post"
            >
              <Share2 size={12} />
              {copied
                ? getLoc(lang, 'Copied', 'Tersalin', '已复制', 'コピー完了', '복사됨')
                : getLoc(lang, 'Share', 'Bagikan', '分享', '共有', '공유')}
            </button>
          </div>
        </header>

        <article
          className="prose prose-zinc dark:prose-invert prose-sm sm:prose-base max-w-none text-zinc-700 dark:text-zinc-300 leading-7 break-words prose-headings:font-serif prose-headings:font-normal prose-headings:tracking-tight"
          dangerouslySetInnerHTML={{ __html: safeContent }}
        />
      </div>
    </SiteLayout>
  );
}
