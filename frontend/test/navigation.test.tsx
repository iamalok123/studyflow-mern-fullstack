import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { Link } from 'react-router-dom';
import App from '../src/App';
import AppRouter from '../src/components/AppRouter';

vi.mock('../src/context/useAuth', () => ({ useAuth: () => ({ loading: false, isAuthenticated: false }) }));
vi.mock('../src/pages/Home/Home', () => ({
  default: () => (
    <div>
      <p>Home page</p>
      <Link to='/login'>Log in</Link>
      <Link to='/register'>Get started</Link>
    </div>
  ),
}));
// A download that never finishes, and one that fails.
vi.mock('../src/pages/Auth/LoginPage', () => new Promise(() => {}));
vi.mock('../src/pages/Auth/RegisterPage', () => Promise.reject(new TypeError('Failed to fetch dynamically imported module')));

const open = async () => {
  window.history.pushState({}, '', '/');
  render(<AppRouter><App /></AppRouter>);
  await screen.findByText('Home page');
};

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('public navigation', () => {
  it('leaves the home page at once when the next page is still downloading', async () => {
    await open();
    fireEvent.click(screen.getByText('Log in'));
    expect(screen.queryByText('Home page')).toBeNull();
    expect(screen.getByRole('status', { name: 'Loading' })).toBeTruthy();
  });

  it('offers a way out when the next page cannot be downloaded', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    await open();
    fireEvent.click(screen.getByText('Get started'));
    expect(await screen.findByRole('alert')).toBeTruthy();
  });

  it('starts a new page at the top', async () => {
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    await open();
    scrollTo.mockClear();
    fireEvent.click(screen.getByText('Log in'));
    expect(scrollTo).toHaveBeenCalledWith(0, 0);
  });
});
