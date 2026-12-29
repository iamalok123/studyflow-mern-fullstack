/// <reference types="node" />
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import DocumentCard from '../src/components/documents/DocumentCard';

const css = readFileSync('src/index.css', 'utf-8');
const names = (block: string) => [...block.matchAll(/--color-([\w-]+):/g)].map((match) => match[1]);
const card = (counts: object) =>
  render(
    <MemoryRouter>
      <DocumentCard document={{ _id: 'd', title: 'SQL', fileSize: 10, status: 'Ready', ...counts } as any} onDelete={() => {}} />
    </MemoryRouter>
  );

describe('study counts on a document', () => {
  it('does not give the flashcard colour a name the theme overrides', () => {
    const own = names(css.slice(css.indexOf('@theme {'), css.indexOf('@layer base')));
    const themed = names(css.slice(css.indexOf('@theme inline {'), css.indexOf('\n:root {\n  /* StudyFlow')));
    // primary and accent are deliberately replaced by the light/dark theme values
    expect(own.filter((name) => themed.includes(name) && !['primary', 'accent'].includes(name))).toEqual([]);
  });

  it('shows flashcard and quiz counts together in one group, zero included', () => {
    card({ flashcardCount: 2 });
    const group = screen.getByRole('group', { name: 'Study material' });
    expect(group.textContent).toContain('2 flashcard sets');
    expect(group.textContent).toContain('0 quizzes');
    expect(group.querySelectorAll('svg')).toHaveLength(2);
  });
});
