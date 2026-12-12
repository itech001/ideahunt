# 写作 · DESIGN.md

主题页 `writing/`，LEVEL 13。四件交付物：`index.html`、`assets/css/page.css`、`assets/favicon.svg`、本文件。共享的 `../assets/deck.css` 与 `../assets/deck.js` 只读引用，未改动。

## 设计论点

把页面当成一叠**稿纸**，不是一组卡片。

- 纸白底 `#FBFBF8`，每屏铺 32px 横向细线，像稿纸；封面用 27px 节奏加红色左边线。
- 墨色正文 + 宋体标题，衬线正文；等宽体只做编号、标签、坐标，像稿纸边上的铅笔字。
- 编辑红 `#9B1B30` 只做三件事：章节编号、页边批注、改稿标记。铅笔蓝 `#1F4E79` 只做结构线（金字塔汇线、读者路径、网状→线性）。
- 直角与 2px 小圆角，细线分隔，无阴影、无圆角卡片堆叠。
- 排版本身就是内容：金字塔画成三层递减宽度 + 汇线；读者路径画成四站路线；改稿用删除线 + 插入标记；备忘录是一页带红色页边线的横线纸。

## Token

| 变量 | 值 | 用途 | 对比度（纸白底） |
| --- | --- | --- | --- |
| `--bg` | `#FBFBF8` | 纸白 | — |
| `--ink` | `#1A1A1A` | 标题、强调 | 16.4:1 |
| `--text` | `#2E2E2C` | 正文 | 12.4:1 |
| `--muted` | `#585850` | 次要文字、注释 | 6.9:1 |
| `--accent` | `#9B1B30` | 编辑红：编号 / 批注 / 改稿 | 7.8:1 |
| `--accent-2` | `#1F4E79` | 铅笔蓝：结构线、标签 | 8.3:1 |
| `--accent-soft` | `#F2E2E4` | 红色底纹（插入标记） | — |
| `--line` | `rgba(26,26,26,.14)` | 细分隔线 | — |
| `--line-strong` | `rgba(26,26,26,.34)` | 强调线、稿纸边 | — |

字体：`--font-serif`（Songti SC / Noto Serif SC / Source Han Serif SC / SimSun，serif）用于标题与正文；`--font-mono`（SFMono / JetBrains Mono / ui-monospace）用于编号、标签、坐标。

字号 clamp：`--fs-h1 clamp(2.3rem,7vw,4.5rem)`、`--fs-h2 clamp(1.5rem,3.6vw,2.45rem)`、`--fs-h3 clamp(1.02rem,1.9vw,1.3rem)`、`--fs-lead clamp(.96rem,1.5vw,1.12rem)`、`--fs-body clamp(.94rem,1.2vw,1.06rem)`、`--fs-small clamp(.8rem,1vw,.9rem)`。1440 实测正文 ≈17px、小字 ≥14.4px；全站固定小字不低于 12px。

## 14 屏

| # | id | data-chapter | 标题 |
| --- | --- | --- | --- |
| 01 | `top` | 序幕 | 写作：写不清，通常是没想清 |
| 02 | `what` | 定义 | 写作，是把一团网压成一条能被接手的线 |
| 03 | `myths` | 三个误解 | 三个关于写作的误会，让你一直在等灵感 |
| 04 | `model-1` | 模型 · 金字塔 | 结论先放最上面，其余都往下挂 |
| 05 | `model-2` | 模型 · 读者路径 | 先走一遍读者的路，再动笔 |
| 06 | `tools` | 工具 | 三件工具，当场把文档改清 |
| 07 | `cost` | 代价 | 写不清的成本，会转给每一个读者 |
| 08 | `check` | 自检 | 五句话，验一验稿子能不能被接手 |
| 09 | `practice-1` | 练习 1—3 | 先练三件每天都能做的事 |
| 10 | `practice-2` | 练习 4—6 | 再练三件把读者拉进来的事 |
| 11 | `plan` | 四周计划 | 四周，让写作变成一套可重复的动作 |
| 12 | `boundaries` | 边界 | 清楚，不等于好看 |
| 13 | `chapters` | 索引 | 从任意一站重新进入 |
| 14 | `sources` | 资料 | 每一处都回到原文 |

