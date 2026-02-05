import { useState, FormEvent, useEffect, useRef, DragEvent } from 'react';
import { Upload, X, AlertCircle, CheckCircle, FileUp } from 'lucide-react';
import { createFile, uploadFile, getFileTypeFromMimeType } from '../lib/files';
import type { FileUploadProgress } from '../types/file';

interface FileUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  folderId?: string | null;
}

export function FileUploadModal({
  isOpen,
  onClose,
  onSuccess,
  folderId = null,
}: FileUploadModalProps) {
  const [files, setFiles] = useState<FileUploadProgress[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const acceptedTypes = {
    'video/*': ['.mp4', '.avi', '.mov', '.wmv', '.flv', '.mkv', '.webm', '.m4v'],
    'image/*': ['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.svg', '.webp', '.ico'],
    'application/pdf': ['.pdf'],
    'application/msword': ['.doc'],
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
    'text/plain': ['.txt'],
  };

  useEffect(() => {
    if (isOpen) {
      setFiles([]);
      setError(null);
      setIsUploading(false);
    }
  }, [isOpen]);

  const validateFile = (file: globalThis.File): string | null => {
    const maxSize = 5 * 1024 * 1024 * 1024;
    if (file.size > maxSize) {
      return `Файл "${file.name}" превышает максимальный размер 5 ГБ`;
    }

    const validTypes = [
      ...Object.values(acceptedTypes).flat(),
      'video/',
      'image/',
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument',
      'text/plain',
    ];

    const isValid = validTypes.some(
      (type) =>
        file.type.includes(type.replace('/*', '')) ||
        type.includes(file.name.split('.').pop()?.toLowerCase() || '')
    );

    if (!isValid) {
      return `Файл "${file.name}" имеет неподдерживаемый формат`;
    }

    return null;
  };

  const handleFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;

    const newFiles: FileUploadProgress[] = [];
    let hasError = false;

    for (let i = 0; i < fileList.length; i++) {
      const file = fileList[i];
      const validationError = validateFile(file);

      if (validationError) {
        setError(validationError);
        hasError = true;
        break;
      }

      const fileType = getFileTypeFromMimeType(file.type);

      newFiles.push({
        id: `${Date.now()}_${i}`,
        file,
        name: file.name,
        type: fileType,
        size: file.size,
        progress: 0,
        status: 'pending',
      });
    }

    if (!hasError) {
      setFiles((prev) => [...prev, ...newFiles]);
      setError(null);
    }
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    handleFiles(e.dataTransfer.files);
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleFiles(e.target.files);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const uploadSingleFile = async (fileItem: FileUploadProgress) => {
    setFiles((prev) =>
      prev.map((f) =>
        f.id === fileItem.id ? { ...f, status: 'uploading' as const } : f
      )
    );

    try {
      const uploadResult = await uploadFile(fileItem.file, (progress) => {
        setFiles((prev) =>
          prev.map((f) =>
            f.id === fileItem.id ? { ...f, progress: Math.round(progress) } : f
          )
        );
      });

      if (uploadResult.success) {
        const result = await createFile({
          name: fileItem.name,
          type: fileItem.type,
          file_path: uploadResult.filePath,
          preview_path: uploadResult.previewPath,
          size: fileItem.size,
          mime_type: fileItem.file.type,
          folder_id: folderId,
        });

        if (result.error) {
          setFiles((prev) =>
            prev.map((f) =>
              f.id === fileItem.id
                ? { ...f, status: 'error' as const, error: result.error!.message }
                : f
            )
          );
        } else {
          setFiles((prev) =>
            prev.map((f) =>
              f.id === fileItem.id ? { ...f, status: 'success' as const, progress: 100 } : f
            )
          );
        }
      } else {
        setFiles((prev) =>
          prev.map((f) =>
            f.id === fileItem.id
              ? {
                  ...f,
                  status: 'error' as const,
                  error: uploadResult.error || 'Upload failed',
                }
              : f
          )
        );
      }
    } catch (err) {
      setFiles((prev) =>
        prev.map((f) =>
          f.id === fileItem.id
            ? {
                ...f,
                status: 'error' as const,
                error: err instanceof Error ? err.message : 'Upload failed',
              }
            : f
        )
      );
    }
  };

  const uploadFilesInBatches = async (filesToUpload: FileUploadProgress[], batchSize: number = 3) => {
    const batches: FileUploadProgress[][] = [];

    for (let i = 0; i < filesToUpload.length; i += batchSize) {
      batches.push(filesToUpload.slice(i, i + batchSize));
    }

    for (const batch of batches) {
      await Promise.all(batch.map(file => uploadSingleFile(file)));
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (files.length === 0) {
      setError('Пожалуйста, выберите хотя бы один файл');
      return;
    }

    setIsUploading(true);
    setError(null);

    // Upload only files that are pending or have errors
    const filesToUpload = files.filter(f => f.status === 'pending' || f.status === 'error');

    if (filesToUpload.length === 0) {
      setError('Нет файлов для загрузки');
      setIsUploading(false);
      return;
    }

    // Reset error status back to pending for retry
    setFiles((prev) =>
      prev.map((f) =>
        f.status === 'error' ? { ...f, status: 'pending' as const, error: undefined, progress: 0 } : f
      )
    );

    await uploadFilesInBatches(filesToUpload, 3);

    setIsUploading(false);

    // Remove successfully uploaded files and check if all are done
    setFiles((currentFiles) => {
      const successfulFiles = currentFiles.filter((f) => f.status === 'success');
      const remainingFiles = currentFiles.filter((f) => f.status !== 'success');

      // If we have successful files, show a brief success message
      if (successfulFiles.length > 0 && remainingFiles.length === 0) {
        // All files uploaded successfully - close modal and refresh
        setTimeout(() => {
          onSuccess();
          onClose();
        }, 500);
        return currentFiles;
      } else if (successfulFiles.length > 0 && remainingFiles.length > 0) {
        // Some files failed - remove successful ones and keep failed ones
        return remainingFiles;
      }

      // No successful files or all failed - keep as is
      return currentFiles;
    });
  };

  const handleClose = () => {
    if (!isUploading) {
      onClose();
    }
  };

  const removeFile = (id: string) => {
    if (!isUploading) {
      setFiles((prev) => prev.filter((f) => f.id !== id));
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${(bytes / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`;
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fadeIn">
      <div
        className="absolute inset-0 bg-black transition-opacity"
        style={{ opacity: 0.5 }}
        onClick={handleClose}
      />

      <div
        className="relative w-full max-w-2xl rounded-2xl p-6 shadow-2xl animate-scaleIn max-h-[90vh] overflow-y-auto"
        style={{
          backgroundColor: 'var(--bg-secondary)',
          boxShadow: `0 20px 60px var(--shadow)`,
        }}
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: 'var(--bg-tertiary)' }}
            >
              <Upload className="w-6 h-6" style={{ color: 'var(--accent)' }} />
            </div>
            <h2 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
              Загрузить файлы
            </h2>
          </div>

          <button
            onClick={handleClose}
            disabled={isUploading}
            className="p-2 rounded-lg transition-all hover:scale-110 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
            style={{
              backgroundColor: 'var(--bg-tertiary)',
              color: 'var(--text-secondary)',
            }}
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div
            className="mb-4 rounded-lg p-4 flex items-start space-x-3 animate-slideDown"
            style={{
              backgroundColor: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
            }}
          >
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div
            className={`relative border-2 border-dashed rounded-xl p-8 transition-all ${
              isDragging ? 'scale-102' : ''
            }`}
            style={{
              borderColor: isDragging ? 'var(--accent)' : 'var(--border-color)',
              backgroundColor: isDragging ? 'var(--bg-tertiary)' : 'transparent',
            }}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept={Object.keys(acceptedTypes).join(',')}
              onChange={handleFileInputChange}
              className="hidden"
              disabled={isUploading}
            />

            <div className="text-center space-y-4">
              <div
                className="w-16 h-16 rounded-full mx-auto flex items-center justify-center"
                style={{ backgroundColor: 'var(--bg-tertiary)' }}
              >
                <FileUp
                  className="w-8 h-8"
                  style={{ color: isDragging ? 'var(--accent)' : 'var(--text-secondary)' }}
                />
              </div>

              <div>
                <p className="text-lg font-medium mb-2" style={{ color: 'var(--text-primary)' }}>
                  Перетащите файлы сюда или нажмите для выбора
                </p>
                <p className="text-sm" style={{ color: 'var(--text-tertiary)' }}>
                  Поддерживаются: Видео, Изображения, Документы (PDF, DOC, TXT)
                </p>
                <p className="text-xs mt-1" style={{ color: 'var(--text-tertiary)' }}>
                  Максимальный размер файла: 5 ГБ
                </p>
              </div>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
                className="px-6 py-3 rounded-lg font-medium transition-all hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                style={{
                  backgroundColor: 'var(--accent)',
                  color: '#FFFFFF',
                }}
                onMouseEnter={(e) => {
                  if (!isUploading) {
                    e.currentTarget.style.backgroundColor = 'var(--accent-hover)';
                  }
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'var(--accent)';
                }}
              >
                Выбрать файлы
              </button>
            </div>
          </div>

          {files.length > 0 && (
            <div className="space-y-3 max-h-64 overflow-y-auto">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold" style={{ color: 'var(--text-secondary)' }}>
                  Файлы ({files.length})
                </h3>
                <div className="flex items-center gap-2 text-xs">
                  {files.filter(f => f.status === 'success').length > 0 && (
                    <span className="text-green-600 font-medium">
                      {files.filter(f => f.status === 'success').length} загружено
                    </span>
                  )}
                  {files.filter(f => f.status === 'error').length > 0 && (
                    <span className="text-red-600 font-medium">
                      {files.filter(f => f.status === 'error').length} ошибок
                    </span>
                  )}
                  {files.filter(f => f.status === 'pending').length > 0 && (
                    <span style={{ color: 'var(--text-tertiary)' }}>
                      {files.filter(f => f.status === 'pending').length} ожидает
                    </span>
                  )}
                </div>
              </div>

              {files.map((file) => (
                <div
                  key={file.id}
                  className="rounded-lg p-4 space-y-3"
                  style={{ backgroundColor: 'var(--bg-tertiary)' }}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <p
                        className="font-medium truncate"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {file.name}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <span
                          className="text-xs px-2 py-0.5 rounded"
                          style={{
                            backgroundColor: 'var(--bg-secondary)',
                            color: 'var(--text-tertiary)',
                          }}
                        >
                          {file.type}
                        </span>
                        <span className="text-xs" style={{ color: 'var(--text-tertiary)' }}>
                          {formatFileSize(file.size)}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {file.status === 'success' && (
                        <CheckCircle className="w-5 h-5 text-green-600" />
                      )}
                      {file.status === 'error' && (
                        <>
                          <AlertCircle className="w-5 h-5 text-red-600" />
                          <button
                            type="button"
                            onClick={() => removeFile(file.id)}
                            disabled={isUploading}
                            className="p-1 rounded transition-colors disabled:opacity-50 hover:bg-red-100"
                            style={{ color: 'var(--text-tertiary)' }}
                            title="Удалить файл"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </>
                      )}
                      {file.status === 'pending' && (
                        <button
                          type="button"
                          onClick={() => removeFile(file.id)}
                          disabled={isUploading}
                          className="p-1 rounded transition-colors disabled:opacity-50"
                          style={{ color: 'var(--text-tertiary)' }}
                          title="Удалить файл"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  {(file.status === 'uploading' || file.status === 'success') && (
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span style={{ color: 'var(--text-secondary)' }}>
                          {file.status === 'success' ? 'Завершено' : 'Загрузка...'}
                        </span>
                        <span
                          className="font-semibold"
                          style={{ color: 'var(--accent)' }}
                        >
                          {file.progress}%
                        </span>
                      </div>
                      <div
                        className="w-full h-1.5 rounded-full overflow-hidden"
                        style={{ backgroundColor: 'var(--bg-secondary)' }}
                      >
                        <div
                          className="h-full rounded-full transition-all duration-300 ease-out"
                          style={{
                            backgroundColor: 'var(--accent)',
                            width: `${file.progress}%`,
                          }}
                        />
                      </div>
                    </div>
                  )}

                  {file.status === 'error' && file.error && (
                    <p className="text-xs text-red-600">{file.error}</p>
                  )}
                </div>
              ))}
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={handleClose}
              disabled={isUploading}
              className="flex-1 px-4 py-3 rounded-lg font-medium transition-all hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
              style={{
                backgroundColor: 'var(--bg-tertiary)',
                color: 'var(--text-primary)',
              }}
              onMouseEnter={(e) => {
                if (!isUploading) {
                  e.currentTarget.style.backgroundColor = 'var(--bg-primary)';
                }
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'var(--bg-tertiary)';
              }}
            >
              Отмена
            </button>

            <button
              type="submit"
              disabled={isUploading || files.length === 0}
              className="flex-1 px-4 py-3 rounded-lg font-medium text-white transition-all hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
              style={{
                backgroundColor: 'var(--accent)',
              }}
              onMouseEnter={(e) => {
                if (!isUploading && files.length > 0) {
                  e.currentTarget.style.backgroundColor = 'var(--accent-hover)';
                }
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'var(--accent)';
              }}
            >
              {isUploading ? 'Загрузка...' : (() => {
                const pendingCount = files.filter(f => f.status === 'pending' || f.status === 'error').length;
                return pendingCount > 0 ? `Загрузить (${pendingCount})` : 'Загрузить';
              })()}
            </button>
          </div>
        </form>
      </div>

      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        @keyframes scaleIn {
          from {
            opacity: 0;
            transform: scale(0.9);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }

        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-fadeIn {
          animation: fadeIn 0.2s ease-out;
        }

        .animate-scaleIn {
          animation: scaleIn 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        }

        .animate-slideDown {
          animation: slideDown 0.3s ease-out;
        }

        .scale-102 {
          transform: scale(1.02);
        }
      `}</style>
    </div>
  );
}
