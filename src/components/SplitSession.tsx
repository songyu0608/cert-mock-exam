// 시나리오형 시험(예: CCAR-F)과 mock.layout이 exam인 시험(예: CCAO-F, CCAR-P)의 실전 모의고사 화면.
// 시나리오형은 왼쪽에 지금 문항 번호와 시나리오, 오른쪽에 문제와 보기를 둔다(2단).
// 시나리오가 없는 시험은 한 칸에 문항 번호, 문제, 보기를 둔다(1단).
// 위의 一時停止·フラグ·残り時間, 보기 취소선, 아래의 レビュー·이전·다음은 두 경우 모두 같다.
import { HomeLink } from './HomeLink.tsx';
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type Dispatch,
  type SetStateAction,
} from 'react';
import type { Exam } from '../data/schema.ts';
import type { Item } from '../lib/items.ts';
import type { Answer } from '../lib/scoring.ts';
import { sessionLabel, toggleStrike, type Session } from '../lib/session.ts';
import { QuestionView } from './QuestionView.tsx';
import { SessionChoices } from './SessionChoices.tsx';
import { SessionReview } from './SessionReview.tsx';
import { SubmitDialog } from './SubmitDialog.tsx';
import { Timer } from './Timer.tsx';
import { splitSessionLabels } from './splitSessionLabels.ts';

interface Props {
  exam: Exam;
  itemsByKey: Map<string, Item>;
  session: Session;
  setSession: Dispatch<SetStateAction<Session | null>>;
  /** 지금 문항(SessionPage가 찾아 둔 것) */
  item: Item;
  /** 문항 이동(잠금 처리는 SessionPage가 한다) */
  go: (to: number) => void;
  answeredCount: number;
  onAnswer: (answer: Answer) => void;
  onFlag: () => void;
  onPause: () => void;
  onExpire: () => void;
  onSubmit: () => void;
  saveFailed: boolean;
}

