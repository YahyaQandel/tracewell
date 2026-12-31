/** 220px left navigation column with UPPERCASE sections and 28px items. */
export interface SideNavProps {
  children?: React.ReactNode;
  footer?: React.ReactNode;
}
export declare function SideNav(props: SideNavProps): JSX.Element;

export interface SideNavSectionProps { label?: string; children?: React.ReactNode }
export declare function SideNavSection(props: SideNavSectionProps): JSX.Element;

export interface NavItemProps {
  icon?: React.ReactNode;
  label: React.ReactNode;
  count?: number | string;
  active?: boolean;
  onClick?: () => void;
}
export declare function NavItem(props: NavItemProps): JSX.Element;
