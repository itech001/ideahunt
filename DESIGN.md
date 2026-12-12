# 引玉 ideahunt · 根入口（关卡选择）设计记录

## 内容

- **主题**：主题网页的入口，负责把读者送进各主题（当前 3 个：巴菲特、如何自信、AI 时代人类技能）。
- **受众 / 设备 / 场景**：手机为主（约 390px），从主站或分享链接点进来的读者；想快速浏览「有哪些主题」再选一篇读。
- **语言**：简体中文；英文只用于装饰性标签（LEVEL、IDEAHUNT 等）。
- **主行动**：点一张关卡卡，进入对应主题页；次行动是回到主站 `www.ideahunt.top`。
- **关键素材**：三个既有主题的真实标题、一句话摘要与分类标签；无图片、无伪造数据。
- **不适合的视觉语言**：渐变 hero + 玻璃卡片通用仪表盘；暗底荧光绿；把入口做成霓虹街机（入口要「停一下、选一关」，不是喧闹）。

## 内容 → 样式

- **一句话风格论点**：入口是「展厅 / 关卡选择台」，用克制的深色画廊底 + 每张卡片携带其主题的世界色（巴菲特=金、自信=松绿、AI 技能=工程橙），让读者一眼看到「三个不同的世界」，自己选进入哪一个。
- **3 个候选方向**：
  1. **深色关卡选择台**：近黑画廊底、等宽字标关卡号、每张卡片一个主题色。取舍：采用。克制、有「选关」的游戏推进感，又不像街机。
  2. **白底杂志目录**：浅底、编号 + 大标题列表。取舍：放弃。干净但少了「关卡」的游戏味，和三个主题页的差异感也不够强。
  3. **拼贴/彩色色块**：每个主题用大面积色块铺满。取舍：放弃。三个主题色会互相打架，入口反而比内页吵。
- **采用的主导视觉语法**：关卡选择台（画廊式暗底 + 等宽字关卡编号 + 主题色条）。
- **动效人格**：cinematic（克制、有方向）。
- **首屏「最典型之物」**：`LEVEL 01 / LEVEL 02 / LEVEL 03` 三张关卡卡，各自顶着一条主题色的线。

## Tokens

- **背景 / 文字 / 强调 / 弱化**：`#141519` / `#ECE9E2` / 关卡色 `#D9A441`（gold）、`#3CA98B`（teal）、`#F04A12`（signal）/ `#9C978B`；表面 `#1C1E24`；细线 `#2C2E36`。
- **字体（2 family + CJK fallback）**：正文系统无衬线；关卡编号与标签用系统等宽（mono）。
- **圆角 / 间距**：卡片圆角 16px；间距 8px 基数；桌面最大宽度 1080px；手机左右留白 20px（≤380 时 16px）。
- **390px 字号**：h1 `clamp(2.75rem,11vw,5rem)` ≈ 44–50px / h2 `clamp(2rem,8vw,3.5rem)` = 32px / body `clamp(1.125rem,4.8vw,1.5rem)` ≈ 18.7px / 辅助文字 16px。

## 动效清单

| 位置 | 触发 | 效果 | 时长/缓动 | 目的 | reduced-motion |
|---|---|---|---|---|---|
| 首屏 | 页面载入 | 眉标 → 标题 → 简介 → 关卡卡，分层淡入上移 | 700ms，`cubic-bezier(.22,1,.36,1)`，阶梯 delay | 「进到展厅」的入场 | 全部立即显示 |
| 关卡卡 | 精细指针悬停 | 上移 3px + 主题色描边 + 箭头右移 4px | 200ms | 可点击的暗示 | 不依赖 hover |
| 关卡卡 | 按下 | 下沉 1px | 短促 | 触感反馈 | 保留颜色变化 |
| 页间转场 | 点击关卡 → 主题页 | 跨文档扫描式 `clip-path` 揭示（View Transitions） | 280–460ms | 「进入一个世界」 | 直接切换 |

**关 HUD 说明**：入口页只有 3 张卡片、无长滚动，不实现进度条式章节 HUD；用「LEVEL 01/02/03」关卡编号 + 页头「3 个主题」计数承担节奏感。**主转场语法**：仅一种（扫描式 `clip-path` 揭示），没有第二种转场。

## 页头页脚

- 与主题页同一套标准版，结构与尺寸见本文件末「全站页头 / 页脚规范」；首页不加载 `assets/deck.css`（保持单文件内联），样式照抄标准段并映射首页 token（`--rule-strong` / `--font-serif` / `--head-h` / `--foot-h`，强调色用 `--lvl-signal`）。
- 页头：星标 + 引玉 ideahunt ｜ `www.ideahunt.top ↗` ｜ `life100.ideahunt.top ↗` ｜ 分享给朋友；sticky 吸顶，底边 2px 进度线按整页滚动比例推进；≤48rem 域名折叠为 `www` / `life100`，≤30rem 收起分隔线与分享文字，≤22.5rem 只留品牌 + 32×32 分享钮。
- 页脚：固定贴底三栏，左「引玉 ideahunt / 一个主题，一个世界」｜中「18 个主题 · 更多在路上」｜右「© 2026 引玉 ideahunt / 版权保留」；首页没有翻页，中栏用统计文案替代刻度控件；≤48rem 只留中栏。
- 遮挡：`body` 预留 `padding-bottom: calc(var(--foot-h) + safe-area)`，滚到底时最后一张卡片在页脚上方。
- 链接：页头 3 个（品牌、www、life100）+ 分享按钮；页脚无外链。

