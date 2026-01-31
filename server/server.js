/**
 * 云盘后端服务
 * 
 * 固定目录: /home/project/tool/yun/
 * 
 * 功能：
 * - 文件上传/下载/删除
 * - 文件夹管理
 * - 元数据存储
 * 
 * 部署：
 * 1. cd /home/project/tool/yun/server && npm install
 * 2. pm2 start server.js --name yun-cloud
 */

const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3001;

// 配置路径 - 固定目录
const BASE_PATH = '/home/project/tool/yun';
const STORAGE_PATH = path.join(BASE_PATH, 'storage');
const THUMBNAILS_PATH = path.join(BASE_PATH, 'thumbnails');
const DATA_FILE = path.join(__dirname, 'data.json');

// 分类目录
const CATEGORIES = ['documents', 'images', 'audio', 'video'];

// 确保目录存在
function ensureDirectories() {
  [STORAGE_PATH, THUMBNAILS_PATH].forEach(dir => {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  });
  
  CATEGORIES.forEach(cat => {
    const catPath = path.join(STORAGE_PATH, cat);
    if (!fs.existsSync(catPath)) {
      fs.mkdirSync(catPath, { recursive: true });
    }
  });
}

ensureDirectories();

// 读取/保存数据
function loadData() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      return JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
    }
  } catch (e) {
    console.error('加载数据失败:', e);
  }
  return { files: [], folders: [] };
}

function saveData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

let data = loadData();

// 中间件
app.use(express.json());

// CORS（开发环境）
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

// 生成ID
function generateId() {
  return crypto.randomBytes(8).toString('hex') + Date.now().toString(36);
}

