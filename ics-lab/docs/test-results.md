# 测试结果（2026-12-16 实测）

所有数字都来自本机实际运行，未运行的项显式写「未运行」。

## 闸门

| 闸门 | 命令 | 结果 |
| --- | --- | --- |
| 类型检查 | `npm run typecheck` | 0 报错 |
| 算法层单测 | `npm run test` | 29 个文件 · 615 项全通过 |
| 公式渲染 | `npm run gate:katex` | 753 个片段 · 渲染失败 0 |
| 内容覆盖 | `npm run gate:coverage` | 单元 125/125 · 原创练习 520 · 复习卡 558 · 互动 128 · 已注册 kind 27 · 试卷 8 套 / 72 题 / 209 小问 · 章末复习 9/9 · **问题 0 · 提示 0** |
| 勘误 | `npm run gate:errata` | 23 条（其中试卷题面缺失 19 条），全部 `unverified` · **问题 0** |
| 构建 | `npm run build` | 成功（`index` 约 993 kB / gzip 293 kB） |
| 布局扫描 | `npm run gate:layout` | 153 条路由 × 3 档视口（1440×900 / 1280×720 / 390×844）· **问题 0** |
| 端到端 | `npm run e2e` | 10/10 通过（`backup` 1 · `learning-records` 2 · `publish-scope` 3 · `unit-3-2-3` 4） |
| 线上冒烟 | `npm run gate:live` | 基准 `https://teng78.github.io/ics-lab` · 路由 153 条 · 首页引用资源 2 个 + 逐个请求 144 个 js/css（全部 200 且与本地 `dist` 同名）· **问题 0** |

`npm run validate` = typecheck + test + katex + coverage + errata + build，本轮整链通过。

## 端到端覆盖了什么

- 备份导出 → 清空 → 导入后记录恢复（带 `schemaVersion`）。
- 笔记 / 书签 / 已读在刷新后仍在；答错进错题本后回到出错现场能还原初态与步骤。
- 被排除单元没有路由与索引；进度分母来自清单解析结果（125）；停用单元的记录在备份恢复后仍在。
- 3.2.3 样板：首屏是具体问题且首块是考点速览；第 3 步与第 4 步 EDX 都是 20 但只有第 3 步读内存；把 `0x1008` 首字节改成 `2A` 后第 3 步得 42、第 4 步仍是 20；执行完第 6 步回退到第 5 步，被覆盖的 4 字节恢复。

## 布局扫描修了什么

首轮 518 条问题（大量「单元格被挤压」+ 7 处整页横向溢出），根因与修法：

- `.table { width: 100% }` 没有列下限 → 全局 `th, td { min-width: 68px }`，宽表改为在 `.table-scroll` 里横向滚动；打印样式里把该下限归零。
- 正文里夹 ASCII 的串没有断点（`.text、.rodata、…`、`4+6+2+…=100`）→ `body { overflow-wrap: break-word }`。
- 来源徽标 `white-space: nowrap` 且 `bookRef` 写得很长 → 允许换行。
- `.lab__regs` / `.iobuf__panel` 缺 `overflow-x: auto` → 补上。
- `#/cards` 列表页直接渲染原文，`$…$` 以裸 TeX 出现并把页面撑宽 136px → 改为走 `RichText`，并给卡片列表加 `minmax(0, 1fr)` 与 `overflow-x: auto`。

## 发布与隐私核验

- 发布：worktree 强推 `gh-pages`（`dist/` + `.nojekyll`），Pages 源 = `gh-pages` 分支根目录，状态 `built`。
- 线上：<https://teng78.github.io/ics-lab/>（公开，无需登录）。
- 远端 `gh-pages` 共 206 个文件：`.nojekyll`、`favicon.svg`、`index.html` + `assets/`；无 `materials/`、无 PDF / PNG / 笔记。
- 本地 `git ls-files materials dist` 输出为空。

## 未运行 / 未完成

- **内容复核未全部完成**：第 7 章复核完成并改了一处（`u-7-1-1` 的 MMU 图箭头落格）；第 1+8 章、第 3 章、两份试卷核对共 4 个复核代理撞到 150 轮上限，报告丢失。其中第 1+8 章代理留下的复算脚本已由主会话跑完（**问题清单「无」**），但**逐页对照教材图面的部分未完成**；试卷核对代理中断时正在改 `pp-2017ji.ts`，该文件类型检查与结构闸门通过，**内容是否改完未复核**。
