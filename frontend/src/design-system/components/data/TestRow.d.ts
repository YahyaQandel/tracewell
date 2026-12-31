/** 28px tree row for spec files and tests — explorer-style. */
export interface TestRowProps {
  title: string;
  status?: 'passed' | 'failed' | 'timedout' | 'flaky' | 'skipped' | 'running';
  duration?: string;
  /** Shows "retry ×N" in flaky yellow */
  retries?: number;
  /** Indent level (16px each) */
  depth?: number;
  /** Render as a spec-file group row with chevron */
  file?: boolean;
  open?: boolean;
  selected?: boolean;
  onClick?: () => void;
}
export declare function TestRow(props: TestRowProps): JSX.Element;
