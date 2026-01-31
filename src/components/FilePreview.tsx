import { X, Download, Link, Check, ExternalLink } from 'lucide-react';
import { FileItem } from '../types';
import { useState, useEffect } from 'react';

interface FilePreviewProps {
  file: FileItem;
  onClose: () => void;
}

export function FilePreview({ file, onClose }: FilePreviewProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    document.body.style.overflow = 'hidden';
    
    return () => {
      window.removeEventListener('keydown', handleEsc);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = file.url;
    link.download = file.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCopyLink = async () => {
    try {
      const baseUrl = window.location.origin;
      const shareUrl = `${baseUrl}/yun/files/${file.path}`;
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('复制失败', err);
    }
  };

  const handleOpenInNewTab = () => {
    const baseUrl = window.location.origin;
    const url = `${baseUrl}/yun/files/${file.path}`;
    window.open(url, '_blank');
  };

  const renderContent = () => {
    const { mimeType, url, name } = file;

    if (mimeType.startsWith('image/')) {
      return (
        <div className="flex items-center justify-center p-4">
          <img
            src={url}
            alt={name}
            className="max-h-[75vh] max-w-full object-contain rounded-lg shadow-2xl"
          />
        </div>
      );
    }

    if (mimeType.startsWith('video/')) {
      return (
        <div className="flex items-center justify-center p-4">
          <video
            src={url}
            controls
            autoPlay
            className="max-h-[75vh] max-w-full rounded-lg shadow-2xl"
          >
            您的浏览器不支持视频播放
          </video>
        </div>
      );
    }

    if (mimeType.startsWith('audio/')) {
      return (
        <div className="flex items-center justify-center p-8">
          <div className="bg-gradient-to-br from-purple-500 to-indigo-600 p-8 sm:p-12 rounded-2xl shadow-2xl max-w-md w-full">
            <div className="text-center mb-6">
              <div className="w-20 h-20 sm:w-24 sm:h-24 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-10 h-10 sm:w-12 sm:h-12 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/>
                </svg>
              </div>
              <p className="text-white font-medium text-base sm:text-lg truncate px-4">{name}</p>
            </div>
            <audio
              src={url}
              controls
              autoPlay
              className="w-full"
            >
              您的浏览器不支持音频播放
            </audio>
          </div>
        </div>
      );
    }

    if (mimeType === 'application/pdf') {
      return (
        <div className="flex-1 p-4">
          <iframe
            src={url}
            className="w-full h-full min-h-[70vh] rounded-lg shadow-2xl bg-white"
            title={name}
          />
        </div>
      );
    }

    // 其他文件类型
    return (
      <div className="flex items-center justify-center p-8">
        <div className="bg-white p-8 sm:p-12 rounded-2xl shadow-2xl text-center max-w-md">
          <div className="w-20 h-20 sm:w-24 sm:h-24 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-10 h-10 sm:w-12 sm:h-12 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <p className="text-gray-800 font-medium text-base sm:text-lg mb-2 break-all">{name}</p>
          <p className="text-gray-500 text-sm mb-6">此文件类型不支持在线预览</p>
          <button
            onClick={handleDownload}
            className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            点击下载
          </button>
        </div>
      </div>
    );
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex flex-col bg-black/90 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-3 sm:p-4 bg-black/50">
        <h3 className="text-white text-sm sm:text-base font-medium truncate max-w-[200px] sm:max-w-md">
          {file.name}
        </h3>
        <div className="flex items-center gap-1 sm:gap-2">
          <button
            onClick={handleOpenInNewTab}
            className="flex items-center gap-1.5 px-2 sm:px-3 py-1.5 sm:py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors text-xs sm:text-sm"
            title="新窗口打开"
          >
            <ExternalLink size={16} />
            <span className="hidden sm:inline">新窗口</span>
          </button>
          <button
            onClick={handleCopyLink}
            className="flex items-center gap-1.5 px-2 sm:px-3 py-1.5 sm:py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors text-xs sm:text-sm"
          >
            {copied ? <Check size={16} className="text-green-400" /> : <Link size={16} />}
            <span className="hidden sm:inline">{copied ? '已复制' : '复制链接'}</span>
          </button>
          <button
            onClick={handleDownload}
            className="flex items-center gap-1.5 px-2 sm:px-3 py-1.5 sm:py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors text-xs sm:text-sm"
          >
            <Download size={16} />
            <span className="hidden sm:inline">下载</span>
          </button>
          <button
            onClick={onClose}
            className="p-1.5 sm:p-2 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors ml-1"
          >
            <X size={20} />
          </button>
        </div>
      </div>
      
      {/* Content */}
      <div className="flex-1 overflow-auto flex items-center justify-center">
        {renderContent()}
      </div>
    </div>
  );
}
