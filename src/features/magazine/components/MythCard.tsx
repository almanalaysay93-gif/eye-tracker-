interface MythCardProps {
  readonly myth: string;
  readonly fact: string;
  readonly mythLabel: string;
  readonly factLabel: string;
}

export function MythCard({ myth, fact, mythLabel, factLabel }: MythCardProps) {
  return (
    <li data-paper="" className="pc-myth">
      <div className="pc-myth__claim">
        <strong>{mythLabel}</strong>
        <p className="pc-body">{myth}</p>
      </div>
      <div className="pc-myth__fact">
        <strong>
          <svg aria-hidden="true" viewBox="0 0 24 20" width="20" height="16">
            <path d="M2 10L9 17 22 2" fill="none" stroke="currentColor" strokeWidth="3" />
          </svg>
          {factLabel}
        </strong>
        <p className="pc-body">{fact}</p>
      </div>
    </li>
  );
}
