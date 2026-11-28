// 화면 문구는 시험 언어를 따른다(일본어 시험은 실제 시험처럼 일본어).
const LABELS = {
  ja: {
    home: 'サイトのホーム',
    pos: (n: number, total: number) => `問題 ${n} / ${total}`,
    num: (n: number) => `問題 ${n}`,
    left: '残り時間',
    show: '表示',
    hide: '非表示',
    flag: 'フラグ',
    pause: '一時停止',
    resume: '再開',
    pausedTitle: '一時停止中',
    pausedBody: '残り時間は止まっています。問題は再開するまで表示されません。',
    review: 'レビュー',
    prev: '前の問題',
    next: '次の問題',
    submit: '問題提出',
    scenario: 'シナリオ',
    pick: (n: number) => `${n}つ選択してください。`,
    hint: '行をクリックすると、その問題に移動します。',
    answered: '回答済み',
    unanswered: '未回答',
    colNo: 'No',
    colQ: '問題',
    colFlag: 'フラグ',
    goTo: (n: number, flagged: boolean, answered: boolean) =>
      `問題 ${n}${answered ? '' : '、未回答'}${flagged ? '、フラグあり' : ''}に移動`,
    saveFailed: '結果を保存できませんでした。',
    saveFailedBody:
      'ブラウザの保存容量が足りないか、保存がブロックされている可能性があります。解答はそのまま残っているので、保存容量を空けてからもう一度提出してください。',
    retry: 'もう一度提出',
    confirmTitle: '問題を提出しますか？',
    confirmBody: (unanswered: number, flagged: number) =>
      `提出すると採点して試験を終了します。${
        unanswered ? `未回答が ${unanswered} 問あります。` : 'すべての問題に回答しました。'
      }${flagged ? `フラグ付きの問題が ${flagged} 問あります。` : ''}`,
    confirmNote: '提出すると、試験に戻ることはできません。',
    yes: 'はい',
    no: 'いいえ',
    strike: (k: string) => `選択肢 ${k} に取り消し線を引く`,
    unstrike: (k: string) => `選択肢 ${k} の取り消し線を外す`,
  },
  ko: {
    home: '사이트 홈',
    pos: (n: number, total: number) => `문항 ${n} / ${total}`,
    num: (n: number) => `문항 ${n}`,
    left: '남은 시간',
    show: '표시',
    hide: '숨기기',
    flag: '플래그',
    pause: '일시정지',
    resume: '재개',
    pausedTitle: '일시정지 중',
    pausedBody: '남은 시간이 멈춰 있습니다. 문항은 재개할 때까지 보이지 않습니다.',
    review: '검토',
    prev: '이전 문항',
    next: '다음 문항',
    submit: '제출',
    scenario: '시나리오',
    pick: (n: number) => (n === 1 ? '하나를 고르십시오.' : `${n}개를 고르십시오.`),
    hint: '줄을 누르면 그 문항으로 이동합니다.',
    answered: '답함',
    unanswered: '안 답함',
    colNo: '번호',
    colQ: '문항',
    colFlag: '플래그',
    goTo: (n: number, flagged: boolean, answered: boolean) =>
      `${n}번${answered ? '' : ', 안 답함'}${flagged ? ', 플래그' : ''}으로 이동`,
    saveFailed: '결과를 저장하지 못했습니다.',
    saveFailedBody:
      '브라우저 저장 공간이 부족하거나 저장이 막혀 있을 수 있습니다. 푼 내용은 그대로 남아 있으니, 저장 공간을 정리한 뒤 다시 제출하세요.',
    retry: '다시 제출',
    confirmTitle: '제출하시겠습니까?',
    confirmBody: (unanswered: number, flagged: number) =>
      `제출하면 채점하고 끝납니다. ${
        unanswered ? `답하지 않은 문항이 ${unanswered}개 있습니다.` : '모든 문항에 답했습니다.'
      }${flagged ? ` 플래그한 문항이 ${flagged}개 있습니다.` : ''}`,
    confirmNote: '제출하면 시험으로 돌아갈 수 없습니다.',
    yes: '예',
    no: '아니요',
    strike: (k: string) => `${k} 보기에 취소선 긋기`,
    unstrike: (k: string) => `${k} 보기의 취소선 걷기`,
  },
};

export function splitSessionLabels(lang: string) {
  return lang === 'ja' ? LABELS.ja : LABELS.ko;
}
