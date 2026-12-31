/** Metadata chip — branch, commit SHA, git tag, environment. Color-coded by the syntax palette. */
export interface TagProps {
  kind?: 'default' | 'branch' | 'commit' | 'tag' | 'env';
  /** Lucide name; null to hide; defaults per kind */
  icon?: string | null;
  children?: React.ReactNode;
}
export declare function Tag(props: TagProps): JSX.Element;
