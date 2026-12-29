import type { ReactNode } from 'react';
import { BrowserRouter } from 'react-router-dom';

/**
 * Page changes are not wrapped in a React transition. A transition keeps the old page on screen
 * until the next one has downloaded, so on a slow connection the address changes and nothing else
 * does. Without it, the next page's loading state shows as soon as a link is clicked.
 */
const AppRouter = ({ children }: { children: ReactNode }) => (
  <BrowserRouter useTransitions={false}>{children}</BrowserRouter>
);

export default AppRouter;
