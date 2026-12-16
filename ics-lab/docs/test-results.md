# 测试结果（2026-12-16 实测，含全站内容复核后的复测）

所有数字都来自本机实际运行，未运行的项显式写「未运行」。

## 闸门

| 闸门 | 命令 | 结果 |
| --- | --- | --- |
| 类型检查 | `npm run typecheck` | 0 报错 |
| 算法层单测 | `npm run test` | 29 个文件 · 615 项全通过 |
| 公式渲染 | `npm run gate:katex` | 754 个片段 · 渲染失败 0 |
| 内容覆盖 | `npm run gate:coverage` | 单元 125/125 · 原创练习 520 · 复习卡 558 · 互动 128 · 已注册 kind 27 · 试卷 8 套 / 72 题 / 209 小问 · 章末复习 9/9 · **问题 0 · 提示 0** |
| 勘误 | `npm run gate:errata` | 23 条（其中试卷题面缺失 19 条），全部 `unverified` · **问题 0** |
| 构建 | `npm run build` | 成功（`index` 约 994 kB / gzip 293 kB） |
| 内容 lint | `npm run lint:content` | 单元 125 · 试卷 8 · 复习 9 · **问题 0 · 提示 3**（3 条提示都是「不写考频 / 不含预测」这类否定句） |
| 布局扫描 | `npm run gate:layout` | 153 条路由 × 3 档视口（1440×900 / 1280×720 / 390×844）· **问题 0**（首跑在 390×844 的 `#/` 报过一次「没有 h1」，空载单独重跑为 0，判为冷启动偶发） |
| 端到端 | `npm run e2e` | 13/13 通过（`backup` 1 · `learning-records` 2 · `publish-scope` 3 · `unit-3-1-2` 3 · `unit-3-2-3` 4） |
| 线上冒烟 | `npm run gate:live` | 基准 `https://teng78.github.io/ics-lab` · 路由 153 条 · 首页引用资源 2 个 + 逐个请求 144 个 js/css（全部 200 且与本地 `dist` 同名）· **问题 0**（首跑报 2 条指纹不一致，原因是 CDN 缓存的首页 HTML 指向旧包；改为用 `?v=` + `Cache-Control: no-cache` 取首页后为 0） |

`npm run validate` = typecheck + test + katex + coverage + errata + build，本轮整链通过。

## 端到端覆盖了什么

- 备份导出 → 清空 → 导入后记录恢复（带 `schemaVersion`）。
- 笔记 / 书签 / 已读在刷新后仍在；答错进错题本后回到出错现场能还原初态与步骤。
- 被排除单元没有路由与索引；进度分母来自清单解析结果（125）；停用单元的记录在备份恢复后仍在。
- 3.1.2 实验（新增）：默认初态 ECX = 13 时共 5 步、第 4 步跳转、第 5 行没被执行；用「改初值」把 ECX 改成 20 后机器重建、第 4 步不再跳转、共 6 步；初值填错时给提示且不重建机器。
- 3.2.3 样板：首屏是具体问题且首块是考点速览；第 3 步与第 4 步 EDX 都是 20 但只有第 3 步读内存；把 `0x1008` 首字节改成 `2A` 后第 3 步得 42、第 4 步仍是 20；执行完第 6 步回退到第 5 步，被覆盖的 4 字节恢复。

## 布局扫描修了什么

首轮 518 条问题（大量「单元格被挤压」+ 7 处整页横向溢出），根因与修法：

- `.table { width: 100% }` 没有列下限 → 全局 `th, td { min-width: 68px }`，宽表改为在 `.table-scroll` 里横向滚动；打印样式里把该下限归零。
- 正文里夹 ASCII 的串没有断点（`.text、.rodata、…`、`4+6+2+…=100`）→ `body { overflow-wrap: break-word }`。
- 来源徽标 `white-space: nowrap` 且 `bookRef` 写得很长 → 允许换行。
- `.lab__regs` / `.iobuf__panel` 缺 `overflow-x: auto` → 补上。
- `#/cards` 列表页直接渲染原文，`$…$` 以裸 TeX 出现并把页面撑宽 136px → 改为走 `RichText`，并给卡片列表加 `minmax(0, 1fr)` 与 `overflow-x: auto`。

## 发布与隐私核验

- 发布：worktree 强推 `gh-pages`（`dist/` + `.nojekyll`），Pages 源 = `gh-pages` 分支根目录。
- 线上：<https://teng78.github.io/ics-lab/>（公开，无需登录）。
- 远端 `gh-pages` 共 206 个文件：`.nojekyll`、`favicon.svg`、`index.html` + `assets/`；无 `materials/`、无 PDF / PNG / 笔记。
- 本地 `git ls-files materials dist` 输出为空。
- **复核后的内容已发布**：`main` = `db961d2`（93 个文件），`gh-pages` = `9f7349a`；线上首页引用 `assets/index-CmV4pdNa.js` / `assets/index-C7pJTLb4.css`，与本地 `dist` 一致，线上分片里能查到新增的「改初值 / 设为初值」。

## 内容复核（全站）

- 27 个小范围复核代理覆盖第 1–6、8、9 章单元（第 7 章此前已复核）、8 套试卷、9 份章末复习；每份报告在 `materials/notes/audit/*.md`，逐条写明依据与保留的「未核实」。
- 主要错因：来源页码漂移、重绘图与教材图不一致、`accepted` 数值算错。
- 复核还查出并已修的两处非内容缺陷：`pushl` 写栈单元却不计入「数据写」统计（`src/core/algorithms/x86/ia32.ts`）；`X86StepperLab` 没有寄存器初值编辑入口，导致 u-3-1-1 / u-3-1-2 的任务在页面上做不到（已补「改初值」一行，并新增 `tests/e2e/unit-3-1-2.spec.ts` 锁行为）。

## 未运行 / 未完成

- 复核代理明确留下的「未核实」全部保留，未凭常识补写教材原文；详见各报告。
- 审计期间渲染的页图与实验导出（`materials/scratch/**`、`materials/audit-dump/**`）已按要求删除；实验导出可用 `npm run dump:labs`（需先起 `npm run preview`）重新生成，页图可用 `scripts/render_pdf_page.py` 重渲染。
