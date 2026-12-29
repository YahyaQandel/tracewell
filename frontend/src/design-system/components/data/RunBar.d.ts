/** Segmented proportional bar of a run's results, 2px gaps, square ends. */
export interface RunBarProps {
  passed?: number;
  failed?: number;
  flaky?: number;
  skipped?: number;
  /** Bar height in px (default 6; use 4 inside rows) */
  height?: number;
  /** Show "412 passed  9 failed …" legend under the bar */
  legend?: boolean;
}
export declare function RunBar(props: RunBarProps): JSX.Element;
