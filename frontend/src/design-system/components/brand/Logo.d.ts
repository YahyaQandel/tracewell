/**
 * The Tracewell mark — a three-bar trace waterfall (pass · neutral · fail) — with optional lowercase mono wordmark.
 * @startingPoint section="Brand" subtitle="Logo lockups: full, mark, light, mono" viewport="700x220"
 */
export interface LogoProps {
  /** full = mark + wordmark; mark = bars only */
  variant?: 'full' | 'mark';
  /** dark = canonical colors on charcoal; light = for white grounds; mono = single color (currentColor) */
  theme?: 'dark' | 'light' | 'mono';
  /** Mark height in px. Wordmark scales to ~0.6x. Sizes <=18 switch to the thicker favicon geometry. */
  size?: number;
  wordmarkColor?: string;
  style?: React.CSSProperties;
}
export declare function Logo(props: LogoProps): JSX.Element;
