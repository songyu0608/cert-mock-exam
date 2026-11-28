import type { Exam } from '../data/schema.ts';
import { itemSummary, stemLead, type Item } from '../lib/items.ts';
import { isTouched } from '../lib/scoring.ts';
import type { Session } from '../lib/session.ts';
import { splitSessionLabels } from './splitSessionLabels.ts';

interface Props {
  exam: Exam;
  session: Session;
  itemsByKey: Map<string, Item>;
  answeredCount: number;
  flagCount: number;
  onJump: (index: number) => void;
}

export function SessionReview({
  exam,
  session,
  itemsByKey,
  answeredCount,
  flagCount,
  onJump,
}: Props) {
  const t = splitSessionLabels(exam.lang);
  const total = session.itemKeys.length;
  // 한 칸 화면은 정답 단서가 될 수 있는 요약 대신 지문의 첫 문장으로 문항을 가리킨다.
  const onePane = exam.scenarios.length === 0;
  return (
    <div className="sv-review-in">
      <div className="sv-review-head">
        <h2 id="sv-review-h">{t.review}</h2>
        <div className="sv-stats">
          <span>
            {t.answered} <b>{answeredCount}</b> / {total}
          </span>
          <span>
            {t.unanswered} <b>{total - answeredCount}</b>
          </span>
          <span>
            {t.flag} <b>{flagCount}</b>
          </span>
        </div>
      </div>
      <p className="sv-hint">{t.hint}</p>
      <div className="sv-table">
        <table>
          <thead>
            <tr>
              <th scope="col" className="c-no">
                {t.colNo}
              </th>
              <th scope="col">{t.colQ}</th>
              <th scope="col" className="c-flag">
                {t.colFlag}
              </th>
            </tr>
          </thead>
          <tbody lang={exam.lang}>
            {session.itemKeys.map((k, n) => {
              const it = itemsByKey.get(k);
              const f = !!session.flagged[k];
              const locked = !!session.locked[k];
              const answered = isTouched(session.answers[k], session.views[k]);
              return (
                <tr
                  key={k}
                  className={`${n === session.current ? 'cur' : ''}${locked ? ' locked' : ''}`}
                  tabIndex={locked ? -1 : 0}
                  aria-disabled={locked || undefined}
                  aria-label={t.goTo(n + 1, f, answered)}
                  onClick={() => onJump(n)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onJump(n);
                    }
                  }}
                >
                  <td className="c-no">
                    <span className="sv-no">{n + 1}</span>
                    {!answered && <span className="sv-unans">{t.unanswered}</span>}
                  </td>
                  <td>{it ? (onePane ? stemLead(it) : itemSummary(it)) : '—'}</td>
                  <td className="c-flag">{f ? '✓' : ''}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
