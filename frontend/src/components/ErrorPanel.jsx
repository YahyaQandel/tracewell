// @ts-check
import { Icon } from '../design-system/components/core/Icon';

/**
 * Hand-composed from tokens (DS has no inline error panel). The container stays
 * mounted and in the accessibility tree (collapsed visually by CSS when empty); the message span is keyed so an identical repeated message is re-announced.
 * @param {{id: string, message: string | null, counter: number}} props
 */
export function ErrorPanel({ id, message, counter }) {
  return (
    <div id={id} role="alert" className="tw-errpanel">
      {message && <Icon name="circle-x" size={16} />}
      {message && (
        <span key={counter} data-msg>
          {message}
        </span>
      )}
    </div>
  );
}