export function SplitSession({
  exam,
  itemsByKey,
  session,
  setSession,
  item,
  go,
  answeredCount,
  onAnswer,
  onFlag,
  onPause,
  onExpire,
  onSubmit,
  saveFailed,
}: Props) {
  const t = splitSessionLabels(exam.lang);
  const [review, setReview] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [scenarioOpen, setScenarioOpen] = useState(true);
  const reviewRef = useRef<HTMLElement>(null);
  const qRef = useRef<HTMLElement>(null);
  const scRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLElement>(null);
  const submitRef = useRef<HTMLButtonElement>(null);
  const wasConfirming = useRef(false);

  const total = session.itemKeys.length;
  const i = session.current;
  const key = item.key;
  const flagged = !!session.flagged[key];
  const flagCount = Object.keys(session.flagged).length;
  const scenario = item.scenarioId
    ? exam.scenarios.find((s) => s.id === item.scenarioId)
    : undefined;
  const prevLocked = i > 0 && !!session.locked[session.itemKeys[i - 1]!];
  const paused = session.pausedAt !== undefined;
  const resumeRef = useRef<HTMLButtonElement>(null);

  // 문항을 옮기면 문제 칸은 맨 위로, 시나리오가 바뀌면 시나리오 칸도 맨 위로.
  useLayoutEffect(() => {
    qRef.current?.scrollTo?.(0, 0);
    stageRef.current?.scrollTo?.(0, 0);
  }, [key]);
  useLayoutEffect(() => {
    scRef.current?.scrollTo?.(0, 0);
  }, [item.scenarioId]);
  // レビュー는 열 때마다 1번부터 보이게 맨 위에서 시작한다.
  useLayoutEffect(() => {
    if (review) reviewRef.current?.scrollTo?.(0, 0);
  }, [review]);

  // 확인창을 닫으면(いいえ·Escape·바깥 누름) 포커스를 問題提出 버튼으로 돌려준다.
  useEffect(() => {
    if (wasConfirming.current && !confirming) submitRef.current?.focus();
    wasConfirming.current = confirming;
  }, [confirming]);

  // 일시정지하면 재개 버튼으로 포커스를 옮긴다(가려진 문제 칸에 포커스가 남지 않게).
  useEffect(() => {
    if (paused) resumeRef.current?.focus();
  }, [paused]);

  const openReview = () => {
    setConfirming(false);
    setReview(true);
  };
  const jump = (n: number) => {
    if (session.locked[session.itemKeys[n]!]) return;
    setReview(false);
    go(n);
  };
  const next = () => (i < total - 1 ? go(i + 1) : openReview());

  const toggleTimer = () => setSession((s) => (s ? { ...s, timerHidden: !s.timerHidden } : s));
  const strike = (option: number) => setSession((s) => (s ? toggleStrike(s, key, option) : s));

  const body = item.body;
  const choiceBody =
    !item.context && (body.type === 'single' || body.type === 'multi') ? body : undefined;
  // 시나리오가 없는 시험은 왼쪽 칸 없이 한 칸으로 그린다.
  const onePane = exam.scenarios.length === 0;
  const num = (
    <h2 className="sv-num" id="sv-num">
      {t.num(i + 1)}
    </h2>
  );

  return (
    // 조작 문구는 시험 언어로 읽히게 하고, 한국어인 회차명만 따로 ko로 둔다.
    <div className="sv" lang={exam.lang}>
      <header className="sv-bar" inert={confirming}>
        <div className="sv-bar-in">
          <HomeLink label={t.home} />
          <div className="session-heading">
            <span className="code">{exam.code}</span>
            <span className="bar-title">
              <span className="bar-mode" lang="ko">
                {sessionLabel(session)} ·
              </span>{' '}
              <span>{review ? t.review : t.pos(i + 1, total)}</span>
            </span>
          </div>
          {session.deadline && (
            <button
              type="button"
              className="sv-pause"
              aria-pressed={paused}
              aria-label={paused ? t.resume : t.pause}
              title={paused ? t.resume : t.pause}
              onClick={onPause}
            >
              <svg viewBox="0 0 16 16" aria-hidden="true">
                {paused ? <path d="M4.5 2.5v11l9-5.5z" /> : <path d="M4.5 2.5v11M11.5 2.5v11" />}
              </svg>
              <span className="sv-pause-t">{paused ? t.resume : t.pause}</span>
            </button>
          )}
          {!review && (
            <button
              type="button"
              className="sv-flag"
              aria-pressed={flagged}
              disabled={paused}
              onClick={onFlag}
            >
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M3.5 14.5V2h8.5l-2 3 2 3H3.5" />
              </svg>
              {flagged ? `✓ ${t.flag}` : t.flag}
            </button>
          )}
          {session.deadline && (
            <div className="sv-clock">
              <span className="sv-clock-label">{t.left}</span>
              <Timer
                deadline={session.deadline}
                onExpire={onExpire}
                hidden={!!session.timerHidden}
                label={t.left}
                pausedAt={session.pausedAt}
              />
              <button
                type="button"
                className="btn sm sv-tv"
                aria-pressed={!!session.timerHidden}
                onClick={toggleTimer}
              >
                {session.timerHidden ? t.show : t.hide}
              </button>
            </div>
          )}
        </div>
        <div className="meter">
          <i style={{ width: `${(answeredCount / total) * 100}%` }} />
        </div>
      </header>

      {saveFailed && (
        <div className="sv-alert" role="alert" inert={confirming}>
          <b>{t.saveFailed}</b> <span className="small">{t.saveFailedBody}</span>{' '}
          <button type="button" className="btn sm primary" onClick={onSubmit}>
            {t.retry}
          </button>
        </div>
      )}

      {paused ? (
        // 일시정지 중에는 문제·시나리오·レビュー를 가린다(멈춘 시간에 문제를 읽지 않게).
        <main className="sv-paused" inert={confirming} aria-labelledby="sv-paused-h">
          <div className="sv-paused-in">
            <h2 id="sv-paused-h">{t.pausedTitle}</h2>
            <p>{t.pausedBody}</p>
            <button type="button" className="btn primary" ref={resumeRef} onClick={onPause}>
              {t.resume}
            </button>
          </div>
        </main>
      ) : review ? (
        <main
          className="sv-review"
          ref={reviewRef}
          aria-labelledby="sv-review-h"
          inert={confirming}
        >
          <SessionReview
            exam={exam}
            session={session}
            itemsByKey={itemsByKey}
            answeredCount={answeredCount}
            flagCount={flagCount}
            onJump={jump}
          />
        </main>
      ) : (
        <main className={`sv-stage${onePane ? ' one' : ''}`} ref={stageRef} inert={confirming}>
          {!onePane && (
            <section
              className={`sv-pane sv-sc${scenarioOpen ? '' : ' closed'}`}
              ref={scRef}
              aria-labelledby="sv-num"
            >
              <div className="sv-pane-in">
                {num}
                {scenario && (
                  <>
                    <button
                      type="button"
                      className="sv-sc-toggle"
                      aria-expanded={scenarioOpen}
                      onClick={() => setScenarioOpen((o) => !o)}
                    >
                      {t.scenario}
                    </button>
                    <p className="sv-sc-text" lang={exam.lang}>
                      {scenario.description}
                    </p>
                  </>
                )}
              </div>
            </section>
          )}
          <section className="sv-pane sv-q" ref={qRef} aria-labelledby="sv-num">
            <div className="sv-pane-in">
              {onePane && num}
              {choiceBody ? (
                <SessionChoices
                  body={choiceBody}
                  session={session}
                  itemKey={key}
                  lang={exam.lang}
                  onChange={onAnswer}
                  onStrike={strike}
                />
              ) : (
                // 시나리오형 시험에 다른 유형이 섞이면 기존 문항 화면으로 그린다.
                <QuestionView
                  key={key}
                  exam={exam}
                  item={item}
                  view={session.views[key]!}
                  answer={session.answers[key]!}
                  onChange={onAnswer}
                  reveal={false}
                  disabled={!!session.locked[key]}
                  number={i + 1}
                  scenarioOpen={false}
                />
              )}
            </div>
          </section>
        </main>
      )}

      <footer className={`sv-foot${paused ? ' off' : ''}`} inert={confirming || paused}>
        {review ? (
          <div className="sv-foot-in">
            <span className="sv-sp" />
            <button
              type="button"
              className="btn primary"
              ref={submitRef}
              onClick={() => setConfirming(true)}
            >
              {t.submit}
            </button>
          </div>
        ) : (
          <div className="sv-foot-in">
            <button type="button" className="btn" onClick={openReview}>
              {t.review}
              {flagCount > 0 && (
                <span className="sv-count">
                  {t.flag} {flagCount}
                </span>
              )}
            </button>
            <span className="sv-sp" />
            <button
              type="button"
              className="btn"
              onClick={() => go(i - 1)}
              disabled={i === 0 || prevLocked}
            >
              {t.prev}
            </button>
            <button type="button" className="btn primary" onClick={next}>
              {t.next}
            </button>
          </div>
        )}
      </footer>

      {confirming && (
        <SubmitDialog
          lang={exam.lang}
          unanswered={total - answeredCount}
          flagged={flagCount}
          onCancel={() => setConfirming(false)}
          onSubmit={() => {
            setConfirming(false);
            onSubmit();
          }}
        />
      )}
    </div>
  );
}
