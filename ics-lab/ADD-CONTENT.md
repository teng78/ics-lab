# ADD-CONTENT.md · 怎么往站点里加内容

站点是「数据 / 界面分离 + 自动发现」：加内容只需要新增数据文件，不需要改路由、索引或界面代码。

## 1. 加一个学习单元

单元由**原始教材目录 + 发布配置**决定，不由内容文件决定。

1. 确认目标小节在 `src/content/manifest/textbook-toc.json` 里（没有就先补目录）。
2. 确认它在 `src/content/manifest/publish-config.json` 的发布范围内：
   - 当前发布第 1–12 章的全部教材单元，含自身或所属节带星号的单元。目录、学习入口和进度共用一份全书清单。
   - 在独立配置中可用 `excludeStarredAncestorsAndSelf` 排除星标，或用 `excludeSubtrees` 指定子树。
   - 需要额外开放时用 `includeOverrides`（写祖先或自身的教材节号，后代自动跟随）；
   - 需要下线时用 `disabled`（节点及其后代一起移除）。
3. 生成骨架：

   ```bash
   npm run scaffold:unit -- 3.2.4 --kind x86-stepper
   ```

   骨架的 `contentVersion` 是 `0`，覆盖闸门会把它判成问题，填完改成 `1` 才能过闸门。
4. 填 `src/content/units/<unitId>.ts`，顺序铁律见下。
5. 跑 `npm run validate`。

`unitId` 由原书编号决定（`3.2.3` → `u-3-2-3`），改标题或重排目录都不会变；已发布的 `unitId` 不要改，否则会打断学习记录与真题回链。

### 新增讲义与实验

- 全书版的新增单元采用 `src/content/lesson.ts` 的 `defineLesson`。参照 `u-7-5-2.ts` 将定义、教材页、易错点、速记和变式一起维护。已有定义编号用于站内锚点，新增定义放到末尾。例子、条件和答案需亲自核算，勿将原创练习当作教材或试卷原题。
- 在 `src/core/algorithms/workbench/chN.ts` 按节号登记模型，写明假设、输入范围、推导、结果和下一次建议调整的条件。图示通过 `Result.diagram` 接收同一批中间量。附带对照表、步骤及依据，保证不用看颜色也能判断状态。
- 「复制演示链接」生成形如 `#/unit/u-7-5-2?view=demo&v=1,3,122,0` 的公开网址。数值顺序由模型的 `inputs` 决定，调整时保留已分享链接的语义。`restoreValues` 按控件个数、范围、步长和选项数整组检查，非法值回到初始条件。链接不含本地笔记、对照记录或历史。
- 全书实验检查见 `tests/workbench-*.test.ts` 和 `tests/e2e/full-book.spec.ts`。新增单元后检查原发布范围兼容性，重跑 `npm run docs:report`。

### 每节必须有的东西（覆盖闸门逐条查）

1. 第一个 block 是 `callout`，`tone: 'tip'`，标题含「考点速览」，`items` ≥ 3 条（判据 + 易错点）。
2. `opening` 是**具体问题**，不能是「本节介绍……」「本节将……」。
3. ≥ 1 个 `definition`。
4. 教材确有定理 / 算法的，写 `theorem` / `algorithm`（闸门不强制，但教材有的必须写）。
5. ≥ 1 个 `lab`，`kind` 必须在 `src/labs/algoRegistry.ts` 注册，`params` 合法。
6. ≥ 1 个 `example`（完整例题，带 `steps`）。
7. ≥ 3 道 `exercise`：`source.tag` 必须是 `original`，每道都要 `hints` ≥ 1、`solution` ≥ 1，至少一道 `level` ≥ 2；能重放实验的写 `replay: { labId, step, init? }`。
8. ≥ 3 张 `cards`。
9. 讲义里的 `examFocus.refs` 用真题 id（`<paperId>-Q<n>` 或 `<paperId>-Q<n>-<k>`），必须能在试卷数据里找到。

