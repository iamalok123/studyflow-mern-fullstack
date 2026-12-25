const TABLE_ROW = /^\s*\|/;

const openFence = (lines: string[]) => {
  let fence = '';
  for (const line of lines) {
    const marker = /^\s*(`{3,}|~{3,})(.*)$/.exec(line);
    if (!marker) continue;
    if (!fence) fence = marker[1];
    else if (marker[1].startsWith(fence) && !marker[2].trim()) fence = '';
  }
  return fence;
};

const countOf = (text: string, pattern: RegExp) => text.match(pattern)?.length ?? 0;

const completeLine = (line: string) => {
  // A lone marker says nothing yet, and "-" under a paragraph would briefly turn it into a heading.
  if (/^\s*(?:[-+*=•·_]+|#{1,6}|\d{1,9}[.)]|`{1,2}|>)\s*$/.test(line)) return '';

  const prefix = /^\s*(?:(?:[-+*•·]|\d{1,9}[.)]|#{1,6}|>)\s+)*/.exec(line)?.[0] ?? '';
  let text = line
    .slice(prefix.length)
    .replace(/\s*\(P[ages]{0,4}[\d\s,–-]*$/, '')
    .replace(/\[([^\]]*)\]\([^)]*$/, '$1');

  if (countOf(text, /`/g) % 2 === 1) return prefix + (text.endsWith('`') ? text.slice(0, -1) : `${text}\``);

  const outsideCode = text.replace(/`[^`]*`/g, '');
  if (countOf(outsideCode, /\*\*/g) % 2 === 1) {
    text = text.replace(/\s+$/, '');
    if (text.endsWith('**')) return prefix + text.slice(0, -2);
    return `${prefix}${text.replace(/\*$/, '')}**`;
  }
  // An opening * is one that touches the word after it; "2 * 3" is left alone.
  const singles = outsideCode.replace(/\*\*/g, '');
  if (/(?:^|[\s(])\*[^\s*][^*]*$/.test(singles)) return `${prefix}${text.trimEnd()}*`;
  return prefix + text.replace(/(^|\s)\*{1,2}$/, '$1');
};

/** Closes or hides half-written syntax at the end of a streaming answer so raw markers never flash. */
export const completePartial = (block: string): string => {
  const lines = block.split('\n');
  const last = lines[lines.length - 1];

  if (openFence(lines.slice(0, -1))) {
    return /^\s*(?:`{1,2}|~{1,2})$/.test(last) ? lines.slice(0, -1).join('\n') : block;
  }
  if (/^\s*(?:`{3,}|~{3,})/.test(last)) {
    // A closed block is left alone; an opening line waits until its language is complete.
    return openFence(lines) ? lines.slice(0, -1).join('\n') : block;
  }

  // A table's first row reads as raw pipes until the divider under it is complete.
  let start = lines.length;
  while (start > 0 && TABLE_ROW.test(lines[start - 1])) start--;
  const table = lines.slice(start);
  if (table.length === 1 || (table.length === 2 && countOf(table[1], /-+[:\s]*\|/g) < countOf(table[0], /\|/g) - 1)) {
    return lines.slice(0, start).join('\n');
  }

  return [...lines.slice(0, -1), completeLine(last)].join('\n');
};