## QA

- **320 / 390 / 768 / 1440 截图**：已用 Chromium 159（Playwright，`/tmp/root-*.png`）在 320×720、390×844、768×1024、1440×900 四档截全页。三张卡片在 320/390 单列、768 两列（第三张换行）、1440 三列；四档 `scrollWidth == innerWidth`，无横向溢出。
- **实测**：页头 62/52/46/40、页脚 68/58/54/50（四档）；品牌左缘与卡片左缘同线（1440 200px / 390 20px / 320 16px），动作组右缘与正文右缘同线；进度线滚动从 0 到 100%；页脚中栏显示「18 个主题 · 更多在路上」；三张卡片标题 21.45px；首屏统计「3 个主题 · 已上线 / 3 个世界 · 独立成篇」；第三张卡无溢出，320px 下长标题 2 行。
- **JS 关闭**：`html.no-js` 下所有 `[data-enter]` opacity 1；三张卡片、页头页脚与主站链接均可见；3 个关卡入口无空白。
- **reduced-motion**：入场动画关闭，卡片与统计直接显示；View Transition 关闭。
- **键盘 / 对比度**：第一个 Tab 命中「跳到正文」跳过链接，焦点环 2px；所有关卡卡与主站链接可 Tab 到达，无 <48px 命中区；主站链接对比度 14.82:1。
- **已知取舍**：入口页 favicon 用内联 SVG，不引入根级 `assets/`；无人物照片、无伪造素材；第三张卡片在 768px 单占一行，属两列布局的自然结果，1440px 才成三列。

## 全站页头 / 页脚规范（2026-12 起）

基准实现：`meaning/index.html`。样式真源在共享的 `assets/deck.css` 末尾（`.deck-bar--std` / `.deck-nav--std` 段）：所有主题页（18 个既有页 + 以后新页）只替换结构、加 `--std` 标记，颜色一律走主题 token，不在各页 `page.css` 里重复写尺寸。

### 页头 `deck-bar`

```html
<header class="deck-bar deck-bar--std">
  <div class="deck-bar__inner">
    <a class="brand" href="https://www.ideahunt.top/" aria-label="返回引玉 ideahunt 主站">
      <span class="brand__mark" aria-hidden="true">
        <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 2.5v19M2.5 12h19"/><path d="M12 6.6l1.5 3.9 3.9 1.5-3.9 1.5L12 17.4l-1.5-3.9L6.6 12l3.9-1.5z"/></svg>
      </span>
      <span class="brand__wordmark"><span class="brand__name">引玉 ideahunt</span></span>
    </a>
    <div class="deck-bar__actions">
      <span class="deck-bar__sep" aria-hidden="true">｜</span>
      <a class="deck-bar__link" href="https://www.ideahunt.top/" aria-label="打开 www.ideahunt.top"><span>www<span class="deck-bar__link-domain">.ideahunt.top</span></span><span aria-hidden="true">↗</span></a>
      <span class="deck-bar__sep" aria-hidden="true">｜</span>
      <a class="deck-bar__link" href="https://life100.ideahunt.top/" aria-label="打开 life100.ideahunt.top"><span>life100<span class="deck-bar__link-domain">.ideahunt.top</span></span><span aria-hidden="true">↗</span></a>
      <span class="deck-bar__sep" aria-hidden="true">｜</span>
      <button class="deck-bar__share" type="button" data-share aria-label="分享给朋友">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V4m0 0L8 8m4-4 4 4"/><path d="M5 11v8a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-8"/></svg>
        <span class="deck-bar__share-text">分享给朋友</span>
      </button>
    </div>
  </div>
  <div class="deck-bar__progress" aria-hidden="true"><i data-deck-bar></i></div>
</header>
```

