# Aliya Web

Aliya Web 是基于社区智能体的 Aliya 网页聊天终端，界面仿照原版游戏《彼方的她》。访问 <https://aliya.liminalselves.top> 时会自动按设备识别电脑端或手机端界面（平板默认进入电脑端；需要手动切换时，可在地址后附加 `/?view=pc` 或 `/?view=mobile`）。

::: info 非官方二次创作
本项目为非官方二次创作，人物出自游戏《彼方的她》，与原作版权方无关。
:::

## 登录说明

首次进入站点时会提示授权登录，支持**浏览器授权（推荐）**和**手动填写访问令牌**两种方式：

![需要 Misskey 授权](/images/aliya-web-auth-modal.webp)

### 授权登录（推荐）

点击「前往 Misskey 登录」跳转到社区授权页面，选择自己的账号确认即可自动返回。列表中没有账号时，点「添加账户」输入账号密码登录。

![社区授权确认](/images/aliya-web-auth.webp)

### 访问令牌登录

一般用户不推荐使用令牌。如需手动填写，先在社区网页端依次点击 **设置 → 连接服务 → 生成访问令牌**，启用全部权限后复制令牌，再回到 Aliya Web 粘贴验证：

<div class="doc-media-grid">
  <figure class="doc-figure">
    <img loading="lazy" decoding="async" src="/images/aliya-web-token-1.webp" alt="生成访问令牌入口" />
    <figcaption>在「设置 → 连接服务」生成令牌</figcaption>
  </figure>
  <figure class="doc-figure">
    <img loading="lazy" decoding="async" src="/images/aliya-web-token-2.webp" alt="复制访问令牌" />
    <figcaption>复制刚生成的访问令牌</figcaption>
  </figure>
</div>

