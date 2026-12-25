import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { scoreMatch, searchCommands } from "../src/components/command/search";
import {
  choosePreset, clearFocus, finishPhaseIfDue, getFocusState, pauseFocus, resumeFocus, startFocus,
} from "../src/components/focus/focusTimer";
import { splitBlocks } from "../src/components/ai/markdown/splitBlocks";
import { completePartial } from "../src/components/ai/markdown/completePartial";
import { buildReactFlowGraph } from "../src/components/mindmap/mindmapLayout";

describe("command search", () => {
  it("ranks a start above a word start above letters in order", () => {
    const [start, word, letters] = [scoreMatch("org", "Organic Chemistry"), scoreMatch("chem", "Organic Chemistry"), scoreMatch("orgch", "Organic Chemistry")];
    expect(start).toBeGreaterThan(word);
    expect(word).toBeGreaterThan(letters);
    expect(letters).toBeGreaterThan(0);
    expect(scoreMatch("xyz", "Organic Chemistry")).toBe(0);
  });

  it("ignores accents and puts the group with the best match first", () => {
    const command = (group: string, label: string) => ({ id: label, group, label, run: () => {} }) as any;
    const groups = searchCommands([command("Pages", "My resume notes"), command("Documents", "Résumé")], "resume");
    expect(groups.map((group) => group.name)).toEqual(["Documents", "Pages"]);
  });
});

describe("focus timer", () => {
  const MINUTE = 60_000;
  beforeEach(() => {
    vi.useFakeTimers();
    clearFocus();
  });
  afterEach(() => vi.useRealTimers());

  it("keeps the time left while paused", () => {
    startFocus();
    vi.advanceTimersByTime(10 * MINUTE);
    pauseFocus();
    vi.advanceTimersByTime(60 * MINUTE);
    resumeFocus();
    expect(getFocusState().endsAt - Date.now()).toBe(15 * MINUTE);
  });

  it("reports a finished session once and starts the break", async () => {
    const onFinished = vi.fn();
    choosePreset(15);
    startFocus();
    await finishPhaseIfDue(onFinished);
    expect(onFinished).not.toHaveBeenCalled();

    vi.advanceTimersByTime(15 * MINUTE);
    await finishPhaseIfDue(onFinished);
    await finishPhaseIfDue(onFinished);
    expect(onFinished).toHaveBeenCalledTimes(1);
    expect(onFinished).toHaveBeenCalledWith({ phase: "focus", minutes: 15, breakMinutes: 5 });
    expect(getFocusState()).toMatchObject({ phase: "break", status: "running" });
  });
});

describe("streamed markdown", () => {
  const answer = "# Title\n\nFirst **bold** part.\n\n```js\nconst a = 1;\n\nconst b = 2;\n```\n\n- one\n- two\n\nLast words.";

  it("loses no text and never splits inside a code block", () => {
    const blocks = splitBlocks(answer);
    expect(blocks.join("\n").replace(/\s+/g, "")).toBe(answer.replace(/\s+/g, ""));
    expect(blocks.filter((block) => block.includes("```")).every((block) => block.split("```").length === 3)).toBe(true);
  });

  it("leaves earlier blocks alone as text arrives, so they are not drawn again", () => {
    let previous: string[] = [];
    for (let end = 1; end <= answer.length; end++) {
      const blocks = splitBlocks(answer.slice(0, end));
      const settled = previous.slice(0, -1);
      expect(blocks.slice(0, settled.length)).toEqual(settled);
      previous = blocks;
    }
  });

  it("closes bold text that is still being written", () => {
    expect(completePartial("Energy is **stored")).toContain("**stored**");
  });
});

describe("mindmap layout", () => {
  const branch = (title: string) => ({ title, children: [{ title: `${title} 1` }, { title: `${title} 2` }] });
  const { nodes, edges } = buildReactFlowGraph({ title: "Root", children: ["A", "B", "C"].map(branch) }) as any;

  it("connects every card to the centre", () => {
    expect(nodes).toHaveLength(10);
    expect(edges).toHaveLength(9);
  });

  it("leaves room between cards in the same column", () => {
    const columns = new Map<number, number[]>();
    for (const { position } of nodes) columns.set(position.x, [...(columns.get(position.x) ?? []), position.y]);
    for (const ys of columns.values()) {
      ys.sort((a, b) => a - b).forEach((y, i) => i && expect(y - ys[i - 1]).toBeGreaterThanOrEqual(100));
    }
  });
});
