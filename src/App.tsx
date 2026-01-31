import { useState } from 'react';
import { Category } from './types';
import { useCloudStorage } from './hooks/useCloudStorage';
import { HomePage } from './components/HomePage';
import { CategoryView } from './components/CategoryView';
import { DeployPage } from './components/DeployPage';

type Page = 'home' | 'category' | 'deploy';

export function App() {
  const [currentPage, setCurrentPage] = useState<Page>('home');
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null);
  
  const {
    loading,
    getStats,
    getRecentFiles,
    createFolder,
    uploadFile,
    deleteFile,
    deleteFolder,
    renameItem,
    getItemsByCategory,
    getFolderPath,
    refresh,
  } = useCloudStorage();

  const handleSelectCategory = (category: Category) => {
    setSelectedCategory(category);
    setCurrentFolderId(null);
    setCurrentPage('category');
  };

  const handleBack = () => {
    if (currentFolderId) {
      const path = getFolderPath(currentFolderId);
      if (path.length > 1) {
        setCurrentFolderId(path[path.length - 2].id);
      } else {
        setCurrentFolderId(null);
      }
    } else {
      setSelectedCategory(null);
      setCurrentPage('home');
    }
  };

  const handleNavigateToFolder = (folderId: string | null) => {
    setCurrentFolderId(folderId);
  };

  const handleOpenDeploy = () => {
    setCurrentPage('deploy');
  };

  const handleBackFromDeploy = () => {
    setCurrentPage('home');
  };

  // 部署文档页面
  if (currentPage === 'deploy') {
    return <DeployPage onBack={handleBackFromDeploy} />;
  }

  // 首页
  if (currentPage === 'home' || !selectedCategory) {
    return (
      <HomePage
        stats={getStats()}
        recentFiles={getRecentFiles(20)}
        loading={loading}
        onSelectCategory={handleSelectCategory}
        onRefresh={refresh}
        onOpenDeploy={handleOpenDeploy}
        onDeleteFile={deleteFile}
      />
    );
  }

  // 分类页面
  const items = getItemsByCategory(selectedCategory.id, currentFolderId);
  const folderPath = getFolderPath(currentFolderId);

  return (
    <CategoryView
      category={selectedCategory}
      items={items}
      currentFolderId={currentFolderId}
      folderPath={folderPath}
      onCreateFolder={createFolder}
      onUploadFile={uploadFile}
      onDeleteFile={deleteFile}
      onDeleteFolder={deleteFolder}
      onRenameItem={renameItem}
      onNavigateToFolder={handleNavigateToFolder}
      onBack={handleBack}
    />
  );
}