::: warning
访问令牌具有账号的完整访问权限，请妥善保管。若不慎泄露，参照[常见问题](/help/faq#访问令牌泄露了怎么办)立即删除。
:::

## 界面与聊天

登录后点击「连接」进入主界面。

![PC 端界面](/images/aliya-web-pc.webp)

手机端界面自动切换为竖屏布局，心率与状态条收至顶栏，点击右上角齿轮图标展开底部 Operation 抽屉：

<div class="doc-media-pair">
  <figure class="doc-figure">
    <img loading="lazy" decoding="async" src="/images/aliya-web-mobile.webp" alt="手机端聊天界面" class="phone-shot" />
    <figcaption>手机端聊天主界面</figcaption>
  </figure>
  <figure class="doc-figure">
    <img loading="lazy" decoding="async" src="/images/aliya-web-mobile-drawer.webp" alt="手机端 Operation 抽屉" class="phone-shot" />
    <figcaption>手机端底部抽屉（默认打开状态页）</figcaption>
  </figure>
</div>

### 消息区与操作

- **富文本与媒体**：支持 Markdown、部分特效（如 `$[x2 放大]`）、全站表情（`:名字:` 内联显示）和角色专属表情包（独占一行）。图片点击可放大查看，支持滚轮缩放与拖拽移动，按 `Esc` 关闭；向上滑动自动加载历史消息。
- **跨端兼容**：如果在 [Aliya Pet](/aliya-pet/) 和 Aliya Web 之间交替使用同一会话，桌宠生成的表演指令会自动过滤隐藏，不影响阅读。
- **消息菜单**：电脑端右键或悬停消息右侧「⋯」按钮，手机端长按消息，可打开操作菜单：
  - **复制**：复制消息文本。
  - **编辑**：修改消息原文（只改内容，不重新生成回复）。
  - **回溯到此处**（仅自己发出的消息）：删除该条及之后的所有对话，并把该条内容放回输入框方便修改重发，**操作不可撤销**。
  - **删除**：删除单条消息，无法恢复。

![消息右键菜单](/images/aliya-web-message-menu.webp)

- **停止输出与报错卡片**：等待 Aliya 回复期间点击「停止」可中止生成，刚发出的消息自动撤回输入框；模型调用报错时会直接在聊天流中显示报错卡片，可展开「详细信息」查看具体原因，可重试的错误附带「重试发送」按钮。若发送期间连接中断，提示卡片会提醒先刷新确认，避免重复发送。

![模型调用失败与重试卡片](/images/aliya-web-error-card.webp)

### 驾驶舱面板与输入框

![驾驶舱状态面板](/images/aliya-web-cockpit.webp)

- **面板区**：仿驾驶舱的装饰与状态面板，包含状态条与功能开关：
  - **HRM（心率监测）**：控制心率数字与波形动画的开关，心率会随 Aliya 回复实时波动。
  - **EOG（制氧机）**：氧气值每 50 小时一个周期，可手动开启补氧；降到 10% 时 Aliya 也会自动打开制氧机补满，不用担心她憋着～
  - **RADIO 与调频滑块**：打开 RADIO 开关后会播放无线电白噪音，向右拖动 GHz 调频滑块至高频段可调到隐藏曲目。
- **输入框**：支持多行输入，默认 `Enter` 换行，`Ctrl + Enter` 或 `Shift + Enter` 发送，按 `Esc` 可关闭当前弹窗或图片灯箱。点击右侧 **MEDIA** 图标可上传图片。

## Operation：主设置面板

电脑端点击顶部 **Operation** 打开居中弹窗；手机端点击顶部右侧齿轮图标从底部滑出抽屉（默认停在「状态」页，可下拉顶部把手关闭）。

![Operation 会话与九项配置](/images/aliya-web-operation.webp)

电脑端包含 **会话、模型、生图、主动消息、记忆、世界书、规则、表情包、文风** 9 个标签页（手机端额外整合了「状态」与「设置」）：

- **会话**：点击列表切换会话，可创建、重命名或删除当前 Aliya 会话（**删除不可撤销**）。新会话至少发送一条消息后才会出现在列表中；消息显示异常时重新切换一次会话通常可恢复。下方两个开关：
  - **分段输出**：完整回复仍存为一条消息，前端按换行和语法结构逐段播放。
  - **时间感知**：把当前北京时间告诉 Aliya，[主动消息](/community/agent/proactive)依赖此开关。
- **模型**：同[模型](/community/agent/chat#模型)。
- **生图**：同[生图](/community/agent/chat#生图)。
- **主动消息**：同[主动消息](/community/agent/proactive)，主动消息会实时出现在聊天窗口中。
- **记忆**：同[记忆](/community/agent/memory)，可开启便签压缩并管理便签。
- **世界书**：同[世界书](/community/agent/worldbook)。
- **规则**：同[规则](/community/agent/rules)。
- **表情包**：同[表情包](/community/agent/chat#表情包)；如果社区全局关闭了智能体表情包功能，该页签会自动隐藏。
- **文风**：即[对话风格](/community/agent/styles)，列出你创建和加入的风格，点击即可切换。

## Settings：声音与令牌设置

电脑端点击顶部 **Settings**（手机端在底部抽屉切到「设置」页签）：

<div class="doc-media-pair">
  <figure class="doc-figure">
    <img loading="lazy" decoding="async" src="/images/aliya-web-settings.webp" alt="电脑端 Settings 设置面板" />
    <figcaption>电脑端 Settings 弹窗</figcaption>
  </figure>
  <figure class="doc-figure">
    <img loading="lazy" decoding="async" src="/images/aliya-web-mobile-settings.webp" alt="手机端设置页签" class="phone-shot" />
    <figcaption>手机端底部抽屉「设置」页签</figcaption>
  </figure>
</div>

- **鉴权 Token**：粘贴新 Token 后点击「保存」或按回车验证生效，留空则保持当前 Token。
- **背景音乐**：内置 7 首曲目（Letter / Aliya / Drift / Response / Astral Sunset / Stars' Annihilation / Tranquil Repose），选「不播放」可关闭。
- **播放模式**：单曲循环 / 随机播放 / 列表循环。
- **发送音效**：开启后，Aliya 发来消息时会播放提示音。

## 遇到异常

- 提示「休息一下马上恢复」或 429 错误：见[常见问题](/help/faq)，稍等即可恢复。
- 面板提示加载失败或鉴权失败：在 Settings 中重新保存 Token，或刷新页面重新授权登录。
