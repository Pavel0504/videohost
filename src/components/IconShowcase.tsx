import {
  FolderIcon,
  VideoIcon,
  ImageIcon,
  DocumentIcon,
  FileItemIcon,
  getFileTypeFromExtension,
} from './icons';

export function IconShowcase() {
  const exampleFiles = [
    { name: 'My Videos', type: 'folder' as const },
    { name: 'movie.mp4', extension: 'mp4' },
    { name: 'photo.jpg', extension: 'jpg' },
    { name: 'document.pdf', extension: 'pdf' },
    { name: 'archive.zip', extension: 'zip' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
          Individual Icons
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
          <div className="flex flex-col items-center gap-3 p-4 rounded-lg" style={{ backgroundColor: 'var(--bg-secondary)' }}>
            <FolderIcon size={48} />
            <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>Folder</span>
          </div>

          <div className="flex flex-col items-center gap-3 p-4 rounded-lg" style={{ backgroundColor: 'var(--bg-secondary)' }}>
            <FolderIcon size={48} isOpen />
            <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>Folder Open</span>
          </div>

          <div className="flex flex-col items-center gap-3 p-4 rounded-lg" style={{ backgroundColor: 'var(--bg-secondary)' }}>
            <VideoIcon size={48} />
            <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>Video</span>
          </div>

          <div className="flex flex-col items-center gap-3 p-4 rounded-lg" style={{ backgroundColor: 'var(--bg-secondary)' }}>
            <ImageIcon size={48} />
            <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>Image</span>
          </div>

          <div className="flex flex-col items-center gap-3 p-4 rounded-lg" style={{ backgroundColor: 'var(--bg-secondary)' }}>
            <DocumentIcon size={48} />
            <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>Document</span>
          </div>
        </div>
      </div>

      <div>
        <h2 className="text-xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
          Icon Sizes
        </h2>
        <div className="flex items-end gap-6 p-4 rounded-lg" style={{ backgroundColor: 'var(--bg-secondary)' }}>
          <div className="flex flex-col items-center gap-2">
            <VideoIcon size={16} />
            <span className="text-xs" style={{ color: 'var(--text-tertiary)' }}>16px</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <VideoIcon size={24} />
            <span className="text-xs" style={{ color: 'var(--text-tertiary)' }}>24px</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <VideoIcon size={32} />
            <span className="text-xs" style={{ color: 'var(--text-tertiary)' }}>32px</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <VideoIcon size={48} />
            <span className="text-xs" style={{ color: 'var(--text-tertiary)' }}>48px</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <VideoIcon size={64} />
            <span className="text-xs" style={{ color: 'var(--text-tertiary)' }}>64px</span>
          </div>
        </div>
      </div>

      <div>
        <h2 className="text-xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
          File Type Detection
        </h2>
        <div className="space-y-3">
          {exampleFiles.map((file) => (
            <div
              key={file.name}
              className="flex items-center gap-4 p-4 rounded-lg transition-colors hover:opacity-80"
              style={{ backgroundColor: 'var(--bg-secondary)' }}
            >
              <FileItemIcon
                type={file.type || getFileTypeFromExtension(file.name)}
                size={32}
              />
              <div>
                <div className="font-medium" style={{ color: 'var(--text-primary)' }}>
                  {file.name}
                </div>
                {'extension' in file && (
                  <div className="text-sm" style={{ color: 'var(--text-tertiary)' }}>
                    .{file.extension} → {getFileTypeFromExtension(file.name)} type
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h2 className="text-xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
          Grid Layout Preview
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {[
            { name: 'Documents', type: 'folder' as const },
            { name: 'vacation.mp4', type: 'video' as const },
            { name: 'photo.jpg', type: 'image' as const },
            { name: 'report.pdf', type: 'document' as const },
            { name: 'Music', type: 'folder' as const },
            { name: 'presentation.mp4', type: 'video' as const },
          ].map((item, index) => (
            <div
              key={index}
              className="flex flex-col items-center gap-3 p-4 rounded-lg transition-all hover:scale-105 cursor-pointer"
              style={{
                backgroundColor: 'var(--bg-secondary)',
                boxShadow: `0 2px 8px var(--shadow)`,
              }}
            >
              <FileItemIcon type={item.type} size={48} />
              <span
                className="text-sm text-center truncate w-full"
                style={{ color: 'var(--text-primary)' }}
              >
                {item.name}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h2 className="text-xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
          List Layout Preview
        </h2>
        <div className="space-y-2">
          {[
            { name: 'Documents', type: 'folder' as const },
            { name: 'vacation.mp4', type: 'video' as const },
            { name: 'photo.jpg', type: 'image' as const },
            { name: 'report.pdf', type: 'document' as const },
          ].map((item, index) => (
            <div
              key={index}
              className="flex items-center gap-4 p-3 rounded-lg transition-colors hover:opacity-90 cursor-pointer"
              style={{
                backgroundColor: 'var(--bg-secondary)',
              }}
            >
              <FileItemIcon type={item.type} size={24} />
              <span
                className="flex-1 font-medium"
                style={{ color: 'var(--text-primary)' }}
              >
                {item.name}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
