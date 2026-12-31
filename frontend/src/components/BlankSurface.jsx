// @ts-check
import { Logo } from '../design-system/components/brand/Logo';

/** Mark-only surface shown while the session check is pending. Never shows protected content. */
export function BlankSurface() {
  return (
    <div className="tw-blank" aria-busy="true">
      <Logo variant="mark" size={32} />
    </div>
  );
}
