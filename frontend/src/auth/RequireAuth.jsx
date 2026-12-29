// @ts-check
import { Navigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { BlankSurface } from '../components/BlankSurface';

/** @param {{children: import('react').ReactNode}} props */
export function RequireAuth({ children }) {
  const { status } = useAuth();
  if (status === 'checking') return <BlankSurface />;
  if (status === 'anonymous') return <Navigate to="/login" replace />;
  return <>{children}</>;
}
