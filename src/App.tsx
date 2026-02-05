import { useState, useMemo } from 'react';
import { LogOut } from 'lucide-react';
import { useAuth } from './hooks/useAuth';
import { useViewMode } from './hooks/useViewMode';
import { useGridItems } from './hooks/useGridItems';
import { useFolderNavigation } from './hooks/useFolderNavigation';
import { useSelection } from './hooks/useSelection';
import { LoginPage } from './components/LoginPage';
import { Header } from './components/Header';
import { Breadcrumbs } from './components/Breadcrumbs';
import { GridView } from './components/GridView';
import { ListView } from './components/ListView';
import { FilterSortBar } from './components/FilterSortBar';
import { ViewModeToggle } from './components/ViewModeToggle';
import { CreateFolderModal } from './components/CreateFolderModal';
import { FileUploadModal } from './components/FileUploadModal';
import { DeleteConfirmModal } from './components/DeleteConfirmModal';
import { RenameItemModal } from './components/RenameItemModal';
import { ShareModal } from './components/ShareModal';
import { MoveItemModal } from './components/MoveItemModal';
import { SelectionActionBar } from './components/SelectionActionBar';
import { VideoPlayer } from './components/VideoPlayer';
import { ImageViewer } from './components/ImageViewer';
import { PDFViewer } from './components/PDFViewer';
import { ContinueWatchingBanner } from './components/ContinueWatchingBanner';
import { InstallPWA } from './components/InstallPWA';
import { signOut } from './lib/auth';
import { deleteItems, renameFolder, renameFile, moveFolder, moveFile } from './lib/itemOperations';
import type { SortState, SortField, SortOrder } from './types/filter';
import type { GridItem } from './types/gridItem';

