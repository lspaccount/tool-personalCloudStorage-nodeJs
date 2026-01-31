# 个人云盘部署指南

> 固定目录: `/home/project/tool/yun/`  
> 访问地址: `http://www.a.com/yun`

## 📁 目录结构

```
/home/project/tool/yun/          # 云盘根目录（固定路径）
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
└── thumbnails/                   # 缩略图目录（可选）
```

## 🚀 详细部署步骤

### Step 1: 安装 Node.js

Node.js 是后端服务的运行环境，推荐安装 18.x LTS 版本。

**Ubuntu / Debian 系统：**
```bash
# 添加 NodeSource 仓库
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -

# 安装 Node.js
sudo apt-get install -y nodejs

# 验证安装
node -v    # 应显示 v18.x.x
npm -v     # 应显示 9.x.x 或更高
```

**CentOS / RHEL 系统：**
```bash
# 添加 NodeSource 仓库
curl -fsSL https://rpm.nodesource.com/setup_18.x | sudo bash -

# 安装 Node.js
sudo yum install -y nodejs

# 验证安装
node -v
npm -v
```

### Step 2: 安装 PM2 进程管理器

PM2 用于管理 Node.js 进程，支持开机自启、崩溃重启。

```bash
# 全局安装 PM2
sudo npm install -g pm2

# 验证安装
pm2 -v
```

### Step 3: 安装 Nginx

Nginx 作为反向代理服务器，处理静态文件和API转发。

**Ubuntu / Debian 系统：**
```bash
# 安装 Nginx
sudo apt-get update
sudo apt-get install -y nginx

# 启动 Nginx
sudo systemctl start nginx

# 设置开机自启
sudo systemctl enable nginx

# 检查状态
sudo systemctl status nginx
```

**CentOS / RHEL 系统：**
```bash
# 安装 Nginx
sudo yum install -y epel-release
sudo yum install -y nginx

# 启动 Nginx
sudo systemctl start nginx

# 设置开机自启
sudo systemctl enable nginx
```

### Step 4: 配置 Nginx

编辑 Nginx 配置文件，添加云盘相关配置。

```bash
# 方式1: 编辑主配置文件（推荐）
sudo nano /etc/nginx/sites-available/default

# 方式2: 创建独立配置文件
sudo nano /etc/nginx/conf.d/yun.conf

# 方式3: 如果使用宝塔面板，在网站设置中添加配置
```

在 `server { }` 块中添加以下配置：

```nginx
# ========== 云盘配置开始 ==========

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

# ========== 云盘配置结束 ==========
```

保存后测试并重载配置：

```bash
# 测试配置是否正确
sudo nginx -t

# 如果显示 "syntax is ok" 则重载配置
sudo nginx -s reload

# 或者重启 Nginx
sudo systemctl restart nginx
```

### Step 5: 上传项目文件

将构建好的文件上传到服务器指定目录。

```bash
# 在服务器上创建目录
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

# 或者使用 FTP 工具（如 FileZilla）上传
```

### Step 6: 安装后端依赖

进入后端目录，安装 npm 依赖包。

```bash
# 进入后端目录
cd /home/project/tool/yun/server

# 安装依赖
npm install

# 检查依赖是否安装成功
ls node_modules/
```

### Step 7: 设置目录权限

确保 Nginx 和 Node.js 有权限读写文件。

```bash
# 设置目录所有者（根据实际运行用户调整）
# 如果使用 www-data 用户（常见于 Ubuntu）
sudo chown -R www-data:www-data /home/project/tool/yun

# 如果使用 nginx 用户（常见于 CentOS）
sudo chown -R nginx:nginx /home/project/tool/yun

# 设置目录权限
sudo chmod -R 755 /home/project/tool/yun
sudo chmod -R 777 /home/project/tool/yun/storage
sudo chmod -R 777 /home/project/tool/yun/thumbnails
sudo chmod 666 /home/project/tool/yun/server/data.json 2>/dev/null || true
```

### Step 8: 启动后端服务

使用 PM2 启动并管理 Node.js 服务。

```bash
# 进入后端目录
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
# sudo env PATH=$PATH:/usr/bin pm2 startup systemd -u your-user --hp /home/your-user
```

### Step 9: 验证部署

访问网站确认一切正常。

