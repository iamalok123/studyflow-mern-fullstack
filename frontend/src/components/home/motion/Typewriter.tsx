import { useEffect, useState } from 'react';

const reduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** Types each phrase, pauses, deletes it and moves to the next. */
export const useTypewriter = (phrases: string[], { typeMs = 45, deleteMs = 22, holdMs = 1800 } = {}) => {
  const [index, setIndex] = useState(0);
  const [text, setText] = useState(() => (reduced() ? phrases[0] : ''));
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (reduced()) return;
    const phrase = phrases[index % phrases.length];
    let delay = deleting ? deleteMs : typeMs;
    if (!deleting && text === phrase) delay = holdMs;
    const timer = window.setTimeout(() => {
      if (!deleting && text === phrase) return setDeleting(true);
      if (deleting && text === '') {
        setDeleting(false);
        return setIndex((value) => value + 1);
      }
      setText(deleting ? phrase.slice(0, text.length - 1) : phrase.slice(0, text.length + 1));
    }, delay);
    return () => window.clearTimeout(timer);
  }, [text, deleting, index, phrases, typeMs, deleteMs, holdMs]);

  return text;
};

const Typewriter = ({ phrases, className }: { phrases: string[]; className?: string }) => {
  const text = useTypewriter(phrases);
  return (
    <span className={className}>
      {text}
      <span className='caret ml-0.5 inline-block h-[1.1em] w-[2px] translate-y-[0.15em] bg-brand' aria-hidden='true' />
    </span>
  );
};

export default Typewriter;