// Multer 配置
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const category = req.body.category || 'documents';
    const folderId = req.body.folderId;
    
    let destPath = path.join(STORAGE_PATH, category);
    
    if (folderId) {
      const folder = data.folders.find(f => f.id === folderId);
      if (folder) {
        destPath = path.join(STORAGE_PATH, folder.path);
      }
    }
    
    if (!fs.existsSync(destPath)) {
      fs.mkdirSync(destPath, { recursive: true });
    }
    
    cb(null, destPath);
  },
  filename: (req, file, cb) => {
    // 保持原文件名，但添加时间戳避免冲突
    const ext = path.extname(file.originalname);
    const name = path.basename(file.originalname, ext);
    const safeName = name.replace(/[^a-zA-Z0-9\u4e00-\u9fa5._-]/g, '_');
    const timestamp = Date.now().toString(36);
    cb(null, `${safeName}_${timestamp}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 500 * 1024 * 1024 }, // 500MB
});

// API 路由

// 获取所有文件和文件夹
app.get('/yun/api/files', (req, res) => {
  const { category, folderId } = req.query;
  
  let files = data.files;
  let folders = data.folders;
  
  if (category) {
    files = files.filter(f => f.category === category);
    folders = folders.filter(f => f.category === category);
  }
  
  if (folderId !== undefined) {
    const targetFolderId = folderId || null;
    files = files.filter(f => f.folderId === targetFolderId);
    folders = folders.filter(f => f.parentId === targetFolderId);
  }
  
  res.json({ success: true, data: { files, folders } });
});

// 获取统计信息
app.get('/yun/api/stats', (req, res) => {
  const stats = {
    totalFiles: data.files.length,
    totalSize: data.files.reduce((sum, f) => sum + (f.size || 0), 0),
    categories: {}
  };
  
  CATEGORIES.forEach(cat => {
    const catFiles = data.files.filter(f => f.category === cat);
    const catFolders = data.folders.filter(f => f.category === cat);
    stats.categories[cat] = {
      fileCount: catFiles.length,
      folderCount: catFolders.length,
      totalSize: catFiles.reduce((sum, f) => sum + (f.size || 0), 0)
    };
  });
  
  res.json({ success: true, data: stats });
});

// 上传文件
app.post('/yun/api/upload', upload.single('file'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: '没有文件上传' });
    }
    
    const category = req.body.category || 'documents';
    const folderId = req.body.folderId || null;
    
    // 计算相对路径
    let relativePath = category;
    if (folderId) {
      const folder = data.folders.find(f => f.id === folderId);
      if (folder) {
        relativePath = folder.path;
      }
    }
    
    const filePath = `${relativePath}/${req.file.filename}`;
    
    const newFile = {
      id: generateId(),
      name: req.file.originalname,
      type: 'file',
      category,
      size: req.file.size,
      path: filePath,
      url: `/yun/files/${filePath}`,
      mimeType: req.file.mimetype,
      createdAt: new Date().toISOString(),
      folderId
    };
    
    // 为图片生成缩略图路径
    if (req.file.mimetype.startsWith('image/')) {
      newFile.thumbnail = `/yun/files/${filePath}`;
    }
    
    data.files.push(newFile);
    saveData(data);
    
    res.json({ success: true, data: newFile });
  } catch (error) {
    console.error('上传错误:', error);
    res.status(500).json({ success: false, error: '上传失败' });
  }
});

// 创建文件夹
app.post('/yun/api/folders', (req, res) => {
  try {
    const { name, category, parentId } = req.body;
    
    if (!name || !category) {
      return res.status(400).json({ success: false, error: '缺少必要参数' });
    }
    
    // 计算路径
    let folderPath = category;
    if (parentId) {
      const parent = data.folders.find(f => f.id === parentId);
      if (parent) {
        folderPath = parent.path;
      }
    }
    folderPath = `${folderPath}/${name}`;
    
    // 创建实际目录
    const realPath = path.join(STORAGE_PATH, folderPath);
    if (!fs.existsSync(realPath)) {
      fs.mkdirSync(realPath, { recursive: true });
    }
    
    const newFolder = {
      id: generateId(),
      name,
      type: 'folder',
      category,
      path: folderPath,
      createdAt: new Date().toISOString(),
      parentId: parentId || null
    };
    
    data.folders.push(newFolder);
    saveData(data);
    
    res.json({ success: true, data: newFolder });
  } catch (error) {
    console.error('创建文件夹错误:', error);
    res.status(500).json({ success: false, error: '创建失败' });
  }
});

// 删除文件
app.delete('/yun/api/files/:id', (req, res) => {
  try {
    const file = data.files.find(f => f.id === req.params.id);
    if (!file) {
      return res.status(404).json({ success: false, error: '文件不存在' });
    }
    
    // 删除实际文件
    const realPath = path.join(STORAGE_PATH, file.path);
    if (fs.existsSync(realPath)) {
      fs.unlinkSync(realPath);
    }
    
    data.files = data.files.filter(f => f.id !== req.params.id);
    saveData(data);
    
    res.json({ success: true });
  } catch (error) {
    console.error('删除文件错误:', error);
    res.status(500).json({ success: false, error: '删除失败' });
  }
});

// 删除文件夹（递归）
app.delete('/yun/api/folders/:id', (req, res) => {
  try {
    const folderId = req.params.id;
    
    // 递归获取所有子文件夹ID
    function getChildFolderIds(parentId) {
      const children = data.folders.filter(f => f.parentId === parentId);
      let ids = [parentId];
      children.forEach(child => {
        ids = ids.concat(getChildFolderIds(child.id));
      });
      return ids;
    }
    
    const folderIds = getChildFolderIds(folderId);
    
    // 删除这些文件夹中的所有文件
    const filesToDelete = data.files.filter(f => folderIds.includes(f.folderId));
    filesToDelete.forEach(file => {
      const realPath = path.join(STORAGE_PATH, file.path);
      if (fs.existsSync(realPath)) {
        fs.unlinkSync(realPath);
      }
    });
    
    // 删除文件夹目录
    const folder = data.folders.find(f => f.id === folderId);
    if (folder) {
      const realPath = path.join(STORAGE_PATH, folder.path);
      if (fs.existsSync(realPath)) {
        fs.rmSync(realPath, { recursive: true, force: true });
      }
    }
    
    // 更新数据
    data.files = data.files.filter(f => !folderIds.includes(f.folderId));
    data.folders = data.folders.filter(f => !folderIds.includes(f.id));
    saveData(data);
    
    res.json({ success: true });
  } catch (error) {
    console.error('删除文件夹错误:', error);
    res.status(500).json({ success: false, error: '删除失败' });
  }
});

// 重命名文件
app.patch('/yun/api/files/:id', (req, res) => {
  try {
    const { name } = req.body;
    const file = data.files.find(f => f.id === req.params.id);
    
    if (!file) {
      return res.status(404).json({ success: false, error: '文件不存在' });
    }
    
    // 重命名实际文件
    const oldPath = path.join(STORAGE_PATH, file.path);
    const dir = path.dirname(file.path);
    const ext = path.extname(file.path);
    const newFilename = name.endsWith(ext) ? name : name + ext;
    const newPath = path.join(dir, newFilename);
    const newRealPath = path.join(STORAGE_PATH, newPath);
    
    if (fs.existsSync(oldPath)) {
      fs.renameSync(oldPath, newRealPath);
    }
    
    file.name = name;
    file.path = newPath;
    file.url = `/yun/files/${newPath}`;
    if (file.thumbnail) {
      file.thumbnail = `/yun/files/${newPath}`;
    }
    
    saveData(data);
    res.json({ success: true, data: file });
  } catch (error) {
    console.error('重命名错误:', error);
    res.status(500).json({ success: false, error: '重命名失败' });
  }
});

// 重命名文件夹
app.patch('/yun/api/folders/:id', (req, res) => {
  try {
    const { name } = req.body;
    const folder = data.folders.find(f => f.id === req.params.id);
    
    if (!folder) {
      return res.status(404).json({ success: false, error: '文件夹不存在' });
    }
    
    // 重命名实际目录
    const oldPath = path.join(STORAGE_PATH, folder.path);
    const dir = path.dirname(folder.path);
    const newPath = path.join(dir, name);
    const newRealPath = path.join(STORAGE_PATH, newPath);
    
    if (fs.existsSync(oldPath)) {
      fs.renameSync(oldPath, newRealPath);
    }
    
    // 更新所有子路径
    const oldPrefix = folder.path;
    const newPrefix = newPath;
    
    data.files.forEach(f => {
      if (f.path.startsWith(oldPrefix + '/')) {
        f.path = f.path.replace(oldPrefix, newPrefix);
        f.url = `/yun/files/${f.path}`;
        if (f.thumbnail) {
          f.thumbnail = `/yun/files/${f.path}`;
        }
      }
    });
    
    data.folders.forEach(f => {
      if (f.path.startsWith(oldPrefix + '/') || f.path === oldPrefix) {
        f.path = f.path.replace(oldPrefix, newPrefix);
      }
    });
    
    folder.name = name;
    folder.path = newPath;
    
    saveData(data);
    res.json({ success: true, data: folder });
  } catch (error) {
    console.error('重命名错误:', error);
    res.status(500).json({ success: false, error: '重命名失败' });
  }
});

// 获取文件夹路径
app.get('/yun/api/folders/:id/path', (req, res) => {
  try {
    const pathArr = [];
    let currentId = req.params.id;
    
    while (currentId) {
      const folder = data.folders.find(f => f.id === currentId);
      if (folder) {
        pathArr.unshift(folder);
        currentId = folder.parentId;
      } else {
        break;
      }
    }
    
    res.json({ success: true, data: pathArr });
  } catch (error) {
    res.status(500).json({ success: false, error: '获取路径失败' });
  }
});

// 静态文件服务（文件下载）
app.use('/yun/files', express.static(STORAGE_PATH));
app.use('/yun/thumbnails', express.static(THUMBNAILS_PATH));

// 启动服务
app.listen(PORT, () => {
  console.log(`\n🚀 云盘服务已启动`);
  console.log(`📁 存储路径: ${STORAGE_PATH}`);
  console.log(`🌐 API地址: http://localhost:${PORT}/yun/api`);
  console.log(`📂 文件访问: http://localhost:${PORT}/yun/files/\n`);
});
