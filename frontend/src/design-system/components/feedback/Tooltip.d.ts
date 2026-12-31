/**
 * Hover tooltip — square, 1px #454545 border, md shadow.
 * @startingPoint section="Feedback" subtitle="Tooltip, Toast, Dialog" viewport="700x380"
 */
export interface TooltipProps {
  content: React.ReactNode;
  placement?: 'top' | 'bottom';
  /** Force visible (for specimens) */
  open?: boolean;
  children: React.ReactNode;
}
export declare function Tooltip(props: TooltipProps): JSX.Element;
