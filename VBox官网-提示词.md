# VBox 官网 · 设计与实现提示词（待审阅）

> 本文件为最终版提示词：已根据反馈从琥珀金改为 VBox Logo 同款绿色，并将核心能力等章节改为「滚动自动连续放映 + 全页贯穿光轨」。

## 已核实的项目事实（写死在提示词里，避免 AI 编造）

| 项目 | 事实 |
| --- | --- |
| 名称 / Slogan | VBox ·「一匣藏山海，万象皆入画」 |
| 定位 | Windows / macOS 桌面 TVBox 播放器与插件系统，v0.1.7 |
| 主仓库 | https://github.com/q310550690/VBox |
| 下载 | https://github.com/q310550690/VBox/releases |
| 插件仓库 | https://github.com/q310550690/VBox-plugins |
| 插件文档 | https://github.com/q310550690/VBox/blob/main/src/docs/plugins/README.md |
| 协议 | AGPL-3.0-only |
| 核心能力 | 多格式订阅解析（明文/Base64/AES-CBC/ECB、XML/JSON、JS/Python/drpy2/JVM jar）、全源并发搜索、内嵌 libmpv 硬解播放、画质增强（Anime4K/ArtCNN/FSRCNNX/CAS/GLSL/lavfi、HDR）、弹幕层、下载与缓存、云盘聚合搜索、直播、源健康面板 |
| 插件生态 | `.vboxpkg` 沙箱 iframe + `window.vbox` SDK 1.13.0，权限按 `permissions` 控制；已接入红果短剧、抖音、哔哩哔哩；支持插件市场、侧栏拖拽排序、浮窗、开发者模式热更新 |
| 技术栈 | Rust · Tauri 2 · Vue 3 + Vite + TypeScript + Pinia · Element Plus · libmpv · SQLite · 插件沙箱 |
| 可用素材 | `E:\Work\Tauri\VBox\public\logo.png`、`E:\Work\Tauri\VBox\assets\screenshots\{home,search,detail,downloads,history,favorites}.png` |
| 合规声明 | 不提供影视内容与订阅源，只做解析与播放；插件来自第三方，请自行判断来源 |

---

## 可直接复制的完整提示词

