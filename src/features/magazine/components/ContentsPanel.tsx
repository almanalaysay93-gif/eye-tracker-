import { useEffect, useRef, type KeyboardEvent } from 'react';
import { withBase } from '@shared/config';

export interface ContentsEntry {
  readonly id: string;
  readonly label: string;
}

export interface ContentsPanelProps {
  readonly id: string;
  readonly title: string;
  readonly closeLabel: string;
  readonly entries: readonly ContentsEntry[];
  readonly activeId: string;
  readonly onSelect: (id: string) => void;
  readonly onClose: () => void;
}

/** Contents panel (R10, UT-PANEL): modal dialog, focus trapped, Escape closes. */
export function ContentsPanel({ id, title, closeLabel, entries, activeId, onSelect, onClose }: ContentsPanelProps) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    panelRef.current?.querySelector<HTMLElement>('.pc-contents__link')?.focus();
  }, []);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      onClose();
      return;
    }
    if (event.key !== 'Tab' || !panelRef.current) return;
    const focusable = Array.from(panelRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'));
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (!first || !last) return;
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  return (
    <div className="pc-contents-scrim" onClick={onClose}>
      <div
        ref={panelRef}
        id={id}
        data-lenis-prevent=""
        className="pc-contents"
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${id}-title`}
        onKeyDown={onKeyDown}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="pc-contents__head">
          <h2 id={`${id}-title`} className="pc-contents__title">{title}</h2>
          <button type="button" className="pc-round pc-round--close" aria-label={closeLabel} onClick={onClose}>
            <img className="pc-round__art" src={withBase('/papercut/30-close.svg')} width={44} height={47} alt="" aria-hidden="true" />
          </button>
        </div>
        <ol className="pc-contents__list">
          {entries.map((entry) => (
            <li key={entry.id}>
              <a
                href={`#${entry.id}`}
                data-paper="" className="pc-contents__link"
                aria-current={entry.id === activeId ? 'true' : undefined}
                onClick={(event) => {
                  event.preventDefault();
                  onSelect(entry.id);
                }}
              >
                {entry.label}
              </a>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
