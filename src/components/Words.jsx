import { Fragment } from 'react';
import { usePhone } from '../scene/Scene';

// A heading that rises word by word out of its own baseline when it comes on screen (phones only, see index.css).
// It stays ordinary text for search engines, screen readers and the wide page.
export function Words({ children, from = 0, last }) {
  const phone = usePhone();
  if (!phone) return children;
  const words = String(children).split(' ');
  return words.map((w, i) => (
    <Fragment key={`${w}${i}`}>
      {i > 0 && ' '}
      <span className="w" style={{ '--i': i + from }}><i>{last && i === words.length - 1 ? last(w) : w}</i></span>
    </Fragment>
  ));
}

// Every service heading gets the mark a student's hand would leave: a highlighter, a focus ring, a red pencil, a fitted line...
const marker = (w) => <span className="mark-highlight">{w}</span>;
// "proofreading" is first misspelt, then struck out and corrected in red. The real text is always spelt right.
const pencil = (w) => (
  <>
    {w.slice(0, 7)}<span className="mark-fix">{w[7]}</span>{w.slice(8)}
  </>
);
export const lastWord = { essay: marker, editing: pencil };

const dots = [[4, 27], [22, 22], [38, 28], [52, 19], [70, 23], [88, 15], [103, 21], [121, 13], [138, 17], [156, 9], [172, 13], [190, 5]];
export function Mark({ shot }) {
  if (shot === 'data') {
    return (
      <svg className="mark" viewBox="0 0 200 34" width="200" height="34" aria-hidden="true">
        {dots.map(([x, y], i) => <circle key={x} cx={x} cy={y} r="2.4" fill="#FDF3E1" style={{ '--i': i }} />)}
        <path pathLength="1" d="M2 29 C60 24 130 16 197 5" stroke="#E4553F" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      </svg>
    );
  }
  if (shot === 'presentation') {
    return (
      <svg className="mark" viewBox="0 0 120 34" width="120" height="34" aria-hidden="true">
        {[13, 19, 16, 26, 34].map((h, i) => <rect key={h} x={i * 25} y={34 - h} width="18" height={h} fill={i > 2 ? '#FFC65C' : '#7FB0A2'} style={{ '--i': i }} />)}
      </svg>
    );
  }
  if (shot === 'dissertation') {
    return (
      <svg className="mark" viewBox="0 0 240 16" width="240" height="16" aria-hidden="true">
        <path pathLength="1" d="M1 8 H239" stroke="#FFC65C" strokeWidth="2" fill="none" />
        {[1, 48, 96, 144, 192, 239].map((x, i) => <circle key={x} cx={Math.min(236, Math.max(4, x))} cy="8" r={i === 5 ? 4 : 3} fill={i === 5 ? '#FFC65C' : '#0C0806'} stroke="#FFC65C" strokeWidth="1.6" style={{ '--i': i * 2 }} />)}
      </svg>
    );
  }
  return null;
}
