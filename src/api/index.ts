import { FileItem, FolderItem, CategoryType, ApiResponse, StorageStats } from '../types';

// API 基础路径 - 根据实际部署调整
const API_BASE = '/yun/api';

// 通用请求函数
async function request<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });
  
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  
  const data: ApiResponse<T> = await response.json();
  
  if (!data.success) {
    throw new Error(data.error || '请求失败');
  }
  
  return data.data as T;
}

// 获取所有文件和文件夹
export async function fetchAllData(): Promise<{ files: FileItem[]; folders: FolderItem[] }> {
  return request('/files');
}

// 获取存储统计
export async function fetchStats(): Promise<StorageStats> {
  return request('/stats');
}

// 获取指定分类的内容
export async function fetchCategoryContents(
  category: CategoryType,
  folderId?: string | null
): Promise<{ files: FileItem[]; folders: FolderItem[] }> {
  const params = new URLSearchParams({ category });
  if (folderId) {
    params.append('folderId', folderId);
  }
  return request(`/files?${params}`);
}

// 创建文件夹
export async function createFolder(
  name: string,
  category: CategoryType,
  parentId: string | null
): Promise<FolderItem> {
  return request('/folders', {
    method: 'POST',
    body: JSON.stringify({ name, category, parentId }),
  });
}

// 上传文件
export async function uploadFile(
  file: File,
  category: CategoryType,
  folderId: string | null,
  onProgress?: (progress: number) => void
): Promise<FileItem> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const formData = new FormData();
    
    formData.append('file', file);
    formData.append('category', category);
    if (folderId) {
      formData.append('folderId', folderId);
    }
    
    xhr.upload.addEventListener('progress', (e) => {
      if (e.lengthComputable && onProgress) {
        const progress = Math.round((e.loaded / e.total) * 100);
        onProgress(progress);
      }
    });
    
    xhr.addEventListener('load', () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        const response: ApiResponse<FileItem> = JSON.parse(xhr.responseText);
        if (response.success && response.data) {
          resolve(response.data);
        } else {
          reject(new Error(response.error || '上传失败'));
        }
      } else {
        reject(new Error(`上传失败: ${xhr.status}`));
      }
    });
    
    xhr.addEventListener('error', () => reject(new Error('网络错误')));
    xhr.addEventListener('abort', () => reject(new Error('上传已取消')));
    
    xhr.open('POST', `${API_BASE}/upload`);
    xhr.send(formData);
  });
}

// 删除文件
export async function deleteFile(id: string): Promise<void> {
  return request(`/files/${id}`, { method: 'DELETE' });
}

// 删除文件夹
export async function deleteFolder(id: string): Promise<void> {
  return request(`/folders/${id}`, { method: 'DELETE' });
}

// 重命名
export async function renameItem(
  id: string,
  newName: string,
  isFolder: boolean
): Promise<void> {
  const endpoint = isFolder ? `/folders/${id}` : `/files/${id}`;
  return request(endpoint, {
    method: 'PATCH',
    body: JSON.stringify({ name: newName }),
  });
}

// 获取文件夹路径
export async function getFolderPath(folderId: string): Promise<FolderItem[]> {
  return request(`/folders/${folderId}/path`);
}

// 获取文件访问URL
export function getFileUrl(filePath: string): string {
  return `/yun/files/${filePath}`;
}

// 获取缩略图URL
export function getThumbnailUrl(filePath: string): string {
  return `/yun/thumbnails/${filePath}`;
}
