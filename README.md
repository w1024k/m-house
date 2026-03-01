# 房屋管理 App

一款本地存储的房屋管理应用，不依赖服务器，数据保存为 JSON 文件，支持导出功能。

## 技术栈

- **前端框架**: Vue 3
- **跨端框架**: uni-app
- **数据存储**: 本地 JSON 文件

## 功能特性

- 房屋信息管理（整租/合租）
- 出租状态跟踪
- 租金记录
- 数据导出
- 本地 JSON 存储，无需服务器

---

## 一、搭建开发环境

### 1. 安装 Node.js

确保已安装 Node.js（推荐 v18+）：

```powershell
node -v
npm -v
```

### 2. 安装 HBuilderX（推荐）

uni-app 推荐使用 HBuilderX 作为 IDE：

1. 下载 [HBuilderX](https://www.dcloud.io/hbuilderx.html)
2. 导入本项目
3. 即可运行和调试

### 3. 使用 VS Code 开发（可选）

如使用 VS Code，需安装以下扩展：

- **Vue - Official** - Vue 语言支持
- **uni-app snippets** - uni-app 代码片段
- **uni-ui** - uni-app 组件库提示

### 4. 安装依赖

```powershell
npm install
```

### 5. 运行项目

#### HBuilderX 方式
直接点击菜单「运行 -> 运行到浏览器」或「运行 -> 运行到小程序模拟器」

#### 命令行方式

```powershell
# 运行到 H5
npm run dev:h5

# 运行到微信小程序
npm run dev:mp-weixin

# 运行到 App
npm run dev:app
```

---

## 二、调试与自动化开发

### 1. 本地调试

#### H5 调试
```powershell
npm run dev:h5
```
访问 `http://localhost:5173` 进行调试。

#### 微信小程序调试
```powershell
# 先编译为微信小程序
npm run dev:mp-weixin
# 然后用微信开发者工具打开 dist/dev/mp-weixin 目录
```

### 2. Trae 自动开发配置

#### 所需 MCP 服务

| MCP 名称 | 用途 | 配置方式 |
|----------|------|----------|
| Filesystem | 文件读写操作 | 内置 |
| SearchCodebase | 代码搜索 | 内置 |
| RunCommand | 执行命令 | 内置 |

#### 所需 Skills

| Skill 名称 | 用途 |
|------------|------|
| skill-creator | 创建自定义自动化脚本 |

#### Trae 自动化开发配置

在项目根目录创建 `.trae` 配置：

```json
{
  "mcp": {
    "enabled": ["filesystem", "search", "run_command"]
  },
  "auto_test": {
    "enabled": true,
    "framework": "vitest",
    "commands": ["npm run test"]
  },
  "lint": {
    "enabled": true,
    "commands": ["npm run lint"]
  }
}
```

### 3. 自动测试配置

#### 安装测试依赖

```powershell
npm install -D vitest @vue/test-utils jsdom
```

#### 配置测试脚本

在 `package.json` 中添加：

```json
{
  "scripts": {
    "test": "vitest",
    "test:run": "vitest run",
    "coverage": "vitest run --coverage"
  }
}
```

#### 运行测试

```powershell
# 监听模式
npm run test

# 单次运行
npm run test:run
```

### 4. 代码规范检查

```powershell
# ESLint 检查
npm run lint

# 格式化代码
npm run format
```

---

## 三、打包发布

### 1. H5 打包

```powershell
# 生产环境构建
npm run build:h5
```

构建产物输出到 `dist/build/h5` 目录。

### 2. 微信小程序打包

```powershell
# 打包为微信小程序
npm run build:mp-weixin
```

构建产物输出到 `dist/build/mp-weixin` 目录。

使用微信开发者工具打开 `dist/build/mp-weixin` 进行上传发布。

### 3. App 打包

#### Android 打包

```powershell
# 打 App 包
npm run build:app
```

或使用 HBuilderX：菜单「发行 -> 原生 App-云打包」

#### iOS 打包

使用 HBuilderX：菜单「发行 -> 原生 App-云打包」或「发行 -> 原生 App-本地打包」

### 4. 数据导出

应用内置数据导出功能，可将房屋数据导出为 JSON 文件，方便备份和迁移。

---

## 项目结构

```
mhouse/
├── pages/              # 页面目录
│   ├── index/         # 首页/房屋列表
│   ├── house/         # 房屋详情
│   ├── add/           # 添加房屋
│   └── edit/          # 编辑房屋
├── components/        # 组件目录
├── utils/             # 工具函数
│   └── storage.js     # 本地存储管理
├── App.vue            # 应用入口
├── main.js            # 入口文件
├── pages.json         # 页面配置
├── manifest.json      # 应用配置
└── package.json       # 项目配置
```

---

## 数据格式

数据存储为 JSON 文件，包含以下字段：

- `houses`: 房屋列表
- `version`: 数据版本
- `lastModified`: 最后修改时间

详细数据格式见 [data.md](data.md)
