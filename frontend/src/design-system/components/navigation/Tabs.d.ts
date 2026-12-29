/**
 * Tab strip. panel = UPPERCASE labels with 1px accent underline; editor = file-style tabs with accent top border.
 * @startingPoint section="Navigation" subtitle="Tabs, AppHeader, StatusStrip, SideNav" viewport="700x420"
 */
export interface TabItem { value: string; label: React.ReactNode; count?: number; icon?: React.ReactNode }
export interface TabsProps {
  tabs: Array<TabItem | string>;
  value: string;
  onChange?: (value: string) => void;
  variant?: 'panel' | 'editor';
}
export declare function Tabs(props: TabsProps): JSX.Element;
