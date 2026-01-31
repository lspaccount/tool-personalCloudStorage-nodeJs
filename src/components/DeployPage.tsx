import { ArrowLeft, Server, FileCode, Terminal, Copy, Check, Folder, RefreshCw, Settings, Package, Globe, Play, Pause } from 'lucide-react';
import { useState } from 'react';

interface DeployPageProps {
  onBack: () => void;
}

export function DeployPage({ onBack }: DeployPageProps) {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const copyToClipboard = async (text: string, index: number) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(null), 2000);
    } catch (err) {
      console.error('复制失败', err);
    }
  };

  const CodeBlock = ({ code, index }: { code: string; index: number }) => (
    <div className="relative group">
      <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto text-sm">
        <code>{code}</code>
      </pre>
      <button
        onClick={() => copyToClipboard(code, index)}
        className="absolute top-2 right-2 p-2 bg-gray-700 hover:bg-gray-600 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
      >
        {copiedIndex === index ? (
          <Check size={16} className="text-green-400" />
        ) : (
          <Copy size={16} className="text-gray-300" />
        )}
      </button>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md shadow-sm sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-4">
            <button
              onClick={onBack}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ArrowLeft size={20} className="text-gray-600" />
            </button>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl">
                <Server className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-900">项目与部署</h1>
                <p className="text-xs text-gray-500">技术原理与服务器部署方案</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* 项目技术原理 */}
        <section className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-blue-500 to-indigo-600 px-6 py-4">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <FileCode size={24} />
              项目技术原理
            </h2>
          </div>
          
          <div className="p-6 space-y-6">
            {/* 架构图 */}
            <div className="bg-gray-50 rounded-xl p-6">
              <h3 className="font-semibold text-gray-800 mb-4">系统架构</h3>
              <div className="grid md:grid-cols-3 gap-4 text-center">
                <div className="bg-white rounded-lg p-4 border-2 border-blue-200">
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-2">
                    <Globe size={24} className="text-blue-600" />
                  </div>
                  <h4 className="font-medium text-gray-800">前端</h4>
                  <p className="text-sm text-gray-500 mt-1">React + Vite + Tailwind CSS</p>
                </div>
                <div className="bg-white rounded-lg p-4 border-2 border-green-200">
                  <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-2">
                    <Server size={24} className="text-green-600" />
                  </div>
                  <h4 className="font-medium text-gray-800">后端</h4>
                  <p className="text-sm text-gray-500 mt-1">Node.js + Express + Multer</p>
                </div>
                <div className="bg-white rounded-lg p-4 border-2 border-purple-200">
                  <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-2">
                    <Folder size={24} className="text-purple-600" />
                  </div>
                  <h4 className="font-medium text-gray-800">存储</h4>
                  <p className="text-sm text-gray-500 mt-1">本地文件系统 + JSON元数据</p>
                </div>
              </div>
            </div>

            {/* 技术栈说明 */}
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                  <span className="w-6 h-6 bg-blue-500 text-white rounded text-xs flex items-center justify-center">前</span>
                  前端技术栈
                </h3>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li className="flex items-start gap-2">
                    <span className="text-blue-500 mt-1">•</span>
                    <span><strong>React 19</strong> - 现代化的用户界面库</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-blue-500 mt-1">•</span>
                    <span><strong>Vite</strong> - 极速的前端构建工具</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-blue-500 mt-1">•</span>
                    <span><strong>Tailwind CSS</strong> - 原子化CSS框架</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-blue-500 mt-1">•</span>
                    <span><strong>TypeScript</strong> - 类型安全的JavaScript</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-blue-500 mt-1">•</span>
                    <span><strong>Lucide React</strong> - 精美的图标库</span>
                  </li>
                </ul>
              </div>
              
              <div>
                <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                  <span className="w-6 h-6 bg-green-500 text-white rounded text-xs flex items-center justify-center">后</span>
                  后端技术栈
                </h3>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li className="flex items-start gap-2">
                    <span className="text-green-500 mt-1">•</span>
                    <span><strong>Node.js</strong> - JavaScript运行时环境</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-green-500 mt-1">•</span>
                    <span><strong>Express</strong> - 轻量级Web框架</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-green-500 mt-1">•</span>
                    <span><strong>Multer</strong> - 文件上传中间件</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-green-500 mt-1">•</span>
                    <span><strong>JSON文件</strong> - 轻量元数据存储</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-green-500 mt-1">•</span>
                    <span><strong>PM2</strong> - Node.js进程管理器</span>
                  </li>
                </ul>
              </div>
            </div>

            {/* 工作流程 */}
            <div>
              <h3 className="font-semibold text-gray-800 mb-3">工作流程</h3>
              <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl p-4">
                <div className="flex flex-wrap items-center justify-center gap-2 text-sm">
                  <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full">用户访问</span>
                  <span className="text-gray-400">→</span>
                  <span className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full">Nginx反向代理</span>
                  <span className="text-gray-400">→</span>
                  <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full">前端静态页面</span>
                  <span className="text-gray-400">→</span>
                  <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full">API请求</span>
                  <span className="text-gray-400">→</span>
                  <span className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full">Node.js后端</span>
                  <span className="text-gray-400">→</span>
                  <span className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full">本地文件系统</span>
                </div>
              </div>
            </div>

            {/* 特性说明 */}
            <div>
              <h3 className="font-semibold text-gray-800 mb-3">核心特性</h3>
              <div className="grid sm:grid-cols-2 gap-3">
                {[
                  { title: '四大资源分类', desc: '文档、图片、语音、视频独立管理' },
                  { title: '多级文件夹', desc: '支持无限层级的文件夹嵌套' },
                  { title: '在线预览', desc: '图片、视频、音频直接在线播放' },
                  { title: '文件操作', desc: '上传、下载、重命名、删除、复制链接' },
                  { title: '缩略图预览', desc: '图片和视频显示缩略图' },
                  { title: '轻量迁移', desc: '打包目录即可迁移到新服务器' },
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                    <Check size={18} className="text-green-500 mt-0.5 flex-shrink-0" />
                    <div>
                      <h4 className="font-medium text-gray-800 text-sm">{item.title}</h4>
                      <p className="text-xs text-gray-500">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 服务器部署方案 */}
        <section className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-emerald-500 to-teal-600 px-6 py-4">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Terminal size={24} />
              服务器部署方案
            </h2>
          </div>
          
          <div className="p-6 space-y-8">
            {/* 目录结构 */}
            <div id="directory">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <Folder className="text-yellow-500" size={20} />
                1. 目录结构
              </h3>
              <div className="bg-gray-50 rounded-xl p-4">
                <CodeBlock index={0} code={`/home/project/tool/yun/          # 云盘根目录（固定路径）
├── dist/                         # 前端构建产物
│   └── index.html                # 单页应用入口
├── server/                       # 后端服务
│   ├── server.js                 # Node.js 主服务
│   ├── package.json              # 依赖配置
│   └── data.json                 # 元数据存储（自动生成）
├── storage/                      # 文件存储目录
│   ├── documents/                # 文档分类
│   ├── images/                   # 图片分类
│   ├── audio/                    # 语音分类
│   └── video/                    # 视频分类
└── thumbnails/                   # 缩略图目录（可选）`} />
              </div>
            </div>

            {/* 部署与启动 */}
            <div id="deploy">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <Package className="text-blue-500" size={20} />
                2. 部署与启动
              </h3>

              {/* Step 1: Node.js */}
              <div className="mb-6 border-l-4 border-blue-500 pl-4">
                <h4 className="font-medium text-gray-800 mb-2">Step 1: 安装 Node.js</h4>
                <p className="text-sm text-gray-600 mb-3">Node.js 是后端服务的运行环境，推荐安装 18.x LTS 版本</p>
                
                <div className="space-y-3">
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Ubuntu / Debian 系统：</p>
                    <CodeBlock index={1} code={`# 添加 NodeSource 仓库
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -

# 安装 Node.js
sudo apt-get install -y nodejs

# 验证安装
node -v    # 应显示 v18.x.x
npm -v     # 应显示 9.x.x 或更高`} />
                  </div>
                  
                  <div>
                    <p className="text-xs text-gray-500 mb-1">CentOS / RHEL 系统：</p>
                    <CodeBlock index={2} code={`# 添加 NodeSource 仓库
curl -fsSL https://rpm.nodesource.com/setup_18.x | sudo bash -

# 安装 Node.js
sudo yum install -y nodejs

# 验证安装
node -v
npm -v`} />
                  </div>
                </div>
              </div>

              {/* Step 2: PM2 */}
              <div className="mb-6 border-l-4 border-green-500 pl-4">
                <h4 className="font-medium text-gray-800 mb-2">Step 2: 安装 PM2 进程管理器</h4>
                <p className="text-sm text-gray-600 mb-3">PM2 用于管理 Node.js 进程，支持开机自启、崩溃重启</p>
                <CodeBlock index={3} code={`# 全局安装 PM2
sudo npm install -g pm2

# 验证安装
pm2 -v`} />
              </div>

              {/* Step 3: Nginx */}
              <div className="mb-6 border-l-4 border-purple-500 pl-4">
                <h4 className="font-medium text-gray-800 mb-2">Step 3: 安装 Nginx</h4>
                <p className="text-sm text-gray-600 mb-3">Nginx 作为反向代理服务器，处理静态文件和API转发</p>
                
                <div className="space-y-3">
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Ubuntu / Debian 系统：</p>
                    <CodeBlock index={4} code={`# 安装 Nginx
sudo apt-get update
sudo apt-get install -y nginx

# 启动 Nginx
sudo systemctl start nginx

# 设置开机自启
sudo systemctl enable nginx

# 检查状态
sudo systemctl status nginx`} />
                  </div>
                  
                  <div>
                    <p className="text-xs text-gray-500 mb-1">CentOS / RHEL 系统：</p>
                    <CodeBlock index={5} code={`# 安装 Nginx
sudo yum install -y epel-release
sudo yum install -y nginx

# 启动 Nginx
sudo systemctl start nginx

# 设置开机自启
sudo systemctl enable nginx`} />
                  </div>
                </div>
              </div>

              {/* Step 4: 配置 Nginx */}
              <div className="mb-6 border-l-4 border-orange-500 pl-4">
                <h4 className="font-medium text-gray-800 mb-2">Step 4: 配置 Nginx</h4>
                <p className="text-sm text-gray-600 mb-3">编辑 Nginx 配置文件，添加云盘相关配置</p>
                
                <div className="space-y-3">
                  <div>
                    <p className="text-xs text-gray-500 mb-1">打开配置文件（选择其一）：</p>
                    <CodeBlock index={6} code={`# 方式1: 编辑主配置文件（推荐）
sudo nano /etc/nginx/sites-available/default

# 方式2: 创建独立配置文件
sudo nano /etc/nginx/conf.d/yun.conf

# 方式3: 如果使用宝塔面板，在网站设置中添加配置`} />
                  </div>
                  
                  <div>
                    <p className="text-xs text-gray-500 mb-1">在 server { } 块中添加以下配置：</p>
                    <CodeBlock index={7} code={`# ========== 云盘配置开始 ==========

# 前端静态文件
location /yun {
    alias /home/project/tool/yun/dist;
    index index.html;
    try_files $uri $uri/ /yun/index.html;
}

# 后端 API 代理
location /yun/api {
    proxy_pass http://127.0.0.1:3001;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    
    # 文件上传大小限制（根据需要调整）
    client_max_body_size 500M;
    
    # 上传超时设置
    proxy_connect_timeout 600;
    proxy_send_timeout 600;
    proxy_read_timeout 600;
}

# 文件访问（下载/预览）
location /yun/files {
    alias /home/project/tool/yun/storage;
    
    # 支持在线预览
    add_header Content-Disposition 'inline';
    
    # 支持视频拖动播放
    add_header Accept-Ranges bytes;
}

# 缩略图访问（可选）
location /yun/thumbnails {
    alias /home/project/tool/yun/thumbnails;
}

# ========== 云盘配置结束 ==========`} />
                  </div>
                  
                  <div>
                    <p className="text-xs text-gray-500 mb-1">保存后测试并重载配置：</p>
                    <CodeBlock index={8} code={`# 测试配置是否正确
sudo nginx -t

# 如果显示 "syntax is ok" 则重载配置
sudo nginx -s reload

# 或者重启 Nginx
sudo systemctl restart nginx`} />
                  </div>
                </div>
              </div>

              {/* Step 5: 上传文件 */}
              <div className="mb-6 border-l-4 border-cyan-500 pl-4">
                <h4 className="font-medium text-gray-800 mb-2">Step 5: 上传项目文件</h4>
                <p className="text-sm text-gray-600 mb-3">将构建好的文件上传到服务器指定目录</p>
                <CodeBlock index={9} code={`# 在服务器上创建目录
sudo mkdir -p /home/project/tool/yun
sudo mkdir -p /home/project/tool/yun/dist
sudo mkdir -p /home/project/tool/yun/server
sudo mkdir -p /home/project/tool/yun/storage/{documents,images,audio,video}
sudo mkdir -p /home/project/tool/yun/thumbnails

# 在本地电脑上传文件（使用 scp 或 sftp）
# 上传前端构建产物
scp -r dist/* user@your-server:/home/project/tool/yun/dist/

# 上传后端服务
scp -r server/* user@your-server:/home/project/tool/yun/server/

# 或者使用 FTP 工具（如 FileZilla）上传`} />
              </div>

              {/* Step 6: 安装依赖 */}
              <div className="mb-6 border-l-4 border-indigo-500 pl-4">
                <h4 className="font-medium text-gray-800 mb-2">Step 6: 安装后端依赖</h4>
                <p className="text-sm text-gray-600 mb-3">进入后端目录，安装 npm 依赖包</p>
                <CodeBlock index={10} code={`# 进入后端目录
cd /home/project/tool/yun/server

# 安装依赖
npm install

# 检查依赖是否安装成功
ls node_modules/`} />
              </div>

              {/* Step 7: 设置权限 */}
              <div className="mb-6 border-l-4 border-pink-500 pl-4">
                <h4 className="font-medium text-gray-800 mb-2">Step 7: 设置目录权限</h4>
                <p className="text-sm text-gray-600 mb-3">确保 Nginx 和 Node.js 有权限读写文件</p>
                <CodeBlock index={11} code={`# 设置目录所有者（根据实际运行用户调整）
# 如果使用 www-data 用户（常见于 Ubuntu）
sudo chown -R www-data:www-data /home/project/tool/yun

# 如果使用 nginx 用户（常见于 CentOS）
sudo chown -R nginx:nginx /home/project/tool/yun

# 设置目录权限
sudo chmod -R 755 /home/project/tool/yun
sudo chmod -R 777 /home/project/tool/yun/storage
sudo chmod -R 777 /home/project/tool/yun/thumbnails
sudo chmod 666 /home/project/tool/yun/server/data.json 2>/dev/null || true`} />
              </div>

              {/* Step 8: 启动服务 */}
              <div className="mb-6 border-l-4 border-rose-500 pl-4">
                <h4 className="font-medium text-gray-800 mb-2">Step 8: 启动后端服务</h4>
                <p className="text-sm text-gray-600 mb-3">使用 PM2 启动并管理 Node.js 服务</p>
                <CodeBlock index={12} code={`# 进入后端目录
cd /home/project/tool/yun/server

# 使用 PM2 启动服务
pm2 start server.js --name yun-cloud

# 查看服务状态
pm2 status

# 查看日志
pm2 logs yun-cloud

# 保存 PM2 进程列表（用于开机恢复）
pm2 save

# 设置 PM2 开机自启
pm2 startup

# 根据提示执行生成的命令，例如：
# sudo env PATH=$PATH:/usr/bin pm2 startup systemd -u your-user --hp /home/your-user`} />
              </div>

              {/* Step 9: 验证 */}
              <div className="border-l-4 border-emerald-500 pl-4">
                <h4 className="font-medium text-gray-800 mb-2">Step 9: 验证部署</h4>
                <p className="text-sm text-gray-600 mb-3">访问网站确认一切正常</p>
                <CodeBlock index={13} code={`# 检查后端服务是否运行
pm2 status

# 检查 Nginx 状态
sudo systemctl status nginx

# 测试 API 接口
curl http://127.0.0.1:3001/yun/api/stats

# 浏览器访问
# http://www.a.com/yun`} />
                <div className="mt-4 bg-green-50 border border-green-200 rounded-lg p-4">
                  <p className="text-green-800 text-sm font-medium">✅ 部署完成！</p>
                  <p className="text-green-600 text-sm mt-1">访问 <code className="bg-green-100 px-2 py-0.5 rounded">http://www.a.com/yun</code> 即可使用云盘</p>
                </div>
              </div>
            </div>

            {/* 迁移方案 */}
            <div id="migrate">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <RefreshCw className="text-purple-500" size={20} />
                3. 服务器迁移方案
              </h3>
              <p className="text-sm text-gray-600 mb-4">
                本项目采用文件系统存储，迁移非常简单，只需打包整个目录即可。
              </p>

              {/* 迁移 Step 1 */}
              <div className="mb-6 border-l-4 border-blue-500 pl-4">
                <h4 className="font-medium text-gray-800 mb-2">Step 1: 在旧服务器打包文件</h4>
                <p className="text-sm text-gray-600 mb-3">将整个云盘目录打包成压缩文件</p>
                <CodeBlock index={20} code={`# 停止服务（可选，确保数据完整性）
pm2 stop yun-cloud

# 进入父目录
cd /home/project/tool

# 打包整个 yun 目录
tar -czvf yun-backup-$(date +%Y%m%d).tar.gz yun/

# 查看打包结果
ls -lh yun-backup-*.tar.gz

# 如果需要，重新启动服务
pm2 start yun-cloud`} />
              </div>

              {/* 迁移 Step 2 */}
              <div className="mb-6 border-l-4 border-green-500 pl-4">
                <h4 className="font-medium text-gray-800 mb-2">Step 2: 传输到新服务器</h4>
                <p className="text-sm text-gray-600 mb-3">使用 scp 或其他方式传输压缩包</p>
                <CodeBlock index={21} code={`# 方式1: 使用 scp 传输
scp /home/project/tool/yun-backup-*.tar.gz user@new-server:/home/project/tool/

# 方式2: 使用 rsync 传输（支持断点续传，推荐大文件使用）
rsync -avz --progress /home/project/tool/yun-backup-*.tar.gz user@new-server:/home/project/tool/

# 方式3: 先下载到本地，再上传到新服务器
# 本地执行：
scp user@old-server:/home/project/tool/yun-backup-*.tar.gz ./
scp ./yun-backup-*.tar.gz user@new-server:/home/project/tool/`} />
              </div>

              {/* 迁移 Step 3 */}
              <div className="mb-6 border-l-4 border-purple-500 pl-4">
                <h4 className="font-medium text-gray-800 mb-2">Step 3: 在新服务器解压</h4>
                <p className="text-sm text-gray-600 mb-3">解压压缩包到指定目录</p>
                <CodeBlock index={22} code={`# 登录新服务器
ssh user@new-server

# 进入目标目录
cd /home/project/tool

# 解压文件
tar -xzvf yun-backup-*.tar.gz

# 检查解压结果
ls -la yun/`} />
              </div>

              {/* 迁移 Step 4 */}
              <div className="mb-6 border-l-4 border-orange-500 pl-4">
                <h4 className="font-medium text-gray-800 mb-2">Step 4: 安装环境（如果新服务器没有）</h4>
                <p className="text-sm text-gray-600 mb-3">确保新服务器有必要的运行环境</p>
                <CodeBlock index={23} code={`# 安装 Node.js（如果没有）
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# 安装 PM2（如果没有）
sudo npm install -g pm2

# 安装 Nginx（如果没有）
sudo apt-get install -y nginx

# 进入后端目录安装依赖
cd /home/project/tool/yun/server
npm install`} />
              </div>

              {/* 迁移 Step 5 */}
              <div className="mb-6 border-l-4 border-cyan-500 pl-4">
                <h4 className="font-medium text-gray-800 mb-2">Step 5: 配置 Nginx</h4>
                <p className="text-sm text-gray-600 mb-3">在新服务器添加相同的 Nginx 配置</p>
                <CodeBlock index={24} code={`# 编辑 Nginx 配置
sudo nano /etc/nginx/sites-available/default

# 添加云盘配置（与之前相同的配置）
# 参考上方 "Step 4: 配置 Nginx" 的内容

# 测试并重载配置
sudo nginx -t
sudo nginx -s reload`} />
              </div>

              {/* 迁移 Step 6 */}
              <div className="mb-6 border-l-4 border-pink-500 pl-4">
                <h4 className="font-medium text-gray-800 mb-2">Step 6: 设置权限并启动服务</h4>
                <p className="text-sm text-gray-600 mb-3">设置目录权限并启动后端服务</p>
                <CodeBlock index={25} code={`# 设置目录权限
sudo chown -R www-data:www-data /home/project/tool/yun
sudo chmod -R 755 /home/project/tool/yun
sudo chmod -R 777 /home/project/tool/yun/storage
sudo chmod -R 777 /home/project/tool/yun/thumbnails

# 启动后端服务
cd /home/project/tool/yun/server
pm2 start server.js --name yun-cloud
pm2 save
pm2 startup`} />
              </div>

              {/* 迁移 Step 7 */}
              <div className="border-l-4 border-emerald-500 pl-4">
                <h4 className="font-medium text-gray-800 mb-2">Step 7: 更新域名解析</h4>
                <p className="text-sm text-gray-600 mb-3">将域名指向新服务器IP</p>
                <CodeBlock index={26} code={`# 在域名管理面板中
# 将 www.a.com 的 A 记录指向新服务器 IP

# DNS 生效需要几分钟到几小时不等
# 可以使用以下命令检查 DNS 解析
nslookup www.a.com
dig www.a.com

# 迁移完成后，可以删除旧服务器的数据
# ssh user@old-server
# rm -rf /home/project/tool/yun`} />
                <div className="mt-4 bg-purple-50 border border-purple-200 rounded-lg p-4">
                  <p className="text-purple-800 text-sm font-medium">✅ 迁移完成！</p>
                  <p className="text-purple-600 text-sm mt-1">所有数据、文件夹结构、上传的文件都已完整迁移</p>
                </div>
              </div>
            </div>

            {/* 常用命令 */}
            <div id="commands">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <Settings className="text-gray-500" size={20} />
                4. 常用运维命令
              </h3>
              
              <div className="grid md:grid-cols-2 gap-4">
                <div className="bg-gray-50 rounded-xl p-4">
                  <h4 className="font-medium text-gray-800 mb-3 flex items-center gap-2">
                    <Play size={16} className="text-green-500" />
                    PM2 服务管理
                  </h4>
                  <CodeBlock index={30} code={`# 查看所有服务状态
pm2 status

# 查看日志
pm2 logs yun-cloud

# 重启服务
pm2 restart yun-cloud

# 停止服务
pm2 stop yun-cloud

# 删除服务
pm2 delete yun-cloud

# 监控资源使用
pm2 monit`} />
                </div>
                
                <div className="bg-gray-50 rounded-xl p-4">
                  <h4 className="font-medium text-gray-800 mb-3 flex items-center gap-2">
                    <Pause size={16} className="text-orange-500" />
                    Nginx 管理
                  </h4>
                  <CodeBlock index={31} code={`# 查看 Nginx 状态
sudo systemctl status nginx

# 启动 Nginx
sudo systemctl start nginx

# 停止 Nginx
sudo systemctl stop nginx

# 重启 Nginx
sudo systemctl restart nginx

# 重载配置（不中断服务）
sudo nginx -s reload

# 测试配置文件
sudo nginx -t`} />
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
