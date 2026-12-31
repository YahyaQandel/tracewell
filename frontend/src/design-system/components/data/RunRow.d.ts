/** One CI run in the runs list: status · #id title · branch/commit · result bar · duration · time ago. */
export interface RunRowProps {
  id: number | string;
  title: string;
  status?: 'passed' | 'failed' | 'flaky' | 'running';
  branch?: string;
  /** Short sha, 7 chars */
  commit?: string;
  author?: string;
  /** "3m ago" */
  ago?: string;
  /** "4m 12s" */
  duration?: string;
  counts?: { passed?: number; failed?: number; flaky?: number; skipped?: number };
  selected?: boolean;
  onClick?: () => void;
}
export declare function RunRow(props: RunRowProps): JSX.Element;
