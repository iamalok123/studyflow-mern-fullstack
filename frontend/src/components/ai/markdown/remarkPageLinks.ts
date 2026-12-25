const PAGE_MENTION = /\(((?:Pages?|pp?\.)\s*\d+(?:\s*(?:,|&|and|-|–)\s*(?:Pages?\s*|pp?\.\s*)?\d+)*)\)/gi;
const SKIP = new Set(['link', 'linkReference', 'definition', 'inlineCode', 'code']);

const pageLink = (label: string, page: number) => ({
  type: 'pageLink',
  data: { hName: 'button', hProperties: { dataPage: page } },
  children: [{ type: 'text', value: label }],
});

/** "Page 4, 7" gives two links; a range such as "Pages 4-6" gives one that opens its first page. */
const linksFor = (mention: string) =>
  [...mention.matchAll(/(\d+)(?:\s*[-–]\s*(?:Pages?\s*)?(\d+))?/gi)].map(([, from, to]) =>
    pageLink(to ? `Pages ${from}–${to}` : `Page ${from}`, Number(from))
  );

const splitText = (value: string) => {
  const parts: any[] = [];
  let end = 0;
  for (const match of value.matchAll(PAGE_MENTION)) {
    if (match.index > end) parts.push({ type: 'text', value: value.slice(end, match.index) });
    parts.push(...linksFor(match[1]));
    end = match.index + match[0].length;
  }
  if (!parts.length) return null;
  if (end < value.length) parts.push({ type: 'text', value: value.slice(end) });
  return parts;
};

const walk = (node: any) => {
  if (!node.children || SKIP.has(node.type)) return;
  node.children = node.children.flatMap((child: any) => {
    if (child.type === 'text') return splitText(child.value) ?? [child];
    walk(child);
    return [child];
  });
};

/** Turns "(Page 4)" mentions into chips. Raw HTML is never parsed, so <button> can only come from here. */
export const remarkPageLinks = () => walk;

const TEXT_PARENTS = new Set(['paragraph', 'heading', 'tableCell']);

/** Puts a caret after the last word instead of on a line of its own. */
export const remarkCaret = () => (tree: any) => {
  let node = tree;
  while (node?.children?.length && !TEXT_PARENTS.has(node.type)) node = node.children[node.children.length - 1];
  if (!node || !TEXT_PARENTS.has(node.type)) return;
  node.children.push({
    type: 'caret',
    data: { hName: 'span', hProperties: { className: ['stream-caret'], ariaHidden: 'true' } },
    children: [],
  });
};
