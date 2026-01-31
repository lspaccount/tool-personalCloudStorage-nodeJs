import { useState } from 'react';
import { FileText, Image, Music, Video, Cloud, HardDrive, RefreshCw, Loader2, ExternalLink, Play, Download, Link, Trash2, Check, Clock } from 'lucide-react';
import { Category, categories, StorageStats, FileItem } from '../types';
import { FilePreview } from './FilePreview';

interface HomePageProps {
  stats: StorageStats;
  recentFiles: FileItem[];
  loading: boolean;
  onSelectCategory: (category: Category) => void;
  onRefresh: () => void;
  onOpenDeploy: () => void;
  onDeleteFile: (id: string) => Promise<void>;
}

export function HomePage({ stats, recentFiles, loading, onSelectCategory, onRefresh, onOpenDeploy, onDeleteFile }: HomePageProps) {
  const [previewFile, setPreviewFile] = useState<FileItem | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getCategoryIcon = (id: string, size = 'w-10 h-10') => {
    const iconClass = size;
    switch (id) {
      case 'documents':
        return <FileText className={iconClass} />;
      case 'images':
        return <Image className={iconClass} />;
      case 'audio':
        return <Music className={iconClass} />;
      case 'video':
        return <Video className={iconClass} />;
      default:
        return <FileText className={iconClass} />;
    }
  };

  const getCategoryColors = (id: string) => {
    switch (id) {
      case 'documents':
        return {
          bg: 'bg-gradient-to-br from-blue-500 to-blue-600',
          hover: 'hover:from-blue-600 hover:to-blue-700',
          shadow: 'hover:shadow-blue-500/25',
        };
      case 'images':
        return {
          bg: 'bg-gradient-to-br from-emerald-500 to-emerald-600',
          hover: 'hover:from-emerald-600 hover:to-emerald-700',
          shadow: 'hover:shadow-emerald-500/25',
        };
      case 'audio':
        return {
          bg: 'bg-gradient-to-br from-purple-500 to-purple-600',
          hover: 'hover:from-purple-600 hover:to-purple-700',
          shadow: 'hover:shadow-purple-500/25',
        };
      case 'video':
        return {
          bg: 'bg-gradient-to-br from-rose-500 to-rose-600',
          hover: 'hover:from-rose-600 hover:to-rose-700',
          shadow: 'hover:shadow-rose-500/25',
        };
      default:
        return {
          bg: 'bg-gradient-to-br from-gray-500 to-gray-600',
          hover: 'hover:from-gray-600 hover:to-gray-700',
          shadow: 'hover:shadow-gray-500/25',
        };
    }
  };

  const handleCopyLink = async (file: FileItem) => {
    try {
      const baseUrl = window.location.origin;
      const shareUrl = `${baseUrl}/yun/files/${file.path}`;
      await navigator.clipboard.writeText(shareUrl);
      setCopiedId(file.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch (err) {
      console.error('复制失败', err);
    }
  };

  const handleDeleteFile = async (file: FileItem) => {
    if (confirm(`确定要删除 "${file.name}" 吗？`)) {
      await onDeleteFile(file.id);
    }
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return '刚刚';
    if (diffMins < 60) return `${diffMins}分钟前`;
    if (diffHours < 24) return `${diffHours}小时前`;
    if (diffDays < 7) return `${diffDays}天前`;
    return date.toLocaleDateString('zh-CN');
  };

  const getFileIcon = (file: FileItem) => {
    switch (file.category) {
      case 'documents':
        return <FileText size={16} className="text-blue-500" />;
      case 'images':
        return <Image size={16} className="text-emerald-500" />;
      case 'audio':
        return <Music size={16} className="text-purple-500" />;
      case 'video':
        return <Video size={16} className="text-rose-500" />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md shadow-sm sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl shadow-lg shadow-indigo-500/30">
                <Cloud className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">我的云盘</h1>
                <p className="text-xs text-gray-500">个人资源管理中心</p>
              </div>
            </div>
            <button
              onClick={onRefresh}
              disabled={loading}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
              title="刷新"
            >
              {loading ? (
                <Loader2 className="w-5 h-5 text-gray-500 animate-spin" />
              ) : (
                <RefreshCw className="w-5 h-5 text-gray-500" />
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 存储概览 */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-8">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-indigo-100 rounded-xl">
              <HardDrive className="w-6 h-6 text-indigo-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">存储概览</p>
              <p className="text-2xl font-bold text-gray-900">
                {stats.totalFiles} 个文件 · {formatSize(stats.totalSize)}
              </p>
            </div>
          </div>
        </div>

        {/* 分类卡片 */}
        <h2 className="text-lg font-semibold text-gray-900 mb-4">资源分类</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {categories.map((category) => {
            const catStats = stats.categories[category.id];
            const colors = getCategoryColors(category.id);
            
            return (
              <button
                key={category.id}
                onClick={() => onSelectCategory(category)}
                className={`${colors.bg} ${colors.hover} ${colors.shadow} p-5 sm:p-6 rounded-2xl text-white text-left transition-all duration-300 transform hover:scale-[1.02] hover:shadow-xl`}
              >
                <div className="flex items-start justify-between mb-3 sm:mb-4">
                  {getCategoryIcon(category.id, 'w-8 h-8 sm:w-10 sm:h-10')}
                  <span className="text-white/70 text-xs sm:text-sm">
                    {catStats.folderCount} 个文件夹
                  </span>
                </div>
                <h3 className="text-lg sm:text-xl font-bold mb-1">{category.name}</h3>
                <p className="text-white/80 text-xs sm:text-sm">
                  {catStats.fileCount} 个文件 · {formatSize(catStats.totalSize)}
                </p>
              </button>
            );
          })}
        </div>

        {/* 最近上传记录 */}
        <div className="mt-8 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <Clock size={20} className="text-indigo-500" />
              最近上传
            </h2>
            <span className="text-sm text-gray-500">
              {recentFiles.length > 0 ? `最近 ${recentFiles.length} 条记录` : '暂无记录'}
            </span>
          </div>
          
          <div className="max-h-96 overflow-y-auto">
            {recentFiles.length === 0 ? (
              <div className="py-12 text-center text-gray-400">
                <Clock size={48} className="mx-auto mb-3 opacity-50" />
                <p>暂无上传记录</p>
                <p className="text-sm">上传的文件将在这里显示</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-50">
                {recentFiles.map((file) => (
                  <div
                    key={file.id}
                    className="px-4 sm:px-6 py-3 hover:bg-gray-50 transition-colors flex items-center gap-3 group"
                  >
                    {/* 缩略图/图标 */}
                    <div className="flex-shrink-0 w-10 h-10 rounded-lg overflow-hidden bg-gray-100 flex items-center justify-center">
                      {file.mimeType.startsWith('image/') ? (
                        <img
                          src={file.url || file.thumbnail}
                          alt={file.name}
                          className="w-full h-full object-cover"
                        />
                      ) : file.mimeType.startsWith('video/') ? (
                        <div className="w-full h-full bg-rose-100 flex items-center justify-center">
                          <Video size={18} className="text-rose-500" />
                        </div>
                      ) : (
                        getFileIcon(file)
                      )}
                    </div>
                    
                    {/* 文件信息 */}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-800 truncate" title={file.name}>
                        {file.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        {formatSize(file.size)} · {formatTime(file.createdAt)}
                      </p>
                    </div>
                    
                    {/* 操作按钮 */}
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      {/* 打开/预览 */}
                      <button
                        onClick={() => setPreviewFile(file)}
                        className="p-2 hover:bg-indigo-100 rounded-lg transition-colors"
                        title="打开"
                      >
                        <Play size={16} className="text-indigo-600" />
                      </button>
                      
                      {/* 复制链接 */}
                      <button
                        onClick={() => handleCopyLink(file)}
                        className="p-2 hover:bg-green-100 rounded-lg transition-colors"
                        title="复制链接"
                      >
                        {copiedId === file.id ? (
                          <Check size={16} className="text-green-600" />
                        ) : (
                          <Link size={16} className="text-green-600" />
                        )}
                      </button>
                      
                      {/* 下载 */}
                      <a
                        href={file.url}
                        download={file.name}
                        className="p-2 hover:bg-blue-100 rounded-lg transition-colors"
                        title="下载"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Download size={16} className="text-blue-600" />
                      </a>
                      
                      {/* 删除 */}
                      <button
                        onClick={() => handleDeleteFile(file)}
                        className="p-2 hover:bg-red-100 rounded-lg transition-colors"
                        title="删除"
                      >
                        <Trash2 size={16} className="text-red-600" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* 部署文档链接 */}
        <div className="mt-10 bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-6 text-white">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold mb-2 flex items-center gap-2">
                🚀 项目与部署
              </h2>
              <p className="text-white/70 text-sm">
                查看项目技术原理介绍、服务器部署方案（包含详细的安装、配置、启动和迁移步骤）
              </p>
            </div>
            <button
              onClick={onOpenDeploy}
              className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 rounded-xl font-medium transition-all duration-300 shadow-lg hover:shadow-xl hover:shadow-purple-500/25 whitespace-nowrap"
            >
              <ExternalLink size={18} />
              查看详情
            </button>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-auto py-6 text-center text-gray-400 text-sm">
        <p>个人云盘 · 轻量级资源管理方案</p>
      </footer>

      {/* 文件预览模态框 */}
      {previewFile && (
        <FilePreview file={previewFile} onClose={() => setPreviewFile(null)} />
      )}
    </div>
  );
}
