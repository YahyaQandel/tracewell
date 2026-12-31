/** 35px app chrome: logo · / crumb / crumb · center slot (search) · actions. */
export interface AppHeaderProps {
  /** e.g. ["acme-web", "runs", "#1284"]; last is current */
  crumbs?: React.ReactNode[];
  /** Usually a search Input with ⌘K keycaps */
  center?: React.ReactNode;
  actions?: React.ReactNode;
  onCrumb?: (index: number) => void;
}
export declare function AppHeader(props: AppHeaderProps): JSX.Element;
