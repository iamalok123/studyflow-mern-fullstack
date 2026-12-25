const FENCE = /^\s*(`{3,}|~{3,})(.*)$/;
const LIST_ITEM = /^\s{0,3}(?:[•·]|(?:[-+*]|\d{1,9}[.)])(?:\s|$))/;
const HEADING = /^#{1,6}\s/;
// Link definitions, footnotes and raw HTML can affect or span other blocks, so those answers stay whole.
const NEEDS_WHOLE_TEXT = /^\s{0,3}(?:\[[^\]\n]+\]:|<(?:!--|pre|script|style|textarea))/im;

/**
 * Cuts markdown into pieces that render the same alone as together, so finished pieces can be memoised
 * while the last one is still being written. Fences, lists and tables are never cut.
 */
export const splitBlocks = (text: string): string[] => {
  if (NEEDS_WHOLE_TEXT.test(text)) return [text];

  const blocks: string[] = [];
  let current: string[] = [];
  let fence = '';
  let isList = false;
  let afterBlank = false;

  const close = () => {
    if (current.length) blocks.push(current.join('\n').trimEnd());
    current = [];
  };

  for (const line of text.split('\n')) {
    const marker = FENCE.exec(line);
    if (fence) {
      current.push(line);
      if (marker && marker[1].startsWith(fence) && !marker[2].trim()) fence = '';
      continue;
    }
    if (!line.trim()) {
      if (current.length) current.push(line);
      afterBlank = true;
      continue;
    }

    const isItem = LIST_ITEM.test(line);
    const continues = /^(?: {2,}|\t)/.test(line) || (isList && isItem);
    if ((afterBlank && !continues) || HEADING.test(line)) close();
    if (!current.length) isList = isItem;
    else if (isItem) isList = true;
    // A backtick in the info string means inline code such as ```x```, not an opening fence.
    if (marker && !(marker[1][0] === '`' && marker[2].includes('`'))) fence = marker[1];
    current.push(line);
    afterBlank = false;
  }
  close();
  return blocks;
};
