import type { ItemBody } from '../lib/items.ts';
import { correctCount, type Answer } from '../lib/scoring.ts';
import type { Session } from '../lib/session.ts';
import { Markdown } from './Markdown.tsx';
import { splitSessionLabels } from './splitSessionLabels.ts';

const KEYS = 'ABCDEFGHIJKLMNOP';

interface Props {
  body: Extract<ItemBody, { type: 'single' | 'multi' }>;
  session: Session;
  itemKey: string;
  lang: string;
  onChange: (answer: Answer) => void;
  onStrike: (option: number) => void;
}

export function SessionChoices({ body, session, itemKey, lang, onChange, onStrike }: Props) {
  const labels = splitSessionLabels(lang);
  const view = session.views[itemKey];
  const order = view?.type === body.type ? view.order : body.options.map((_, n) => n);
  const answer = session.answers[itemKey]!;
  const struck = session.struck?.[itemKey] ?? [];
  const locked = !!session.locked[itemKey];
  const isMulti = body.type === 'multi';
  const chosen = (oi: number) =>
    answer.type === 'single'
      ? answer.choice === oi
      : answer.type === 'multi' && answer.choices.includes(oi);
  const toggle = (oi: number) => {
    if (locked || struck.includes(oi)) return;
    if (answer.type === 'single') onChange({ type: 'single', choice: oi });
    if (answer.type === 'multi') {
      const set = new Set(answer.choices);
      if (set.has(oi)) set.delete(oi);
      else set.add(oi);
      onChange({ type: 'multi', choices: [...set].sort((a, b) => a - b) });
    }
  };
  return (
    <div lang={lang}>
      <div className="q-text">
        <Markdown>{body.stem}</Markdown>
      </div>
      <p className="q-inst">{labels.pick(correctCount(body))}</p>
      <div className="opts" role={isMulti ? 'group' : 'radiogroup'}>
        {order.map((oi, pos) => {
          const off = struck.includes(oi);
          const c = chosen(oi);
          const k = KEYS[pos] ?? String(pos + 1);
          return (
            <div
              key={oi}
              className={`opt sv-opt${c ? ' sel' : ''}${off ? ' struck' : ''}`}
              onContextMenu={(e) => {
                if (locked) return;
                e.preventDefault();
                onStrike(oi);
              }}
            >
              <label className="sv-opt-main">
                <input
                  type={isMulti ? 'checkbox' : 'radio'}
                  name={itemKey}
                  checked={c}
                  disabled={locked || off}
                  onChange={() => toggle(oi)}
                />
                <span className="k" aria-hidden="true">
                  {k}
                </span>
                <span className="t">
                  <Markdown inline>{body.options[oi]!.text}</Markdown>
                </span>
              </label>
              <button
                type="button"
                className="sv-strike"
                aria-pressed={off}
                aria-label={off ? labels.unstrike(k) : labels.strike(k)}
                title={off ? labels.unstrike(k) : labels.strike(k)}
                disabled={locked}
                onClick={() => onStrike(oi)}
              >
                <s aria-hidden="true">ab</s>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
