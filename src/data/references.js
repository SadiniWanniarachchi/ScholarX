// One real book in seven referencing styles. [square brackets] mark the italic title.
export const REFERENCE_STYLES = [
  { name: 'APA', full: 'APA 7th', inText: '(Kahneman, 2011)', entry: 'Kahneman, D. (2011). [Thinking, fast and slow]. Farrar, Straus and Giroux.' },
  { name: 'Harvard', full: 'Harvard', inText: '(Kahneman, 2011)', entry: 'Kahneman, D. (2011) [Thinking, fast and slow]. New York: Farrar, Straus and Giroux.' },
  { name: 'MLA', full: 'MLA 9th', inText: '(Kahneman)', entry: 'Kahneman, Daniel. [Thinking, Fast and Slow]. Farrar, Straus and Giroux, 2011.' },
  { name: 'IEEE', full: 'IEEE', inText: '[1]', entry: '&1& D. Kahneman, [Thinking, Fast and Slow]. New York, NY, USA: Farrar, Straus and Giroux, 2011.' },
  { name: 'Chicago', full: 'Chicago 17th, notes and bibliography', inText: 'superscript note number', entry: 'Kahneman, Daniel. [Thinking, Fast and Slow]. New York: Farrar, Straus and Giroux, 2011.' },
  { name: 'OSCOLA', full: 'OSCOLA', inText: 'footnote number', entry: 'Daniel Kahneman, [Thinking, Fast and Slow] (Farrar, Straus and Giroux 2011).' },
  { name: 'Vancouver', full: 'Vancouver', inText: '(1)', entry: '1. Kahneman D. Thinking, fast and slow. New York: Farrar, Straus and Giroux; 2011.' },
];