来源标注：`textbook`（原书内容，附 `page`）/ `supplement`（原书没给、本站补上）/ `original`（原创练习与卡片）/ `exam`（试卷）。

可用的 block kind：`p` / `list` / `heading` / `formula` / `code`（可带 `note`）/ `table` / `figure`（独立成块的重绘图）/ `callout` / `definition` / `theorem` / `algorithm` / `example` / `errata` / `examFocus` / `lab` / `exercise` / `cards` / `cheatsheet`。图也可以挂在 `definition` / `theorem` / `example` 的 `figure` 字段上。

### 章节提要、单元讲解和互动速记

整章导读和跨章路径统一维护。拆分到独立文件的旧单元按下列路径维护，使用 `defineLesson` 的单元直接提供 `guide` 和 `points`。补充例子写明前提，题表和教学假设分开标注。

1. `src/content/guides/overview.ts` 以章为单位，写出一个统领问题、概述和一句话速记。每节在 `stops` 中选一个已发布的单元作为入口，按教材目录排序。
2. `src/content/guides/chN.ts` 按教材编号提供 `UnitGuide`。用一个场景解释难点，再给出条件和推理、变式和答案，最后用 `near` 和 `far` 各连接一个同章单元与另一个章节的单元。链接旁要写明为什么接着看它。
3. `src/content/guides/concepts/chN.ts` 按教材编号和原讲义的定义 ID 排列。每条概念提供简称、解释、具体问题和答案。若由同一条定义拆出多个补充问题，新增 ID 并用 `sourceId` 指回原定义。搜索和正文会共用这份内容。
4. 原有实验由 `LabHost` 加载。在 `src/components/visuals/` 可补充专门的交互图解，把名称和组件注册到 `index.ts` 的单元映射。`visualsFor` 可按定义指定打开哪一幅图，章节快捷入口自动去重。站内的「单独打开」链接记录单元、概念和面板，临时输入不会写入网址。
5. `src/content/guides/trails.ts` 的每步指向一个已有单元，写明操作、结果、原因和引出下一步的问题。当前示例可从 `#/graph?path=read&step=4` 进入。

`npm run validate` 会执行 `tests/guides.test.ts` 并生成 `dist/ics-guide.html`。单独重建离线版用 `npm run build:guide`。离线版内嵌提要、速记、定义、实验及图解，互动附录也可离线使用。完整讲义和独立例题通过联网链接打开。浏览器回归位于 `tests/e2e/guides.spec.ts` 和 `tests/e2e/visuals.spec.ts`。

## 2. 加一套往年卷

1. 新建 `src/content/papers/data/<paperId>.ts`，默认导出 `Paper`。
2. `paperId` 与文件名一致；`questionId = <paperId>-Q<n>`（1 基），`subId = <questionId>-<k>`。
3. 每道题要有 `summary` 与 `unitLinks`；每个小问要有 `analysis`（≥ 1 步）、`answer.value` + `answer.status`、`points`（`unitId` 必须在发布清单里）。
4. 题面缺失写 `missing`，并在 `gaps` 里写对应条目（闸门会校验两者对应）。
5. `dataStatus` 不是 `complete` 时，`limitations` 不能为空；`totalScore` 无法核实写 `null`。
6. 试卷数量要和 `publish-config.json` 里 `pastPapers.expectedPaperCount` 一致，否则覆盖闸门报错。

试卷文件自动发现，不需要登记。

### 为已收录的试卷添加逐题精讲

把可公开的 Markdown 成稿放在 `public/papers/`，在对应的试卷数据里填写 `guide`。参考 [2018 级 A 卷](src/content/papers/data/pp-2018ji.ts) 和[精讲原文](public/papers/pp-2018ji-guide.md)。`title` 要与一级标题相同，`file` 填站内相对路径，`filename` 保留下载文件名。`aliases` 可补充检索词。

