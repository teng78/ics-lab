[![ICS Lab · 计算机系统实验室。按 IEEE 754 单精度格式拆解 0xC0A00000 得到 −5.0。](.github/overview.svg)](https://teng78.github.io/ics-lab/#/unit/u-2-3-3?a=lab-2-3-3-ieee754)

**[全书目录](https://teng78.github.io/ics-lab/)** · [例题精选](https://teng78.github.io/ics-lab/#/examples) · [跨章串讲](https://teng78.github.io/ics-lab/#/graph) · [全书互动速记 HTML](https://teng78.github.io/ics-lab/ics-guide.html)

配合袁春风、朱光辉、余子濠《计算机系统：基于 x86+Linux 平台》（机械工业出版社）复习。全书 **12 章、56 节、[193 个学习单元](ics-lab/docs/coverage.md)**，含 34 个教材星标单元。每章有提要、概念速记和易混点对照，每个单元都有可调参数的实验、例题和自测。

| 想弄明白的问题 | 动手试一遍 |
| --- | --- |
| 为什么 `0xC0A00000` 读成 `−5.0`？ | [翻转 IEEE 754 符号位](https://teng78.github.io/ics-lab/#/unit/u-2-3-3?a=lab-2-3-3-ieee754)，再输入 `0.1` 看单精度舍入误差。 |
| 第二次调用 `printf` 能省去哪一步？ | [比较首次和第二次调用](https://teng78.github.io/ics-lab/#/unit/u-5-5-4?view=demo)，再看 [2018 级第九题](https://teng78.github.io/ics-lab/#/papers/pp-2018ji?q=pp-2018ji-Q9-1)。 |
| 页框号为什么要乘页大小？ | 从[第 7 章习题 4 的六步题图](https://teng78.github.io/ics-lab/examples/memory-library.html)出发，对照 [4 KiB 页的两级转换](https://teng78.github.io/ics-lab/#/unit/u-7-5-2?view=demo&v=1,3,122,0)，调整偏移，观察哪两个表项地址保持不变。 |
| 修改 GDT 后，CPU 下次取数会用新基址吗？ | 在[第 7 章习题 6](https://teng78.github.io/ics-lab/examples/segment-pass.html)切换 GDT 与 LDT，改写描述符，再重装 DS。 |
| 两个对象互相引用，能一起回收吗？ | [切断 A → B](https://teng78.github.io/ics-lab/#/unit/u-7-7-3?view=demo&v=0,0)，给环上的对象添加第二个根。 |
| 两次 `fork` 最后有几个进程？ | 在[进程树](https://teng78.github.io/ics-lab/#/unit/u-8-4-1?view=demo)上选谁执行第二轮，观察私有变量的值。 |
| 乘法快了四倍，程序也能快四倍吗？ | [第 10 章](https://teng78.github.io/ics-lab/#/chapter/10?a=summary) · [拖动可加速部分的占比](https://teng78.github.io/ics-lab/#/unit/u-10-1-5?view=demo)，比较新旧时间条。 |
| 为什么 `172.16.1.1/19` 的主机部分是 257？ | [第 11 章](https://teng78.github.io/ics-lab/#/chapter/11?a=summary) · [翻转地址位](https://teng78.github.io/ics-lab/#/unit/u-11-3-2?view=demo)，再改成 /24。 |
| 线程在等锁，什么时候才算死锁？ | [第 12 章](https://teng78.github.io/ics-lab/#/chapter/12?a=summary) · [回放两把锁的申请过程](https://teng78.github.io/ics-lab/#/unit/u-12-3-4?view=demo)，试着改变加锁顺序。 |

## 怎样复习

- **按章学**　全书共 678 条概念速记。可以从[第 7 章速记](https://teng78.github.io/ics-lab/#/chapter/7?a=summary)开始，遮住答案自测，点定义旁的「看演示」打开实验。全站共 196 个互动实验。新增的 68 个实验可以保留一份结果作对照，也能用「复制演示链接」分享当前题设。
- **顺着问题学**　[8 条跨章串讲](https://teng78.github.io/ics-lab/#/graph)把一条指令、[一次网络请求](https://teng78.github.io/ics-lab/#/graph?path=service&step=1)或[一次缺页重试](https://teng78.github.io/ics-lab/#/graph?path=exception&step=1)串成一条路径。每一步都可以回看讲义。
- **做题查漏**　[例题精选](https://teng78.github.io/ics-lab/#/examples)、726 道原创练习、811 张复习卡与 [8 套往年卷](https://teng78.github.io/ics-lab/#/papers)分别组织。[试卷清单](ics-lab/docs/papers-checklist.md)共 72 题、209 个小问，保留资料缺失与回忆版标注。
- **对照原题**　在 [2013 级](https://teng78.github.io/ics-lab/#/papers/pp-2013ji)、[2014 级](https://teng78.github.io/ics-lab/#/papers/pp-2014ji)、[2015 级](https://teng78.github.io/ics-lab/#/papers/pp-2015ji)和 [2018 级](https://teng78.github.io/ics-lab/#/papers/pp-2018ji) A 卷点「本题精讲」查看推导。也可直接打开 [2013 级详解](https://teng78.github.io/ics-lab/#/papers/pp-2013ji/guide)、[2014 级详解](https://teng78.github.io/ics-lab/#/papers/pp-2014ji/guide)、[2015 级精讲](https://teng78.github.io/ics-lab/#/papers/pp-2015ji/guide)或 [2018 级精讲](https://teng78.github.io/ics-lab/#/papers/pp-2018ji/guide)，按题号跳转、打印或下载 Markdown 原文。
- **查表和调试**　[速查表](https://teng78.github.io/ics-lab/#/sheets)收录 IA-32 寄存器、汇编指令和 C 类型三份 PDF。[附录 A](https://teng78.github.io/ics-lab/#/sheets/gcc)可以组合 GCC 命令，[附录 B](https://teng78.github.io/ics-lab/#/sheets/gdb)用同一个小程序对照 GDB 的 `step` 和 `next`。
- **互动例题**　第 3 题 [main 调用 func](https://teng78.github.io/ics-lab/examples/stack-frame.html) 联动展示 C++、IA-32 汇编、寄存器和两层栈帧。第 4 题 [IEEE 754 浮点数双向转换](https://teng78.github.io/ics-lab/examples/float-bits.html) 用教材例 2.22、2.23 和两道双精度配套题演示编码、解码。还可以[翻转位串判断特殊值](https://teng78.github.io/ics-lab/examples/float-bits.html#special)，或[对比两种精度存下的 0.1](https://teng78.github.io/ics-lab/examples/float-bits.html#round)。
- **矩阵与 Cache**　第 5 题 [2014 级 A 卷矩阵求和](https://teng78.github.io/ics-lab/examples/cache-matrix.html)可以逐次回放三种遍历。点矩阵元素能定位对应的 Cache 行，也能反查每行曾装过哪些块。建议先看[第三问第 129 次读取](https://teng78.github.io/ics-lab/examples/cache-matrix.html#column96?step=129)，再看[第一次替换](https://teng78.github.io/ics-lab/examples/cache-matrix.html#column96?step=4098)。
- **离线和分享**　从首页下载「全书互动速记」，双击单个 HTML 就能断网使用提要、速记、串讲、实验和互动附录。五道独立例题可分别另存。完整讲义、练习、试卷和 PDF 在主站。浮点数和矩阵例题的分享链接都能保留当前步骤。

首页按教材顺序列出全部 12 章。★ 标在相应小节旁，全书进度统一按 193 个单元统计。无需登录，笔记、错题与进度存于本机浏览器，换设备前可在[备份页](https://teng78.github.io/ics-lab/#/backup)导出 JSON。

站点使用 Vite、React、TypeScript 和 KaTeX，采用哈希路由与相对路径（`base: './'`）。源码在 `main`，GitHub Pages 从 `gh-pages` 分支根目录发布静态产物。

## 本地启动

固定端口 **4173**（`--strictPort`，被占用会直接报错而不是自动换端口）。

Windows PowerShell、WSL、Linux 和 macOS 使用同一组命令。

```bash
cd ics-lab
npm install
npm run dev        # http://localhost:4173/
```

生产构建与本地预览：

```bash
npm run build
npm run preview    # http://localhost:4173/
```

## 命令清单

| 命令 | 作用 |
| --- | --- |
| `npm run dev` | 开发服务器（4173） |
| `npm run build` | 类型构建 + 产出 `dist/` |
| `npm run preview` | 预览构建产物（4173） |
| `npm run typecheck` | `tsc --noEmit -p tsconfig.app.json` |
| `npm run test` | 算法层单测（vitest） |
| `npm run gate:katex` | 公式渲染闸门 |
| `npm run gate:coverage` | 内容覆盖闸门（结构铁律 / 练习 / 卡片 / 实验 kind / 试卷 / 章末复习） |
| `npm run gate:errata` | 勘误闸门 |
| `npm run gate:layout` | 三档视口横向溢出扫描（需先起预览服务） |
| `npm run gate:live` | 线上冒烟（需先发布） |
| `npm run e2e` | Playwright 端到端（系统 Chrome） |
| `npm run validate` | typecheck + test + katex + coverage + errata + build |
| `npm run scaffold:unit -- <教材节号> [--kind <kind>]` | 生成单元骨架 |
| `npm run docs:report` | 生成 `docs/coverage.md`、`docs/paper-points.md`、`docs/papers-checklist.md` |

## 目录结构

```
ics-lab/
  src/
    content/
      manifest/      教材目录 + 发布配置（publish-config.json）
      units/         按教材编号组织讲义，例如 u-7-5-2.ts 和 u-12-1.ts
      guides/        章节提要、概念速记、跨章串讲
      lesson.ts      讲义、例题、速记与自测的公共结构
      papers/data/   8 套往年卷数据 pp-*.ts
      reviews/data/  章末复习 ch<N>.ts
      types.ts       内容 schema
    core/algorithms/ 互动背后的真实实现（不许预设答案）
    labs/            lab.kind → 组件（algoRegistry.ts 注册）
    pages/ components/ data/ styles/
  scripts/           闸门与脚手架脚本
  tests/             单测（*.test.ts）与 e2e（tests/e2e/*.spec.ts）
  docs/              来源索引、覆盖表、考点统计、测试结果
  ADD-CONTENT.md     内容维护方法
scripts/             教材目录提取与 PDF 单页渲染（本地 PyMuPDF）
materials/           仅限本地，也可放在 ics-lab/ 下
PROGRESS.md          跨会话账本
```

## 扩展方式

完整步骤见 [`ics-lab/ADD-CONTENT.md`](ics-lab/ADD-CONTENT.md)。

1. 检查教材目录和 `src/content/manifest/publish-config.json` 中该节点的发布状态。
2. 新建 `src/content/units/<unitId>.ts`，默认导出 `UnitContent`。可用 `defineLesson` 同时编排正文、速记、练习和复习卡。

路由、侧栏、首页、进度分母、题库与卡片索引都由 `import.meta.glob` 自动推导，不需要另外登记。

## 发布

在应用目录执行 `npm run validate`，核对 `dist/` 中的首页、懒加载资源、四道例题、三份速查表、往年卷精讲和 `ics-guide.html`。源码提交到 `main`。以远端 `gh-pages` 当前提交为父提交，将核验过的静态文件放到该分支根目录，保留空的 `.nojekyll`，按快进方式推送，保留发布历史。

GitHub Pages 显示新版本已构建后，在应用目录运行线上检查。以下为 PowerShell 示例。

```powershell
$env:LIVE_BASE = 'https://teng78.github.io/ics-lab/'
$env:DIST_DIR = 'dist'
npm run gate:live
```

## 隐私边界

- 教材 PDF、页图、转写笔记、OCR 缓存只放 `materials/`，已在 `.gitignore` 中，**永不上传、不进版本库、不送外部 OCR / 网盘 / 在线工具**。
- 学习记录存于本机浏览器。站点无需账号，也不包含遥测。
- 发布前核验：`git ls-files materials dist` 输出必须为空。

## 跨浏览器迁移说明

- 学习记录存在浏览器本地（IndexedDB 权威 + localStorage 镜像），**换浏览器或换设备不会自动带过去**：
  先在原浏览器「备份」页导出 JSON，再到新浏览器导入（可选「整体替换」或「合并」）。
- 导入的 JSON 带 `schemaVersion`；版本不一致时按迁移规则升级，不静默丢数据。
- 无痕/隐私模式下本地存储可能被清理，重要记录请及时导出。
