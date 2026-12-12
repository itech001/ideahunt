# 韧性 · LEVEL 17 · 设计说明

## 1. 设计论点

这一页不是「心灵鸡汤式安抚」，而是一张**工程检验台报告**：把韧性当成一个可以被测量、被补充、被重新设计的系统。

- **世界**：钢灰色图纸。细网格当坐标纸，1px 工程线当分区，2px 直角当仪器面板；橙色只用于「危险 / 判断」，青色只用于「结构 / 恢复资源」。
- **核心张力**：压力本身不是问题，缺乏恢复才是。所有版式都服务于把「负荷」和「恢复」摆到同一张桌面上对照。
- **三条视觉纪律**：
  1. 只用三件东西撑画面——细网格（双层 24px / 120px）、1px 工程线、5px 橙色斜纹细条；斜纹绝不铺底，只做安全标识式装饰。
  2. 直角与 2px 小圆角，按钮与卡片一律无阴影、无玻璃、无渐变。
  3. 编号是仪表刻度：两位数字 + 等宽字体 + 虚线刻度，替代装饰性图标。
- **反模式**（明确不做）：暖奶油 + 陶土衬线、暗底荧光、霓虹、玻璃拟态、渐变滥用、emoji、外部图片、网络字体、循环动画。

## 2. Token

| Token | 值 | 用途 |
|---|---|---|
| `--bg` | `#ECEEEF` | 页面底色（钢灰） |
| `--bg-deep` | `#E2E5E7` | 深层分区 / 网格底 |
| `--surface` | `#F4F5F5` | 卡片底 |
| `--surface-2` | `#E6E9EA` | 表头、次级块 |
| `--ink` | `#20262B` | 标题、边框强调、深色按钮 |
| `--text` | `#2A3137` | 正文 |
| `--muted` | `#57626A` | 辅助说明（对底色 5.4:1） |
| `--accent` | `#C2410C` | 安全橙：标记、危险区、斜纹 |
| `--accent-ink` | `#A33509` | 小字橙（对底色 5.8:1，替代 #C2410C 的 4.44:1） |
| `--accent-soft` | `#E8C9B8` | 橙色淡线，不做正文色 |
| `--teal` | `#0E7490` | 结构 / 恢复资源（对底色 4.6:1） |
| `--teal-ink` | `#0B6379` | 小字青（5.9:1） |
| `--rule` / `--rule-strong` | `rgba(32,38,43,.16/.38)` | 1px 分区线 |
| `--hatch` | `rgba(194,65,12,.5)` | 斜纹细条 |

字体：系统中文无衬线（PingFang / Noto Sans SC / 雅黑）+ 等宽（SFMono / Menlo）。不加载任何网络字体。

字号阶梯（1440 实测）：`--fs-body` 16.6px、`--fs-small` 13.2px、`--fs-label` 12.2px、`--fs-h3` 16.6px、`--fs-h2` 33.8px、`--fs-h1` 53.6px。**任何可见文字不小于 12px，含伪元素编号。**

## 3. 14 屏清单与组件

