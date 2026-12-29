/** KPI tile: UPPERCASE label, 24px mono value, optional colored delta. */
export interface StatProps {
  label: string;
  value: React.ReactNode;
  /** e.g. "+1.2% vs last week" */
  delta?: React.ReactNode;
  /** Colors the delta: good = pass teal, bad = fail coral */
  trend?: 'good' | 'bad' | 'neutral';
  /** Tints the value with a status color */
  status?: 'passed' | 'failed' | 'flaky' | 'skipped' | 'running';
  style?: React.CSSProperties;
}
export declare function Stat(props: StatProps): JSX.Element;
