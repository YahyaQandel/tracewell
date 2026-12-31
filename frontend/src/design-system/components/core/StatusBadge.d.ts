/**
 * Test-status chip: square dot + optional count + label.
 * @startingPoint section="Core" subtitle="Passed / failed / flaky / skipped / running chips" viewport="700x200"
 */
export interface StatusBadgeProps {
  status?: 'passed' | 'failed' | 'timedout' | 'flaky' | 'skipped' | 'running';
  count?: number;
  /** Override the default lowercase status word */
  label?: string;
  /** outline (default) · soft = tinted fill · plain = no box */
  variant?: 'outline' | 'soft' | 'plain';
}
export declare function StatusBadge(props: StatusBadgeProps): JSX.Element;