function App() {
  const { user, loading } = useAuth();
  const { viewMode, toggleViewMode } = useViewMode();
  const {
    currentFolderId,
    breadcrumbs,
    navigateToFolder,
    goBack,
    canGoBack
  } = useFolderNavigation();
  const { items, loading: itemsLoading, error: itemsError, reload } = useGridItems(currentFolderId);
  const {
    isSelected,
    toggleSelection,
    clearSelection,
    getSelectedItems,
    selectionCount,
  } = useSelection();
  const [sortState, setSortState] = useState<SortState>({
    field: null,
    order: 'asc',
  });
  const [isCreateFolderModalOpen, setIsCreateFolderModalOpen] = useState(false);
  const [isFileUploadModalOpen, setIsFileUploadModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isRenameModalOpen, setIsRenameModalOpen] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isMoveModalOpen, setIsMoveModalOpen] = useState(false);
  const [itemToRename, setItemToRename] = useState<GridItem | null>(null);
  const [itemToShare, setItemToShare] = useState<GridItem | null>(null);
  const [itemToMove, setItemToMove] = useState<GridItem | null>(null);
  const [videoPlayerOpen, setVideoPlayerOpen] = useState(false);
  const [currentVideo, setCurrentVideo] = useState<GridItem | null>(null);
  const [imageViewerOpen, setImageViewerOpen] = useState(false);
  const [currentImage, setCurrentImage] = useState<GridItem | null>(null);
  const [pdfViewerOpen, setPdfViewerOpen] = useState(false);
  const [currentPdf, setCurrentPdf] = useState<GridItem | null>(null);

  const sortedItems = useMemo(() => {
    if (!sortState.field) return items;

    const sorted = [...items].sort((a, b) => {
      if (sortState.field === 'name') {
        return sortState.order === 'asc'
          ? a.name.localeCompare(b.name)
          : b.name.localeCompare(a.name);
      }

      if (sortState.field === 'date') {
        return sortState.order === 'asc'
          ? new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
          : new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      }

      return 0;
    });

    return sorted;
  }, [items, sortState]);

  const handleSortChange = (field: SortField, order: SortOrder) => {
    setSortState({ field, order });
  };

  const handleFolderCreated = () => {
    reload();
  };

  const handleFilesUploaded = () => {
    reload();
  };

  const handleItemClick = (item: GridItem, event?: React.MouseEvent) => {
    const isCtrlKey = event?.ctrlKey || event?.metaKey || false;
    toggleSelection(item.id, isCtrlKey);
  };

  const handleItemDoubleClick = (item: GridItem) => {
    clearSelection();
    if (item.type === 'folder' && item.folder) {
      navigateToFolder(item.folder.id);
    } else if (item.type === 'file' && item.file?.type === 'video') {
      setCurrentVideo(item);
      setVideoPlayerOpen(true);
    } else if (item.type === 'file' && item.file?.type === 'image') {
      setCurrentImage(item);
      setImageViewerOpen(true);
    } else if (item.type === 'file' && item.file?.type === 'document') {
      setCurrentPdf(item);
      setPdfViewerOpen(true);
    } else {
      console.log('File double-clicked:', item);
    }
  };

  const handleItemLongPress = (item: GridItem) => {
    toggleSelection(item.id, false);
  };

  const handleDelete = () => {
    setIsDeleteModalOpen(true);
  };

  const handleDeleteConfirm = async () => {
    const selected = getSelectedItems(sortedItems);
    const result = await deleteItems(selected);

    if (!result.error) {
      clearSelection();
      reload();
    }
  };

  const handleRename = () => {
    const selected = getSelectedItems(sortedItems);
    if (selected.length === 1) {
      setItemToRename(selected[0]);
      setIsRenameModalOpen(true);
    }
  };

  const handleRenameConfirm = async (newName: string, label?: string | null, labelColor?: string | null) => {
    if (!itemToRename) return;

    let result;
    if (itemToRename.type === 'folder') {
      result = await renameFolder(itemToRename.id, newName, label, labelColor);
    } else {
      result = await renameFile(itemToRename.id, newName, label, labelColor);
    }

    if (!result.error) {
      clearSelection();
      reload();
    } else {
      throw new Error(result.error.message);
    }
  };

  const handleShare = () => {
    const selected = getSelectedItems(sortedItems);
    if (selected.length === 1 && selected[0].type === 'file') {
      setItemToShare(selected[0]);
      setIsShareModalOpen(true);
    }
  };

  const handleMove = () => {
    const selected = getSelectedItems(sortedItems);
    if (selected.length === 1) {
      setItemToMove(selected[0]);
      setIsMoveModalOpen(true);
    }
  };

  const handleMoveConfirm = async (targetFolderId: string | null) => {
    if (!itemToMove) return;

    let result;
    if (itemToMove.type === 'folder') {
      result = await moveFolder(itemToMove.id, targetFolderId);
    } else {
      result = await moveFile(itemToMove.id, targetFolderId);
    }

    if (!result.error) {
      clearSelection();
      reload();
    } else {
      throw new Error(result.error.message);
    }
  };

  const canRename = selectionCount === 1;
  const canShare = selectionCount === 1 && getSelectedItems(sortedItems).some(item => item.type === 'file');
  const canMove = selectionCount === 1;

  const handleContinueWatching = (video: GridItem) => {
    if (video.file?.type === 'video') {
      setCurrentVideo(video);
      setVideoPlayerOpen(true);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'var(--bg-primary)' }}>
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-4 border-t-transparent rounded-full animate-spin mx-auto" style={{ borderColor: 'var(--accent)', borderTopColor: 'transparent' }} />
          <p style={{ color: 'var(--text-secondary)' }}>Загрузка...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <LoginPage onLoginSuccess={() => {}} />;
  }

  return (
    <div className="min-h-screen animate-fadeIn" style={{ backgroundColor: 'var(--bg-primary)' }}>
      <Header showBackButton={canGoBack} onBackClick={goBack} />
      <InstallPWA />

      <div className="p-4 md:p-8">
        <div className="max-w-7xl mx-auto">
          <div className="rounded-lg shadow-md p-6 mb-6 animate-fadeInDown transition-smooth hover-lift" style={{ backgroundColor: 'var(--bg-secondary)', boxShadow: `0 4px 6px var(--shadow)` }}>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>Мои файлы</h1>
                <p style={{ color: 'var(--text-secondary)' }}>Вы вошли как {user.email}</p>
              </div>
              <button
                onClick={() => signOut()}
                className="p-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-all hover:scale-110 active:scale-95"
                title="Выйти из аккаунта"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => setIsCreateFolderModalOpen(true)}
                className="px-6 py-3 rounded-lg font-medium text-white transition-all hover:scale-105 active:scale-95 button-press hover-glow"
                style={{
                  backgroundColor: 'var(--accent)',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = 'var(--accent-hover)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'var(--accent)';
                }}
                title="Создать новую папку в текущем расположении"
              >
                Создать папку
              </button>
              <button
                onClick={() => setIsFileUploadModalOpen(true)}
                className="px-6 py-3 rounded-lg font-medium text-white transition-all hover:scale-105 active:scale-95 button-press hover-glow"
                style={{
                  backgroundColor: 'var(--accent)',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = 'var(--accent-hover)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'var(--accent)';
                }}
                title="Загрузить видео, изображения или документы"
              >
                Загрузить файлы
              </button>
            </div>
          </div>

          <div className="mb-6 animate-fadeInDown" style={{ animationDelay: '0.1s' }}>
            <Breadcrumbs items={breadcrumbs} onNavigate={navigateToFolder} />
          </div>

          {currentFolderId === null && (
            <ContinueWatchingBanner onContinueWatching={handleContinueWatching} />
          )}

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 mb-6 animate-fadeInUp" style={{ animationDelay: '0.2s' }}>
            <div className="flex-1">
              <FilterSortBar sortState={sortState} onSortChange={handleSortChange} />
            </div>
            <ViewModeToggle viewMode={viewMode} onToggle={toggleViewMode} />
          </div>

          {itemsLoading ? (
            <div className="flex items-center justify-center py-16 animate-fadeIn">
              <div className="text-center space-y-4">
                <div className="w-12 h-12 border-4 border-t-transparent rounded-full animate-spin mx-auto" style={{ borderColor: 'var(--accent)', borderTopColor: 'transparent' }} />
                <p style={{ color: 'var(--text-secondary)' }}>Загрузка файлов и папок...</p>
              </div>
            </div>
          ) : itemsError ? (
            <div className="rounded-lg p-6 text-center animate-fadeIn" style={{ backgroundColor: 'var(--bg-secondary)' }}>
              <p className="text-red-600">{itemsError}</p>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="rounded-lg p-6 animate-fadeInUp transition-smooth hover-lift max-h-[calc(100vh-400px)] md:max-h-none overflow-auto" style={{ backgroundColor: 'var(--bg-secondary)', boxShadow: `0 4px 6px var(--shadow)`, animationDelay: '0.3s' }}>
              <GridView
                items={sortedItems}
                onItemClick={handleItemClick}
                onItemDoubleClick={handleItemDoubleClick}
                onItemLongPress={handleItemLongPress}
                isSelected={isSelected}
              />
            </div>
          ) : (
            <div className="rounded-lg p-6 animate-fadeInUp transition-smooth hover-lift max-h-[calc(100vh-400px)] md:max-h-none overflow-auto" style={{ backgroundColor: 'var(--bg-secondary)', boxShadow: `0 4px 6px var(--shadow)`, animationDelay: '0.3s' }}>
              <ListView
                items={sortedItems}
                onItemClick={handleItemClick}
                onItemDoubleClick={handleItemDoubleClick}
                onItemLongPress={handleItemLongPress}
                isSelected={isSelected}
              />
            </div>
          )}
        </div>
      </div>

      <CreateFolderModal
        isOpen={isCreateFolderModalOpen}
        onClose={() => setIsCreateFolderModalOpen(false)}
        onSuccess={handleFolderCreated}
        parentId={currentFolderId}
      />

      <FileUploadModal
        isOpen={isFileUploadModalOpen}
        onClose={() => setIsFileUploadModalOpen(false)}
        onSuccess={handleFilesUploaded}
        folderId={currentFolderId}
      />

      <DeleteConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDeleteConfirm}
        items={getSelectedItems(sortedItems)}
      />

      <RenameItemModal
        isOpen={isRenameModalOpen}
        onClose={() => {
          setIsRenameModalOpen(false);
          setItemToRename(null);
        }}
        onConfirm={handleRenameConfirm}
        item={itemToRename}
      />

      <ShareModal
        isOpen={isShareModalOpen}
        onClose={() => {
          setIsShareModalOpen(false);
          setItemToShare(null);
        }}
        item={itemToShare}
      />

      <MoveItemModal
        isOpen={isMoveModalOpen}
        onClose={() => {
          setIsMoveModalOpen(false);
          setItemToMove(null);
        }}
        onConfirm={handleMoveConfirm}
        item={itemToMove}
        currentFolderId={currentFolderId}
      />

      <SelectionActionBar
        selectionCount={selectionCount}
        onDelete={handleDelete}
        onRename={handleRename}
        onShare={handleShare}
        onMove={handleMove}
        onClearSelection={clearSelection}
        canRename={canRename}
        canShare={canShare}
        canMove={canMove}
      />

      {videoPlayerOpen && currentVideo && currentVideo.file && (
        <VideoPlayer
          videoId={currentVideo.file.id}
          videoUrl={currentVideo.file.file_path}
          videoTitle={currentVideo.name}
          initialProgress={currentVideo.watchProgress?.progress_seconds || 0}
          onClose={() => {
            setVideoPlayerOpen(false);
            setCurrentVideo(null);
            reload();
          }}
        />
      )}

      {imageViewerOpen && currentImage && currentImage.file && (
        <ImageViewer
          imageUrl={currentImage.file.file_path}
          imageTitle={currentImage.name}
          onClose={() => {
            setImageViewerOpen(false);
            setCurrentImage(null);
          }}
        />
      )}

      {pdfViewerOpen && currentPdf && currentPdf.file && (
        <PDFViewer
          pdfUrl={currentPdf.file.file_path}
          pdfTitle={currentPdf.name}
          onClose={() => {
            setPdfViewerOpen(false);
            setCurrentPdf(null);
          }}
        />
      )}
    </div>
  );
}

export default App;
