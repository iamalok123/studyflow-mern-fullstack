/** Tidies the model's habits (bullet characters, unclosed asterisks, unfenced code) into plain markdown. */

const DOCUMENT_TAG = /^[ \t]*[-*•·]?\s*(?:\*|_)*Based on the document:?\s*(?:\*|_)*[ \t]*/im;
const GENERAL_TAG =
  /^[ \t]*[-*•·]?\s*(?:\*|_)*Not covered in the document\.?\s*Based on general knowledge:?\s*(?:\*|_)*[ \t]*/im;

/** Turns the "Based on ..." line into a callout. Runs once on the whole answer because only the first match counts. */
export const markSource = (text: string) =>
  text
    .replace(DOCUMENT_TAG, '> **Based on the document**\n\n')
    .replace(GENERAL_TAG, '> **Not covered in the document. Based on general knowledge:**\n\n');

const TAG_PHRASES = ['based on the document', 'not covered in the document. based on general knowledge'];

/** True while the "Based on ..." line is still being typed, so it doesn't show as plain text first. */
export const isPartialSource = (text: string) => {
  const start = text.replace(/[*_:]/g, '').trim().toLowerCase();
  return TAG_PHRASES.some((phrase) => phrase.startsWith(start));
};

const CODE_LABEL =
  /^([ \t]*[-*•·]?\s*(?:Syntax|Example|Code|Query):\s*)(?:(sql|javascript|js|python|html|css|json|java|cpp|csharp|bash|sh|ts|typescript)\s+)?(.*)$/i;
const SQL_LINE =
  /^(SELECT|FROM|WHERE|INNER\s+JOIN|LEFT\s+JOIN|RIGHT\s+JOIN|FULL\s+JOIN|JOIN|ON|GROUP\s+BY|ORDER\s+BY|HAVING|LIMIT|INSERT|UPDATE|DELETE|CREATE|ALTER|DROP|WITH|SET|VALUES|AND|OR|--|;)\b/i;
const CODE_LINE = /^(function|def|const|let|var|class|import|export|return|if|for|while|try|catch)\b/i;
const BULLET = /^[ \t]*[-*•·]\s*/;

/** "Syntax: sql SELECT ..." becomes a label followed by a fenced block. */
const fenceLabelledCode = (text: string) => {
  const lines = text.split('\n');
  const output: string[] = [];
  let index = 0;

  while (index < lines.length) {
    const label = lines[index].match(CODE_LABEL);
    const code: string[] = [];
    let next = index + 1;

    if (label) {
      const inline = (label[3] || '').trim();
      if (inline) code.push(inline.replace(BULLET, ''));
      for (; next < lines.length; next++) {
        const line = lines[next].replace(BULLET, '').trim();
        if (!SQL_LINE.test(line) && !CODE_LINE.test(line) && !(code.length > 0 && line.startsWith('--'))) break;
        code.push(line);
      }
    }

    if (!label || code.length === 0) {
      output.push(lines[index]);
      index++;
      continue;
    }
    const source = code.join('\n');
    const language = (label[2] || '').toLowerCase() || (/SELECT|FROM|JOIN|WHERE/i.test(source) ? 'sql' : 'code');
    output.push(label[1].replace(BULLET, '').trim(), '', `\`\`\`${language}`, source, '```', '');
    index = next;
  }

  return output.join('\n');
};

/** `hasFence` describes the whole answer: one that already uses code fences is trusted to have fenced its code. */
export const normalizeBlock = (block: string, hasFence: boolean) => {
  const text = block
    .replace(/^[ \t]*[·•][ \t]*/gm, '- ')
    .replace(/^[ \t]*\*([A-Za-z0-9\s()]+)$/gm, (_match, title: string) => `### ${title.trim()}`)
    .replace(/^([ \t]*[-*•·]\s+)\*([^*:\n]+:?)$/gm, (_match, bullet: string, title: string) => `${bullet}**${title.trim()}**`);
  return hasFence ? text : fenceLabelledCode(text);
};