```bash
# 检查后端服务是否运行
pm2 status

# 检查 Nginx 状态
sudo systemctl status nginx

# 测试 API 接口
curl http://127.0.0.1:3001/yun/api/stats

# 浏览器访问
# http://www.a.com/yun
```

✅ **部署完成！** 访问 `http://www.a.com/yun` 即可使用云盘。

---

## 🔄 服务器迁移方案

本项目采用文件系统存储，迁移非常简单，只需打包整个目录即可。

### Step 1: 在旧服务器打包文件

将整个云盘目录打包成压缩文件。

```bash
# 停止服务（可选，确保数据完整性）
pm2 stop yun-cloud

# 进入父目录
cd /home/project/tool

# 打包整个 yun 目录
tar -czvf yun-backup-$(date +%Y%m%d).tar.gz yun/

# 查看打包结果
ls -lh yun-backup-*.tar.gz

# 如果需要，重新启动服务
pm2 start yun-cloud
```

### Step 2: 传输到新服务器

使用 scp 或其他方式传输压缩包。

```bash
# 方式1: 使用 scp 传输
scp /home/project/tool/yun-backup-*.tar.gz user@new-server:/home/project/tool/

# 方式2: 使用 rsync 传输（支持断点续传，推荐大文件使用）
rsync -avz --progress /home/project/tool/yun-backup-*.tar.gz user@new-server:/home/project/tool/

# 方式3: 先下载到本地，再上传到新服务器
# 本地执行：
scp user@old-server:/home/project/tool/yun-backup-*.tar.gz ./
scp ./yun-backup-*.tar.gz user@new-server:/home/project/tool/
```

### Step 3: 在新服务器解压

解压压缩包到指定目录。

```bash
# 登录新服务器
ssh user@new-server

# 进入目标目录
cd /home/project/tool

# 解压文件
tar -xzvf yun-backup-*.tar.gz

# 检查解压结果
ls -la yun/
```

### Step 4: 安装环境（如果新服务器没有）

确保新服务器有必要的运行环境。

```bash
# 安装 Node.js（如果没有）
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# 安装 PM2（如果没有）
sudo npm install -g pm2

# 安装 Nginx（如果没有）
sudo apt-get install -y nginx

# 进入后端目录安装依赖
cd /home/project/tool/yun/server
npm install
```

### Step 5: 配置 Nginx

在新服务器添加相同的 Nginx 配置。

```bash
# 编辑 Nginx 配置
sudo nano /etc/nginx/sites-available/default

# 添加云盘配置（与之前相同的配置）
# 参考上方 "Step 4: 配置 Nginx" 的内容

# 测试并重载配置
sudo nginx -t
sudo nginx -s reload
```

### Step 6: 设置权限并启动服务

设置目录权限并启动后端服务。

```bash
# 设置目录权限
sudo chown -R www-data:www-data /home/project/tool/yun
sudo chmod -R 755 /home/project/tool/yun
sudo chmod -R 777 /home/project/tool/yun/storage
sudo chmod -R 777 /home/project/tool/yun/thumbnails

# 启动后端服务
cd /home/project/tool/yun/server
pm2 start server.js --name yun-cloud
pm2 save
pm2 startup
```

### Step 7: 更新域名解析

将域名指向新服务器IP。

```bash
# 在域名管理面板中
# 将 www.a.com 的 A 记录指向新服务器 IP

# DNS 生效需要几分钟到几小时不等
# 可以使用以下命令检查 DNS 解析
nslookup www.a.com
dig www.a.com

# 迁移完成后，可以删除旧服务器的数据
# ssh user@old-server
# rm -rf /home/project/tool/yun
```

✅ **迁移完成！** 所有数据、文件夹结构、上传的文件都已完整迁移。

---

## 🔧 常用运维命令

### PM2 服务管理

```bash
# 查看所有服务状态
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
pm2 monit
```

### Nginx 管理

```bash
# 查看 Nginx 状态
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
sudo nginx -t
```

---

## ⚠️ 常见问题

### Q: 上传失败
A: 检查 Nginx 的 `client_max_body_size` 配置是否足够大

### Q: 文件无法播放
A: 确保 Nginx 配置了正确的 MIME 类型，检查文件权限

### Q: 服务无法访问
A: 检查防火墙设置，确保 80 端口开放

### Q: 权限错误
A: 运行 `sudo chown -R www-data:www-data /home/project/tool/yun`

---

访问地址：`http://www.a.com/yun`
