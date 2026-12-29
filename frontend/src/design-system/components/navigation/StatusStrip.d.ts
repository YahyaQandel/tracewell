/** 22px accent-blue footer strip with left/right item groups. */
export interface StatusStripProps {
  left?: React.ReactNode;
  right?: React.ReactNode;
}
export declare function StatusStrip(props: StatusStripProps): JSX.Element;

export interface StatusStripItemProps {
  icon?: React.ReactNode;
  children?: React.ReactNode;
  title?: string;
  onClick?: () => void;
}
export declare function StatusStripItem(props: StatusStripItemProps): JSX.Element;
