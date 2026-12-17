import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { usePortfolioData, useLanguage, getLoc } from '../store';
import SiteLayout from '../components/SiteLayout';
import ProjectMedia from '../components/ProjectMedia';
import useScrollReveal from '../useScrollReveal';

export default function Projects() {
  const data = usePortfolioData();
  const [filter, setFilter] = useState('All');
  const lang = useLanguage();
  const pageRef = useRef(null);
  useScrollReveal(pageRef);

  useEffect(() => {
    document.title = `Projects | ${data.profile.name || 'Portfolio'}`;
  }, [data.profile.name]);

  const projects = data.projects || [];
  const allTags = ['All', ...new Set(projects.flatMap((p) => p.tags || []))];

  const filteredProjects =
    filter === 'All'
      ? projects
      : projects.filter((p) => (p.tags || []).includes(filter));

  return (
    <SiteLayout>
      <div ref={pageRef} className="pt-12 sm:pt-16">
        <header className="mb-10">
          <p className="text-xs font-mono uppercase tracking-[0.14em] text-zinc-400 dark:text-zinc-500 mb-2">
            {getLoc(lang, 'Archive', 'Arsip', '作品归档', 'アーカイブ', '아카이브')} · {projects.length}
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-normal tracking-tight text-zinc-900 dark:text-zinc-100">
            {getLoc(lang, 'Projects', 'Proyek', '项目', 'プロジェクト', '프로젝트')}
          </h1>
          <p className="mt-2.5 text-sm text-zinc-600 dark:text-zinc-400 max-w-[520px] leading-relaxed">
            {getLoc(
              lang,
              'Web applications, Android software, and machine learning experiments built for campus, clients, and research.',
              'Aplikasi web, perangkat lunak Android, dan eksperimen machine learning yang dibangun untuk kebutuhan kampus, klien, dan riset.',
              '围绕校园、客户与研究需求构建的 Web 应用、Android 软件与机器学习项目。',
              '学内・クライアント・研究向けに開発した Web アプリ、Android ソフトウェア、機械学習プロジェクト。',
              '캠퍼스, 클라이언트 및 연구 목적으로 구축한 웹 애플리케이션, Android 소프트웨어 및 머신러닝 프로젝트입니다.'
            )}
          </p>
        </header>

        {/* Clean Hairline Filter Row */}
        <div className="flex overflow-x-auto gap-4 border-b border-zinc-200/80 dark:border-zinc-800 pb-3 mb-9 scrollbar-hide">
          {allTags.map((tag) => {
            const active = filter === tag;
            return (
              <button
                key={tag}
                type="button"
                onClick={() => setFilter(tag)}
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

        {filteredProjects.length === 0 ? (
          <div className="py-16 text-zinc-500 dark:text-zinc-400 font-mono text-xs">
            {getLoc(
              lang,
              `No projects tagged "${filter}".`,
              `Tidak ada proyek dengan tag "${filter}".`,
              `未找到标签为 "${filter}" 的项目。`,
              `"${filter}" タグのプロジェクトはありません。`,
              `"${filter}" 태그의 프로젝트가 없습니다.`
            )}
          </div>
        ) : (
          <div key={filter} className="grid gap-x-6 gap-y-10 sm:grid-cols-2">
            {filteredProjects.map((p, idx) => (
              <article
                key={p.slug}
                className="group flex flex-col reveal-item"
                style={{ '--d': `${Math.min(idx * 40, 200)}ms` }}
              >
                <Link to={`/projects/${p.slug}`} className="flex flex-col flex-1 no-underline text-inherit">
                  <div className="rounded-lg overflow-hidden border border-zinc-200/80 dark:border-zinc-800 mb-3.5 transition-colors duration-200 group-hover:border-zinc-400 dark:group-hover:border-zinc-600">
                    <ProjectMedia project={p} aspectClass="aspect-[16/10]" />
                  </div>

                  <div className="flex items-baseline justify-between gap-2 mb-1">
                    <h2 className="font-serif text-lg sm:text-xl font-normal text-zinc-900 dark:text-zinc-100 group-hover:underline underline-offset-4">
                      {p.title}
                    </h2>
                    <span className="inline-block text-xs font-mono text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-zinc-100 transition-[color,transform] duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 shrink-0">
                      ↗
                    </span>
                  </div>

                  <p className="text-xs sm:text-[13px] text-zinc-600 dark:text-zinc-400 leading-relaxed line-clamp-2 mb-2.5 flex-1">
                    {getLoc(lang, p.desc, p.desc_id, p.desc_zh, p.desc_ja, p.desc_ko)}
                  </p>
                </Link>

                <div className="pt-2 border-t border-zinc-200/60 dark:border-zinc-800/70 flex items-center justify-between gap-3 text-[11px] font-mono text-zinc-400 dark:text-zinc-500">
                  <span className="truncate">{(p.tags || []).slice(0, 3).join(' · ')}</span>
                  <div className="flex items-center gap-3 shrink-0">
                    {p.githubUrl && (
                      <a
                        href={p.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors no-underline"
                      >
                        Source ↗
                      </a>
                    )}
                    {p.liveUrl && (
                      <a
                        href={p.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors no-underline"
                      >
                        Live ↗
                      </a>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </SiteLayout>
  );
}
