import { useState } from 'react';

/** Read-only display of an average (e.g. 4.3 ★). */
export function RatingValue({ value }: { value: number | null | undefined }) {
  if (value === null || value === undefined) return <span className="muted">No ratings yet</span>;
  return (
    <span className="rating-value">
      <span className="star on">★</span> {value.toFixed(1)}
    </span>
  );
}

/** Interactive 1-5 star input. */
export function StarInput({
  value,
  onChange,
  disabled,
}: {
  value: number | null;
  onChange: (v: number) => void;
  disabled?: boolean;
}) {
  const [hover, setHover] = useState(0);
  const shown = hover || value || 0;
  return (
    <span className="stars" role="radiogroup" aria-label="Your rating" onMouseLeave={() => setHover(0)}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={`${n} star${n > 1 ? 's' : ''}`}
          className={`star ${n <= shown ? 'on' : ''}`}
          disabled={disabled}
          onMouseEnter={() => setHover(n)}
          onClick={() => onChange(n)}
        >
          ★
        </button>
      ))}
    </span>
  );
}
