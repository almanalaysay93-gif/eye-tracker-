import type { Ref } from 'react';
import { withBase } from '../config/basePath';

export interface RoundNavProps {
  readonly current: number;
  readonly total: number;
  readonly label: string;
  readonly prevLabel: string;
  readonly nextLabel: string;
  readonly contentsLabel: string;
  readonly prevDisabled: boolean;
  readonly nextDisabled: boolean;
  readonly contentsOpen: boolean;
  readonly contentsId: string;
  readonly contentsRef?: Ref<HTMLButtonElement>;
  readonly onPrev: () => void;
  readonly onNext: () => void;
  readonly onContents: () => void;
}

interface RoundButtonProps {
  readonly art: string;
  readonly label: string;
  readonly disabled?: boolean;
  readonly onClick: () => void;
  readonly buttonRef?: Ref<HTMLButtonElement>;
  readonly expanded?: boolean;
  readonly controls?: string;
}

function RoundButton({ art, label, disabled = false, onClick, buttonRef, expanded, controls }: RoundButtonProps) {
  return (
    <button
      ref={buttonRef}
      type="button"
      className="pc-round"
      aria-label={label}
      aria-disabled={disabled || undefined}
      aria-expanded={expanded}
      aria-controls={controls}
      aria-haspopup={controls ? 'dialog' : undefined}
      onClick={() => {
        if (!disabled) onClick();
      }}
    >
      <img className="pc-round__art" src={withBase(`/papercut/${art}`)} width={44} height={47} alt="" aria-hidden="true" />
    </button>
  );
}

/** Round paper nav buttons 27 (previous), 29 (contents), 28 (next). Spec section 6 Nav. */
export function RoundNav(props: RoundNavProps) {
  return (
    <nav className="pc-round-nav" aria-label={props.label}>
      <span className="pc-progress">{props.current} / {props.total}</span>
      <RoundButton art="27-previous.svg" label={props.prevLabel} disabled={props.prevDisabled} onClick={props.onPrev} />
      <RoundButton
        art="29-contents.svg"
        label={props.contentsLabel}
        onClick={props.onContents}
        buttonRef={props.contentsRef}
        expanded={props.contentsOpen}
        controls={props.contentsId}
      />
      <RoundButton art="28-next.svg" label={props.nextLabel} disabled={props.nextDisabled} onClick={props.onNext} />
    </nav>
  );
}
