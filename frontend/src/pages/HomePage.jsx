// @ts-check
import { AppTopBar } from '../components/AppTopBar';
import { Card } from '../design-system/components/data/Card';
import { useAuth } from '../auth/AuthContext';
import { COPY } from '../copy';

export function HomePage() {
  const { user } = useAuth();
  return (
    <div className="tw-page">
      <AppTopBar />
      <main className="tw-main">
        <Card rounded>
          <h1 className="tw-h1">{COPY.loggedIn}</h1>
          <p className="tw-body">{COPY.signedInAs(user ? user.username : '')}</p>
          <p className="tw-meta">{COPY.placeholder}</p>
        </Card>
      </main>
    </div>
  );
}
