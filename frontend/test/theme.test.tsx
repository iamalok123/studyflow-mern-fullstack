/// <reference types="node" />
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { render, screen } from '@testing-library/react';
import Tabs from '../src/components/common/Tabs';

const css = readFileSync('src/index.css', 'utf-8');
const dark = css.slice(css.indexOf('\n.dark {\n  color-scheme'));

describe('dark theme', () => {
  it('keeps the selected tab label dark on its filled highlight', () => {
    render(<Tabs tabs={[{ name: 'a', label: 'Chat', content: null }]} activeTab='a' onChange={() => {}} />);
    const classes = screen.getByRole('tab').className;
    expect(classes).toContain('dark:data-active:text-primary-foreground');
    expect(classes).not.toContain('dark:data-active:text-foreground');
  });

  it('does not use near-white as the fill for selected items and buttons', () => {
    expect(dark.match(/--primary:\s*(#\w+)/)?.[1]).toBe('#10B981');
  });
});