在二级或三级标题前写 `<a id="q4"></a>`，与标题之间留一行空白。`anchors` 把原题的 `questionId` 或 `subId` 映射到 `q4` 等锚点。多个锚点共用同一标题时，把对应原题的锚点放在最前。正文内部使用 `[第四题](#q4)`，分享链接可用 `#/papers/pp-2018ji/guide?at=q4`。运行 `npm test -- tests/paper-guide.test.ts` 和 `npm run e2e -- paper-guide.spec.ts` 检查题号、原题跳转和下载文件。

小问可直接指向图表或某个答题步骤。将 `subId` 加入 `anchors`，再用 `anchorLabels` 为该锚点设置具体的链接文字。例如 [2015 级 A 卷](src/content/papers/data/pp-2015ji.ts)用 `bonus` 把第九题第 3 问连到「页表加分步骤」。同一锚点只对应一个题号，以便精讲页准确跳回原题。

锚点也可以紧接代码块或表格。在 [2013 级 A 卷](src/content/papers/data/pp-2013ji.ts)中，`stack` 和 `symtab` 分别放在栈帧图和符号表前，阅读器用 `anchorLabels` 中的文字生成小标题和「查看原题」链接。[原文](public/papers/pp-2013ji-guide.md)首表用 `<span style="white-space:nowrap">` 包住短表头时，阅读器只取纯文字并给该列应用不换行样式。不要在 Markdown 中嵌入脚本或依赖 HTML 渲染。

如果同一小问还有单独的图表或推导，可在 `additionalOrigins` 中把补充锚点映射到题号。比如 [2014 级 A 卷](src/content/papers/data/pp-2014ji.ts)的 `stack` 栈帧图可以返回 `pp-2014ji-Q2-3`，从原卷点击该小问仍会打开 `anchors` 中指定的 `q23`。

[2017 级详解](public/papers/pp-2017ji-guide.md)保留了下载原稿。小问没有独立锚点时，可在 [试卷数据](src/content/papers/data/pp-2017ji.ts) 的 `blockAnchors` 中用唯一的 Markdown 块开头匹配该步骤。已有的显式锚点优先。若步骤从段落或代码块开始，用 `anchorLabels` 补充小标题。修改原文时运行题号映射测试，检查每个锚点只出现一次。

## 3. 加一章章末复习

新建 `src/content/reviews/data/ch<N>.ts`，默认导出 `ChapterReview`，必须包含一个 `cheatsheet` block。自动发现。

## 4. 加一个实验 kind

1. 真实实现在 `src/core/algorithms/**`（纯 TS，无 React / DOM），数值结论先在 `materials/scratch/` 用临时脚本验算，再写进 `tests/`。
2. 组件 `src/labs/<Name>Lab.tsx`，签名 `({ spec, replay }: LabProps)`；从 `spec.params` 读参数，**参数不合法要显示可理解的中文错误，不要静默兜底**；支持 `replay.init` / `replay.step`。
3. 在 `src/labs/algoRegistry.ts` 注册 `kind → 组件`（只有主会话改这个文件）。
4. 未注册的 kind 会渲染「尚未实现」，并被覆盖闸门、布局扫描和线上冒烟抓到——不要靠它兜底。
5. 契约（kind → params → 验收数据）记在 `materials/notes/LAB-CONTRACTS.md`。

### 独立互动例题

1. 在 `public/examples/` 放一个可离线打开的 HTML 和对应的小尺寸封面。页内的代码、图片和样式随 HTML 一同下载。在线页面用 `../#/examples` 返回列表，本地文件隐藏返回链接。
2. 在 `src/content/examples.ts` 的 `featuredExamples` 里按展示顺序登记。填写章节和题号、检索词、封面说明 `coverAlt`、下载文件名、分步入口和相关讲义。分步入口可用 `aliases` 登记直达术语，如 `段选择符`。课程导航、章节概览和全站搜索共用这份列表。
3. 取自正文的例题填写 `textbook.unitId` 和 `textbook.label`，把 `exercise` 留为 `null`。`sections` 提供卡片上的四个主要入口，`shortcuts` 可补充练习或实验。在 `src/components/ConceptDemo.tsx` 的 `relatedExamples` 中按单元编号或例题块 ID 关联演示。
4. 沿用课程站的公开范围，按数据重绘教材图表，保持来源标注。独立例题不计入教材单元进度和往年卷。运行 `npm test` 和 `npm run e2e -- examples.spec.ts segment-pass.spec.ts stack-frame.spec.ts float-bits.spec.ts`，并从列表下载测试离线交互。