| # | id | data-chapter | 标题 / 内容 | 主要组件 |
|---|---|---|---|---|
| 01 | `top` | 序幕 | 韧性：不是硬扛，是恢复得更快 | `cover` 双栏（manifest 图纸栏 + main + toc）、`hero__quote`（APA 定义）、两枚按钮 |
| 02 | `what` | 定义 | 韧性不是不受伤，而是回到功能线并换掉旧办法 | `define` 铭牌、`trace` 功能轨迹 SVG（viewBox 760×170）、`contrast` 两栏 |
| 03 | `myths` | 三个误解 | 三个误解，会让你把「硬扛」误当成韧性 | 三条 `myth`（误解 body + 「其实」truth），320 起改左右两栏 |
| 04 | `model-1` | 模型 A | 压力有弹性区，也有断裂点 | **应力—应变 SVG 曲线**（viewBox 760×300，弹性区 / 塑性区 / 断裂点三段 + 坐标轴 + 刻度 + 虚线 + 「示意」徽标）、`zones` 三栏 |
| 05 | `model-2` | 模型 B | 恢复不是奖励，是维持性能的输入 | **天平**（压力源 4 chips / 意义感支点 / 恢复资源 4 chips）、**负荷清单三栏**（可控 / 不可控 / 可恢复 + 每栏一个动作） |
| 06 | `tools` | 工具 | 三件工具，把恢复变成动作 | 3 × `tool`（什么时候用 / 怎么做 / 一句示例）、**恢复块 4 块**（睡眠 / 运动 / 社交 / 停机） |
| 07 | `cost` | 代价 | 缺恢复，先垮的是睡眠，最后是判断 | 3 × `cost__item`、`wear` A/B/C 磨损刻度（只讲机制，不写百分比与研究数字） |
| 08 | `check` | 自检 | 量一量你的恢复速度，而不是意志力 | `quiz` 五句 × 1—5 刻度 + 三段分档（5—10 / 11—17 / 18—25） |
| 09 | `practice-1` | 练习 1—3 | 先补恢复，再谈承受 | 3 × `drill`（动作 / 频率时长 tag / 完成标志） |
| 10 | `practice-2` | 练习 4—6 | 识别断裂点，重排手上的负荷 | 3 × `drill` |
| 11 | `plan` | 四周计划 | 用四周，把恢复排进日程 | `plan` 4 周 × 3 条（看见 / 补一块 / 换做法 / 设边界） |
| 12 | `boundaries` | 边界 | 韧性有边界，越过就是自我损耗 | 5 × `bound`（4 条「不是……而是……」+ 1 条 `bound--warn`「持续伤害要离开，而不是再扛一下」）+ 科普声明 |
| 13 | `chapters` | 索引 | 从任意一站重新进入 | 11 条 `index-row` 两栏 + 底部 CTA 去 life100.ideahunt.top |
| 14 | `sources` | 资料 | 每一处都回到原文 | 10 条真实来源（Masten 2001 / Bonanno 2004 / McEwen 稳态负荷 / Selye 1936 注明已修订 / 美国陆军 AAR 等）+ 两域名 + `data-year` |

**独有组件（真实上屏）**：功能轨迹 SVG、应力—应变曲线 SVG、负荷天平、负荷清单三栏、恢复块 2×2、磨损刻度 A/B/C、五句自检刻度。曲线图表一律标注「示意」，不伪造研究数据。

## 4. 断点与高度预算

- `≥72rem`（1152+）：封面双栏（1fr / 17rem），manifest 跨列，`margin-block:auto` 垂直居中；其余版面 69rem 上限。
- `≤60rem`：四周计划 2 列。
- `≤48rem`：所有多栏组件单列化，天平收起 beam 只留两栏 chips。
- `≤30rem`（390）：`--header-h:46`、`--nav-h:82`，`--fs-body:0.9rem`；隐藏 `hero__en`；sources 两栏 12px；各组件 padding 与行高降一档；`.slide__inner p{margin-bottom:0}` 抵消共享 `deck.css` 的 `p{margin:0 0 1em}`。
- `≤22.5rem`（320）：结构级压缩，不只是缩字号——标题 `.br-m` 关闭回到两行；工具头改 `flex-wrap`（编号 / 标题 / 标签同一行）；误解改左右两栏（truth 左侧 1px 竖线，label 与正文 inline）；代价改「编号 + 标题列 / 正文列」两行网格；计划改「3.1rem 周标签列 + 列表」单列；边界与资料单列；隐藏次要英文副标、`scale__cap`、`strain__head small`。
- `prefers-reduced-motion: reduce`：移除全部 transition；无 JS 时 14 屏仍可横向浏览（deck.js 只接管翻页与进度）。

高度预算（1440×900）：slide 上下 padding 74 / 106，可用内高约 720px；所有屏 `scrollHeight − clientHeight = 0`。320×700 可用内高约 582px，同样全部归零。

## 5. QA 实测

`python3 /tmp/qa_topics.py resilience`：

```
1440x900: max_v=0 max_h=0 doc_hx=0 sc_hx=18720 slides=14 total=14 console=0
768x1024: max_v=0 max_h=0 doc_hx=0 sc_hx=9984 slides=14 total=14 console=0
390x844:  max_v=0 max_h=0 doc_hx=0 sc_hx=5070 slides=14 total=14 console=0
320x700:  max_v=0 max_h=0 doc_hx=0 sc_hx=4160 slides=14 total=14 console=0
```

`python3 /tmp/qa_extra.py resilience`：

```
deep link #model-2 -> {'now': '05', 'chapter': '模型 B', 'active': 4}
links -> {'ideas': 3, 'www': 2, 'canonical': 'https://www.ideahunt.top/resilience/'}
reduced-motion next -> {'now': '02', 'active': 1}
no-js -> {'slides': 14, 'scW': 5460, 'scC': 390, ...}
```

结论：四档（1440×900 / 768×1024 / 390×844 / 320×700）全部纵向 0、横向 0；14 屏与 `data-deck-total=14` 一致；无 console 报错；深链、无 JS、reduced-motion、双域名均可用。
