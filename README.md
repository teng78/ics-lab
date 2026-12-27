[![ICS Lab · 计算机系统实验室。按 IEEE 754 单精度格式拆解 0xC0A00000 得到 −5.0。](.github/overview.svg)](https://teng78.github.io/ics-lab/#/unit/u-2-3-3?a=lab-2-3-3-ieee754)

**为什么 `0xC0A00000` 会读成 `−5.0`？** 在 ICS Lab 的单精度浮点数实验里，把符号位从 1 翻到 0，结果就变成了 `+5.0`。再改一位阶码，看看数值会怎样变化。

**[在线复习](https://teng78.github.io/ics-lab/)** · [例题精选](https://teng78.github.io/ics-lab/#/examples) · [往年卷](https://teng78.github.io/ics-lab/#/papers) · [知识关系图](https://teng78.github.io/ics-lab/#/graph) · [本地启动](#本地启动)

| 试一试 | 在实验里观察 |
| --- | --- |
| [拆解 IEEE 754 浮点数](https://teng78.github.io/ics-lab/#/unit/u-2-3-3?a=lab-2-3-3-ieee754) | 逐位翻转阶码，再输入 `0.1` 看单精度舍入误差。 |
| [切换缓存映射方式](https://teng78.github.io/ics-lab/#/unit/u-6-4-2?a=lab-6-4-2-mapping) | 用同一串地址对比直接映射和两路组相联的命中情况。 |
| [查页表](https://teng78.github.io/ics-lab/#/unit/u-7-2-1?a=lab-7-2-1-pte) | 分别访问 `0x3ABC` 和 `0x4ABC`，区分缺页与非法地址。 |
| [内存图书馆](https://teng78.github.io/ics-lab/examples/memory-library.html) | 跟着第 7 章习题 4 的六步标注查 TLB、页表和 Cache。可在「例题精选」下载独立 HTML 离线练习。 |
| [CPU 的门禁卡](https://teng78.github.io/ics-lab/examples/segment-pass.html) | 结合第 7 章习题 6，切换 GDT 和 LDT、修改段描述符，追踪一条加法指令的取指和取数。包含八问解析、自测和可打印讲义。 |
| [速查表](https://teng78.github.io/ics-lab/#/sheets) | 查 IA-32 寄存器、汇编指令和 C 语言类型大小。可在表内定位关键词或下载原始 PDF。 |

配合袁春风、朱光辉、余子濠《计算机系统：基于 x86+Linux 平台》（机械工业出版社）复习。第 1–9 章非星标内容共 36 节，分为 [125 个学习单元](ics-lab/docs/coverage.md)，配有 **128 个互动实验**。另收录 [8 套往年卷](ics-lab/docs/papers-checklist.md)，共 72 题、209 个小问。

每节从考点速览开始。无需登录，笔记、错题与进度仅存本机浏览器，可在[备份页](https://teng78.github.io/ics-lab/#/backup)导入或导出 JSON。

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
      units/         每单元一个文件 u-<章>-<节>-<小节>.ts
      papers/data/   8 套往年卷数据 pp-*.ts
      reviews/data/  章末复习 ch<N>.ts
      types.ts       内容 schema
    core/algorithms/ 互动背后的真实实现（不许预设答案）
    labs/            lab.kind → 组件（algoRegistry.ts 注册）
    pages/ components/ data/ styles/
  scripts/           闸门与脚手架脚本
  tests/             单测（*.test.ts）与 e2e（tests/e2e/*.spec.ts）
  docs/              来源索引、覆盖表、考点统计、测试结果
scripts/             教材 TOC 抽取、PDF 单页渲染（本地 PyMuPDF）
materials/           教材 PDF、页图、转写笔记 —— 已 gitignore，永不上传
ADD-CONTENT.md       如何新增单元 / 试卷 / 章末复习 / 实验 kind
PROGRESS.md          跨会话账本
```

## 扩展方式

新增一个单元只需要两步（详见 [`ics-lab/ADD-CONTENT.md`](ics-lab/ADD-CONTENT.md)）：

1. 在 `src/content/manifest/publish-config.json` 放行该节点（若原本被排除）；
2. 新建 `src/content/units/<unitId>.ts`，默认导出 `UnitContent`。

路由、侧栏、首页、进度分母、题库与卡片索引都由 `import.meta.glob` 自动推导，不需要另外登记。

## 发布

静态产物推到 `gh-pages` 分支（不需要 Actions workflow 权限），发布后跑 `npm run gate:live` 核验：

```bash
npm run build
git worktree add --detach ../.gh-pages-tmp
git -C ../.gh-pages-tmp checkout --orphan gh-pages
git -C ../.gh-pages-tmp rm -rf .
cp -r dist/. ../.gh-pages-tmp/ && touch ../.gh-pages-tmp/.nojekyll
git -C ../.gh-pages-tmp add -A && git -C ../.gh-pages-tmp commit -m "publish"
git -C ../.gh-pages-tmp push -f origin gh-pages
git worktree remove ../.gh-pages-tmp

LIVE_BASE=https://teng78.github.io/ics-lab/ DIST_DIR=dist npm run gate:live
```

## 隐私边界

- 教材 PDF、页图、转写笔记、OCR 缓存只放 `materials/`，已在 `.gitignore` 中，**永不上传、不进版本库、不送外部 OCR / 网盘 / 在线工具**。
- 站点不含账号、Cookie、Token、密码、云存储或遥测；学习记录只在本机浏览器。
- 发布前核验：`git ls-files materials dist` 输出必须为空。

## 跨浏览器迁移说明

- 学习记录存在浏览器本地（IndexedDB 权威 + localStorage 镜像），**换浏览器或换设备不会自动带过去**：
  先在原浏览器「备份」页导出 JSON，再到新浏览器导入（可选「整体替换」或「合并」）。
- 导入的 JSON 带 `schemaVersion`；版本不一致时按迁移规则升级，不静默丢数据。
- 无痕/隐私模式下本地存储可能被清理，重要记录请及时导出。
