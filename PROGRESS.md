# PROGRESS.md · ICS Lab 跨会话账本

## 2027-01-02 2021 年期末 A 卷逐题详解

[2021 年期末 A 卷详解](https://teng78.github.io/ics-lab/#/papers/pp-2021/guide)已接入往年卷、原题和搜索。8 道大题与 23 个小问均可往返详解，共用程序与逐行汇编另有原题链接。保留用户提供的 Markdown，列表、原卷、阅读页均能按原名下载，空白 Word 卷仍单独提供。

第四题按符号扩展指令修正了输出，局部变量初值可在 .text 中找到。第六题按第二页的驻留状态区分跨页和缺页，并按实际执行路径统计形参访问。卷面来源与独立推导标注保持不变。全书 193 个单元，826 项单元测试、93 项浏览器测试通过，237 条路由三档布局检查通过。

## 2026-12-31 往年卷 · 无答案 Word 下载

[往年卷](https://teng78.github.io/ics-lab/#/papers)新增 2013、2014、2015、2017、2018 级和 2021、2023 A 卷共七份 A4 黑白打印版。列表、试卷详情和已有精讲页共享「下载无答案卷」按钮。下载保留原文件名，2024 回忆稿无对应文档。

## 2026-12-30 例题 05 · 默认展示 1024 × 8 个整数位置

Cache 主图已移到控制条下方，占整行宽。将 1024 行从左到右排成 16 栏，每栏连续 64 行，每行 8 个独立格，直接显示全部 8192 个 int 的位置。分栏仅用于排版，映射仍按块号对 1024 取余。蓝色代表 src，橙色代表 dest，浅色表示已调入但还未读取，深色表示已读取。悬停查看下标和读取序号，点格回放。已取消两种全景间的切换，保留按需打开的明细表。

[第三问读完第 0 列](https://teng78.github.io/ics-lab/examples/cache-matrix.html#column96?step=128)时 128 行有数据，每行只有第 0 格已读。[第 129 次](https://teng78.github.io/ics-lab/examples/cache-matrix.html#column96?step=129)命中第 0 行的第 1 格。[第一次替换](https://teng78.github.io/ics-lab/examples/cache-matrix.html#column96?step=4098)在 448～511 栏的第 504 行发生。

## 2026-12-30 例题 05 · 整屏显示 Cache

[例题 05 第 56 次访问](https://teng78.github.io/ics-lab/examples/cache-matrix.html#row64?step=56)默认用 16 排、每排 64 格显示全部 1024 个 Cache 行。黑框标出第 1019 行，下方单独放大 8 个 int 并选中 `dest[63][27]`。选「看 8192 格」可以在同一画布查看全部整数的位置。悬停显示行号和下标，点行可查记录，点整数可回放。只有点击「展开明细」才生成逐行表格。

## 2026-12-30 2017 级计算机系统基础逐题详解

[2017 级原卷](https://teng78.github.io/ics-lab/#/papers/pp-2017ji)与[逐题详解](https://teng78.github.io/ics-lab/#/papers/pp-2017ji/guide)已关联。年级取自资料文件名，卷面未填卷别。可搜「2017 级详解」「bubsort」或「rec_idx」。开头集中列出十题答案，随后是[共用程序和逐行汇编](https://teng78.github.io/ics-lab/#/papers/pp-2017ji/guide?at=source)，末尾附纸书页码。

10 道大题、33 个小问均可双向跳转。[第 18 行地址转换](https://teng78.github.io/ics-lab/#/papers/pp-2017ji/guide?at=paging)区分取指与读指针，[第九题命中率](https://teng78.github.io/ics-lab/#/papers/pp-2017ji/guide?at=hit)标注初始缓存假设。随卷参考答案原文保留。阅读器给缺少小问锚点的标题与计算步骤补上站内链接，下载仍是[原始 Markdown](ics-lab/public/papers/pp-2017ji-guide.md)。验证见[测试记录](ics-lab/docs/test-results.md)。

## 2026-12-30 例题 05 · 逐行查看 Cache

[第 56 次访问](https://teng78.github.io/ics-lab/examples/cache-matrix.html#row64?step=56)可看到 Cache 第 1019 行的 `dest[63][24]` 到 `dest[63][31]`，本次读取格号 3，对应 `dest[63][27]`。三问共用可滚动的 1024 行 × 8 格表格，支持跟随、按行号跳转、点格回放和展开查看完整下标、块号、标记及字节偏移。每个有效行存放一个 32 B 块，行内的 8 格各表示一个 4 B 整数。题面没有给出数值，表格按数组下标标识元素。

## 2026-12-30 例题 05 · 矩阵求和与 Cache 缺失率

[2014 级 A 卷第五题](https://teng78.github.io/ics-lab/#/papers/pp-2014ji?q=pp-2014ji-Q5)的三问已接入例题精选、原卷、在线详解和 4.3.1、6.1.4、6.4.1、6.4.2 讲义。独立 HTML 可离线运行、查矩阵元素和 Cache 行、分享步骤、打印三问推导。原卷的第二、三问解析纠正了等价判式、块号与行号混用及两次访问之间的计数，下载版逐题详解原件不变。

每问从空 Cache 开始，先读 src 再读 dest。按执行顺序跟踪行、标记和块内偏移。三问分别缺失 1024、2048、1536 次。[第三问](https://teng78.github.io/ics-lab/examples/cache-matrix.html#column96)默认停在第 129 次读取。可查看[第 4098 次替换块 504](https://teng78.github.io/ics-lab/examples/cache-matrix.html#column96?step=4098)，并与改成 128 列时第 0 行的交替替换对照。128 列是补充实验，不计入原卷成绩。

## 2026-12-30 2014 级计算机系统基础 A 卷逐题详解

[2014 级 A 卷](https://teng78.github.io/ics-lab/#/papers/pp-2014ji)已关联[逐题详解](https://teng78.github.io/ics-lab/#/papers/pp-2014ji/guide)。资料按文件名归入 2014 级，卷面学期为 2015—2016 学年第 1 学期。往年卷列表、原卷页和在线阅读页均提供原始 Markdown 下载。

7 道大题和 23 个小问都能在原题与详解间往返。第二题的两个「3」按卷面顺序分别指向[栈帧与变量 i](https://teng78.github.io/ics-lab/#/papers/pp-2014ji/guide?at=q23)和[标志位与 jle](https://teng78.github.io/ics-lab/#/papers/pp-2014ji/guide?at=q24)。从反汇编、栈帧图和重定位字段表也能直接回到相应原题。

## 2026-12-29 例题 04 · IEEE 754 浮点数双向转换

[例题精选](https://teng78.github.io/ics-lab/#/examples)的第四项关联[教材 2.3.3](https://teng78.github.io/ics-lab/#/unit/u-2-3-3)。教材例 2.22 和 2.23 分别演示 [−0.75 编码](https://teng78.github.io/ics-lab/examples/float-bits.html#f32-encode)和 [C0A0 0000H 解码](https://teng78.github.io/ics-lab/examples/float-bits.html#f32-decode)。两道配套题展示 [13.625 的双精度编码](https://teng78.github.io/ics-lab/examples/float-bits.html#f64-encode)和 [64 位机器数还原为 −9.625](https://teng78.github.io/ics-lab/examples/float-bits.html#f64-decode)。

[特殊值实验](https://teng78.github.io/ics-lab/examples/float-bits.html#special)可独立改动符号、阶码和尾数。[精度与舍入](https://teng78.github.io/ics-lab/examples/float-bits.html#round)可比较 0.1 的两份精确展开，也能复算 [2015 级 A 卷第四题](https://teng78.github.io/ics-lab/examples/float-bits.html#round?x=33554431)的中点取偶和溢出。10 道[随堂自测](https://teng78.github.io/ics-lab/examples/float-bits.html#quiz)支持重做错题。整页可另存为独立 HTML，在线链接保留输入、格式和当前推演步骤。

2.3.3 讲义同步修正了 −0.75 规格化的移位方向、十六进制和二进制位数关系、非规格化数的隐藏位与相邻间距。例 2.22、2.23 下方都可直达对应推演。

## 2026-12-29 2013 级计算机系统基础 A 卷逐题详解

[2013 级 A 卷](https://teng78.github.io/ics-lab/#/papers/pp-2013ji)对应 2015 年 1 月的求和程序。[详解](https://teng78.github.io/ics-lab/#/papers/pp-2013ji/guide)开头汇总 13 题答案，可按题号跳转。第四、六、七、八、九、十二题另有图表或完整作答入口。站内可搜「2013 级详解」「2013 级精讲」或「sum=-96」。

阅读和下载共用[原始 Markdown](ics-lab/public/papers/pp-2013ji-guide.md)。[栈帧图](https://teng78.github.io/ics-lab/#/papers/pp-2013ji/guide?at=stack)和[符号表](https://teng78.github.io/ics-lab/#/papers/pp-2013ji/guide?at=symtab)在文稿中没有单独的标题，阅读器用小问链接的文字为图表加标题并回链原题。原卷、旧卷详解与学习记录保持不变。验证见[测试记录](ics-lab/docs/test-results.md)。

## 2026-12-28 2015 级计算机系统基础 A 卷逐题精讲

2017 年 1 月的 [2015 级 A 卷](https://teng78.github.io/ics-lab/#/papers/pp-2015ji)已关联[逐题精讲](https://teng78.github.io/ics-lab/#/papers/pp-2015ji/guide)。12 道大题都能往返原题与精讲。第六题、九题和十题的小问可直接打开[栈帧图](https://teng78.github.io/ics-lab/#/papers/pp-2015ji/guide?at=stack)、[页表加分步骤](https://teng78.github.io/ics-lab/#/papers/pp-2015ji/guide?at=bonus)和 [Cache 块图](https://teng78.github.io/ics-lab/#/papers/pp-2015ji/guide?at=blocks)。

往年卷列表、试卷页和精讲页共用[同一份 Markdown](ics-lab/public/papers/pp-2015ji-guide.md)。站内可检索「2015 级精讲」和「i_max 精讲」。原有的 2018 级 A 卷继续使用自己的精讲文件。

## 2026-12-28 2018 级计算机系统基础 A 卷逐题精讲

[往年卷列表](https://teng78.github.io/ics-lab/#/papers)和 [2018 级 A 卷](https://teng78.github.io/ics-lab/#/papers/pp-2018ji)都可打开[在线精讲](https://teng78.github.io/ics-lab/#/papers/pp-2018ji/guide)或下载原始 Markdown。可搜索「2018 级精讲」，也可分享[第四题栈帧图](https://teng78.github.io/ics-lab/#/papers/pp-2018ji/guide?at=stack)等具体位置。十道大题和第十题的十道选择小题都能往返原题和精讲。

阅读和下载共用[同一份文件](ics-lab/public/papers/pp-2018ji-guide.md)。原有八套试卷的题文、校勘和学习记录保持不变。维护说明见[内容指南](ics-lab/ADD-CONTENT.md)。

## 2026-12-27 例题 03 · main 调用 func

[例题精选](https://teng78.github.io/ics-lab/#/examples)的第三题是第 4 章原创例题 [main 调用 func](https://teng78.github.io/ics-lab/examples/stack-frame.html)。封面中的蓝色 main 有四格，橙色 func 有一格，分别对应两个函数的局部变量。第 4 章、全站搜索和例题列表都能进入，离线 HTML 自带 C++、Intel 和 AT&T 两份汇编及复现用的入口文件。

第 1～3 步和第 24～25 步保留 main 的建帧与返回指令。第 12 步可同时查看两层栈帧，第 14～16 步可分开观察恢复 EBP、返回 main 和清理参数。动画、寄存器对照和自测共用同一条执行顺序，校核方法见[测试记录](ics-lab/docs/test-results.md)。

## 2026-12-27 全书讲解、教材星标和两个互动附录

当前发布配置为 `full-1-12-papers-v3`。12 章 56 节共 193 个学习单元，含 34 个星标单元、196 个实验、678 条速记、726 道原创练习和 811 张卡。旧版 125 个单元和新版共用一份学习记录。附录 A 和 B 与三份 PDF 一起放在「速查表」。

- [全书目录](https://teng78.github.io/ics-lab/)按教材顺序列出全部 12 章。星标单元和第 10–12 章各 34 个，均纳入同一份目录。每个新增单元包含教材页、概念解释、例子、实验、练习和跨章去向，维护方式见[内容指南](ics-lab/ADD-CONTENT.md)。
- 本章小结、概念速记与跨章串讲已覆盖全部 12 章。8 条串讲共 51 步。`workbench` 支持对照、遮挡与复制实验参数，页表、可达性、进程、性能、网络地址和等待关系有动态图示。教材页由本机 PDF 重建，见[资料来源](ics-lab/docs/sources.md)。
- 首页及章节页可下载[全书互动速记](https://teng78.github.io/ics-lab/ics-guide.html)，完整讲义和往年卷在主站。历次验证见[测试记录](ics-lab/docs/test-results.md)。

## 2026-12-27 九章讲解、互动速记和跨章串讲（历史）

应用提交 `62c8606`，Pages 版本 `2662109`。[第 7 章速记](https://teng78.github.io/ics-lab/#/chapter/7?a=summary)可直接试装入 DS、二级分页、ASID、读 short 和 Cache 索引。其他章节也可以从左侧「概念速记与演示」进入，或从讲义定义旁的「看演示」进入。

- 9 章的 36 节各有串讲入口，125 个单元各有情境、速记表、一道变式及同章和跨章去向。共 376 行推理、250 条对照和应用链接。路径放在 `ics-lab/src/content/guides/`，教学补充与原教材分开标注。
- 按 419 个定义编写 425 条速记和配套问题，其中 6 条补充概念回到 7.1.3 的分段定义。速记可按节筛选、遮住解释、逐条核对或跳回定义。搜索可直接定位条目。
- 40 个新图解与 128 个原有实验共用弹窗和独立链接。选择参数仅在当前演示中生效。「单独打开」保留概念和所选面板，按初始条件开始。5 条[跨章串讲](https://teng78.github.io/ics-lab/#/graph?path=read&step=1)共 33 步。
- `npm run build` 同时生成 [ics-guide.html](https://teng78.github.io/ics-lab/ics-guide.html)。首页和章页都能下载，断网可打开提要、速记、讲解、串讲、图解和实验。完整讲义与两道独立例题的外链需联网。原有例题、三份速查表和学习记录的存储方式不变。
- 测试见 `ics-lab/docs/test-results.md`，内容维护方法见 `ics-lab/ADD-CONTENT.md`。

## 2026-12-27 例题精选 · 第 7 章习题 6 和分段机制

[CPU 的门禁卡](https://teng78.github.io/ics-lab/examples/segment-pass.html)排在「内存图书馆」之后。可从[例题精选](https://teng78.github.io/ics-lab/#/examples)、第 7 章概览和站内搜索打开。例题本身、插图、样式和计算逻辑都在 `ics-lab/public/examples/segment-pass.html` 中，列表另用同名 WebP 封面。

- 先读第 7 章习题 6 的题干、八问与题表，再看校园卡类比。六步演示区分操作系统建表、程序请求装入、CPU 检查、段寄存器隐藏信息的更新和复用。分段实验的 GDT、LDT 数值是独立示例。
- 原题的推演使用表 7.2 的平坦段。可分别跟踪取指与读数组，检查两级页表、指令 TLB、指令 Cache 和跨页下标。另有 12 道自测、概念速查和六页 A4 打印版。
- 例题索引 `src/content/examples.ts` 使用 `coverAlt` 和可选的 `sections[].aliases`。站内搜索可以直达不同演示，也修复了同一搜索页连续打开不同关键词时结果不更新的问题。
- 应用提交 `7983566`，Pages 提交 `693582a`。维护时请同步检查在线版和单文件下载版，见[测试记录](./ics-lab/docs/test-results.md)。

## 2026-12-27 例题精选 · 第 7 章习题 4 的原题

[第 7 章习题 4](https://teng78.github.io/ics-lab/examples/memory-library.html)默认先展示教材原题、四个小问和未标注的图 7.27。可放大图表、收起原题、查看第（4）问的六步推演或核对所有答案。在线页面和下载的 HTML 共用同一个文件。

- 题干和四问按电子版第 1719–1720 页核对。原题区和分步区由同一组题设数据绘制，原始教材和页图仍只在本机保存。
- 应用提交 `796e448`、`373f8bc`，Pages 提交 `a5398da`。后续编辑 `ics-lab/public/examples/memory-library.html` 时同步核对屏幕和打印两种布局。见[测试记录](./ics-lab/docs/test-results.md)。

## 2026-12-27 速查表

在课程侧栏的「例题精选」下方和首页的复习工具中新增[速查表](https://teng78.github.io/ics-lab/#/sheets)，收录用户指定的 [IA-32 寄存器位数](https://teng78.github.io/ics-lab/#/sheets/ia32-registers)、[汇编指令开卷手抄版](https://teng78.github.io/ics-lab/#/sheets/assembly)和 [C 语言数据类型](https://teng78.github.io/ics-lab/#/sheets/c-types)三份单页复习资料。

- 支持全站搜索、表内查找、逐项高亮、预览缩放、查看和下载原始 PDF。资料不计入单元学习进度。
- 仅发布指定的三份复习表与生成的矢量预览、表内文字坐标。课程教材、试卷原件和本机其他笔记不在本次发布范围内。
- 应用提交 `c42cd91`，Pages 提交 `8e04208`。见[维护方法](./ics-lab/ADD-CONTENT.md)和[测试记录](./ics-lab/docs/test-results.md)。

## 2026-12-27 讲义段落排版

[ICS 6.1.2](https://teng78.github.io/ics-lab/#/unit/u-6-1-2?a=def-cell-bank) 等讲义的正文、反例、题干和解析首行缩进两字，续行与原边界对齐。往年卷按原始空行分段，保留选项和程序输出的换行。教材数据和学习记录没有变化。

源码 `55c28a3`，Pages `e0f28f8`。两档电脑窗口分别核查 143 页中的 3,612 个段落。见[测试记录](./ics-lab/docs/test-results.md)。

## 2026-12-27 例题精选

新增独立的[例题精选](https://teng78.github.io/ics-lab/#/examples)。第一题为第 7 章习题 4 [内存图书馆](https://teng78.github.io/ics-lab/examples/memory-library.html)。桌面导航、章节侧栏、手机目录、首页复习工具、第 7 章概览和全站搜索均有入口。

- 五个视图包括图 7.27 六步推演、图书馆类比、地址计算、二级页表示例和原题自测。公开版的表格与放大镜使用同一份数据绘制，所有图片内嵌，下载单个 HTML 即可离线使用。
- 独立例题延续用户要求的整套演示，不开放星标教材单元。125 个单元的学习进度、课内练习、真题和卡片的统计保持原样。
- 新例题登记在 `ics-lab/src/content/examples.ts`。见[维护方法](./ics-lab/ADD-CONTENT.md)和[测试记录](./ics-lab/docs/test-results.md)。

## 2026-12-19 阅读体验与交互改版

[ICS Lab](https://teng78.github.io/ics-lab/) 已上线。应用代码 `8c82d40`，Pages 提交 `bd7d626`。线上 153 条路由检查通过。206 个线上文件与本地构建逐一比对一致。

开发分支为 `improve/reading-experience`，基于 `a0453f1`。源码发布至 main，静态站点由 gh-pages 提供。

- 新增首页续读、独立已读统计、当前小节导航、手机章节抽屉和可筛选的先修关系图。搜索可定位到正文，返回时保留搜索词。错题可回到相应练习和实验步骤。
- 调整了 121 个单元文件及 9 份章末复习中的讲解、提示或来源说明。纠正 DRAM 地址位数与分时复用地址引脚的计算，区分 3.2.3 实验中的地址和读出的整数。继续沿用原有章节边界与试卷缺失标记。
- 复习卡支持翻面、自评与按筛选结果导出。恢复备份前校验数据，在同一事务替换记录。保存失败时提醒用户，停用单元的数据仍保留在备份中。
- 类型检查、生产构建、616 项单测和 24 项浏览器用例通过。153 条路由 × 3 档视口扫描结果及细节见 [测试记录](./ics-lab/docs/test-results.md)。

## 此前的发布记录（历史）

单元内容已全部落盘：125/125 个单元文件（第 1–9 章齐），27 种实验 kind 全部实现并注册，章末复习 9/9 已落盘。全站内容复核已完成（27 个小范围代理，覆盖第 1–6、8、9 章单元、8 套试卷、9 份章末复习；第 7 章此前已复核）。复核后实测：`tsc` 0 错、`vitest` 29 文件 615 项全通过、`gate:katex` 754 片段 0 失败、`gate:errata` 23 条 0 问题、`gate:coverage` 125/125 单元 · 520 道原创练习 · 558 张复习卡 · 128 个互动 · 8 套卷 72 题 209 小问 · 章末复习 9/9 · **问题 0**、`lint:content` **问题 0 · 提示 3**；布局扫描 153 路由 × 3 视口**问题 0**；e2e 13/13 通过。**复核后的内容已发布**：仓库 `teng78/ics-lab`（`main` = `db961d2`，`gh-pages` = `9f7349a`），线上 <https://teng78.github.io/ics-lab/>，线上冒烟 153 路由**问题 0**、144 个 js/css 与本地 `dist` 一致。

## 用户硬性规则（每次改动都不得突破）

1. 2026-12-27 范围已更新为第 1–12 章全部正文，含自身或所属节带星号的内容。只保留一份全书目录和全书进度，保留旧单元 ID。历史记录中的 125 个单元仅指初版。
2. 教材 PDF、页图、转写笔记、OCR 缓存只放 `materials/`（已 gitignore），**永不上传、不进版本库、不送外部 OCR/网盘/在线工具**。
3. 看不清一律标「未核实」，不许凭常识补写原文。
4. 试卷原件与解析留在本地（任务书原文）；**2026-12-16 用户明确覆盖该条：公开版要包含往年卷大章**（题面 + 逐题解析），仓库 `teng78/ics-lab` 公开，GitHub Pages 从 `gh-pages` 分支发布。教材 PDF 仍然永不上传。
5. 学习记录只存本机浏览器（IndexedDB 权威 + localStorage 镜像），提供带 `schemaVersion` 的 JSON 导出/导入。
6. 讲义内容用自己的语言重写，图表重绘；来源标注区分 `textbook` / `supplement` / `original` / `exam`。
7. 每节第一个 block 必须是「考点速览」callout（`tone:'tip'`）。
8. 原创练习与真题分别计数；真题不得当作原创题重复统计。
9. 不虚构考频：跨卷覆盖数是历史统计，不得说成下次考试概率。
10. 4.4.2 只讲风险原理与防御性理解，不制作攻击载荷、利用步骤或真实攻击实验。

## 资料与页码校准

### 教材

- 文件：`materials/textbook.pdf`（本地副本，源文件在 `E:\downloads\`）
- 2468 页，SHA-256 `4a4d31856213a10e4e822f5804551e7689580aa4133064ca78a84519738be83e`（与任务书一致）
- **文字层可用**（PyMuPDF 抽取为正确 Unicode；终端需 `PYTHONIOENCODING=utf-8` 否则显示乱码）。逐页文本在 `materials/textbook-text/pNNNN.txt`。
- PDF 内**同一节正文重复多份**（例：p27 是 p22 的副本）。任务书给出的「阅读页序」是首个副本，页码以任务书为准。
- 印刷目录 = PDF 第 2–10 页；星标在印刷目录里以 `*` 前缀标出（PDF 书签里没有星标，且书签缺 8.3/8.4/8.5 等父节点，**不能只用书签**）。
- 脚本 `scripts/build-toc.py` 产出 `materials/textbook-toc.json`（282 节点：12 章 / 68 节 / 190 小节 / 12 习题，23 个带星）与 `materials/toc-verify.txt`。
- 比对结果：**125/125 单元起始页与任务书一致，36 个正文节起始页全部一致，16 个排除根节点全部存在且带星**。
- 任务书明细表已落盘为 `materials/brief-units.json`（章节页、节页序、单元页、排除清单、4 处同页截断规则）。
- 图表需渲染原页核对：`python scripts/render_pdf_page.py materials/textbook.pdf <out.png> --printed <p> --offset <B> --dpi 170`（本题材零基索引 = PDF 页码 − 1）。

### 往年卷（8 套，均在 `materials/papers/`）

| paperId | 源文件 | 页数 | 文字层 | 备注 |
| --- | --- | ---: | --- | --- |
| `pp-2013ji` | 2013级试题答案.pdf | 5 | 中文映射错乱 | 答案册 |
| `pp-2014ji` | 2014级试题答案.pdf | 6 | 中文映射错乱 | 答案册 |
| `pp-2015ji` | 2015级试题答案.pdf | 4 | 中文映射错乱 | 答案册 |
| `pp-2017ji` | 2017级试题答案.pdf | 4 | 中文映射错乱 | 答案册 |
| `pp-2018ji` | 2018级试题答案.pdf | 4 | 无（纯扫描） | 答案册 |
| `pp-2021` | ICS-2021期末.pdf | 4 | 无（纯扫描） | 可能无随卷答案 |
| `pp-2023a` | 2_2023期末试题（A卷）_空白.pdf | 7 | 中文映射错乱 | 空白卷，无答案 |
| `pp-2024` | 2024.txt | — | 纯文本 | **回忆提纲，非试卷**：只有与其它卷的差异（选择题 1/2/4、栈帧改填空、x86-64 与 IA-32 三点区别） |

- 试卷 PDF 的中文文字层**不可用**（字体映射错乱），必须渲染成 PNG 逐页看图。
- `E:\downloads\八套试题及答案*.zip` 与本课程**无关**（内容是思政/法律常识模拟卷），不纳入。
- 名称中的「XXXX级」是年级不是考试年份；学年/学期以卷面为准（例：2013级那份卷面印的是 2014—2015 学年第 1 学期）。
- 转写规范：`materials/NOTES-SPEC-papers.md`；转写产物：`materials/notes/papers/<paperId>.md`（子代理产出，主会话登记）。

## 算法层现状

- `ics-lab/src/core/algorithms/x86/ia32.ts`：IA-32 教学机（AT&T、小端、32 位）。
  - 支持子集：mov / lea / add / sub / and / or / xor / cmp / test / imul / inc / dec / neg / not / shl / shr / sar / push / pop / jmp + 18 个条件跳转；子集之外抛 `UnsupportedInstructionError`，界面必须显示「尚未实现」。
  - 内存 = 基址 + `Uint8Array`，越界抛 `MemoryAccessError`（带十六进制范围提示），不截断。
  - 每步保留完整状态快照，可 `stepBack` / `goto` / `reset`；数据访存计数**不含取指**。
  - 支持标号（`1:` / `.L1:` / `1f` / `1b`）与真实控制流，`pc` 随状态推进；步数上限默认 1000，超限报「疑似死循环」。
  - `predictionTargets` / `changedTargets` / `checkPrediction`：预测校验完全由引擎状态判定，答案不写死在界面。
- `tests/x86-ia32.test.ts`（37 项）断言任务书第二节的 3.2.3 样板：6 步精确状态变化、leal 不读内存、第 3/4 步同值不同来源、首字节改 `2A` 后第 3 步 42 / 第 4 步 20、回退到第 5 步恢复四字节、比例限制 {1,2,4,8}、越界提示、不支持指令提示、8 位 `0x7F+1`→OF=1/CF=0 与 `0xFF+1`→OF=0/CF=1、有符号/无符号跳转对同一对位模式结论不同、imul 用 BigInt 精确判定溢出。
- 27 种实验 kind 全部有真实实现并注册在 `src/labs/algoRegistry.ts`（key 必须带引号，覆盖闸门用正则解析）：
  `vn-stepper`、`build-pipeline`、`layer-pairing`、`bit-inspector`、`ieee754`、`endian-viewer`、`alu-flags`、`x86-stepper`、`call-stack`、`control-flow`、`layout-viewer`、`bounds-demo`、`elf-viewer`、`symbol-resolver`、`relocation`、`loader`、`locality`、`dram`、`disk-timing`、`cache-sim`、`paging`、`tlb-cache`、`context-switch`、`event-cards`、`io-buffer`、`io-path`、`hello-timeline`。
- 算法实现分布在 `src/core/algorithms/{vn,pipeline,layers,bits,x86,layout,memory,elf,link,dram,disk,cache,paging,tlb,process,events,io}/`；每个 kind 都有对应 `tests/<kind>.test.ts`（任务书验收数据由算法算出并断言）。
- 契约文档：`materials/notes/LAB-CONTRACTS.md`（kind → params、验收数据、实现口径补充、replay 语义）。
  其中 `vn-stepper` 的 `replay.init` 是**整体替换**（必须写完整 `{ width, instructions, memory }`），其余 kind 才是局部覆盖 + 合并后重新校验。

## 应用层现状

- `ics-lab/`：Vite + React + TypeScript + KaTeX，`base: './'`，端口固定 4173（`--strictPort`），hash 路由（`src/routes.ts`）。
- `src/content/types.ts`：内容 schema（block 联合含独立 `figure` 块、`CodeBlock.note`、`FigureInline`、LabSpec、Exercise、Card、Paper/Question/SubQuestion 等）。
- `src/content/manifest/resolve.ts` + `textbook-toc.json` + `publish-config.json`：发布清单解析；`tests/manifest.test.ts`（24 项）覆盖 125 单元、各章 9/22/12/15/15/16/11/7/18、星标沿祖先链传播、精确覆盖（7.5.1 → 126、10.1.1+10.1.2 → 127）、`disabled` 移除子树、unitId 稳定。
- `src/content/index.ts`：`import.meta.glob('./units/*.ts')` 自动发现，新增单元只需加数据 + 内容文件，无需登记；`src/content/reviews/index.ts` 同理（`chapter` 与文件名不一致直接抛错）。
- `src/components/BlockRenderer.tsx` 渲染全部 block kind；`src/core/math/segments.ts` 是公式切分的唯一实现，RichText 与 `scripts/katex-check.ts` 共用。
- `src/labs/LabHost.tsx` + `algoRegistry.ts`：未注册的 kind 渲染「尚未实现」并被覆盖闸门抓到，不静默兜底。
- 闸门脚本：`scripts/{katex-check,coverage-report,errata-report,layout-scan,live-check}.ts`。


## 本轮改动（2026-12-16）

1. 清点资料：解压八套卷，识别 2024 为回忆提纲，确认另两个 zip 与本课程无关。
2. 抽取教材逐页文字层，验证 SHA-256 与页数。
3. 写 `scripts/build-toc.py`，生成原始目录并与任务书明细表逐项比对（125/125 一致）。
4. 写 `materials/NOTES-SPEC-papers.md` 与 `materials/brief-units.json`。
5. 派出 7 个转写子代理（`pp-2013ji` / `pp-2014ji` / `pp-2015ji` / `pp-2017ji` / `pp-2018ji` / `pp-2021` / `pp-2023a`），并行渲染看图转写。
6. 初始化 `ics-lab/` 工程骨架与 `.gitignore`。
7. 写 `ics-lab/src/content/types.ts`、`manifest/resolve.ts`、`textbook-toc.json`、`publish-config.json` 与 `tests/manifest.test.ts`（24 项全通过）。
8. 写 `ics-lab/src/core/algorithms/x86/ia32.ts`（IA-32 教学机）与 `tests/x86-ia32.test.ts`（37 项全通过）。
9. 修引擎语义：cmp 按 `dst − src` 置标志、移位位数 ≥ 位宽时结果移空、imul 溢出改用 BigInt 精确判定、`toSigned`/`setArithFlags` 的 32 位无符号比较（`& mask` 会得到有符号 int32）、`inc/dec` 的 OF 用 `>>> 1`、移位指令不参与寄存器位宽一致性检查、新增标号与真实控制流。
10. 修类型检查：习题节点的章号改为由编号推导、`parentOf.get()` 补 `?? null`；`test` 配置从 `vite.config.ts` 拆到独立 `vitest.config.ts`（避免 vitest 内置 vite 与项目 vite 的类型冲突）。
11. `pp-2021` 首次转写因子代理轮数耗尽失败，已按「每页只渲染一次、先写文件再复核」重新派发。
12. 写 `materials/notes/WAVE2-TASK.md`（单元写作任务书）、`materials/notes/LAB-CONTRACTS.md`（实验契约 + 实现口径补充 + replay 语义）、`materials/notes/REVIEW-AUTHORING.md`（章末复习规范），把单元/复习写作与算法实现解耦后分块派给子代理。
13. schema 增量补齐（纯新增，不破坏在飞行的代理文件）：`FigureBlock`（独立成块的图）、`FigureInline`（挂在 definition/theorem/example 上）、`CodeBlock.note`；`BlockRenderer` 同步渲染。
14. 27 种实验 kind 全部实现并注册（`src/core/algorithms/**` + `src/labs/**` + 各自 `tests/<kind>.test.ts`）。
15. 修公式切分吞字：AT&T 立即数 `$20` 在同一字符串出现两次会被当成一段行内公式，中间文字以 LaTeX `%` 注释形式在页面上消失。新增 `src/core/math/segments.ts`（候选含 CJK / 未转义 `%` / 反引号 / 结尾空白即判为字面文本），RichText 与 `scripts/katex-check.ts` 共用；`tests/math-segments.test.ts` 5 项锁行为。实测受影响候选 5 处，全部是 AT&T 误判，无合法公式被误伤。
16. 单元第 2 波：125/125 个单元文件全部落盘（第 1–9 章齐），章末复习已落盘 ch1/ch3/ch5/ch7/ch8。
17. 补扩展性回归测试的缺口：`tests/manifest.test.ts` 新增「停用入口单元 3.2.3 → 124 个单元且不留路由」与「进度分母 `UNIT_TOTAL` 来自清单解析结果」；新增 `tests/e2e/publish-scope.spec.ts`（被排除单元无路由与索引、进度分母 125、停用单元的记录在备份恢复后仍在）。
18. `.gitignore` 补 `.render` / `.tmp-*` / `tmp-render`，防止临时渲染产物与代理临时脚本进版本库。
19. 修真实 bug：`App` 在 `store.ready()` 之前就渲染页面，`UnitPage` 的笔记用懒初始化读存储，刷新后笔记显示为空（e2e「笔记、书签、已读在刷新后仍在」抓到）。改为就绪后再渲染页面，2/2 通过。
20. 补 `u-4-1-4` 缺定义块（教材 p657 未给递归调用的形式化定义，新增定义标 `supplement` 并写明依据）；`u-4-1-2`「高频错误项」改「常见错误项」。
21. 用真实引擎把全站 7 个 `call-stack` 实验跑到结束：全部正常停机、0 解析问题（ch4 代理中断前报告的 `leave` 落穿问题已在其单元实验里修掉）。
22. 章末复习补齐：ch2 / ch4 / ch6 / ch9 落盘，覆盖闸门 9/9、问题 0。ch4 代理明确说明教材第 4 章没有流水线 / 指令级并行内容，按「不许凭常识补写」未编造。
23. 内容复核回收：ch7 完成（只改 `u-7-1-1` 的 `MMU_FIGURE_SVG`，把 PA 箭头从第 3 格移回第 4 格）；**ch1+ch8、ch3、试卷核对 A、试卷核对 B 四个代理都撞到 150 轮上限，报告丢失、未完成**（输出文件为空）。试卷核对 A 中断时正在改 `pp-2017ji.ts`；该文件 `tsc` 通过、结构闸门通过，但内容是否改完**未复核**。
24. 修布局闸门的 518 条问题：全局 `th, td { min-width: 68px }`（宽表改为横向滚动，不再把列压到读不清）、`body { overflow-wrap: break-word }`（`.text、.rodata、…` 这类无断点的长串与 `4+6+2+…=100` 这类数字串不再撑破页面）、`.src` 徽标允许换行（`bookRef` 写得很长时不再溢出）、`.lab__regs` / `.iobuf__panel` 补 `overflow-x: auto`、打印样式里把 `min-width` 归零。复扫 2 条 → 再修 `#/cards`（卡片列表页原先直接渲染原文，`$…$` 以裸 TeX 形式出现并把整页撑宽 136px；改为走 `RichText`，并给 `.cards-page__list` / `.cards__grid` 加 `minmax(0, 1fr)`、`.card` 加 `overflow-x: auto`）。**最终 153 路由 × 3 视口问题 0。**
25. 修闸门误判：`layout-scan.ts` / `live-check.ts` 原先用 `body.innerText.includes('尚未实现')` 判未注册实验，而 3.3.1–3.3.3 的正文 legitimately 写了「MOVS / mul / ROL … 尚未实现」（教学机指令子集说明），被当成未注册 kind。改为查 `.lab--unimplemented` 节点数。
26. 回收 ch1+ch8 复核代理留下的 `materials/scratch/verify-ch1-ch8.ts`（代理撞轮数上限前写完但没跑）：主会话直接跑，**问题清单「无」**——ch1/ch8 全部 lab 的 params 被算法接受、全部练习的 `replay` 落在合法步数内、上下文切换与事件卡的复算结果与单元写出的数值一致。
27. 发布：`git init` + 首提 `60fcbbe`（325 个文件，无 `materials/` / `dist` / 二进制）→ `gh repo create teng78/ics-lab --public` 推 `main`；再用 `git worktree add --detach` + `checkout --orphan gh-pages` + `git rm -rf .` 清空后拷入 `dist/` 与 `.nojekyll`，强推 `gh-pages`（206 个文件：`.nojekyll` / `favicon.svg` / `index.html` / `assets/`），随后移除 worktree。Pages 源 = `gh-pages` 根目录，状态 `built`，线上 <https://teng78.github.io/ics-lab/>。
28. 修 `scripts/live-check.ts` 两处会误判的地方：① 指纹核验原先要求本地 dist 的每个 js/css 都出现在线上首页 HTML 里，而 143 个懒加载分片不在首页里，会全量误报——改为「首页引用的资源必须在本地 dist 存在」+「本地 dist 的每个 js/css 逐个带 `?v=` 与 `Cache-Control: no-cache` 请求线上，必须 200」；② 线上加载比本地慢，原先固定 `waitForTimeout(150)` 会把还没挂载的页面判成「没有 h1」——改为 `waitForSelector('h1', { timeout: 10000 })`。实测：153 路由 · 首页引用 2 个 · 逐个请求 144 个 · **问题 0**。
29. `npm run docs:report` 重新生成 `docs/coverage.md` / `docs/paper-points.md` / `docs/papers-checklist.md`（125/125 单元 · 8 套卷 · 84 个考点条目，内容与已提交版本一致）。
30. 全站内容复核收尾：把此前撞轮数上限的复核拆成 27 个小范围代理重派（每代理限定章节 / 单套卷 / 单份复习，要求先写报告文件再验算，增量追加），覆盖第 1–6、8、9 章单元、8 套试卷、9 份章末复习。报告在 `materials/notes/audit/*.md`；主要错因是来源页码漂移、重绘图与教材图不一致、`accepted` 数值算错。共改 88 个文件（+592 / −369）。
31. 复核查出的引擎缺陷：`pushl` 写栈单元却不计入「数据写」统计（`popl` 的读是计入的）。已在 `src/core/algorithms/x86/ia32.ts` 的 push 分支补记内存写；唯一记录旧口径的 `u-3-3-1` 实验 note 同步改写。
32. 复核查出的界面能力缺口：`X86StepperLab` 只有「改内存字节」「改地址表达式」，没有寄存器初值编辑，导致 u-3-1-1「把 ECX 改成别的值重跑」与 u-3-1-2「把 EDX 改成 20 再重跑」在页面上做不到。已补寄存器表下方的「改初值」一行（选寄存器 + 十进制 / 0x 十六进制 + 「设为初值」，改完机器重建并从第 1 步重新开始）；`u-3-1-2` 的程序改为第 2 步 `movl %ecx, %edx`（初值 ECX = 13），使该任务真的能翻转第 4 步的跳转；新增 `tests/e2e/unit-3-1-2.spec.ts`（3 项）锁行为。**注意：新按钮叫「设为初值」，不能叫「应用」——`unit-3-2-3.spec.ts` 用 `getByRole('button', { name: '应用' })`，同名会触发 Playwright 严格模式失败。**
33. 复核遗留项定夺：ch6 章末复习的 cache 真题回链删掉 `pp-2023a-Q6-6`（该题考 TLB 标记位数，primary 是 `u-7-2-4`，本章复习无 TLB 内容）；`u-6-4-4` 算法 Python 片段补 `lines[group_first + victim] = cands[victim]`（切片是副本，不写回则替换不生效）；ch9 章末复习 3 处 `"Hello world!"` 统一为教材 p2097 的全角 `！`；`pp-2024` 的 Q4 / Q5 `kind`（fill / short）是按回忆稿措辞推断的，已在题干与 `limitations` 里写明「卷面题型未核实」；`u-8-2-2` 的 `examFocus.refs` 补 `pp-2014ji-Q1-4`（该小问 points 里 `u-8-2-2` 为 primary，且 items 第 4 条正是它的口径）。
34. 试卷复核代理顺手改了两处页面显示（越界但合理，保留）：`PaperDetailPage` / `PapersPage` 对 `pages = 0` / `pdfPage = 0` 的 `pp-2024` 不再显示「卷面 p0」「0 页」，改为「卷面页码未核实」「无卷面页数（回忆稿）」「无」。
35. 把两个可复用工具从临时目录搬进仓库：`materials/scratch/audit-lint.ts` → `ics-lab/scripts/content-lint.ts`（`npm run lint:content`）、`materials/scratch/dump-labs.ts` → `ics-lab/scripts/lab-dump.ts`（`npm run dump:labs`，需先起 `npm run preview`）。临时目录随本轮清理删除，这两个工具是复核工作流的一部分，保留。
36. 复测整套闸门并更新 `ics-lab/docs/test-results.md`（含布局扫描首跑 1 条冷启动偶发、空载重跑为 0 的过程，以及 `gate:live` 本轮未运行的原因）。
37. 用户授权后发布复核成果：`main` 提交 `db961d2`（93 个文件）→ 推 `origin/main` → `npm run build` → 临时 worktree + `--orphan` 分支拷 `dist/` 与 `.nojekyll` → 强推 `origin/gh-pages`（`9f7349a`，206 个文件，顶层只有 `.nojekyll` / `assets` / `favicon.svg` / `index.html`）→ 移除 worktree 与临时分支。隐私核验：`git ls-files materials dist` 为 0。
38. 修 `scripts/live-check.ts` 的指纹核验盲区：原先用 `page.goto(BASE + '/')` 读首页 HTML，CDN 缓存的旧 `index.html` 会让新包被误判成「线上资源在本地 dist 里找不到」。改为 `context.request.get(BASE + '/?v=' + stamp, { headers: { 'Cache-Control': 'no-cache' } })`（与逐个请求 js/css 的做法一致）。修后线上冒烟 153 路由**问题 0**。

## 进行中 / 待办

- [x] 布局扫描重跑确认 0 问题
- [x] 跑整套闸门并把真实数字写进 `docs/test-results.md`（未运行的已显式标注）
- [x] `npm run docs:report` 重新生成 `docs/coverage.md`、`docs/paper-points.md`、`docs/papers-checklist.md`
- [x] 发布到 `teng78/ics-lab` 的 `gh-pages` 分支 + 线上冒烟 + 资源指纹核对 + 隐私核验（本地 `git ls-files materials dist` 为空；远端 `gh-pages` 无教材/试卷/笔记文件）
- [x] 交付：`README.md`（已补线上地址与实际发布命令）、`ics-lab/ADD-CONTENT.md`、来源索引 `docs/sources.md`、覆盖表、试卷清单、考点统计、测试结果
- [x] **全站内容复核**（27 个小范围代理，报告在 `materials/notes/audit/*.md`；复核代理明确留下的「未核实」全部保留，未凭常识补写）
- [x] 清理临时产物：`materials/scratch/**`、`materials/audit-dump/**`、`materials/_tmp_*.txt`、`materials/_tmp_render`、`materials/tmp-render`、`.render`、`.tmp-pages`、`.tmp-render`、`.tmp_render`、`tmp-render`、`ics-lab/tmp`、`ics-lab/test-results`（`materials/` 本体是后续复核要用的本地资料，保留；实验导出可用 `npm run dump:labs` 重新生成）
- [x] **复核后的内容已发布**：`main` = `db961d2`，`gh-pages` = `9f7349a`，线上冒烟 153 路由问题 0、144 个 js/css 与本地 `dist` 一致；`git ls-files materials dist` 为空

## 协作约定

- 只有主会话改：`PROGRESS.md`、`ics-lab/src/content/manifest/*`、`ics-lab/src/content/types.ts`、`ics-lab/src/labs/algoRegistry.ts`、`ics-lab/src/components/*`、`ics-lab/src/core/math/*`、`ics-lab/scripts/*`、`ics-lab/package.json`、`ics-lab/src/styles/app.css`、路由、`README.md`、`.gitignore`。
- 子代理只写：`materials/notes/**`（转写）、`ics-lab/src/content/units/**`（单元内容）、`ics-lab/src/content/reviews/data/**`（章末复习）、`ics-lab/src/core/algorithms/**` 与 `ics-lab/src/labs/**`（算法与实验组件，及其 `tests/`）。
- 临时脚本放 `materials/scratch/`，用完删除；`scripts/` 只放可复用的工具。
- 含 `\\` 的脚本不用 bash heredoc 落盘，用 Write/Edit 工具。
- 子代理并发上限 20（`QODERCN_CLI_MAX_CONCURRENT_SUBAGENTS`），超限的派发会失败；任务拆小、要求「先写文件再自检」。
- 每次改动后必须跑：`npm run typecheck`、`npm run test`、`npm run gate:katex`、`npm run gate:coverage`、`npm run build`；改内容还要跑 `npm run lint:content`；发布前再跑布局扫描、Playwright 与线上冒烟。
- 复核报告一律写进 `materials/notes/audit/<范围名>.md`（开工先建文件，每复核完一个单元 / 一套卷 / 一份复习就追加一段）；任务书在 `materials/notes/audit/BRIEF*.md`。
- 改完内容必须更新本文件。

## 坑清单（本项目实际踩过的）

- TS 单引号字符串里的 LaTeX：`\{` 会被当成恒等转义吞掉反斜杠，源文件要写 `\\{`；撇号写 `\'`。
- 含 `\\` 的脚本不能用 bash heredoc 写，用 Write/Edit 工具落盘。
- **AT&T 立即数 `$20` 与行内公式冲突**：同一字符串里两个 `$` 会被切分成一段公式，中间文字因 LaTeX `%` 注释在页面上消失。切分规则已在 `src/core/math/segments.ts` 加保护；写内容时仍要避免一句里出现两个 `$`。
- `code.lines` / `pseudocode` / `python` 不经过 RichText，里面的 `$` 不会被当公式；但 `caption`、`label`、`alt` 也不经过 RichText。
- 后台跑 `npx playwright test | tail` 时输出要等进程结束才落盘，容易误判为卡住；不要接 `tail`。
- 只改 hash 的 `page.goto` 不会整页重载；核验新构建要带查询参数或强制刷新。
- 并行跑构建 / 冒烟 / 额外浏览器会话会让 e2e 偶发失败（页面未挂载）；判定偶发要单独重跑 + 空载重跑整套，并把过程写进测试汇总。
- 覆盖闸门用正则 `/['"]([^'"]+)['"]\s*:/g` 解析注册表，**registry 的 key 必须带引号**。
- e2e 走系统 Chrome（`channel: 'chrome'`），不要联网下载 chromium 二进制。
- 页面必须在 `store.ready()` 之后渲染：用 `useState(() => store.get(...))` 懒初始化读本机记录的组件，在存储就绪前挂载会读到空值且不再同步（笔记刷新后消失就是这个原因）。
- 表格列被压到读不清的根因是 `.table { width: 100% }` 没有列下限：加 `th, td { min-width: 68px }` 后宽表改为横向滚动。**加了列下限就必须确认每个表格都在带 `overflow-x: auto` 的容器里**（`.table-scroll` / `.lab__trace` / `.lab__regs` / `.iobuf__panel`），否则会从「列被挤压」变成「整页横向溢出」。
- 中文里夹 ASCII 的串可能完全没有断点：`.text、.rodata、.data…`（`、` 是 CL、`.` 是 IS，UAX #14 禁止在它们前面断行）和 `4+6+2+…=100`（数字串）都会把整行撑破，必须靠 `overflow-wrap: break-word` 兜底。
- 判「尚未实现」不能搜正文：3.3.x 的正文本来就写了「MOVS / mul / ROL 尚未实现」来说明教学机指令子集，闸门要查 `.lab--unimplemented` 节点。
- 线上冒烟的指纹核验不能只看首页 HTML：懒加载分片（`u-*.js` / `pp-*.js` / `ch*.js`）不在首页里，要逐个带 `?v=` 请求核对是否 200。
- 读线上首页 HTML 本身也要带 `?v=` + `Cache-Control: no-cache`：`page.goto` 拿到的是 CDN 缓存的旧 `index.html`，会把刚发布的包误判成「线上资源在本地 dist 里找不到」。
- 线上加载比本地慢，固定 `waitForTimeout` 会把未挂载页面误判成「没有 h1」；改为 `waitForSelector('h1', { timeout })`。
- 后台命令接 `| tail` 会把输出憋到进程结束才落盘（live-check 那次输出文件一直是空的）；后台跑闸门不要接 `tail`。
- `gh api` / `git push` 偶发 `EOF` / `TLS connect error`（网络抖动），直接重试即可，不要当成权限或配置问题。

