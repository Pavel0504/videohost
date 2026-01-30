export interface BreadcrumbItem {
  id: string | null;
  name: string;
}

export interface FolderPath {
  folders: BreadcrumbItem[];
}
