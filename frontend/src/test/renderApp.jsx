import { render } from '@testing-library/react';
import { MemoryRouter, useLocation, useNavigate } from 'react-router-dom';
import { AuthProvider } from '../auth/AuthContext';
import { AppRoutes } from '../App';

export function renderApp({ route = '/', initialEntries } = {}) {
  /** @type {{navigate: import('react-router-dom').NavigateFunction | null}} */
  const router = { navigate: null, pathname: '' };
  function Probe() {
    router.navigate = useNavigate();
    router.pathname = useLocation().pathname;
    return null;
  }
  const result = render(
    <MemoryRouter initialEntries={initialEntries ?? [route]} initialIndex={initialEntries ? initialEntries.length - 1 : undefined}>
      <Probe />
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </MemoryRouter>,
  );
  return { ...result, back: () => router.navigate(-1), pathname: () => router.pathname };
}
