/**
 * Flat bordered panel with optional 35px header (UPPERCASE label + actions).
 * @startingPoint section="Data" subtitle="Card, Stat, RunBar, RunRow, TestRow" viewport="700x520"
 */
export interface CardProps {
  title?: string;
  actions?: React.ReactNode;
  /** 8px radius — only for floating / standalone cards. Default square. */
  rounded?: boolean;
  /** Wrap children in 12px body padding. Set false for lists/tables. */
  padded?: boolean;
  children?: React.ReactNode;
  style?: React.CSSProperties;
  className?: string;
}
export declare function Card(props: CardProps): JSX.Element;
