/** Single-line text input, 26px. */
export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  /** Leading Lucide icon name */
  icon?: string;
  /** Trailing node — e.g. keycaps */
  trailing?: React.ReactNode;
  invalid?: boolean;
}
export declare function Input(props: InputProps): JSX.Element;