```text
# 角色与目标
你是顶级影视级网页视觉设计师 + 创意前端工程师。请为开源桌面播放器 VBox 设计并实现一个官网单页，输出到 E:\Work\Tauri\VBox-web。
要求：动效炫酷、电影质感、有原创创意、有真实粒子特效、能直观表达"播放器 + 多插件生态"的软件特性，配色贴合影院/放映主题，所有下载、源码、插件与文档入口均连接到真实 GitHub 地址。

# 一、创意母题（贯穿全站的主线，不要做成普通 SaaS 落地页）
「一匣藏山海，万象皆入画」——把整个网页做成一部正在上映的电影，把浏览器视窗做成一只"光影匣 / 银幕"：
- 开场：如放映机启封，粒子从暗处汇聚成发光的银幕画框与 VBox 徽标，随后"幕布拉开"进入主视觉。
- 全站贯穿一条极细的「时间码 HUD」（00:00:xx:xx / 2.35:1 画幅标尺 / 卷号 REEL 01~06），随滚动进度推进，让访客感觉自己在"放映一部关于 VBox 的片子"。
- 每一屏对应一个"分镜章节"，有暗角、胶片颗粒、聚光灯光束和克制的色差，而不是堆砌卡片。

# 二、视觉系统（与 VBox Logo 同色的绿色数字影院，深色唯一主题）
- 深墨绿黑底 #070D0A / #040806，深绿面板 #0D1712 / #12241B
- 严格取自 `public/logo.png` 的三阶绿：暗面 #588850、主面 #78A070（主强调色）、亮面 #98B890（高光/标题渐变）
- 薄荷青绿 #4FB8A0 / #7FE0C4 / #B7E4A8 作为辅助荧光与插件节点区分色，禁止高饱和霓虹泛滥，也不要复古金色
- 银绿白 #F1F8EE（正文与标题，对比度 ≥ 7:1）、柔和灰绿 #A6BCA6（辅助文案）
- 纹理层：径向暗角 vignette、极淡胶片颗粒（opacity 0.03~0.06）、2.35:1 宽银幕 letterbox 黑边、细扫描线（可选开关）
- 字体：中文标题 Noto Serif SC / 思源宋体（电影海报的庄重感），西文标题 Playfair Display 或 Cinzel，正文 Inter + Noto Sans SC，时间码/版本号/技术标签用 JetBrains Mono 等宽大写 + tracking-widest
- 所有图标使用内联 SVG（Heroicons / Lucide 风格），严禁 emoji 充当图标

# 三、粒子与特效（必须真实可交互，不要只用 CSS 渐变假装）
1. 全页连续的 Canvas 粒子场（950 粒，中屏 620、移动端 320）：Logo 绿 / 银绿白 / 薄荷色，**实心锐利小圆点 + 极克制微光**（不要大范围径向渐变光斑与拖尾，避免画面发糊发雾），受鼠标引力/斥力扰动；随整页滚动连续变形：浮尘 → 2.35:1 银幕框 → 垂直胶片光柱 → 星系螺旋 → 透视数据网格 → 收束星环，粒子全程不消失，颜色权重随章节在绿与薄荷间平滑过渡。
2. 体积聚光灯光束（volumetric cone）：从顶部斜射并随滚动横向巡游，鼠标移动改变光源角度，配合动态暗角；光束内粒子更亮。
3. 贯穿全页的「胶片时间轴光轨」：固定在左侧的 6 个 REEL 节点与随滚动填充的发光轨道，可点击直达章节；另有随滚动纵向扫过的扫描光带与连续推进的时间码 HUD，确保每一屏都有贯穿元素。
4. 鼠标跟随的微弱视差（3~5 层背景）、光斑反光与自定义光点光标（不遮挡点击，可关闭）。
5. GSAP + ScrollTrigger 滚动叙事：pin 章节 + scrub 驱动的章节转场，SplitText 做电影字幕式逐字/逐行标题揭示；视差只作用于背景层，绝不视差化正文。
6. 所有内容以「滚动」为第一驱动，点击只作为辅助：每个滚动位置都有连续变化（帧交叉淡入、扫描线推进、分割线移动、节点点亮），而不是等用户点击才切换。

# 四、分镜结构（按此顺序实现，每屏 100vh 左右，留白充足）
00 · 开场 Loader（≤1.2s，可跳过）：放映机倒计时 / 光匣启封，粒子汇聚成 logo。
01 · 固定顶栏：VBox logo、导航（能力 / 放映画质 / 插件星系 / 技术底座 / 快速开始）、右上角 GitHub Star 按钮（含实时 star 数，API 失败时回退静态值）+「获取 VBox」Logo 绿主按钮。
02 · Hero：主标题「一匣藏山海，万象皆入画」，英文小标 VBOX · CINEMA PLAYER & PLUGIN OS，副标题点明"自备订阅 · 全源搜索 · 插件即装即用 · Windows / macOS"，双 CTA「下载安装 → GitHub Releases」「查看源码 → GitHub」，版本徽标 v0.1.7 与平台徽标，背景为粒子光匣与真实产品截图构成的透视银幕。
03 · 第一章「万象入画 · 核心能力」：桌面端 pin 舞台 + 约 440vh 滚动行程，随滚动自动连续放映 assets/screenshots/{home,search,detail,downloads,history}.png 五帧，左侧五条能力同步高亮，底部 FRAME 进度条与每帧一次的扫描光带连续推进（点击条目可跳转对应进度，但滚动是主导）；讲述订阅解析（明文/Base64/AES/JS/Python/drpy2/JVM jar）、全源并发搜索、libmpv 硬解与软解自动回退、下载续传与离线缓存、云盘聚合、直播与源健康面板。移动端不 pin，按视口中心自动切换。
04 · 第二章「放映厅 · 画质增强」（差异化高光）：16:9 宽银幕舞台 +「原片 / 增强」前后对比滑块，两侧共用一张真实视频播放帧（从播放界面裁出，保留硬解 HUD 与控制条），以原片/增强滤镜差异呈现对比；随滚动自动从 14% 推到 86%，用户拖动后接管手动控制、离开章节自动恢复；标注三档强度、GLSL / lavfi 滤镜插件、HDR 识别、B 站弹幕转 ASS 字幕；四张着色器卡片随滚动逐张点亮。
05 · 第三章「插件星系 · 多插件生态」（全站最具创新的一屏）：交互式 Canvas/SVG 星轨图，中心是发光的 VBox 核心，环绕红果短剧（vbox-hongguo）、抖音、哔哩哔哩等插件节点与可继续扩展的 `.vboxpkg` 虚线空位；星轨随滚动旋转、节点随滚动依次点亮并自动切换右侧详情面板（点击节点可手动锁定）；连线动画展示 `window.vbox` SDK 1.13.0 提供的能力：网络请求、内嵌 mpv 播放、宿主控制条（章节/高能进度条/悬停预览/倍速同步）、弹幕层、下载队列、滤镜、加解密、存储、独立登录 Cookie、收藏历史互通、UI Kit；明确表达"权限由 permissions 控制、沙箱 iframe 隔离、切换插件只暂停不卸载会话"。星系下方接「插件实景」三卡画廊，展示 `plugin-douyin.png` / `plugin-hongguo.png` / `plugin-renren.png` 三张真实插件界面，随滚动依次点亮；再下方是 SDK 能力矩阵与「逛插件仓库 → VBox-plugins」「阅读开发文档」入口。
06 · 第四章「技术底座 · 工程质感」：Rust · Tauri 2 · Vue 3 + TypeScript · libmpv · SQLite · 插件沙箱，以胶片打板 / 工程 HUD 风格呈现，可附一段简洁的插件接入代码示例（window.vbox 调用）与 Full / Lite 双发行版说明。
07 · 第五章「立即开场 · 下载与参与」：主 CTA「前往 GitHub Releases 下载」，列出 Windows 完整版 Full / 极简版 Lite 与 macOS 支持、快速开始命令代码块（可一键复制）、GitHub 仓库 / 插件仓库 / Issue 与 PR 入口，以及 star 引导。
08 · 页脚：AGPL-3.0 协议、真实免责声明（VBox 不内置、不提供、不分发任何影视内容或订阅源，仅做用户自备配置的解析与播放；插件来自第三方，请自行判断来源并遵守当地法律法规）、 GitHub 链接组。

# 五、GitHub 集成（所有链接必须真实可点，新标签页打开并带 rel="noopener noreferrer"）
- 主仓库：https://github.com/q310550690/VBox
- Releases：https://github.com/q310550690/VBox/releases
- 插件仓库：https://github.com/q310550690/VBox-plugins
- 插件开发文档：https://github.com/q310550690/VBox/blob/main/src/docs/plugins/README.md
- 可选：调用 https://api.github.com/repos/q310550690/VBox 获取 stars / forks / 最新 tag，做缓存与失败降级；展示 Build / Release 徽章。

# 六、素材与工程约束
- 从 E:\Work\Tauri\VBox 复制 public/logo.png 与真实运行界面的截图到官网目录后引用，不要编造不存在的图片；能力区每张图必须对应自己的功能区域（首页 / 全源搜索 / libmpv 播放 / 下载缓存 / 历史记录），画质对比必须使用真实视频播放画面而非应用界面，插件介绍区展示抖音 / 红果短剧 / 人人视频三张真实插件实景；截图作为界面演示，不得暗示站内提供影视内容。
- 品牌字样统一写作 `VBox`（与软件自身一致），不要全大写 `VBOX.`。
- 输出为纯净、可直接本地打开或部署到 GitHub Pages 的静态站点（index.html + CSS + JS，GSAP / ScrollTrigger 可用 CDN；如需粒子用原生 Canvas 2D 或 Three.js，优先零构建依赖）。代码结构清晰、有注释。
- 动效节奏：入场 600~900ms（expo.out），hover 150~300ms，退场快于入场；不要所有过渡用同一时长；禁止动画 width/height 引发重排。
- 性能：粒子数按设备性能与 DPR 自适应（移动端减半），离屏时暂停 Canvas 渲染，图片懒加载并预留尺寸（CLS < 0.1），保证首屏文字与 CTA 立即可见可点。
- 无障碍与降级：正文与背景对比度 ≥ 4.5:1；键盘可访问全部交互、focus-visible 明显；点击区域 ≥ 44×44px；所有粒子装饰 aria-hidden="true"；尊重 prefers-reduced-motion（关闭 pin/scrub/自动动效，直接呈现最终状态），并提供显眼的「关闭特效」开关。
- 响应式：375 / 768 / 1024 / 1440 四档无横向滚动；移动端收起 3D 倾斜与 pin，插件星系改为可点选的列表/环形布局。

# 七、交付验收
完成后请给出：文件清单、本地预览方式、GitHub Pages 部署步骤，并说明哪些特效在 reduced-motion 下会降级。
```

---

## 设计依据（来自 ui-ux-pro-max 设计规范库）

- **配色**：从 `public/logo.png` 实测提取的三阶绿（暗面 `#588850` / 主面 `#78A070` / 亮面 `#98B890`），辅以薄荷青绿 `#4FB8A0` / `#7FE0C4` / `#B7E4A8` 与深墨绿黑底 `#070D0A`，叠加 Dark Mode (OLED) 的深黑高对比原则。
- **风格**：Parallax Storytelling（滚动驱动叙事、3–5 层背景、全屏章节、电影感转场）+ Spatial UI 的玻璃层次与动态光照。
- **字体**：Classic Elegant（Playfair Display + Inter）搭配中文衬线标题与 JetBrains Mono 时间码。
- **动效**：Complex 档 GSAP ScrollTrigger（pin + scrub、SplitText 标题揭示、背景视差 scrub），配合 600–900ms expo.out 入场与 reduced-motion 降级。
- **说明**：落地页结构库未命中 "developer tool open source hero download github" 与 "hero features cta" 两条查询，因此章节顺序按已知的 Hero + Features + CTA 通用模式结合产品真实特性编排，非数据库直出。
