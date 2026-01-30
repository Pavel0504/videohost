import {
  Folder,
  FolderOpen,
  FileVideo,
  FileImage,
  FileText,
  File,
} from 'lucide-react';

interface IconProps {
  className?: string;
  size?: number;
  isOpen?: boolean;
}

export function FolderIcon({ className = '', size = 24, isOpen = false }: IconProps) {
  const Icon = isOpen ? FolderOpen : Folder;

  return (
    <div
      className={`inline-flex items-center justify-center ${className}`}
      style={{ color: 'var(--accent)' }}
    >
      <Icon size={size} strokeWidth={1.5} />
    </div>
  );
}

export function VideoIcon({ className = '', size = 24 }: IconProps) {
  return (
    <div
      className={`inline-flex items-center justify-center ${className}`}
      style={{ color: 'var(--accent)' }}
    >
      <FileVideo size={size} strokeWidth={1.5} />
    </div>
  );
}

export function ImageIcon({ className = '', size = 24 }: IconProps) {
  return (
    <div
      className={`inline-flex items-center justify-center ${className}`}
      style={{ color: 'var(--accent)' }}
    >
      <FileImage size={size} strokeWidth={1.5} />
    </div>
  );
}

export function DocumentIcon({ className = '', size = 24 }: IconProps) {
  return (
    <div
      className={`inline-flex items-center justify-center ${className}`}
      style={{ color: 'var(--text-secondary)' }}
    >
      <FileText size={size} strokeWidth={1.5} />
    </div>
  );
}

export function GenericFileIcon({ className = '', size = 24 }: IconProps) {
  return (
    <div
      className={`inline-flex items-center justify-center ${className}`}
      style={{ color: 'var(--text-secondary)' }}
    >
      <File size={size} strokeWidth={1.5} />
    </div>
  );
}

export interface FileItemIconProps {
  type: 'folder' | 'video' | 'image' | 'document' | 'file';
  size?: number;
  className?: string;
  isOpen?: boolean;
}

export function FileItemIcon({
  type,
  size = 24,
  className = '',
  isOpen = false,
}: FileItemIconProps) {
  switch (type) {
    case 'folder':
      return <FolderIcon size={size} className={className} isOpen={isOpen} />;
    case 'video':
      return <VideoIcon size={size} className={className} />;
    case 'image':
      return <ImageIcon size={size} className={className} />;
    case 'document':
      return <DocumentIcon size={size} className={className} />;
    case 'file':
    default:
      return <GenericFileIcon size={size} className={className} />;
  }
}

export function getFileTypeFromExtension(filename: string): FileItemIconProps['type'] {
  const ext = filename.split('.').pop()?.toLowerCase();

  if (!ext) return 'file';

  const videoExtensions = ['mp4', 'avi', 'mov', 'wmv', 'flv', 'mkv', 'webm', 'm4v'];
  const imageExtensions = ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'svg', 'webp', 'ico'];
  const documentExtensions = ['pdf', 'doc', 'docx', 'txt', 'rtf', 'odt'];

  if (videoExtensions.includes(ext)) return 'video';
  if (imageExtensions.includes(ext)) return 'image';
  if (documentExtensions.includes(ext)) return 'document';

  return 'file';
}
