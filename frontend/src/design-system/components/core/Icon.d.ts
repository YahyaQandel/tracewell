/** Lucide icon wrapper. 16px, stroke 1.5, currentColor. Needs <script src="https://unpkg.com/lucide@0.460.0/dist/umd/lucide.min.js">. */
export interface IconProps {
  /** Lucide icon name in kebab-case, e.g. "git-branch", "circle-check" */
  name: string;
  size?: number;
  strokeWidth?: number;
  style?: React.CSSProperties;
}
export declare function Icon(props: IconProps): JSX.Element;