- **结构**：`星形罗盘标志 + 宋体「引玉 ideahunt」` ｜ 分隔线 ｜ `www.ideahunt.top ↗` ｜ 分隔线 ｜ `life100.ideahunt.top ↗` ｜ 分隔线 ｜ `分享给朋友`。右侧动作组整体靠右（`margin-left:auto`）。
- **尺寸**：页头高 62px（`≤48rem` 52px、`≤30rem` 46px、`≤22.5rem` 40px）；标志 26×26（描边星形，线宽 1.15）；字标高 1.02rem / 700 / `letter-spacing .08em`；动作组 `gap:6px`；链接与分享按钮统一 `height:32px; padding:0 .75em; border:1px solid var(--rule-strong); border-radius:4px;`（方形，禁止圆形/胶囊）；分享图标 14px。
- **字体与色**：品牌用 `--font-serif` + `--ink`；按钮文字用 `--font-mono` / `.74rem` / `letter-spacing .04em` / `--jade-ink`（无第二色时依次退 `--accent-2`、`--accent`）；分隔符 `｜` 用 `--font-mono` / `.82rem` / `--rule-strong`；页头底色为 `color-mix(in srgb, var(--bg-deep, var(--deck-bg)) 92%, transparent)` + 背景模糊，压在各页原 `.deck-bar` 覆盖值之上。
- **交互**：hover / focus 统一为 `border-color:var(--accent)` + `color:var(--ink)` + `background:rgba(<accent>,.08)`；分享按钮沿用 `[data-share]`，由 `assets/deck.js` 接管（优先 `navigator.share`，否则复制链接）。
- **禁止**：章节名 / 页码（`data-deck-total`）/ 文档码 / `SECTION · SHEET` 元数据 / `一个主题，一个世界` 副标（副标只放页脚）。进度条为 2px 主题色渐变线，贴在页头底边。
- **响应式**：`≤48rem` 隐藏 `.deck-bar__link-domain`（链接只显示 `www` / `life100`）；`≤30rem` 隐藏分隔符、动作组 `gap:4px`、隐藏 `.deck-bar__share-text`，分享按钮变 34×34 图标方钮；`≤22.5rem` 隐藏两个域名链接，只留品牌 + 32×32 分享钮。
- **对齐**：`.deck-bar__inner` 宽度 `max-width: calc(<正文上限> + 2×clamp(16px,4vw,56px))`，品牌左边缘与正文左边缘同一条竖线，即 `(100vw − 正文上限)/2`（1440 下 meaning 168px；正文上限更宽的旧页为 140–160px）。
- **旧页兼容**：各页 `page.css` 里旧的 `.deck-bar` / `.brand__mark` / `.brand__name` 覆盖不必删除——`.deck-bar--std` 系列选择器特异性更高，会自动压过它们；只要求结构与 `--std` 标记正确。

### 页脚 `deck-nav`

```html
<nav class="deck-nav deck-nav--std" aria-label="翻页导航">
  <p class="deck-nav__brand"><span>引玉 ideahunt</span><b>一个主题，一个世界</b></p>
  <div class="deck-nav__controls">
    <button class="deck-nav__btn" type="button" data-deck-prev aria-label="上一页"><span aria-hidden="true">←</span></button>
    <div class="deck-nav__ticks" data-deck-ticks role="group" aria-label="页面进度"></div>
    <button class="deck-nav__btn" type="button" data-deck-next aria-label="下一页"><span aria-hidden="true">→</span></button>
  </div>
  <p class="deck-nav__meta"><span>© <i data-year>2026</i> 引玉 ideahunt</span><b>版权保留</b></p>
</nav>
```

- **结构**：左「引玉 ideahunt / 一个主题，一个世界」｜ 中间 `← · 刻度 · →` ｜ 右「© 2026 引玉 ideahunt / 版权保留」。
- **尺寸**：高 68px（`≤48rem` 58px、`≤30rem` 54px、`≤22.5rem` 50px）；全宽贴底，`padding-inline: max(clamp(16px,4vw,56px), (100vw − 正文上限)/2)`，与正文对齐；翻页钮 38×38 圆形描边，刻度条由 `deck.js` 按 `[data-slide]` 数量生成；底色 `color-mix(in srgb, var(--bg-deep, var(--deck-bg)) 94%, transparent)` + 背景模糊。
- **排版**：左/右两列为两行小字（上 `.7rem` 等宽大字距 / 下 `.78rem` 品牌名，右侧第二行 `.7rem` 等宽 `--muted`）；`.deck-nav__meta span` 用 `--accent`，其余用 `--muted`；`≥48.01rem` 时中间控件绝对居中（`left:50%; translateX(-50%)`）。
- **响应式**：`≤48rem` 隐藏左右两列，只留居中控件。

### 迁移清单（旧页 / 新页通用）

1. 页头替换为上面的结构，容器加 `deck-bar--std`：删掉旧版的 `deck-bar__rule`、`deck-bar__ideas`、章节名、页码、语言切换等一切多余节点。
2. 页脚替换为三栏结构，容器加 `deck-nav--std`：删掉旧版单行 meta 与自定义居中 hack。
3. 无需在各页 `page.css` 重复尺寸与断点；颜色只引用本主题 token（`--rule-strong` / `--accent` / `--ink` / `--muted`），不写死色值。若某主题旧规则特异性过高压过标准段，才在该页补一条同 `--std` 作用域的修正。
4. 验收：四档视口（1440×900 / 768×1024 / 390×844 / 320×700）零横向 / 零纵向溢出、console 0；浅色主题同样检查按钮描边可见度。