import { FileText, Image, Music, Video, Download, Link, MoreVertical, Trash2, Edit2, Check } from 'lucide-react';
import { FileItem } from '../types';
import { useState, useRef, useEffect } from 'react';

interface FileCardProps {
  file: FileItem;
  onPreview: (file: FileItem) => void;
  onDelete: (id: string) => void;
  onRename: (id: string, newName: string) => void;
}

export function FileCard({ file, onPreview, onDelete, onRename }: FileCardProps) {
  const [showMenu, setShowMenu] = useState(false);
  const [isRenaming, setIsRenaming] = useState(false);
  const [newName, setNewName] = useState(file.name);
  const [copied, setCopied] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (isRenaming && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isRenaming]);

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleDownload = (e: React.MouseEvent) => {
    e.stopPropagation();
    const link = document.createElement('a');
    link.href = file.url;
    link.download = file.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setShowMenu(false);
  };

  const handleCopyLink = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      // 生成完整的文件访问URL
      const baseUrl = window.location.origin;
      const shareUrl = `${baseUrl}/yun/files/${file.path}`;
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('复制失败', err);
    }
    setShowMenu(false);
  };

  const handleRename = () => {
    if (newName.trim() && newName !== file.name) {
      onRename(file.id, newName.trim());
    } else {
      setNewName(file.name);
    }
    setIsRenaming(false);
  };

  const getIcon = () => {
    switch (file.category) {
      case 'documents':
        return <FileText className="w-8 h-8 text-blue-500" />;
      case 'images':
        return <Image className="w-8 h-8 text-emerald-500" />;
      case 'audio':
        return <Music className="w-8 h-8 text-purple-500" />;
      case 'video':
        return <Video className="w-8 h-8 text-rose-500" />;
    }
  };

  const renderThumbnail = () => {
    if (file.mimeType.startsWith('image/')) {
      return (
        <img
          src={file.url || file.thumbnail}
          alt={file.name}
          className="w-full h-28 sm:h-32 object-cover"
          loading="lazy"
        />
      );
    }
    
    if (file.mimeType.startsWith('video/')) {
      return (
        <div className="relative w-full h-28 sm:h-32 bg-gray-900 flex items-center justify-center overflow-hidden">
          <video
            src={file.url}
            className="w-full h-full object-cover"
            muted
            preload="metadata"
          />
          <div className="absolute inset-0 flex items-center justify-center bg-black/40">
            <div className="w-10 h-10 bg-white/90 rounded-full flex items-center justify-center">
              <Video className="w-5 h-5 text-rose-500" />
            </div>
          </div>
        </div>
      );
    }

    if (file.mimeType.startsWith('audio/')) {
      return (
        <div className="w-full h-28 sm:h-32 bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center">
          <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
            <Music className="w-6 h-6 text-white" />
          </div>
        </div>
      );
    }

    return (
      <div className="w-full h-28 sm:h-32 bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
        {getIcon()}
      </div>
    );
  };

  return (
    <div
      className="group bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-md hover:border-gray-300 transition-all cursor-pointer relative overflow-hidden"
      onClick={() => onPreview(file)}
    >
      {renderThumbnail()}
      
      <div className="p-2.5 sm:p-3">
        {isRenaming ? (
          <input
            ref={inputRef}
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onBlur={handleRename}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleRename();
              if (e.key === 'Escape') {
                setNewName(file.name);
                setIsRenaming(false);
              }
            }}
            onClick={(e) => e.stopPropagation()}
            className="w-full px-2 py-1 text-xs sm:text-sm border border-blue-500 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        ) : (
          <p className="text-xs sm:text-sm font-medium text-gray-800 truncate" title={file.name}>
            {file.name}
          </p>
        )}
        <p className="text-xs text-gray-500 mt-0.5">{formatSize(file.size)}</p>
      </div>

      {/* Menu Button */}
      <div ref={menuRef} className="absolute top-1.5 right-1.5">
        <button
          onClick={(e) => {
            e.stopPropagation();
            setShowMenu(!showMenu);
          }}
          className="p-1.5 bg-white/90 hover:bg-white rounded-full shadow-sm opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <MoreVertical size={14} className="text-gray-600" />
        </button>
        
        {showMenu && (
          <div className="absolute right-0 mt-1 w-36 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-20">
            <button
              onClick={handleDownload}
              className="w-full px-3 py-2 text-left text-xs sm:text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2"
            >
              <Download size={14} />
              下载
            </button>
            <button
              onClick={handleCopyLink}
              className="w-full px-3 py-2 text-left text-xs sm:text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2"
            >
              {copied ? <Check size={14} className="text-green-500" /> : <Link size={14} />}
              {copied ? '已复制!' : '复制链接'}
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setIsRenaming(true);
                setShowMenu(false);
              }}
              className="w-full px-3 py-2 text-left text-xs sm:text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2"
            >
              <Edit2 size={14} />
              重命名
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                if (confirm('确定要删除此文件吗？')) {
                  onDelete(file.id);
                }
                setShowMenu(false);
              }}
              className="w-full px-3 py-2 text-left text-xs sm:text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
            >
              <Trash2 size={14} />
              删除
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
