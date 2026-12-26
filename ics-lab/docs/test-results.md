# ICS Lab 测试记录

## 2026-12-27 例题精选正式站验证

[ICS Lab](https://teng78.github.io/ics-lab/) 由 `3d2855f` 构建，GitHub Pages 发布提交为 `bf5a4e2`。

- `npm run gate:live` 首次检查中 1.1.1 出现一次 HTTP 503。单独重开该单元成功，第二次完整检查的 154 条路由和 144 个 JavaScript、CSS 文件均通过。
- 线上 208 个文件逐一与生产构建按字节比对，全部一致。
- Chrome 桌面端使用全新浏览器配置直接打开[第 7 章习题 4](https://teng78.github.io/ics-lab/examples/memory-library.html)，无需登录。从主导航进入[例题精选](https://teng78.github.io/ics-lab/#/examples)后，检查了六步推演、放大镜、图书馆类比、地址计算、二级页表、原题自测和返回列表。
- 使用例题页的下载按钮保存为 `内存图书馆-地址转换互动演示.html`，断网重开，五个页签和思路图正常，原题结果为 `2D4AH`，二级页表示例可模拟读取。

## 2026-12-27 例题精选发布前测试

- `npm run validate` 通过，30 个测试文件共 618 项。`npm run lint:content` 通过。
- `npm run e2e -- --workers=3` 通过 26 项，覆盖例题入口、搜索、互动演示和独立 HTML 下载。
- 在本地 `/ics-lab/` 子路径下用 Chrome 检查了 10 种窗口宽度。修复最窄窗口的按钮溢出后复测通过。桌面端检查了五个页签、表格放大、返回列表和明暗主题，下载的 HTML 与构建文件逐字节相同。

## 2026-12-19 正式站验证

[ICS Lab](https://teng78.github.io/ics-lab/) 由 `8c82d40` 构建，GitHub Pages 发布提交为 `bd7d626`。

- 正式网址下运行 `npm run gate:live`，设置 `DIST_DIR=dist`。153 条路由通过，144 个 JavaScript 和 CSS 资源均可访问。
- 逐一计算生产包及线上文件的 SHA-256，206 个文件全部一致。
- 在 3.2.3 实验中把 0x1008 的首字节改为 2A，第 3 步 EDX 为 0x0000002A，第 4 步 EDX 为 0x00000014。390 像素宽度下的 4.1.3 页面没有横向溢出。

## 2026-12-19 发布前测试

本轮使用本地生产构建。浏览器插件不可用，使用 Playwright 驱动本机 Chrome。测试视口模拟不等同于实体设备测试。

| 检查 | 命令或范围 | 实测结果 |
| --- | --- | --- |
| 类型与构建 | `npm run typecheck`、`npm run build` | 两项均通过 |
| 单元测试 | `npm test` | 29 个文件，616 项通过 |
| 公式 | `npm run gate:katex` | 754 个片段，渲染失败 0 个 |
| 覆盖 | `npm run gate:coverage` | 125/125 个单元、9/9 份章末复习、520 道练习、558 张卡、128 个互动、27 种实验，问题和提示均为 0 |
| 试卷与勘误 | `npm run gate:errata` 和覆盖检查 | 8 套、72 题、209 小问。23 条待核实，其中 19 条为试卷题面缺失。勘误结构检查问题 0 |
| 内容 | `npm run lint:content` | 问题 0，提示 0 |
| 浏览器回归 | `npm run e2e -- --workers=3`，自动重新构建 | 24 项通过 |
| 布局 | `SCAN_BASE=http://localhost:4185` 下运行 `npm run gate:layout` | 153 条路由 × 3 档，共 459 次，问题 0 |

三档视口为 1440 × 900、1280 × 720、390 × 844。初扫在 4.1.3 的手机宽度下发现长汇编选项超出 214 像素。修复后增加了实际选择选项的回归用例。另测 768 × 1024 下的讲义、深色主题、减少动效、打印样式、关系图和寻址实验。Anki 导出文件含 558 张卡片，JSON 备份可解析。

回归覆盖了续读与已读计数、正文定位、错题恢复、无效备份、事务中止、旧缓存、存储不可用与停用单元记录。寻址实验再次验证了 0x1008 处首字节改为 2A 后，第 3 步读得 42，第 4 步立即数仍然是 20。

以上为发布前的本机测试，本次没有重新查阅教材和试卷原件。以下内容仅记录历史版本。

## 2026-12-16 历史测试结果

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
