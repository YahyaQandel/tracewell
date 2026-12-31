// @ts-check
import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppHeader } from '../design-system/components/navigation/AppHeader';
import { Button } from '../design-system/components/core/Button';
import { IconButton } from '../design-system/components/core/IconButton';
import { Icon } from '../design-system/components/core/Icon';
import { useAuth } from '../auth/AuthContext';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { COPY } from '../copy';

export function AppTopBar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const narrow = useMediaQuery('(max-width: 480px)');
  const busy = useRef(false);
  const [failed, setFailed] = useState(false);

  async function onSignOut() {
    if (busy.current) return;
    busy.current = true;
    setFailed(false);
    const result = await logout();
    busy.current = false;
    if (result.ok) {
      navigate('/login', { replace: true });
    } else {
      setFailed(true);
    }
  }

  const signOut = narrow ? (
    <IconButton label={COPY.signOut} onClick={onSignOut}>
      <Icon name="log-out" size={16} />
    </IconButton>
  ) : (
    <Button variant="ghost" size="sm" onClick={onSignOut}>
      {COPY.signOut}
    </Button>
  );

  return (
    <>
      <AppHeader
        crumbs={['home']}
        actions={
          <>
            <span className="tw-meta tw-username">{user ? user.username : ''}</span>
            {signOut}
          </>
        }
      />
      {failed && (
        <div role="alert" className="tw-errpanel tw-errpanel--bar">
          <Icon name="circle-x" size={16} />
          <span>{COPY.signOutFailed}</span>
        </div>
      )}
    </>
  );
}
