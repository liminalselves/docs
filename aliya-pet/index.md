# Aliya Pet 简介与安装

Aliya Pet 是基于 Live2D 的桌面宠物，支持 **Windows** 和 **Android**。不登录账号就能在桌面上和她摸头、点击、玩弹球；登录阈界人格社区账号后，还可以直接和 Aliya 智能体聊天，会话与网页端、官方 App 互通。

- 官网与下载：<https://aliyapet.liminalselves.top>
- 源码仓库：<https://github.com/liminalselves/Aliya_pet>

::: info 非官方二次创作
本程序为非盈利性质的二创桌宠。角色 Aliya 及其名称、形象均原创于游戏《彼方的她-Aliya》（Aliya: Timelink），版权归开发者【瞳电游工作室】（TDGame Studio）所有，本程序与原作开发者及发行商【AnotherIndie】无任何关系。
:::

<div class="doc-media-grid">
  <figure class="doc-figure">
    <img loading="lazy" decoding="async" src="/images/aliya-pet-stage.webp" alt="Aliya Pet 桌面舞台与聊天入口" />
    <figcaption>桌面舞台与脚下聊天入口</figcaption>
  </figure>
  <figure class="doc-figure">
    <img loading="lazy" decoding="async" src="/images/aliya-pet-glasses.webp" alt="划重点动作与黑框眼镜外观" />
    <figcaption>动作表演与黑框眼镜外观</figcaption>
  </figure>
</div>

## 功能概览

- **本地互动**：点击不同身体部位、摸头、拖动拎起、快速摇晃转晕、弹球模式，均不消耗额度，离线可用。详见[互动与玩法](/aliya-pet/interaction)。
- **AI 聊天**：连接社区账号后，在桌宠旁以对话面板逐页回复，聊天内容会自动联动 Aliya 的表情和动作；支持发图、截屏（Windows）、聊天记录回看与九项会话配置。详见[AI 聊天与会话](/aliya-pet/chat)。
- **外观与窗口控制**：调节大小、透明度、猫耳和黑框眼镜开关，支持人物完全穿透、屏幕贴边、鼠标吊坠、游戏模式和省电模式。详见[外观与设置](/aliya-pet/settings)。
- **双端一致**：Windows 桌面常驻透明置顶窗与托盘菜单，Android 端提供全屏主界面与后台悬浮窗。详见[Windows 与 Android 端](/aliya-pet/platforms)。

## 系统要求

| 平台 | 要求 | 安装包类型 |
| ---- | ---- | ---- |
| Windows | Windows 10 及以上（64 位 x64） | EXE 安装程序（推荐）、MSI 安装包 |
| Android | Android 8.0 及以上 | APK 安装包 |

Windows 版运行依赖 Microsoft Edge WebView2 运行时，系统未安装时，EXE 安装程序会自动补装。

## 下载与安装

前往官网 <https://aliyapet.liminalselves.top> 或 [GitHub Releases](https://github.com/liminalselves/Aliya_pet/releases) 下载对应平台的最新版本。

### Windows

1. 下载 `.exe` 安装程序（一般用户选 EXE 即可；MSI 仅用于批量部署等场景）。
2. 双击运行，按中文向导完成安装。

::: tip SmartScreen 提示「未知发布者」
安装包未做商业代码签名，首次运行时 Windows SmartScreen 可能弹出拦截提示。点击弹窗里的 **更多信息**，再点击 **仍要运行** 即可继续安装。
:::

### Android

1. 下载 `.apk` 安装包并打开。
2. 如系统提示禁止安装未知来源应用，按引导在系统设置中允许当前浏览器或文件管理器安装未知应用，再重新打开安装包。
3. 如需在退到后台时显示桌面悬浮窗，首次切换悬浮模式或前往「设置 → 悬浮窗」授予「显示在其他应用上层」权限即可。

## 更新与卸载

### 更新

- **自动检查**：每次启动且模型加载完成后会自动静默检查新版本，有更新时弹出提示窗口（Android 仅在主界面弹出，悬浮窗不打扰）。
- **手动检查**：在 **设置 → 关于 → 检查更新** 可随时核对版本。
- **一键更新（Windows）**：更新弹窗内可直接下载、校验签名并安装（MSI 安装的用户会自动匹配 MSI 包，不会重复安装一份）。
- **版本跳过**：非强制更新可点「稍后」（本次启动不再提醒）或「跳过此版本」（直到出现更新的版本）；如果当前版本低于服务端最低支持版本，弹窗将不可关闭，更新后才能继续使用。

![关于与检查更新](/images/aliya-pet-settings-about.webp)

### 卸载

- **Windows**：在系统「设置 → 应用」中找到 **Aliya Pet** 并卸载。
- **Android**：长按应用图标选择「卸载」，或在系统应用管理中卸载。

应用的显示、快捷键、背景等偏好保存在本机；聊天账号与历史会话保存在阈界人格社区服务器，卸载应用不会删除你的社区会话记录。
