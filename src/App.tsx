import { HomeLink } from './components/HomeLink.tsx';
import { lazy, Suspense, useEffect } from 'react';
import { getExam, hasQuestions } from './data/exams.ts';
import { ExamHome } from './pages/ExamHome.tsx';
import { ExamList } from './pages/ExamList.tsx';
import { GuideList } from './pages/GuideList.tsx';
import { GuideView } from './pages/GuideView.tsx';
import { ResultPage } from './pages/ResultPage.tsx';
import { SessionPage } from './pages/SessionPage.tsx';
import { SettingsPage } from './pages/SettingsPage.tsx';
import { TheoryList } from './pages/TheoryList.tsx';
import { startAutoSync } from './lib/sync.ts';
import type { Exam } from './data/schema.ts';
import { onLinkClick, paths, useRoute, type Route } from './router.ts';

// 이론 화면(마크다운 노트 읽기)은 열 때만 내려받는다.
const CoursePage = lazy(() => import('./pages/CoursePage.tsx'));
const TheoryView = lazy(() =>
  import('./pages/TheoryView.tsx').then((m) => ({ default: m.TheoryView })),
);

/**
 * 이론 주소에서 보관함과 노트를 고른다. 보관함 id가 없거나 모르는 값이면 첫 보관함으로 보고,
 * 모르는 값은 예전 주소(/theory/<시험>/<노트>)의 노트 이름으로 쓴다.
 */
function theoryOf(exam: Exam | undefined, route: Route) {
  if (!exam || route.name !== 'theory' || !exam.theories.length) return undefined;
  const found = exam.theories.find((t) => t.id === route.theoryId);
  if (found) return { theory: found, note: route.note };
  return { theory: exam.theories[0]!, note: route.theoryId };
}

export function App() {
  const route = useRoute();
  const exam = 'examId' in route ? getExam(route.examId) : undefined;

  useEffect(() => startAutoSync(), []);

  useEffect(() => {
    if (route.name === 'course') return;
    const guide =
      route.name === 'guide' ? exam?.guides.find((g) => g.id === route.guideId) : undefined;
    const theory = theoryOf(exam, route);
    // 정리노트 제목은 TheoryView가 실제로 찾은 노트 이름으로 정한다.
    if (theory?.theory.tab === 'notes') return;
    document.title = guide
      ? `${exam?.code} ${guide.title} · 자격증 모의고사`
      : theory
        ? `${theory.note ?? theory.theory.title} · ${exam?.code} 이론 · 자격증 모의고사`
        : exam
          ? `${exam.code} · 자격증 모의고사`
          : '자격증 모의고사';
  }, [exam, route]);

  // 시험 화면은 업체별 테마(styles.css의 [data-vendor])와 문항 언어별 글꼴([data-lang])을 쓴다.
  useEffect(() => {
    const root = document.documentElement;
    if (exam) {
      root.dataset.vendor = exam.vendor;
      root.dataset.lang = exam.lang;
    } else {
      delete root.dataset.vendor;
      delete root.dataset.lang;
    }
  }, [exam]);

  if (route.name === 'course')
    return (
      <Suspense fallback={<main className="wrap muted">교재를 불러오는 중…</main>}>
        <CoursePage chapter={route.chapter} lang={route.lang} />
      </Suspense>
    );
  if (route.name === 'list') return <ExamList />;
  if (route.name === 'settings') return <SettingsPage />;
  if (route.name === 'guides') return <GuideList />;
  if (exam && route.name === 'guide')
    return <GuideView key={`${exam.id}/${route.guideId}`} exam={exam} guideId={route.guideId} />;
  if (route.name === 'theories' || route.name === 'notes')
    return <TheoryList tab={route.name === 'notes' ? 'notes' : 'theory'} />;
  const theory = theoryOf(exam, route);
  if (exam && theory)
    return (
      <Suspense
        fallback={
          <main className="wrap stack">
            <HomeLink />
            <p className="muted">불러오는 중…</p>
          </main>
        }
      >
        <TheoryView
          key={`${exam.id}/${theory.theory.id}`}
          exam={exam}
          theory={theory.theory}
          note={theory.note}
        />
      </Suspense>
    );
  // 문항이 없는 시험(읽기 자료만)은 시험·풀이·결과 화면 대신 읽기 자료로 안내한다.
  if (exam && !hasQuestions(exam.id)) return <ReadingOnly exam={exam} />;
  if (exam && route.name === 'exam') return <ExamHome key={exam.id} exam={exam} />;
  if (exam && route.name === 'play') return <SessionPage key={exam.id} exam={exam} />;
  if (exam && route.name === 'result')
    return <ResultPage key={route.attemptId} exam={exam} attemptId={route.attemptId} />;
  return (
    <main className="wrap stack">
      <HomeLink />
      <h1>페이지를 찾을 수 없습니다</h1>
    </main>
  );
}

function ReadingOnly({ exam }: { exam: Exam }) {
  return (
    <main className="wrap stack">
      <HomeLink />
      <h1>
        <span className="code">{exam.code}</span> {exam.name}
      </h1>
      <p>이 시험은 아직 모의고사 문항이 없습니다. 읽기 자료만 있습니다.</p>
      <ul>
        {exam.theories.map((t) => (
          <li key={t.id}>
            <a href={paths.theory(exam.id, t.id)} onClick={onLinkClick} lang={t.lang}>
              {t.title}
            </a>
          </li>
        ))}
        {exam.guides.map((g) => (
          <li key={g.id}>
            <a href={paths.guide(exam.id, g.id)} onClick={onLinkClick}>
              {g.title}
            </a>
          </li>
        ))}
      </ul>
    </main>
  );
}
