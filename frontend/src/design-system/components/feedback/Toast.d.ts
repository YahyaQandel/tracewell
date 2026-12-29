/** Notification card, bottom-right, 360px. Icon color carries tone. */
export interface ToastProps {
  tone?: 'info' | 'passed' | 'failed' | 'flaky' | 'running';
  title: React.ReactNode;
  children?: React.ReactNode;
  actions?: React.ReactNode;
  onClose?: () => void;
}
export declare function Toast(props: ToastProps): JSX.Element;
