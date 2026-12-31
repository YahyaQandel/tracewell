/** Modal dialog: 8px radius, lg shadow, 50% black scrim, anchored at 12vh. */
export interface DialogProps {
  open?: boolean;
  title: React.ReactNode;
  children?: React.ReactNode;
  footer?: React.ReactNode;
  onClose?: () => void;
  /** Render without scrim/fixed positioning (for specimens) */
  inline?: boolean;
  width?: number | string;
}
export declare function Dialog(props: DialogProps): JSX.Element;
