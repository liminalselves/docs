import fs from 'node:fs'
import path from 'node:path'
import { defineConfig, type DefaultTheme } from 'vitepress'

const hostname = 'https://docs.liminalselves.top'
const publicDir = path.resolve(__dirname, '../public')
const imageSizeCache = new Map<string, { width: number; height: number } | null>()

function readImageSize(publicSrc: string): { width: number; height: number } | null {
  if (!publicSrc.startsWith('/')) return null
  const cleanPath = publicSrc.split(/[?#]/)[0]
  if (imageSizeCache.has(cleanPath)) return imageSizeCache.get(cleanPath) ?? null

  const filePath = path.join(publicDir, cleanPath.replace(/^\/+/, ''))
  let size: { width: number; height: number } | null = null
  try {
    const buf = fs.readFileSync(filePath)
    if (buf.length >= 30 && buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') {
      const chunk = buf.toString('ascii', 12, 16)
      if (chunk === 'VP8X') {
        size = {
          width: (buf[24] | (buf[25] << 8) | (buf[26] << 16)) + 1,
          height: (buf[27] | (buf[28] << 8) | (buf[29] << 16)) + 1,
        }
      } else if (chunk === 'VP8 ' && buf[23] === 0x9d && buf[24] === 0x01 && buf[25] === 0x2a) {
        size = {
          width: buf.readUInt16LE(26) & 0x3fff,
          height: buf.readUInt16LE(28) & 0x3fff,
        }
      } else if (chunk === 'VP8L' && buf[20] === 0x2f) {
        const bits = buf.readUInt32LE(21)
        size = {
          width: (bits & 0x3fff) + 1,
          height: ((bits >> 14) & 0x3fff) + 1,
        }
      }
    } else if (buf.length >= 24 && buf.readUInt32BE(0) === 0x89504e47) {
      size = {
        width: buf.readUInt32BE(16),
        height: buf.readUInt32BE(20),
      }
    } else if (buf.length >= 4 && buf[0] === 0xff && buf[1] === 0xd8) {
      let offset = 2
      while (offset + 9 < buf.length) {
        if (buf[offset] !== 0xff) break
        const marker = buf[offset + 1]
        if (marker === 0xd9 || marker === 0xda) break
        const len = buf.readUInt16BE(offset + 2)
        if (
          marker >= 0xc0 &&
          marker <= 0xcf &&
          marker !== 0xc4 &&
          marker !== 0xc8 &&
          marker !== 0xcc
        ) {
          size = {
            height: buf.readUInt16BE(offset + 5),
            width: buf.readUInt16BE(offset + 7),
          }
          break
        }
        offset += 2 + len
      }
    }
  } catch {
    size = null
  }
  imageSizeCache.set(cleanPath, size)
  return size
}

function injectHtmlImageDimensions(html: string): string {
  if (!html.includes('<img')) return html
  return html.replace(/<img\b([^>]*?)(\s*\/?)>/gi, (full, attrs: string, selfClose: string) => {
    if (/\bwidth\s*=|\bheight\s*=/i.test(attrs)) return full
    const srcMatch = attrs.match(/\bsrc\s*=\s*["']([^"']+)["']/i)
    if (!srcMatch) return full
    const size = readImageSize(srcMatch[1])
    if (!size) return full
    return `<img${attrs} width="${size.width}" height="${size.height}"${selfClose}>`
  })
}

const communitySidebar: DefaultTheme.SidebarItem[] = [
  {
    text: '开始使用',
    items: [
      { text: '注册与登录', link: '/community/getting-started' },
      { text: '社区规范', link: '/community/rules' },
    ]
  },
  {
    text: '社区功能',
    items: [
      { text: '功能一览', link: '/community/features' },
      { text: '帖子与时间线', link: '/community/posts' },
      { text: '消息与通知', link: '/community/messages' },
    ]
  },
  {
    text: '智能体',
    collapsed: false,
    items: [
      { text: '游玩入门', link: '/community/agent/quick-start' },
      { text: '聊天与会话', link: '/community/agent/chat' },
      { text: '对话语法', link: '/community/agent/syntax' },
      { text: '主动消息', link: '/community/agent/proactive' },
      { text: '记忆', link: '/community/agent/memory' },
      { text: '创作角色', link: '/community/agent/create' },
      { text: '世界书', link: '/community/agent/worldbook' },
      { text: '规则', link: '/community/agent/rules' },
      { text: '正则与表情包', link: '/community/agent/regex-stickers' },
      { text: '对话风格', link: '/community/agent/styles' },
      { text: '用量与额度', link: '/community/agent/usage' },
      { text: '智能体常见问题', link: '/community/agent/faq' },
    ]
  },
  {
    text: '内容与整理',
    collapsed: true,
    items: [
      { text: '回应与表情符号', link: '/community/misskey/reactions' },
      { text: 'MFM 语法', link: '/community/misskey/mfm' },
      { text: '网盘', link: '/community/misskey/drive' },
      { text: '频道', link: '/community/misskey/channels' },
      { text: '列表与天线', link: '/community/misskey/lists-antennas' },
      { text: '便签与收藏', link: '/community/misskey/clips-favorites' },
    ]
  },
  {
    text: '创作、娱乐与设置',
    collapsed: true,
    items: [
      { text: '图集', link: '/community/misskey/gallery' },
      { text: '页面与 Play', link: '/community/misskey/pages-play' },
      { text: '内置游戏', link: '/community/misskey/games' },
      { text: '成就与头像挂件', link: '/community/misskey/achievements' },
      { text: '界面、主题与小工具', link: '/community/misskey/ui-themes' },
      { text: '设置与隐私', link: '/community/misskey/settings-privacy' },
    ]
  },
  {
    text: '客户端与迁移',
    items: [
      { text: '官方 App', link: '/community/clients/official' },
      { text: '第三方应用', link: '/community/clients/third-party' },
      { text: '从旧版迁移', link: '/community/migration' },
    ]
  },
]

const aliyaPetSidebar: DefaultTheme.SidebarItem[] = [
  {
    text: '使用指南',
    items: [
      { text: '简介与安装', link: '/aliya-pet/' },
      { text: '互动与玩法', link: '/aliya-pet/interaction' },
      { text: 'AI 聊天与会话', link: '/aliya-pet/chat' },
      { text: '外观与设置', link: '/aliya-pet/settings' },
      { text: 'Windows 与 Android 端', link: '/aliya-pet/platforms' },
      { text: '常见问题', link: '/aliya-pet/faq' },
    ]
  },
  {
    text: '关联文档',
    items: [
      { text: '注册社区账号', link: '/community/getting-started' },
      { text: '智能体聊天与配置', link: '/community/agent/chat' },
      { text: '全站常见问题', link: '/help/faq' },
    ]
  },
]

const aliyaWebSidebar: DefaultTheme.SidebarItem[] = [
  {
    text: '使用指南',
    items: [
      { text: '介绍与使用', link: '/aliya-web/' },
    ]
  },
  {
    text: '关联文档',
    items: [
      { text: '注册社区账号', link: '/community/getting-started' },
      { text: '智能体聊天与配置', link: '/community/agent/chat' },
      { text: '全站常见问题', link: '/help/faq' },
    ]
  },
]

const helpSidebar: DefaultTheme.SidebarItem[] = [
  {
    text: '排查与规范',
    items: [
      { text: '全站常见问题', link: '/help/faq' },
      { text: '智能体常见问题', link: '/community/agent/faq' },
      { text: 'Aliya Pet 常见问题', link: '/aliya-pet/faq' },
      { text: '社区规范', link: '/community/rules' },
      { text: '从旧版迁移', link: '/community/migration' },
    ]
  },
  {
    text: '项目文档',
    items: [
      { text: '阈界人格社区', link: '/community/getting-started' },
      { text: 'Aliya Pet', link: '/aliya-pet/' },
      { text: 'Aliya Web', link: '/aliya-web/' },
    ]
  },
]

/** 重构前 /guide/* 路径的静态跳转映射，避免官网与历史外链 404。 */
const legacyRedirects: Record<string, string> = {
  '/guide/getting-started': '/community/getting-started',
  '/guide/rules': '/community/rules',
  '/guide/features': '/community/features',
  '/guide/posts': '/community/posts',
  '/guide/messages': '/community/messages',
  '/guide/migration': '/community/migration',
  '/guide/clients/official': '/community/clients/official',
  '/guide/third-party': '/community/clients/third-party',
  '/guide/aliya-web': '/aliya-web/',
  '/guide/faq': '/help/faq',
  '/guide/agent/quick-start': '/community/agent/quick-start',
  '/guide/agent/chat': '/community/agent/chat',
  '/guide/agent/syntax': '/community/agent/syntax',
  '/guide/agent/proactive': '/community/agent/proactive',
  '/guide/agent/memory': '/community/agent/memory',
  '/guide/agent/create': '/community/agent/create',
  '/guide/agent/worldbook': '/community/agent/worldbook',
  '/guide/agent/rules': '/community/agent/rules',
  '/guide/agent/regex-stickers': '/community/agent/regex-stickers',
  '/guide/agent/styles': '/community/agent/styles',
  '/guide/agent/usage': '/community/agent/usage',
  '/guide/agent/faq': '/community/agent/faq',
  '/guide/misskey/reactions': '/community/misskey/reactions',
  '/guide/misskey/mfm': '/community/misskey/mfm',
  '/guide/misskey/drive': '/community/misskey/drive',
  '/guide/misskey/channels': '/community/misskey/channels',
  '/guide/misskey/lists-antennas': '/community/misskey/lists-antennas',
  '/guide/misskey/clips-favorites': '/community/misskey/clips-favorites',
  '/guide/misskey/gallery': '/community/misskey/gallery',
  '/guide/misskey/pages-play': '/community/misskey/pages-play',
  '/guide/misskey/games': '/community/misskey/games',
  '/guide/misskey/achievements': '/community/misskey/achievements',
  '/guide/misskey/ui-themes': '/community/misskey/ui-themes',
  '/guide/misskey/settings-privacy': '/community/misskey/settings-privacy',
}

function redirectHtml(target: string): string {
  const safeTarget = target.replace(/"/g, '&quot;')
  const canonical = `${hostname}${target}`
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <title>正在跳转…</title>
  <link rel="canonical" href="${canonical}">
  <meta name="robots" content="noindex">
  <meta http-equiv="refresh" content="0; url=${safeTarget}">
  <script>location.replace(${JSON.stringify(target)} + location.search + location.hash);</script>
</head>
<body>
  <p>页面已迁移至 <a href="${safeTarget}">${safeTarget}</a>。</p>
</body>
</html>
`
}

export default defineConfig({
  title: '阈界人格',
  description: '阈界人格社区、Aliya Pet 桌面宠物与 Aliya Web 的使用文档',
  lang: 'zh-CN',
  cleanUrls: true,
  scrollOffset: { selector: '.VPNavBar', padding: 20 },
  srcExclude: ['**/README.md'],
  sitemap: { hostname },
  lastUpdated: true,

  markdown: {
    image: {
      lazyLoading: true,
    },
    config(md) {
      const defaultImage = md.renderer.rules.image
      md.renderer.rules.image = (tokens, idx, options, env, self) => {
        const token = tokens[idx]
        if (token) {
          if (!token.attrGet('decoding')) {
            token.attrSet('decoding', 'async')
          }
          if (!token.attrGet('width') && !token.attrGet('height')) {
            const src = token.attrGet('src')
            const size = src ? readImageSize(src) : null
            if (size) {
              token.attrSet('width', String(size.width))
              token.attrSet('height', String(size.height))
            }
          }
        }
        return defaultImage
          ? defaultImage(tokens, idx, options, env, self)
          : self.renderToken(tokens, idx, options)
      }

      for (const ruleName of ['html_block', 'html_inline'] as const) {
        const prevRule = md.renderer.rules[ruleName]
        md.renderer.rules[ruleName] = (tokens, idx, options, env, self) => {
          const rendered = prevRule
            ? prevRule(tokens, idx, options, env, self)
            : tokens[idx].content
          return injectHtmlImageDimensions(rendered)
        }
      }
    },
  },

  head: [
    ['meta', { name: 'viewport', content: 'width=device-width, initial-scale=1.0, viewport-fit=cover' }],
    ['link', { rel: 'icon', type: 'image/jpeg', href: '/logo.jpg' }],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:site_name', content: '阈界人格文档' }],
    ['meta', { property: 'og:image', content: `${hostname}/logo.jpg` }],
    ['meta', { name: 'twitter:card', content: 'summary' }],
  ],

  transformHead({ pageData }) {
    const title = pageData.title
      ? `${pageData.title} | 阈界人格文档`
      : '阈界人格产品文档'
    const url = `${hostname}/${pageData.relativePath.replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '')}`
    return [
      ['meta', { property: 'og:title', content: title }],
      ['meta', { property: 'og:url', content: url }],
    ]
  },

  buildEnd(siteConfig) {
    for (const [from, to] of Object.entries(legacyRedirects)) {
      const rel = from.replace(/^\/+/, '')
      const outFile = path.join(siteConfig.outDir, `${rel}.html`)
      fs.mkdirSync(path.dirname(outFile), { recursive: true })
      fs.writeFileSync(outFile, redirectHtml(to), 'utf8')
    }
  },

  themeConfig: {
    logo: {
      light: '/brand/mark-dark.webp',
      dark: '/brand/mark-light.webp',
      alt: '阈界人格',
    },
    siteTitle: '阈界人格文档',

    nav: [
      { text: '首页', link: '/' },
      { text: '社区', link: '/community/getting-started', activeMatch: '^/community/' },
      { text: 'Aliya Pet', link: '/aliya-pet/', activeMatch: '^/aliya-pet/' },
      { text: 'Aliya Web', link: '/aliya-web/', activeMatch: '^/aliya-web/' },
      { text: '常见问题', link: '/help/faq', activeMatch: '^/help/' },
      {
        text: '相关链接',
        items: [
          { text: '阈界人格官网', link: 'https://www.liminalselves.top' },
          { text: '阈界人格社区', link: 'https://misskey.liminalselves.top/' },
          { text: '官方 Android App', link: 'https://misskey.liminalselves.top/app' },
          { text: 'Aliya Pet 官网', link: 'https://aliyapet.liminalselves.top' },
          { text: 'Aliya Web', link: 'https://aliya.liminalselves.top' },
        ]
      }
    ],

    sidebar: {
      '/community/': communitySidebar,
      '/aliya-pet/': aliyaPetSidebar,
      '/aliya-web/': aliyaWebSidebar,
      '/help/': helpSidebar,
    },

    outline: {
      level: [2, 3],
      label: '本页目录'
    },

    search: {
      provider: 'local',
      options: {
        translations: {
          button: { buttonText: '搜索文档', buttonAriaLabel: '搜索' },
          modal: {
            noResultsText: '没有找到结果',
            resetButtonTitle: '清除查询',
            footer: { selectText: '选择', navigateText: '切换' }
          }
        }
      }
    },

    lastUpdated: {
      text: '最后更新于'
    },

    docFooter: {
      prev: '上一页',
      next: '下一页'
    },

    darkModeSwitchLabel: '主题',
    lightModeSwitchTitle: '切换到浅色模式',
    darkModeSwitchTitle: '切换到深色模式',
    sidebarMenuLabel: '菜单',
    returnToTopLabel: '回到顶部',

    footer: {
      message: '阈界人格产品文档',
      copyright: '阈界人格项目组 · Liminal Selves'
    }
  }
})
