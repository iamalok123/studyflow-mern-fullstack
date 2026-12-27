/** Reveals a heading word by word. Screen readers get the plain text. */
const WordsIn = ({ text, delay = 0, step = 70, accent }: { text: string; delay?: number; step?: number; accent?: string }) => (
  <>
    <span className='sr-only'>{text}</span>
    <span aria-hidden='true'>
      {text.split(' ').map((word, index) => (
        <span key={index} className={`word-in ${word === accent ? 'text-shine' : ''}`} style={{ animationDelay: `${delay + index * step}ms` }}>
          {word}{'\u00A0'}
        </span>
      ))}
    </span>
  </>
);

export default WordsIn;