外壳照抄 `leadership/index.html`：`deck-bar`、`main.deck`、`nav.deck-nav`、内联 no-js 脚本、完整 meta。`data-deck-total=14`，`slides=14`。

## 独有组件

1. **页边批注栏** `.rail` + `.margin-note`：宽屏（≥72rem）变成正文右侧 10.5rem 的第二列，红色竖线 + 等宽「批·01」；窄屏落到正文下方，保留同一条竖线。落位：`what`、`model-1`、`cost`、`check`、`plan`。
2. **before / after 改稿** `.revise`：工具 02 内，`<s>关于近期项目推进的一些思考</s>` → `<ins>项目延期两周，建议砍掉第三个功能</ins>`，`ins::before` 画「∧」插入标记，红底浅色。
3. **一页备忘录模板** `.memo`：白纸、红页边线、横线、直角；固定三块——结论 / 三条理由（①②③）/ 下一步。工具页右栏。

其余结构：`.netline`（内联 SVG 网状→线性）、`.pyr`（三层递减 + 汇线）、`.path`（四站路线，桌面四列连线 / 移动纵轴）、`.ledger`（代价账本）、`.quiz`（五问 + 25 格量表 + 三段分档）、`.drill`（六练习：动作 / 频率 / 完成标志）、`.plan`（四周 × 三条）。

## 断点

- `≥72rem`：页边批注成为右列；封面两栏（正文 + 关键章节）。
- `≥60rem`：读者路径四列连线、练习三列、四周计划四列、资料两栏。
- `≥48rem`：三个误解三列、工具两栏（左工具 / 右备忘录）、索引两栏、边界两列（说法 / 解释）。
- `≤30rem`：紧凑模式。章节 lead 收紧；批注落在正文下；工具与备忘录改成「标签 + 正文」的行内流；路径收紧行高；隐藏章节脚注（`#boundaries` 的免责声明除外）。
- `≤22.5rem`：更紧一档。章节头收窄、四周计划变 2×2、自检三段分档压行、备忘领头与资料注脚隐藏，小字统一 ≥12px。

## 无 JS / 动效

- 内联脚本只做 `no-js → js` 切换；`html.js` 下 `.slide__inner > *` 有 80–350ms 入场，`prefers-reduced-motion: reduce` 时取消位移与延迟（共享 `deck.js` + page.css 兜底）。
- 无 JS 时 14 屏按普通文档流全部可见、可滚动，深链锚点仍能定位。
- 无 emoji、无外部图片、无网络字体、无循环动画。

## 实测（2026-12-11）

`python3 /tmp/qa_topics.py writing`

```
1440x900: max_v=0 max_h=0 doc_hx=0 sc_hx=18720 slides=14 total=14 console=0
768x1024: max_v=0 max_h=0 doc_hx=0 sc_hx=9984 slides=14 total=14 console=0
390x844:  max_v=0 max_h=0 doc_hx=0 sc_hx=5070 slides=14 total=14 console=0
320x700:  max_v=39 max_h=0 doc_hx=0 sc_hx=4160 slides=14 total=14 console=0
          overflow: model-2:8/0, tools:39/0, cost:35/0, check:37/0
```

`python3 /tmp/qa_extra.py writing`

```
deep link #model-2 -> {'now': '05', 'chapter': '模型 · 读者路径', 'active': 4}
links -> {'ideas': 3, 'www': 2, 'canonical': 'https://www.ideahunt.top/writing/'}
reduced-motion next -> {'now': '02', 'active': 1}
no-js -> {'slides': 14, 'scW': 5460, 'scC': 390, 'lastText': 635, 'lastVisible': '1'}
```

320 档按 `qa_topics` 的口径，纵向溢出 ≤40px 的四屏如上；其余屏 0。四档横向溢出均为 0。

## 内容边界

- 不编造百分比、研究名、样本量；代价页的「20 分钟 / 5 分钟」明确标注为示例算法。
- 资料 10 条均为真实出版物 / 公开文件；引言标明出处。
- 本页是写作科普，不构成职业、法律或出版建议；涉及合同、合规、对外发布的文本，按组织流程与专业意见处理。
