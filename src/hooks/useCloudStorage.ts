import { useState, useCallback, useEffect } from 'react';
import { FileItem, FolderItem, CategoryType, ResourceItem, StorageStats, categories } from '../types';
import * as api from '../api';

// 演示模式：后端未连接时使用 localStorage
const DEMO_MODE = true; // 正式部署时设为 false
const STORAGE_KEY = 'cloud_drive_data';

interface StorageData {
  files: FileItem[];
  folders: FolderItem[];
}

const generateId = () => Math.random().toString(36).substring(2, 15) + Date.now().toString(36);

export function useCloudStorage() {
  const [files, setFiles] = useState<FileItem[]>([]);
  const [folders, setFolders] = useState<FolderItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 加载数据
  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      if (DEMO_MODE) {
        // 演示模式：从 localStorage 加载
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const data: StorageData = JSON.parse(saved);
          setFiles(data.files);
          setFolders(data.folders);
        }
      } else {
        // 正式模式：从后端 API 加载
        const data = await api.fetchAllData();
        setFiles(data.files);
        setFolders(data.folders);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '加载失败');
    } finally {
      setLoading(false);
    }
  }, []);

  // 初始加载
  useEffect(() => {
    loadData();
  }, [loadData]);

  // 演示模式：保存到 localStorage
  useEffect(() => {
    if (DEMO_MODE && !loading) {
      const data: StorageData = { files, folders };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    }
  }, [files, folders, loading]);

  // 获取存储统计
  const getStats = useCallback((): StorageStats => {
    const stats: StorageStats = {
      totalFiles: files.length,
      totalSize: files.reduce((sum, f) => sum + f.size, 0),
      categories: {
        documents: { fileCount: 0, folderCount: 0, totalSize: 0 },
        images: { fileCount: 0, folderCount: 0, totalSize: 0 },
        audio: { fileCount: 0, folderCount: 0, totalSize: 0 },
        video: { fileCount: 0, folderCount: 0, totalSize: 0 },
      },
    };

    files.forEach((file) => {
      stats.categories[file.category].fileCount++;
      stats.categories[file.category].totalSize += file.size;
    });

    folders.forEach((folder) => {
      stats.categories[folder.category].folderCount++;
    });

    return stats;
  }, [files, folders]);

  // 获取最近上传的文件（最近20条）
  const getRecentFiles = useCallback((limit: number = 20): FileItem[] => {
    return [...files]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, limit);
  }, [files]);

  // 创建文件夹
  const createFolder = useCallback(async (
    name: string,
    category: CategoryType,
    parentId: string | null = null
  ) => {
    try {
      if (DEMO_MODE) {
        const categoryInfo = categories.find(c => c.id === category);
        const parentFolder = parentId ? folders.find(f => f.id === parentId) : null;
        const basePath = parentFolder ? parentFolder.path : categoryInfo?.directory || category;
        
        const newFolder: FolderItem = {
          id: generateId(),
          name,
          type: 'folder',
          category,
          path: `${basePath}/${name}`,
          createdAt: new Date().toISOString(),
          parentId,
        };
        setFolders(prev => [...prev, newFolder]);
        return newFolder;
      } else {
        const newFolder = await api.createFolder(name, category, parentId);
        setFolders(prev => [...prev, newFolder]);
        return newFolder;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '创建文件夹失败');
      throw err;
    }
  }, [folders]);

  // 上传文件
  const uploadFile = useCallback(async (
    file: File,
    category: CategoryType,
    folderId: string | null = null,
    onProgress?: (progress: number) => void
  ): Promise<FileItem> => {
    try {
      if (DEMO_MODE) {
        // 演示模式：使用 FileReader 读取文件
        return new Promise((resolve, reject) => {
          const reader = new FileReader();
          
          reader.onprogress = (e) => {
            if (e.lengthComputable && onProgress) {
              onProgress(Math.round((e.loaded / e.total) * 100));
            }
          };
          
          reader.onload = () => {
            const url = reader.result as string;
            const categoryInfo = categories.find(c => c.id === category);
            const folder = folderId ? folders.find(f => f.id === folderId) : null;
            const basePath = folder ? folder.path : categoryInfo?.directory || category;
            
            const newFile: FileItem = {
              id: generateId(),
              name: file.name,
              type: 'file',
              category,
              size: file.size,
              path: `${basePath}/${file.name}`,
              url,
              thumbnail: file.type.startsWith('image/') ? url : undefined,
              mimeType: file.type,
              createdAt: new Date().toISOString(),
              folderId,
            };
            
            setFiles(prev => [...prev, newFile]);
            resolve(newFile);
          };
          
          reader.onerror = () => reject(new Error('文件读取失败'));
          reader.readAsDataURL(file);
        });
      } else {
        const newFile = await api.uploadFile(file, category, folderId, onProgress);
        setFiles(prev => [...prev, newFile]);
        return newFile;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '上传失败');
      throw err;
    }
  }, [folders]);

  // 删除文件
  const deleteFile = useCallback(async (id: string) => {
    try {
      if (!DEMO_MODE) {
        await api.deleteFile(id);
      }
      setFiles(prev => prev.filter(f => f.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : '删除失败');
      throw err;
    }
  }, []);

  // 删除文件夹（递归删除内容）
  const deleteFolder = useCallback(async (id: string) => {
    try {
      if (!DEMO_MODE) {
        await api.deleteFolder(id);
      }
      
      // 递归删除所有子文件夹和文件
      const deleteRecursive = (folderId: string, allFolders: FolderItem[], allFiles: FileItem[]) => {
        const childFolders = allFolders.filter(f => f.parentId === folderId);
        let deletedFolderIds = [folderId];
        let deletedFileIds = allFiles.filter(f => f.folderId === folderId).map(f => f.id);
        
        childFolders.forEach(child => {
          const { folderIds, fileIds } = deleteRecursive(child.id, allFolders, allFiles);
          deletedFolderIds = [...deletedFolderIds, ...folderIds];
          deletedFileIds = [...deletedFileIds, ...fileIds];
        });
        
        return { folderIds: deletedFolderIds, fileIds: deletedFileIds };
      };
      
      const { folderIds, fileIds } = deleteRecursive(id, folders, files);
      
      setFolders(prev => prev.filter(f => !folderIds.includes(f.id)));
      setFiles(prev => prev.filter(f => !fileIds.includes(f.id)));
    } catch (err) {
      setError(err instanceof Error ? err.message : '删除失败');
      throw err;
    }
  }, [folders, files]);

  // 重命名
  const renameItem = useCallback(async (id: string, newName: string, isFolder: boolean) => {
    try {
      if (!DEMO_MODE) {
        await api.renameItem(id, newName, isFolder);
      }
      
      if (isFolder) {
        setFolders(prev => prev.map(f => 
          f.id === id ? { ...f, name: newName } : f
        ));
      } else {
        setFiles(prev => prev.map(f => 
          f.id === id ? { ...f, name: newName } : f
        ));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '重命名失败');
      throw err;
    }
  }, []);

  // 获取指定分类和文件夹下的内容
  const getItemsByCategory = useCallback((
    category: CategoryType,
    folderId: string | null = null
  ): ResourceItem[] => {
    const categoryFolders = folders.filter(
      f => f.category === category && f.parentId === folderId
    );
    const categoryFiles = files.filter(
      f => f.category === category && f.folderId === folderId
    );
    return [...categoryFolders, ...categoryFiles];
  }, [files, folders]);

  // 获取文件夹路径
  const getFolderPath = useCallback((folderId: string | null): FolderItem[] => {
    const path: FolderItem[] = [];
    let currentId = folderId;
    
    while (currentId) {
      const folder = folders.find(f => f.id === currentId);
      if (folder) {
        path.unshift(folder);
        currentId = folder.parentId;
      } else {
        break;
      }
    }
    
    return path;
  }, [folders]);

  return {
    files,
    folders,
    loading,
    error,
    getStats,
    getRecentFiles,
    createFolder,
    uploadFile,
    deleteFile,
    deleteFolder,
    renameItem,
    getItemsByCategory,
    getFolderPath,
    refresh: loadData,
  };
}
