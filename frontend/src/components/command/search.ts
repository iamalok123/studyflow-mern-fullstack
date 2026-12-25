import type { LucideIcon } from 'lucide-react';

export interface Command {
  id: string;
  group: string;
  label: string;
  hint?: string;
  /** Extra words that should also find this command. */
  keywords?: string;
  icon: LucideIcon;
  run: () => void;
}

const normalize = (text: string) => text.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().trim();

/** Higher is better, 0 is no match: whole start, word start, anywhere, then letters in order ("orgch" finds "Organic Chemistry"). */
export const scoreMatch = (query: string, text: string): number => {
  const needle = normalize(query);
  const target = normalize(text);
  if (!needle) return 1;
  if (target.startsWith(needle)) return 100;
  const index = target.indexOf(needle);
  if (index > 0) return /[\p{L}\p{N}]/u.test(target[index - 1]) ? 60 : 80;

  const words = needle.split(/\s+/);
  if (words.length > 1 && words.every((word) => target.includes(word))) return 50;

  const letters = needle.replace(/\s+/g, '');
  if (letters.length < 3) return 0;
  let position = -1;
  let gaps = 0;
  for (const letter of letters) {
    const next = target.indexOf(letter, position + 1);
    if (next < 0) return 0;
    if (position >= 0) gaps += next - position - 1;
    position = next;
  }
  // Letters scattered across a long title are a coincidence, not a match.
  return gaps > letters.length * 3 ? 0 : Math.max(5, 40 - gaps);
};

export interface CommandGroup {
  name: string;
  commands: Command[];
}

/** Matching commands by group, with the group that holds the best match first. */
export const searchCommands = (commands: Command[], query: string, perGroup = 6): CommandGroup[] => {
  const groups = new Map<string, { command: Command; score: number }[]>();
  for (const command of commands) {
    const score = Math.max(scoreMatch(query, command.label), command.keywords ? scoreMatch(query, command.keywords) * 0.7 : 0);
    if (score <= 0) continue;
    const matches = groups.get(command.group) ?? [];
    matches.push({ command, score });
    groups.set(command.group, matches);
  }
  return [...groups]
    .map(([name, matches]) => ({ name, matches: matches.sort((a, b) => b.score - a.score).slice(0, perGroup) }))
    .sort((a, b) => b.matches[0].score - a.matches[0].score)
    .map(({ name, matches }) => ({ name, commands: matches.map(({ command }) => command) }));
};
