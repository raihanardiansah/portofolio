import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage, getLoc } from '../store';
import SiteLayout from '../components/SiteLayout';

export default function NotFound() {
  const lang = useLanguage();

  useEffect(() => {
    document.title = '404 | Not Found';
  }, []);

  return (
    <SiteLayout>
      <div className="py-24 sm:py-32">
        <p className="text-xs font-mono uppercase tracking-[0.14em] text-zinc-400 dark:text-zinc-500 mb-3">
          404
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-normal tracking-tight text-zinc-900 dark:text-zinc-100 mb-3">
          {getLoc(
            lang,
            'Page not found.',
            'Halaman tidak ditemukan.',
            '页面未找到。',
            'ページが見つかりません。',
            '페이지를 찾을 수 없습니다.'
          )}
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400 max-w-[440px] leading-relaxed mb-7">
          {getLoc(
            lang,
            'The address you opened does not exist or may have been moved.',
            'Tautan yang kamu buka tidak tersedia atau sudah dipindahkan.',
            '您访问的地址不存在或已被移动。',
            'お探しのURLは存在しないか、移動された可能性があります。',
            '요청하신 주소가 존재하지 않거나 이동되었습니다.'
          )}
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-mono text-zinc-900 dark:text-zinc-100 hover:underline underline-offset-4 no-underline"
        >
          ← {getLoc(lang, 'Return to home', 'Kembali ke beranda', '返回首页', 'ホームへ戻る', '홈으로 돌아가기')}
        </Link>
      </div>
    </SiteLayout>
  );
}
