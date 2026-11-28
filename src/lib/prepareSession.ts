import { itemCount, type Exam, type Question } from '../data/schema.ts';
import { flattenQuestion } from './items.ts';
import { shuffle } from './scoring.ts';
import {
  createSession,
  mockMinutes,
  pickMixedMock,
  pickMockQuestions,
  pickScenarioMock,
  pickSetMock,
  type Session,
} from './session.ts';

export type SessionSelection =
  | { mode: 'mock'; count: number; setId?: string }
  | { mode: 'mix' }
  | { mode: 'practice'; count: number | 'all' }
  | { mode: 'review'; wrongKeys: string[] };

function timedMock(exam: Exam, questions: Question[], label?: string) {
  const count = questions.reduce((sum, q) => sum + itemCount(q), 0);
  return createSession(exam, questions, 'mock', { minutes: mockMinutes(exam, count), label });
}

export function prepareSession(exam: Exam, pool: Question[], selection: SessionSelection): Session {
  switch (selection.mode) {
    case 'mix': {
      const picked = pickMixedMock(exam, pool);
      return timedMock(
        exam,
        picked.questions,
        `무작위 조합 · ${picked.sets.map((s) => s.name).join(', ')}`,
      );
    }
    case 'mock': {
      const { setId, count } = selection;
      const label = exam.sets.find((s) => s.id === setId)?.name;
      if (exam.mock.scenarios) {
        const picked = pickScenarioMock(exam, pool, setId);
        return timedMock(
          exam,
          picked.questions,
          [label, `시나리오 ${picked.scenarios.join('·')}`].filter(Boolean).join(' · '),
        );
      }
      if (setId !== undefined) return timedMock(exam, pickSetMock(exam, pool, setId), label);
      return createSession(exam, pickMockQuestions(exam, pool, count), 'mock', {
        minutes: mockMinutes(exam, count),
      });
    }
    case 'practice': {
      const picked: Question[] = [];
      let count = 0;
      for (const q of shuffle(pool)) {
        if (selection.count !== 'all' && count >= selection.count) break;
        picked.push(q);
        count += itemCount(q);
      }
      return createSession(exam, picked, 'practice');
    }
    case 'review': {
      const onlyKeys = new Set(selection.wrongKeys);
      const picked = pool.filter((q) => flattenQuestion(q).some((item) => onlyKeys.has(item.key)));
      return createSession(exam, shuffle(picked), 'review', { onlyKeys });
    }
  }
}
