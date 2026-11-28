import React from 'react';
import { T } from '../theme/index.js';

/**
 * The one-line notes strip above every view.
 *
 * These are the things the view CANNOT honestly show — a recording with no
 * chart, a step strip with no boundaries, events that could not be read. They
 * used to be return values from `observeRecording` that the consumer had to
 * remember to render; a note nobody renders is a silent degradation, which is
 * the failure mode this whole entry point exists to remove. Renders nothing
 * when there is nothing to say.
 */
export const LensNotes: React.FC<{ notes: readonly string[] }> = ({ notes }) => {
  if (notes.length === 0) return null;
  return (
    <div role="status" style={{ flexShrink: 0 }}>
      {notes.map((note) => (
        <div
          key={note}
          style={{
            padding: "6px 12px",
            fontSize: 12,
            lineHeight: 1.5,
            fontFamily: T.fontSans,
            color: T.textSecondary,
            background: T.bgElevated,
            borderBottom: `1px solid ${T.border}`,
          }}
        >
          <span aria-hidden style={{ marginRight: 6, color: T.warning }}>
            ⚠
          </span>
          {note}
        </div>
      ))}
    </div>
  );
};
