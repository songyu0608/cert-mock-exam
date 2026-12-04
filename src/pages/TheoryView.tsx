import { HomeLink } from '../components/HomeLink.tsx';
import { ThemeToggle } from '../components/ThemeToggle.tsx';
import { useEffect, useMemo, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { hasQuestions } from '../data/exams.ts';
import { loadTheory, type Note } from '../data/theory.ts';
import type { Exam, Theory } from '../data/schema.ts';
import { byName, folderLabel, remarkObsidian, toMarkdown } from '../lib/theory.ts';
import { onLinkClick, paths } from '../router.ts';

const plugins = [[remarkGfm, { singleTilde: false }], remarkObsidian] as const;
const PROP_LABEL: Record<string, string> = { aliases: '별칭', tags: '태그', lab: '노트 유형' };

function useTheory(examId: string, theoryId: string): { notes?: Note[]; error?: string } {
  const [notes, setNotes] = useState<Note[]>();
  const [error, setError] = useState<string>();
  useEffect(() => {
    let alive = true;
    loadTheory(examId, theoryId).then(
      (n) => alive && setNotes(n),
      (e: unknown) => alive && setError(e instanceof Error ? e.message : String(e)),
    );
    return () => {
      alive = false;
    };
  }, [examId, theoryId]);
  return { notes, error };
}

/** 이론 노트 읽기: 왼쪽(좁은 화면은 위) 노트 목록과 검색, 오른쪽 노트 본문 */
export function TheoryView({ exam, theory, note }: { exam: Exam; theory: Theory; note?: string }) {
  const { notes, error } = useTheory(exam.id, theory.id);
  const isStudyNote = theory.tab === 'notes';
  const [query, setQuery] = useState('');
  const [navOpen, setNavOpen] = useState(false);

  const index = useMemo(() => {
    const names = new Map(notes?.map((n) => [n.name.toLowerCase(), n]));
    for (const [previous, current] of Object.entries(theory.renamedNotes ?? {})) {
      const target = names.get(current.toLowerCase());
      if (target) names.set(previous.toLowerCase(), target);
    }
    return names;
  }, [notes, theory.renamedNotes]);
  const isContents = isStudyNote && !note;
  const current = isContents ? undefined : index.get((note ?? theory.home).toLowerCase());
  useEffect(() => {
    if (!isStudyNote) return;
    const title = current?.name.replace(/^(\d+)\s+/, '$1 - ');
    document.title = [exam.code, '정리노트', isContents ? '목차' : title].filter(Boolean).join(' ');
  }, [current, exam.code, isContents, isStudyNote]);
  const hrefOf = (name: string) =>
    !isStudyNote && name.toLowerCase() === theory.home.toLowerCase()
      ? paths.theory(exam.id, theory.id)
      : paths.theory(exam.id, theory.id, name);

  // 폴더별 노트 목록. 첫 화면 노트는 자기 폴더 맨 위에 둔다.
  const folders = useMemo(() => {
    const map = new Map<string, Note[]>();
    for (const n of notes ?? []) {
      let group = n.folder;
      if (isStudyNote && theory.sections) {
        const number = Number(n.name.match(/^(\d+)\s/)?.[1]);
        const section = theory.sections.findIndex((s) => s.first <= number && number <= s.last);
        const match = theory.sections[section];
        if (match) group = `섹션 ${section + 1}. ${match.title}`;
      }
      const list = map.get(group);
      if (list) list.push(n);
      else map.set(group, [n]);
    }
    const isHome = (n: Note) => (n.name.toLowerCase() === theory.home.toLowerCase() ? 0 : 1);
    return [...map.entries()]
      .sort(([a], [b]) => byName(a, b))
      .map(
        ([f, list]) =>
          [f, list.sort((a, b) => isHome(a) - isHome(b) || byName(a.name, b.name))] as const,
      );
  }, [notes, theory.home, theory.sections, isStudyNote]);
  const readingOrder = isStudyNote ? folders.flatMap(([, list]) => list) : [];
  const position = current ? readingOrder.indexOf(current) : -1;

  const q = query.trim().toLowerCase();
  const go = (e: MouseEvent<HTMLAnchorElement>) => {
    setNavOpen(false);
    if (isStudyNote) setQuery('');
    onLinkClick(e);
  };
  const link = (n: Note) => (
    <a
      href={hrefOf(n.name)}
      onClick={go}
      aria-current={n === current ? 'page' : undefined}
      title={n.aliases.length ? n.aliases.join(', ') : undefined}
    >
      {n.name}
    </a>
  );
  const pageLink = (n: Note | undefined, rel: 'prev' | 'next') =>
    n && (
      <a href={hrefOf(n.name)} rel={rel} onClick={go}>
        <span className="small muted">{rel === 'prev' ? '← 이전 노트' : '다음 노트 →'}</span>
        <strong>{n.name}</strong>
      </a>
    );

  const visibleGroups = folders.flatMap(([folder, list]) => {
    const matches =
      !q || (isStudyNote && folder.toLowerCase().includes(q))
        ? list
        : list.filter((n) => [n.name, ...n.aliases].some((s) => s.toLowerCase().includes(q)));
    return matches.length ? [{ folder, list: matches }] : [];
  });
  const noteList = (list: Note[], root = false) => (
    <ul className={root ? 'theory-list theory-root' : 'theory-list'}>
      {list.map((n) => (
        <li key={n.name}>{link(n)}</li>
      ))}
    </ul>
  );
  const directory = (
    <>
      <input
        type="search"
        className="theory-search"
        placeholder={isStudyNote ? '섹션·노트 찾기' : '노트 찾기(이름·별칭)'}
        aria-label="노트 찾기"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      {q && !visibleGroups.length && <p className="muted small">찾는 노트가 없습니다.</p>}
      {q && !isStudyNote
        ? noteList(visibleGroups.flatMap((g) => g.list).sort((a, b) => byName(a.name, b.name)))
        : visibleGroups.map(({ folder, list }, i) =>
            folder ? (
              <details
                key={folder}
                open={!!q || (current ? list.includes(current) : isContents && i === 0)}
              >
                <summary>
                  {folderLabel(folder)} <span className="muted small">{list.length}</span>
                </summary>
                {noteList(list)}
              </details>
            ) : (
              <div key={folder}>{noteList(list, true)}</div>
            ),
          )}
    </>
  );

  return (
    <div className={isStudyNote ? 'theory study-notes' : 'theory'}>
      <div className="guide-bar">
        <nav className="crumb" aria-label="위치">
          <HomeLink />
          <a href={isStudyNote ? paths.notes() : paths.theories()} onClick={onLinkClick}>
            {isStudyNote ? '노트' : '이론'}
          </a>{' '}
          /{' '}
          <a href={paths.theory(exam.id, theory.id)} onClick={go}>
            <span className="code">{exam.code}</span>{' '}
            <span lang={theory.lang}>{isStudyNote ? '정리노트 목차' : theory.title}</span>
          </a>
        </nav>
        <span className="row small">
          {isStudyNote && current && (
            <button type="button" className="btn sm" onClick={() => window.print()}>
              인쇄 / PDF 저장
            </button>
          )}
          {hasQuestions(exam.id) && (
            <a href={paths.exam(exam.id)} onClick={onLinkClick}>
              모의고사 풀기
            </a>
          )}
          {exam.theories
            .filter((t) => t.id !== theory.id)
            .map((t) => (
              <a key={t.id} href={paths.theory(exam.id, t.id)} onClick={onLinkClick} lang={t.lang}>
                {t.title}
              </a>
            ))}
          {exam.guides.map((g) => (
            <a key={g.id} href={paths.guide(exam.id, g.id)} onClick={onLinkClick}>
              {g.title}
            </a>
          ))}
          <ThemeToggle />
        </span>
      </div>
      <div className={isContents ? 'study-contents-body' : 'theory-body'}>
        {!isContents && (
          <aside className={navOpen ? 'theory-nav open' : 'theory-nav'} aria-label="노트 목록">
            <button
              type="button"
              className="btn sm theory-nav-toggle"
              aria-expanded={navOpen}
              onClick={() => setNavOpen(!navOpen)}
            >
              {navOpen ? '노트 목록 닫기' : '노트 목록'}
              {current ? ` · ${current.name}` : ''}
            </button>
            <div className="theory-nav-in">{directory}</div>
          </aside>
        )}
        {error ? (
          <main className="theory-main">
            <p className="note">노트를 불러오지 못했습니다: {error}</p>
          </main>
        ) : !notes ? (
          <main className="theory-main muted">불러오는 중…</main>
        ) : isContents ? (
          <main className="study-contents">
            <h1>{exam.code} 정리노트 목차</h1>
            <nav aria-label="정리노트 목차">{directory}</nav>
          </main>
        ) : !current ? (
          <main className="theory-main stack">
            <h1>노트를 찾을 수 없습니다</h1>
            <p>
              <a href={paths.theory(exam.id, theory.id)} onClick={onLinkClick}>
                {isStudyNote ? '정리노트 목차로' : `${theory.home}(으)로`}
              </a>
            </p>
          </main>
        ) : (
          <NoteArticle
            key={current.name}
            lang={theory.lang}
            note={current}
            notes={notes}
            resolve={(name) => {
              const n = index.get(name.toLowerCase());
              return n && hrefOf(n.name);
            }}
            hrefOf={hrefOf}
          >
            {position >= 0 && readingOrder.length > 1 && (
              <nav className="note-pagination" aria-label="정리노트 이동">
                {pageLink(readingOrder[position - 1], 'prev')}
                {pageLink(readingOrder[position + 1], 'next')}
              </nav>
            )}
          </NoteArticle>
        )}
      </div>
    </div>
  );
}

function NoteArticle({
  lang,
  note,
  notes,
  resolve,
  hrefOf,
  children,
}: {
  lang: string;
  note: Note;
  notes: Note[];
  resolve: (name: string) => string | undefined;
  hrefOf: (name: string) => string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  const [cardsOpen, setCardsOpen] = useState(false);
  const md = useMemo(() => toMarkdown(note.body, resolve), [note, resolve]);
  const hasCards = md.includes('> [!card]-');
  const self = note.name.toLowerCase();
  const backlinks = notes
    .filter((n) => n !== note && n.links.some((l) => l.toLowerCase() === self))
    .sort((a, b) => byName(a.name, b.name));

  // [[노트#제목]] 링크: 주소의 #제목으로 스크롤한다. navigate()가 맨 위로 올린 다음에 움직이도록 한 박자 늦춘다.
  useEffect(() => {
    const go = () =>
      setTimeout(() => {
        const id = decodeURIComponent(location.hash.slice(1));
        if (id) document.getElementById(id)?.scrollIntoView();
      });
    go();
    window.addEventListener('cme:navigate', go);
    window.addEventListener('popstate', go);
    return () => {
      window.removeEventListener('cme:navigate', go);
      window.removeEventListener('popstate', go);
    };
  }, [md]);

  const toggleCards = () => {
    const open = !cardsOpen;
    ref.current
      ?.querySelectorAll<HTMLDetailsElement>('details.callout-card')
      .forEach((d) => (d.open = open));
    setCardsOpen(open);
  };

  return (
    <main ref={ref} className="theory-main theory-note" lang={lang}>
      {note.props.length > 0 && (
        <dl className="theory-props">
          {note.props.map(([k, v]) => (
            <div key={k}>
              <dt>{PROP_LABEL[k] ?? k}</dt>
              <dd>{k === 'lab' && v === 'true' ? '실습' : Array.isArray(v) ? v.join(', ') : v}</dd>
            </div>
          ))}
        </dl>
      )}
      {hasCards && (
        <p className="row">
          <button type="button" className="btn sm" onClick={toggleCards}>
            {cardsOpen ? '답 모두 숨기기' : '답 모두 보기'}
          </button>
          <span className="muted small">카드를 누르면 답이 하나씩 보입니다.</span>
        </p>
      )}
      <ReactMarkdown
        remarkPlugins={plugins as never}
        components={{
          a: ({ node: _node, href, ...props }) =>
            href?.startsWith('/') ? (
              <a {...props} href={href} onClick={onLinkClick} />
            ) : (
              <a {...props} href={href} target="_blank" rel="noopener noreferrer" />
            ),
        }}
      >
        {md}
      </ReactMarkdown>
      {backlinks.length > 0 && (
        <section className="theory-backlinks" aria-label="이 노트를 가리키는 노트">
          <h2>이 노트를 가리키는 노트 {backlinks.length}</h2>
          <p>
            {backlinks.map((n, i) => (
              <span key={n.name}>
                {i > 0 && ' · '}
                <a href={hrefOf(n.name)} onClick={onLinkClick}>
                  {n.name}
                </a>
              </span>
            ))}
          </p>
        </section>
      )}
      {children}
    </main>
  );
}
