import { useEffect, useRef } from 'react';
import { splitSessionLabels } from './splitSessionLabels.ts';

interface Props {
  lang: string;
  unanswered: number;
  flagged: number;
  onCancel: () => void;
  onSubmit: () => void;
}

export function SubmitDialog({ lang, unanswered, flagged, onCancel, onSubmit }: Props) {
  const t = splitSessionLabels(lang);
  const noRef = useRef<HTMLButtonElement>(null);
  const yesRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    noRef.current?.focus();
  }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
      if (e.key !== 'Tab') return;
      const first = noRef.current;
      const last = yesRef.current;
      if (document.activeElement !== (e.shiftKey ? last : first)) {
        e.preventDefault();
        (e.shiftKey ? last : first)?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onCancel]);

  return (
    <div
      className="sv-modal-bg"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div
        className="sv-modal"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="sv-confirm-h"
        aria-describedby="sv-confirm-p"
      >
        <h3 id="sv-confirm-h">{t.confirmTitle}</h3>
        <p id="sv-confirm-p">{t.confirmBody(unanswered, flagged)}</p>
        <p className="sv-modal-note">{t.confirmNote}</p>
        <div className="sv-modal-btns">
          <button type="button" className="btn" ref={noRef} onClick={onCancel}>
            {t.no}
          </button>
          <button type="button" className="btn primary" ref={yesRef} onClick={onSubmit}>
            {t.yes}
          </button>
        </div>
      </div>
    </div>
  );
}
