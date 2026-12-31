/** Single-glyph test status indicator for dense rows. */
export interface StatusIconProps {
  status?: 'passed' | 'failed' | 'timedout' | 'flaky' | 'skipped' | 'running';
  size?: number;
  title?: string;
}
export declare function StatusIcon(props: StatusIconProps): JSX.Element;
