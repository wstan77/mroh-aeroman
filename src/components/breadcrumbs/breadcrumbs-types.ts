export interface BreadcrumbsProps {
  customPaths?: Path;
  ignoreLastSegment?: boolean;
  defaultFormmat?: boolean;
  manualPaths?: { [key: string]: string }[];
}

export interface Path {
  [key: string]: string;
}
