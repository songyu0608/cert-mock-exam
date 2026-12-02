import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { HomeLink } from '../components/HomeLink.tsx';
import { TopTabs } from '../components/TopTabs.tsx';
import { onLinkClick, paths } from '../router.ts';

type Language = 'ko' | 'ja';

// 완성된 단원만 공개한다. 한국어·일본어 원고는 저장소 문서와 같은 파일을 읽는다.
type Manuscript = { title: string; load: () => Promise<string> };
const manuscripts = import.meta.glob<Manuscript>(
  '../../docs/ccar-f-course/{01,02,03,04,05,06,07,08,09,10,11,12,13,14,15,16,17,18}-{ko,ja}.md',
  {
    eager: true,
    query: '?course-manuscript',
    import: 'default',
  },
);
type Figure = { src: string; width: number; height: number };
const figures = import.meta.glob<Figure>('../../docs/ccar-f-course/figures/*.svg', {
  eager: true,
  query: '?course-figure',
  import: 'default',
});

function CourseFigure({ figure, alt, lang }: { figure: Figure; alt: string; lang: Language }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (open) dialog.current?.showModal();
  }, [open]);
  const label = lang === 'ja' ? '原寸で見る' : '원본 크기로 보기';
  return (
    <>
      <button
        className="course-figure-open"
        type="button"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        <img {...figure} alt={alt} />
        <span>{label}</span>
      </button>
      {open &&
        createPortal(
          <dialog
            ref={dialog}
            className="course-figure-dialog"
            lang={lang}
            aria-label={label}
            onClose={() => setOpen(false)}
          >
            <form method="dialog">
              <button className="btn sm">{lang === 'ja' ? '閉じる' : '닫기'}</button>
            </form>
            <div className="course-figure-scroll" tabIndex={0}>
              <img {...figure} alt={alt} />
            </div>
          </dialog>,
          document.body,
        )}
    </>
  );
}

function manuscript(chapter: string, lang: Language) {
  return manuscripts[`../../docs/ccar-f-course/${chapter}-${lang}.md`];
}
const chapters = Object.keys(manuscripts)
  .filter((path) => path.endsWith('-ko.md'))
  .map((path) => path.split('/').at(-1)!.split('-')[0]!)
  .sort();

function readerLink(href: string) {
  if (href === 'README.md') return paths.course();
  const chapter = /^(\d+)-(ko|ja)\.md(#.*)?$/.exec(href);
  if (chapter) return paths.chapter(chapter[1]!, chapter[2] as Language) + (chapter[3] ?? '');
  const theory =
    /^\.\.\/\.\.\/exams\/anthropic-ccar-f\/theory\/(ko|ja|lectures-ko)\/(?:[^/]+\/)*([^/]+)\.md$/.exec(
      href,
    );
  if (theory) return paths.theory('anthropic-ccar-f', theory[1], decodeURIComponent(theory[2]!));
  if (href === '../../exams/anthropic-ccar-f/guides/official-guide.html')
    return paths.guide('anthropic-ccar-f', 'official-guide');
  return href;
}

export default function CoursePage({
  chapter,
  lang = 'ko',
}: {
  chapter?: string;
  lang?: Language;
}) {
  const entry = chapter ? manuscript(chapter, lang) : undefined;
  useEffect(() => {
    document.title = `${entry?.title ?? '입문 교재'} · 자격증 모의고사`;
  }, [entry]);
  return (
    <main className="wrap stack">
      <header className="row">
        <HomeLink />
        {chapter ? (
          <a href={paths.course()} onClick={onLinkClick}>
            입문 교재 목차
          </a>
        ) : (
          <h1>입문 교재</h1>
        )}
      </header>
      <TopTabs current="course" />
      {!chapter ? (
        <section className="stack">
          <h2>
            처음 배우는 CCAR-F · <span lang="ja">はじめて学ぶCCAR-F</span>
          </h2>
          {chapters.map((id) => (
            <section key={id} className="course-chapter">
              <h3>{manuscript(id, 'ko')!.title}</h3>
              <p lang="ja">{manuscript(id, 'ja')!.title.replace(/^\d+\. /, '')}</p>
              <div className="row">
                <a
                  className="btn sm"
                  href={paths.chapter(id, 'ko')}
                  onClick={onLinkClick}
                  aria-label={`${id}단원 한국어`}
                >
                  한국어
                </a>
                <a
                  className="btn sm"
                  href={paths.chapter(id, 'ja')}
                  onClick={onLinkClick}
                  lang="ja"
                  aria-label={`第${id}章 日本語`}
                >
                  日本語
                </a>
              </div>
            </section>
          ))}
        </section>
      ) : entry && chapter ? (
        <CourseReader key={chapter + lang} entry={entry} chapter={chapter} lang={lang} />
      ) : (
        <h1>단원을 찾을 수 없습니다</h1>
      )}
    </main>
  );
}

function CourseReader({
  entry,
  chapter,
  lang,
}: {
  entry: Manuscript;
  chapter: string;
  lang: Language;
}) {
  const [raw, setRaw] = useState<string>();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    entry.load().then(
      (text) => {
        if (active) setRaw(text);
      },
      () => {
        if (active) setFailed(true);
      },
    );
    return () => {
      active = false;
    };
  }, [entry]);
  useEffect(() => {
    if (raw && location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }, [raw]);

  if (failed)
    return (
      <p lang={lang} role="alert">
        {lang === 'ja' ? '本文を読み込めませんでした。' : '본문을 불러오지 못했습니다.'}{' '}
        <button className="btn sm" type="button" onClick={() => window.location.reload()}>
          {lang === 'ja' ? '再読み込み' : '다시 불러오기'}
        </button>
      </p>
    );
  if (raw === undefined)
    return (
      <p className="muted" lang={lang} role="status">
        {lang === 'ja' ? '本文を読み込み中…' : '본문을 불러오는 중…'}
      </p>
    );
  return (
    <article className="theory-note course-reader" lang={lang}>
      {raw.split(/(?=^<a id=")/m).map((part) => {
        const marker = /^<a id="([\w-]+)"><\/a>\s*/.exec(part);
        return (
          <div id={marker?.[1]} key={marker?.[1] ?? 'intro'}>
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                img: ({ src, alt }) => {
                  const figure =
                    typeof src === 'string'
                      ? figures[`../../docs/ccar-f-course/${src}`]
                      : undefined;
                  return figure ? (
                    <CourseFigure figure={figure} alt={alt ?? ''} lang={lang} />
                  ) : (
                    <img src={src} alt={alt} />
                  );
                },
                a: ({ href = '', children }) => {
                  const url = readerLink(href);
                  return (
                    <a href={url} onClick={url.startsWith('/') ? onLinkClick : undefined}>
                      {children}
                    </a>
                  );
                },
              }}
            >
              {part.slice(marker?.[0].length ?? 0)}
            </ReactMarkdown>
          </div>
        );
      })}
      <nav className="note-pagination" aria-label={lang === 'ja' ? '章の移動' : '단원 이동'}>
        {chapters.map(
          (id) =>
            id !== chapter && (
              <a key={id} href={paths.chapter(id, lang)} onClick={onLinkClick}>
                {manuscript(id, lang)!.title}
              </a>
            ),
        )}
      </nav>
    </article>
  );
}