### 速查表

- 入口在侧栏的「例题精选」下方。`public/sheets/` 仅收录指定公开的单页复习表，教材和试卷原件仍保留在本机。
- `src/content/sheets.ts` 登记标题、下载文件名、纸张规格和索引词。更新 PDF 后，在本目录使用安装了 PyMuPDF 的 Python 运行 `python scripts/prepare-sheets.py`。如果新增一份文件，先将对应文件名去掉扩展名后加入脚本的 `PAGES`。
- 脚本只生成 SVG 预览和 `src/content/sheet-pages.json` 文字坐标。C 类型表按上半页预览，下载保留整张 A4。日常前端构建无需 Python。
- 使用 `tests/sheets.test.ts` 和 `tests/e2e/sheets.spec.ts` 检查资源、搜索和下载。发布后用 `#/sheets` 和 `#/sheets/assembly?q=movl` 检查两种入口。

### 教材附录

附录 A 和 B 在 `src/content/appendices.ts` 中登记。命令生成和调试步骤由 `src/core/algorithms/appendix.ts` 计算，演示在浏览器内完成。更新时同步检查主站、离线版、命令搜索和 `tests/appendix.test.ts`。附录与三份 PDF 都不计入单元进度。

## 5. 校验命令

| 命令 | 抓什么 |
| --- | --- |
| `npm run typecheck` | 类型错误（含 `scripts/`、`tests/`、`playwright.config.ts`） |
| `npm run test` | 算法层与发布清单单测 |
| `npm run gate:katex` | 公式渲染失败 |
| `npm run gate:coverage` | 逐节结构、实验 kind 注册、坏引用、试卷完整性、章末复习 |
| `npm run gate:errata` | 校勘条目状态与必填项 |
| `npm run build` | 构建产物 |
| `npm run gate:layout` | 三档视口的横向溢出、挤压单元格、控制台报错（需先起预览） |
| `npm run e2e` | 浏览器回归（样板单元、学习记录、备份恢复） |
| `npm run gate:live` | 线上冒烟 + 资源指纹核对 |

`npm run validate` = 类型检查 + 单测 + 公式 + 覆盖 + 校勘 + 构建。

## 6. 常见坑

- TS 单引号字符串里的 LaTeX：`\{` 会被吞掉反斜杠，要写 `\\{`；撇号写 `\'`。
- **AT&T 立即数与行内公式冲突**：`movl $20, %eax` 这类写法里，一句话出现两个 `$` 就会被切分成一段行内公式，中间文字因 LaTeX 的 `%` 注释在页面上消失。切分规则在 `src/core/math/segments.ts`（候选含中文、未转义 `%`、反引号或结尾空白时按字面文本处理），但写内容时仍要保证**每个字符串最多一个 `$`**。`code.lines` / `pseudocode` / `python` / `caption` / `label` / `alt` 不经过 RichText，里面的 `$` 不受影响。
- JS 位运算：`a & mask(32)` 得到有符号 int32，必须 `>>> 0`；超过 32 位用 BigInt。
- 只改 hash 的 `page.goto` 不会整页重载；核验新构建要 `page.reload()` 或带查询参数。
- 并行跑构建 / 冒烟 / 多个浏览器会话会让 e2e 偶发失败，判定偶发要单独重跑。
- 教材 PDF、页图、转写笔记只放 `materials/`（已 gitignore），永不上传、不送外部 OCR / 网盘 / 在线工具。
