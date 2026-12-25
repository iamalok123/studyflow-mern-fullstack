import { createContext } from 'react';

/** Gives the action that opens a page, or null when that page can't be opened from here. */
export type ResolvePage = (page: number) => (() => void) | null;

export const PageLinkContext = createContext<ResolvePage | null>(null);
