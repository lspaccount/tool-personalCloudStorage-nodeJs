import { useState, useRef } from 'react';
import { FolderPlus, Upload, ChevronRight, Home, ArrowLeft, Loader2 } from 'lucide-react';
import { Category, FileItem, FolderItem, CategoryType, ResourceItem } from '../types';
import { FileCard } from './FileCard';
import { FolderCard } from './FolderCard';
import { FilePreview } from './FilePreview';

interface CategoryViewProps {
  category: Category;
  items: ResourceItem[];
  currentFolderId: string | null;
  folderPath: FolderItem[];
  onCreateFolder: (name: string, category: CategoryType, parentId: string | null) => Promise<FolderItem>;
  onUploadFile: (file: File, category: CategoryType, folderId: string | null, onProgress?: (p: number) => void) => Promise<FileItem>;
  onDeleteFile: (id: string) => Promise<void>;
  onDeleteFolder: (id: string) => Promise<void>;
  onRenameItem: (id: string, newName: string, isFolder: boolean) => Promise<void>;
  onNavigateToFolder: (folderId: string | null) => void;
  onBack: () => void;
}

export function CategoryView({
  category,
  items,
  currentFolderId,
  folderPath,
  onCreateFolder,
  onUploadFile,
  onDeleteFile,
  onDeleteFolder,
  onRenameItem,
  onNavigateToFolder,
  onBack,
}: CategoryViewProps) {
  const [isCreatingFolder, setIsCreatingFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [previewFile, setPreviewFile] = useState<FileItem | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleCreateFolder = async () => {
    if (newFolderName.trim()) {
      try {
        await onCreateFolder(newFolderName.trim(), category.id, currentFolderId);
        setNewFolderName('');
        setIsCreatingFolder(false);
      } catch (error) {
        console.error('创建文件夹失败:', error);
      }
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    setUploadProgress(0);
    
    try {
      const totalFiles = files.length;
      for (let i = 0; i < totalFiles; i++) {
        const file = files[i];
        await onUploadFile(file, category.id, currentFolderId, (progress) => {
          const overallProgress = ((i / totalFiles) + (progress / 100 / totalFiles)) * 100;
          setUploadProgress(Math.round(overallProgress));
        });
      }
    } catch (error) {
      console.error('上传失败:', error);
    } finally {
      setUploading(false);
      setUploadProgress(0);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const folders = items.filter((item): item is FolderItem => item.type === 'folder');
  const files = items.filter((item): item is FileItem => item.type === 'file');

  const getCategoryGradient = () => {
    switch (category.id) {
      case 'documents':
        return 'from-blue-500 to-blue-600';
      case 'images':
        return 'from-emerald-500 to-emerald-600';
      case 'audio':
        return 'from-purple-500 to-purple-600';
      case 'video':
        return 'from-rose-500 to-rose-600';
      default:
        return 'from-gray-500 to-gray-600';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <div className={`bg-gradient-to-r ${getCategoryGradient()} text-white p-4 sm:p-6 shadow-lg`}>
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center gap-3 mb-3">
            <button
              onClick={onBack}
              className="p-2 hover:bg-white/20 rounded-lg transition-colors"
            >
              <ArrowLeft size={20} />
            </button>
            <h1 className="text-xl sm:text-2xl font-bold">{category.name}</h1>
          </div>
          
          {/* Breadcrumb */}
          <div className="flex items-center gap-1 text-sm text-white/80 flex-wrap">
            <button
              onClick={() => onNavigateToFolder(null)}
              className="flex items-center gap-1 hover:text-white transition-colors"
            >
              <Home size={14} />
              <span>根目录</span>
            </button>
            {folderPath.map((folder) => (
              <span key={folder.id} className="flex items-center gap-1">
                <ChevronRight size={14} />
                <button
                  onClick={() => onNavigateToFolder(folder.id)}
                  className="hover:text-white transition-colors"
                >
                  {folder.name}
                </button>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="bg-white border-b border-gray-200 px-4 sm:px-6 py-3 sticky top-0 z-10 shadow-sm">
        <div className="max-w-6xl mx-auto flex items-center gap-2 sm:gap-3 flex-wrap">
          <button
            onClick={() => setIsCreatingFolder(true)}
            className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-gray-700 transition-colors text-sm"
          >
            <FolderPlus size={18} />
            <span className="hidden sm:inline">新建文件夹</span>
            <span className="sm:hidden">新建</span>
          </button>
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors disabled:opacity-50 text-sm"
          >
            {uploading ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                <span>{uploadProgress}%</span>
              </>
            ) : (
              <>
                <Upload size={18} />
                <span>上传文件</span>
              </>
            )}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept={category.acceptedTypes}
            onChange={handleFileSelect}
            className="hidden"
          />
        </div>
      </div>

      {/* New Folder Dialog */}
      {isCreatingFolder && (
        <div className="bg-white border-b border-gray-200 px-4 sm:px-6 py-3">
          <div className="max-w-6xl mx-auto flex items-center gap-2 sm:gap-3 flex-wrap">
            <input
              type="text"
              placeholder="请输入文件夹名称"
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleCreateFolder();
                if (e.key === 'Escape') setIsCreatingFolder(false);
              }}
              autoFocus
              className="flex-1 min-w-[200px] px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
            />
            <button
              onClick={handleCreateFolder}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm"
            >
              创建
            </button>
            <button
              onClick={() => {
                setIsCreatingFolder(false);
                setNewFolderName('');
              }}
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors text-sm"
            >
              取消
            </button>
          </div>
        </div>
      )}

      {/* Content */}
      <div className="flex-1 p-4 sm:p-6">
        <div className="max-w-6xl mx-auto">
          {items.length === 0 ? (
            <div className="h-[50vh] flex flex-col items-center justify-center text-gray-400">
              <Upload size={48} className="mb-4" />
              <p className="text-lg">暂无内容</p>
              <p className="text-sm">点击上传按钮添加文件，或新建文件夹</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4">
              {folders.map((folder) => (
                <FolderCard
                  key={folder.id}
                  folder={folder}
                  onOpen={(f) => onNavigateToFolder(f.id)}
                  onDelete={async (id) => { await onDeleteFolder(id); }}
                  onRename={async (id, name) => { await onRenameItem(id, name, true); }}
                />
              ))}
              {files.map((file) => (
                <FileCard
                  key={file.id}
                  file={file}
                  onPreview={setPreviewFile}
                  onDelete={async (id) => { await onDeleteFile(id); }}
                  onRename={async (id, name) => { await onRenameItem(id, name, false); }}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Preview Modal */}
      {previewFile && (
        <FilePreview file={previewFile} onClose={() => setPreviewFile(null)} />
      )}
    </div>
  );
}
