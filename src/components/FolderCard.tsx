import { Folder, MoreVertical, Trash2, Edit2 } from 'lucide-react';
import { FolderItem } from '../types';
import { useState, useRef, useEffect } from 'react';

interface FolderCardProps {
  folder: FolderItem;
  onOpen: (folder: FolderItem) => void;
  onDelete: (id: string) => void;
  onRename: (id: string, newName: string) => void;
}

export function FolderCard({ folder, onOpen, onDelete, onRename }: FolderCardProps) {
  const [showMenu, setShowMenu] = useState(false);
  const [isRenaming, setIsRenaming] = useState(false);
  const [newName, setNewName] = useState(folder.name);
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

  const handleRename = () => {
    if (newName.trim() && newName !== folder.name) {
      onRename(folder.id, newName.trim());
    } else {
      setNewName(folder.name);
    }
    setIsRenaming(false);
  };

  const getCategoryColor = () => {
    switch (folder.category) {
      case 'documents':
        return 'text-blue-500 bg-blue-50';
      case 'images':
        return 'text-emerald-500 bg-emerald-50';
      case 'audio':
        return 'text-purple-500 bg-purple-50';
      case 'video':
        return 'text-rose-500 bg-rose-50';
      default:
        return 'text-gray-500 bg-gray-50';
    }
  };

  return (
    <div
      className="group bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-md hover:border-gray-300 transition-all cursor-pointer relative overflow-hidden"
      onClick={() => onOpen(folder)}
    >
      <div className={`w-full h-28 sm:h-32 flex items-center justify-center ${getCategoryColor()}`}>
        <Folder className="w-14 h-14 sm:w-16 sm:h-16" />
      </div>
      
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
                setNewName(folder.name);
                setIsRenaming(false);
              }
            }}
            onClick={(e) => e.stopPropagation()}
            className="w-full px-2 py-1 text-xs sm:text-sm border border-blue-500 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        ) : (
          <p className="text-xs sm:text-sm font-medium text-gray-800 truncate" title={folder.name}>
            {folder.name}
          </p>
        )}
        <p className="text-xs text-gray-500 mt-0.5">文件夹</p>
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
          <div className="absolute right-0 mt-1 w-32 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-20">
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
                if (confirm('确定要删除此文件夹及其所有内容吗？')) {
                  onDelete(folder.id);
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
