export type CategoryType = 'documents' | 'images' | 'audio' | 'video';

export interface FileItem {
  id: string;
  name: string;
  type: 'file';
  category: CategoryType;
  size: number;
  path: string;  // 服务器上的相对路径
  url: string;   // 访问URL
  thumbnail?: string;
  mimeType: string;
  createdAt: string;
  folderId: string | null;
}

export interface FolderItem {
  id: string;
  name: string;
  type: 'folder';
  category: CategoryType;
  path: string;  // 服务器上的相对路径
  createdAt: string;
  parentId: string | null;
}

export type ResourceItem = FileItem | FolderItem;

export interface Category {
  id: CategoryType;
  name: string;
  icon: string;
  acceptedTypes: string;
  color: string;
  directory: string;  // 对应服务器目录名
}

export const categories: Category[] = [
  {
    id: 'documents',
    name: '文档',
    icon: 'FileText',
    acceptedTypes: '.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.md,.csv,.json',
    color: 'blue',
    directory: 'documents',
  },
  {
    id: 'images',
    name: '图片',
    icon: 'Image',
    acceptedTypes: '.jpg,.jpeg,.png,.gif,.webp,.svg,.bmp,.ico',
    color: 'green',
    directory: 'images',
  },
  {
    id: 'audio',
    name: '语音',
    icon: 'Music',
    acceptedTypes: '.mp3,.wav,.ogg,.flac,.aac,.m4a,.wma',
    color: 'purple',
    directory: 'audio',
  },
  {
    id: 'video',
    name: '视频',
    icon: 'Video',
    acceptedTypes: '.mp4,.webm,.mkv,.avi,.mov,.wmv,.flv,.m4v',
    color: 'red',
    directory: 'video',
  },
];

// API 响应类型
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface StorageStats {
  totalFiles: number;
  totalSize: number;
  categories: {
    [key in CategoryType]: {
      fileCount: number;
      folderCount: number;
      totalSize: number;
    };
  };
}
