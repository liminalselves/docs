# 阈界人格产品文档

基于 [VitePress](https://vitepress.dev/) 构建的产品文档站点：<https://docs.liminalselves.top>

## 本地开发

```bash
# 按锁定版本安装依赖
npm ci

# 启动开发服务器（默认 5173 端口）
npm run dev

# 构建生产版本
npm run build

# 预览构建结果
npm run preview
```

### 依赖维护

VitePress 1.6.4 仍依赖 Vite 5，`package.json` 使用 `overrides` 将其 Vite 依赖指定为 `^6.4.5`，修复旧开发服务器的安全问题；当前 Vue 插件支持 Vite 6。待 VitePress 稳定版自带已修复的 Vite 后可移除此覆盖。升级依赖后运行 `npm audit` 和 `npm run build`。

## 部署

推送至 `master` 分支后，GitHub Actions（`.github/workflows/deploy.yml`）自动构建并将产物提交到 `deploy` 分支；服务器上 `git pull` 该分支即可更新。

### Nginx 示例（端口 9527）

```nginx
server {
    listen 9527;
    server_name docs.liminalselves.top;
    root /opt/docs;              # deploy 分支检出目录
    index index.html;

    location / {
        try_files $uri $uri/ $uri.html =404;
    }

    # 静态资源缓存
    location /images/ {
        expires 30d;
        add_header Cache-Control "public, immutable";
    }
}
```

## 项目结构

按项目划分顶层目录，各项目在 `.vitepress/config.mts` 中配置独立的侧边栏；构建阶段 `buildEnd` 会为历史 `/guide/*` 链接生成静态跳转页，避免外部旧链接失效。

```
docs/
├── .vitepress/
│   ├── config.mts           # 站点配置（分项目导航、侧边栏、搜索、sitemap、旧路径跳转）
│   └── theme/               # 主题样式与自定义首页（HomeView.vue）
├── .github/workflows/       # CI：构建并推送 dist 至 deploy 分支
├── public/
│   ├── brand/               # 浅/深色透明品牌标志与首页角色图
│   └── images/              # 文档截图（WebP）
├── community/               # 阈界人格社区（Misskey）
│   ├── getting-started.md   # 注册与登录
│   ├── rules.md             # 社区规范
│   ├── features.md          # 功能一览
│   ├── posts.md             # 帖子与时间线
│   ├── messages.md          # 消息与通知
│   ├── agent/               # 智能体（12 篇）
│   ├── misskey/             # 社区进阶功能（12 篇）
│   ├── clients/             # 客户端（官方 App、第三方应用）
│   └── migration.md         # 从旧版 Aliya Bot 迁移
├── aliya-pet/               # Aliya Pet 桌面宠物
│   ├── index.md             # 简介与安装
│   ├── interaction.md       # 互动与玩法
│   ├── chat.md              # AI 聊天与会话
│   ├── settings.md          # 外观与设置
│   ├── platforms.md         # Windows 与 Android 端说明
│   └── faq.md               # Aliya Pet 常见问题
├── aliya-web/               # Aliya Web 聊天终端
│   └── index.md             # 介绍与使用
├── help/                    # 公共帮助
│   └── faq.md               # 全站常见问题与联系项目组
└── index.md                 # 首页
```

## 写作约定

- 新增页面放入对应项目目录，并同步更新 `.vitepress/config.mts` 中该项目的侧边栏配置。
- 图片统一放 `public/images/`，使用语义化英文文件名（按项目前缀命名，如 `aliya-pet-*.webp`），截图导出为 WebP（质量 90）。
- 文风保持平实简洁，按实际功能与界面文案描述，不使用营销化修辞。
