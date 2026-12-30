/**
 * 往年卷：pp-2014ji（卷面「计算机系统基础（A 卷）」，2015—2016 学年第 1 学期）。
 *
 * 题面与红色参考答案逐字转写自 `materials/notes/papers/pp-2014ji.md`（据原卷 PDF 逐页转写）。
 * 卷面无参考答案的小问，答案由本站按教材独立推导，并在 `answer.origin` 写明依据。
 */

import type { Paper } from '../../types';

const paper: Paper = {
  paperId: 'pp-2014ji',
  title: '计算机系统基础（A 卷）',
  subtitle: '2014 级资料（按文件名）· 2015—2016 学年第 1 学期期末考试 · 开卷',
  guide: {
    title: '2014 级计算机系统基础 A 卷逐题详解',
    file: './papers/pp-2014ji-guide.md',
    filename: '2014级计算机系统基础A卷逐题详解.md',
    aliases: [
      '2014级A卷', '2014级逐题精讲', '2014级精讲', '2014精讲', '2014级逐题详解', '2014级详解', '2014详解',
      'add 栈帧', 'add 反汇编', 'guess 重定位', 'sum1_matrix', 'sum2_matrix', '067AH 查表', '2015—2016学年第1学期A卷',
    ],
    // 第 2 题按卷面出现顺序区分两个「3」。第 7 题的三段程序分别对应 A、B、C。
    anchors: Object.fromEntries([
      ['q11', 'q12', 'q13', 'q14', 'q15'],
      ['q21', 'q22', 'q23', 'q24', 'q25'],
      ['q31', 'q32'],
      ['q41', 'q42'],
      ['q51', 'q52', 'q53'],
      ['q61', 'q62', 'q63'],
      ['q7a', 'q7b', 'q7c'],
    ].flatMap((parts, index) => {
      const id = 'pp-2014ji-Q' + (index + 1);
      return [[id, 'q' + (index + 1)], ...parts.map((anchor, i) => [id + '-' + (i + 1), anchor])];
    })),
    anchorLabels: {
      q23: '栈帧与变量 i', q24: '标志位与 jle', q32: '六处重定位', q63: '067AH 查表过程',
      q7a: '程序 A 详解', q7b: '程序 B 详解', q7c: '程序 C 详解',
    },
    additionalOrigins: {
      addasm: 'pp-2014ji-Q2', stack: 'pp-2014ji-Q2-3', relfields: 'pp-2014ji-Q3-2',
    },
  },
  sourceFile: '2014级试题答案.pdf',
  pages: 6,
  totalScore: null,
  dataStatus: 'partial',
  limitations: [
    '卷头未印总分、考试时间与适用年级（登分表只有「题号」「分数」两行，「年级」栏为空白横线），三项均无法核实。',
    '文件名与卷面不一致：文件名写「2014级试题答案」，卷面学年为「2015—2016 学年第 1 学期」，全卷未出现「2014 级」字样；卷别只印「（A 卷）」，未印「答案册」或「参考答案」字样，参考答案以红色字直接排在对应题目下方。',
    '页眉印「2010 年 6 月 计算机组织与系统结构 期末考试试卷」，与卷头科目名「计算机系统基础」及学年均不一致（疑为旧模板残留）。',
    '页脚印「第 1 页 共 5 页」…「第 6 页 共 5 页」，PDF 实际 6 页。',
    '登分表题号栏印到「十二」，卷面实际只有「一」至「七」七个大题，八至十二无对应题目。',
    'Q1-3、Q3-1、Q3-2、Q4-1、Q4-2、Q5-1、Q5-2、Q5-3 八个小问卷面无任何红色参考答案文字，本卷对应答案为独立推导。',
    'Q2-1 卷面参考答案仅印「略」，未给出具体步骤，本卷步骤为独立推导。',
    'Q2 小问编号序列为 1、2、3、3、5（缺「4」，「3」出现两次），按卷面逐字保留原编号，未补号。',
    'Q2-3 参考答案栈帧图右侧标注逐字为「sum 的栈帧」，与本题函数名 add 不一致；已逐字转写并在答案中注明。',
    'Q2-2 参考答案第 4 行逐字印作「prinft」（卷面笔误，应为 printf）；已逐字转写并在答案 origin 中注明。',
    'Q2-4 参考答案中「M[R（%ebp）+8]」一处括号为全角/半角混排，按图面逐字转写，未作规范化。',
    'Q7 参考答案中 C 的第二行逐字印作「World!」（首字母大写），与程序中的小写 world! 不一致；已逐字转写并在答案中注明。',
    'Q6-3 参考答案中的三处位串（0000 0110 0111 1010B、111 1010B、11001 111 1010B）按原文逐字转写，本站复算后均正确。',
    'Q7 卷面整题无小问编号，本站按卷面自带标签 A / B / C 拆成三个小问，未新增题面内容。',
  ],
  overview: {
    structure:
      '全卷七个大题：一 简答题 5 小问（每题 4 分，共 20 分，PDF 第 1 页）；二 综合题 5 小问（读 main.c / test.c 与 add 函数反汇编，跨第 1–3 页）；三 综合题 2 小问（可重定位目标文件、符号属性表、重定位，跨第 3–4 页）；四 综合题 2 小问（4 路组相联 cache 地址划分与命中判断，第 4 页）；五 计算题 3 小问（矩阵求和 cache 缺失率，大题 9 分，第 4 页）；六 综合题 3 小问（TLB + 页表 + L1 Data Cache，大题 10 分，第 5 页）；七 分析题（三个 I/O 程序 A/B/C 的输出，5 分，跨第 5–6 页）。登分表题号栏印到「十二」，但卷面只有「一」至「七」。',
    pointDistribution:
      '一：每题 4 分，共 20 分。二：逐问标注 4 / 8 / 4 / 10 / 8，卷面未印合计（逐问相加为 34）。三：逐问标注 5 / 7，卷面未印合计（逐问相加为 12）。四：逐问标注 4 / 6，卷面未印合计（逐问相加为 10）。五：大题合计 9 分，逐问未标分值。六：大题合计 10 分，逐问未标分值。七：5 分。卷头与登分表均未印总分。',
    perQuestionOneLine: [
      { questionId: 'pp-2014ji-Q1', line: '五个概念简答（DMA、陷阱指令、重定位原因、异常控制流原因、快表），每题 4 分，答全要点即可。' },
      { questionId: 'pp-2014ji-Q2', line: '读 main.c / test.c 与 add 反汇编：小端排字节、IEEE 754 算 -0.75、画 IA-32 栈帧、判 EFLAGS 与 jle、认寻址方式与 leave / ret。' },
      { questionId: 'pp-2014ji-Q3', line: 'main.o / guess.o 的符号属性填表，以及 main.o 中 6 处需要重定位的偏移与目标符号。' },
      { questionId: 'pp-2014ji-Q4', line: '12 位物理地址按 1 / 3 / 8 位切成块内偏移、行索引、标记，再查 4 路组相联表判命中并取字节。' },
      { questionId: 'pp-2014ji-Q5', line: '三组 ROWS / COLS 设置下 sum1_matrix / sum2_matrix 的 cache 缺失率，均为 12.5%（每块 8 个 int，首访缺失、其余 7 次命中）。' },
      { questionId: 'pp-2014ji-Q6', line: '16 位虚拟地址切 9 / 7 位、12 位物理地址切 5 / 7 位；067AH 经 TLB 缺失、查页表、L1 cache 命中，取出 4AH。' },
      { questionId: 'pp-2014ji-Q7', line: 'stdout 行缓冲、stderr 无缓冲，决定 A / B / C 三段输出的先后顺序。' },
    ],
    easyLosses: [
      'Q2-2 字节序方向写反（大端会写成 00 00 00 03），4 个字节全错。',
      'Q2-2 把 unsigned char 的打印值写成 -1（实际是 255），丢 2 分。',
      'Q2-4 只答 ZF / SF，漏掉 CF / OF，或把 jle 当成「小于则跳转」。',
      'Q3-2 漏掉两处字符串常量地址的重定位（只写 3 个 call 和 1 个 mov）。',
      'Q4-2 只比 Tag 不看 Valid 位，0x01A 会误判成命中。',
      'Q5 把块内 int 个数（32B / 4B = 8）或 cache 行数（32KB / 32B = 1024）算错。',
      'Q6-3 把 TLB 组索引取成虚页号的高 2 位，或把 cache 标记位数算成 4 位（应为 12 − 4 − 2 = 6）。',
      'Q1-4 列举异常原因不足五条。',
    ],
    reviewRoute: [
      '第 2 章：小端排列（2.5.2）、IEEE 754（2.3.3）、C 语言整数转换（2.2.2）→ 对应 Q2-2。',
      '第 3 章：寻址方式（3.2.3）、程序执行流控制指令（3.3.4）；第 4 章：IA-32 过程调用约定（4.1.1）、非静态局部变量的存储分配（4.1.5）→ 对应 Q2-3 / Q2-4 / Q2-5。',
      '第 5 章：符号和符号表（5.3.1）、重定位信息与重定位过程（5.4.1 / 5.4.2）→ 对应 Q1-3、Q3-1、Q3-2。',
      '第 6 章：cache 基本工作原理与映射方式（6.4.1 / 6.4.2）、程序访问的局部性（6.1.4）→ 对应 Q4-1、Q4-2、Q5。',
      '第 7 章：页式虚拟存储地址转换（7.2.3）、快表（7.2.4）、CPU 访存过程（7.3.2）→ 对应 Q1-5、Q6。',
      '第 8 章：异常和中断的基本概念与分类（8.2.1 / 8.2.2）→ 对应 Q1-2、Q1-4。',
      '第 9 章：设备驱动程序中的 DMA 控制 I/O（9.3.2）、C 标准 I/O 库函数的缓冲（9.2.4）→ 对应 Q1-1、Q7。',
      '第 1 章与 5.1：从源程序到可执行文件（1.2.2）、编译和汇编（5.1.1）→ 对应 Q2-1。',
    ],
  },
  questions: [
    /* ============================== 一 ============================== */
    {
      questionId: 'pp-2014ji-Q1',
      originalNumber: '一',
      kind: 'short',
      score: 20,
      pdfPage: 1,
      stem: '一、简答题（每题 4 分，共 20 分）',
      subQuestions: [
        {
          subId: 'pp-2014ji-Q1-1',
          originalNumber: '一、1',
          score: 4,
          prompt: '1、DMA 方式实现系统 I/O 的特点是什么？',
          analysis: [
            {
              title: '拆问法',
              method: '问「特点」就按「谁和谁之间、由谁传、一次传多少、CPU 干什么」四要素作答。',
              result: '要点：I/O 设备与主存之间、由 DMA 硬件（DMA 控制器）直接成批传送数据，CPU 只在初始化和「DMA 结束」中断时介入。',
              basis: '教材 9.3.2 设备驱动程序（图 9.16 DMA 控制 I/O 过程，p1976）',
            },
            {
              title: '补齐卷面答案没写全的部分',
              method: '按教材补「数据传送不消耗处理器周期」「若 CPU 也要访存则与 DMA 争用存储器带宽」两条。',
              substitution: 'CPU 参与环节 = DMA 初始化 + 启动传送命令 + 处理 DMA 结束中断',
              result: 'CPU 用于 I/O 的开销非常小，但 DMA 结束仍需一次中断。',
              basis: '教材 p1976',
            },
          ],
          answer: {
            value: 'DMA 方式：I/O 设备和内存间直接通过 DMA 硬件批量传输数据。',
            status: '随卷参考答案',
            origin: '原卷 2014级试题答案.pdf 第 1 页该小题下方的红色参考答案（逐字）',
          },
          commonErrors: [
            '只写「不经过 CPU」而漏掉「DMA 硬件」和「批量」两个得分点。',
            '把 DMA 说成「不需要中断」——DMA 传送结束仍要靠中断通知 CPU。',
            '把 DMA 与中断控制 I/O 方式混淆（中断方式仍要 CPU 逐字/逐批搬运）。',
          ],
          points: [
            { unitId: 'u-9-3-2', role: 'primary' },
            { unitId: 'u-9-1', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2014ji-Q1-2',
          originalNumber: '一、2',
          score: 4,
          prompt: '2、什么是陷阱指令？它的作用是什么？',
          analysis: [
            {
              title: '先给定义再给作用',
              method: '「陷阱指令」= 用户程序中用来主动陷入内核的指令；作用 = 请求操作系统服务。',
              result: '用户程序执行陷阱（自陷）指令 → 处理器切换到内核态 → 内核按系统服务编号执行相应服务例程。',
              basis: '教材 8.2.1 异常和中断的基本概念（p1744）、8.2.2 异常的分类（p1745）',
            },
            {
              title: '与故障、终止区分',
              method: '陷阱属于内部异常的一类，返回地址指向陷阱指令的下一条指令；故障返回到引起故障的指令；终止不返回。',
              result: '陷阱是「有意为之」的异常，系统调用、单步调试都靠它实现。',
              basis: '教材 p1745',
            },
          ],
          answer: {
            value: '用户程序需通过自陷指令向操作系统提供系统服务对应的编号来使用内核提供的相应服务。',
            status: '随卷参考答案',
            origin: '原卷 2014级试题答案.pdf 第 1 页该小题下方的红色参考答案（逐字）',
          },
          commonErrors: [
            '把陷阱等同于「程序出错」，漏掉「主动请求内核服务」这一层。',
            '只答「什么是」不答「作用」，4 分题会丢一半。',
            '把陷阱与故障、终止混为一谈（陷阱返回到下一条指令继续执行）。',
          ],
          points: [
            { unitId: 'u-8-2-1', role: 'primary' },
            { unitId: 'u-8-2-2', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2014ji-Q1-3',
          originalNumber: '一、3',
          score: 4,
          prompt: '3、解释在程序链接过程中需要进行重定位的原因？',
          analysis: [
            {
              title: '定位问题',
              method: '问「为什么链接时要改地址」，先说清链接前后地址是怎么变的。',
              result: '汇编器/编译器生成的可重定位目标文件各节都从地址 0 开始编址，各模块的节地址相互独立。',
              basis: '教材 5.2.2 可重定位文件格式（p988）、5.1.1 编译和汇编（p975）',
            },
            {
              title: '原因一：模块拼接后地址变了',
              method: '链接器把各模块的 .text / .data / .bss 依次拼接，每个模块的节被安排到不同的起始地址。',
              substitution: '目标文件中 call swap 的位移字段按「模块内偏移 + 0」生成；拼接后该指令所在位置变成 模块起始地址 + 节内偏移',
              result: '原来按 0 编址算出的地址字段全部失效，必须按最终地址重新计算。',
              basis: '教材 5.4.1 重定位信息（p1083）',
            },
            {
              title: '原因二：装入地址还可能再变',
              method: '可执行文件加载到内存时，实际装入地址可能与链接时假定的地址不同（如位置无关可执行文件、动态加载）。',
              result: '因此地址字段要么在链接时一次改到位，要么保留重定位信息到加载时再改一次。',
              basis: '教材 5.4.2 重定位过程（p1083）、5.7.1 可执行文件的加载（p1177）',
            },
          ],
          answer: {
            value:
              '汇编器和编译器生成的目标模块各节都从地址 0 开始编址、彼此独立，而链接器把各模块拼接后，每个模块的节被分配到不同的起始地址；可执行文件装入内存时实际地址还可能与链接地址不同。因此指令和数据中引用符号的地址字段必须按最终地址修正，这就是链接时需要重定位的原因。',
            status: '独立推导',
            origin: '原卷第 1 页该小题下无任何红色参考答案文字；依据教材 5.4.1 重定位信息 / 5.4.2 重定位过程（p1083 起）与 5.2.2 可重定位文件格式（p988）独立推导',
          },
          commonErrors: [
            '只写「因为地址变了」，没说清「目标文件从 0 编址、模块拼接后各节起始地址不同」。',
            '把重定位与符号解析混为一谈（符号解析是「这个符号定义在哪」，重定位是「把地址字段改成多少」）。',
            '漏掉「加载时可能还要再重定位」这一层原因。',
          ],
          points: [
            { unitId: 'u-5-4-1', role: 'primary' },
            { unitId: 'u-5-4-2', role: 'secondary' },
            { unitId: 'u-5-2-2', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2014ji-Q1-4',
          originalNumber: '一、4',
          score: 4,
          prompt: '4、请列举至少五种会导致异常控制流的原因。',
          analysis: [
            {
              title: '按「内部异常 / 外部中断」两类分着写',
              method: '先写内部异常（由指令执行引起），再写外部中断（由外部事件引起），各写三条以上即可凑够五条。',
              result: '内部异常：溢出、除数为 0、非法指令、缺页、地址越界、堆栈溢出、断点设置；外部中断：打印机缺纸、电源掉电、硬件故障、定时时间到。',
              basis: '教材 8.2.2 异常的分类（p1745）、8.2.3 中断的分类（p1748）',
            },
            {
              title: '数量检查',
              method: '题目要求「至少五种」，写满五条并保证每条都是真正的异常/中断事件。',
              result: '注意函数调用、普通跳转属于正常控制流，不算异常控制流。',
              basis: '教材 8.1.2 进程的逻辑控制流（p1724）',
            },
          ],
          answer: {
            value: '如溢出、缺页、越界、非法指令、除数为 0、堆栈溢出、断点设置、打印机缺纸、电源掉电、硬件故障、采用时间到等。',
            status: '随卷参考答案',
            origin: '原卷 2014级试题答案.pdf 第 1 页该小题下方的红色参考答案（逐字；末项按卷面逐字为「采用时间到」）',
          },
          commonErrors: [
            '把函数调用、条件跳转也当成异常控制流。',
            '只写三四条，不满足「至少五种」。',
            '把异常与中断混为一谈（缺页、除数为 0 属内部异常；打印机缺纸、掉电属外部中断）。',
          ],
          points: [
            { unitId: 'u-8-2-2', role: 'primary' },
            { unitId: 'u-8-2-1', role: 'secondary' },
            { unitId: 'u-8-2-3', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2014ji-Q1-5',
          originalNumber: '一、5',
          score: 4,
          prompt: '5、什么是快表？',
          analysis: [
            {
              title: '一句话定义',
              method: '快表（TLB）= 存放近期使用的页表项的高速缓存，是「页表在高速缓存中的镜像」。',
              result: 'TLB 命中时直接得到页框号，省掉一次访问主存页表；未命中再查页表并把该项装入 TLB。',
              basis: '教材 7.2.4 快表（p1560）',
            },
            {
              title: '划清与 cache 的界限',
              method: 'TLB 缓存的是「页表项（虚页号 → 页框号）」，不是普通数据。',
              result: '说「快表就是 cache」是错的：快表是地址转换部件，cache 是数据/指令缓存。',
              basis: '教材 7.2.4、7.3.2 CPU 访存过程（p1588）',
            },
          ],
          answer: {
            value: '活跃页表在高速缓存中的镜像。',
            status: '随卷参考答案',
            origin: '原卷 2014级试题答案.pdf 第 1 页该小题下方的红色参考答案（逐字）',
          },
          commonErrors: [
            '把快表说成数据 cache 的一部分（快表缓存的是页表项）。',
            '漏掉「活跃 / 近期使用」这层含义。',
            '只写「页表的缓存」而不说缓存的是页表项（虚页号到页框号的映射）。',
          ],
          points: [{ unitId: 'u-7-2-4', role: 'primary' }],
        },
      ],
      summary:
        '看见「简述 / 解释 / 列举」类问法 → 先给定义，再补作用或分类，最后数够条数 → 最容易错在只写一句话就收笔（漏掉「作用」）、列举不足五条、以及把相邻概念（陷阱 vs 故障、DMA vs 中断 I/O、快表 vs cache）混为一谈。',
      pitfalls: [
        '四个小问都是 4 分，答案要写成 2–3 个得分点，不能只写一句。',
        'Q1-3 卷面没有参考答案，答题时按「模块从 0 编址 → 拼接后地址变化 → 装入地址还可能变化」三层写。',
        'Q1-4 明确要求「至少五种」，写五条以上再收笔。',
      ],
      unitLinks: ['u-9-3-2', 'u-8-2-1', 'u-8-2-2', 'u-8-2-3', 'u-5-4-1', 'u-5-4-2', 'u-5-2-2', 'u-7-2-4'],
      source: { tag: 'exam', note: '题面与参考答案转写自 materials/notes/papers/pp-2014ji.md（据原卷 PDF 第 1 页）' },
    },

    /* ============================== 二 ============================== */
    {
      questionId: 'pp-2014ji-Q2',
      originalNumber: '二',
      kind: 'program',
      pdfPage: 1,
      shared: `共用材料 A / B（卷面第 1 页左右两框，main.c 与 test.c 逐行含原印行号，见下方代码块）。

共用提示（卷面）：请回答如下问题（提示：IA-32 为小端方式，字长为 32 位，即 sizeof(int)=4，虚拟地址空间中的只读数据和代码段、可读写数据段都按 4KB 边界对齐）

共用材料 C（卷面「下图」：add 函数反汇编结果，AT&T 语法；原文 804842f 行行首带绿色高亮标记，其下有一条横线）：

0804841c <add>:
804841c:   55                          push    %ebp
804841d:   89 e5                       mov     %esp,%ebp
804841f:   83 ec 10                    sub     $0x10,%esp
8048422:   c7 45 fc ff ff ff ff        movl    $0xffffffff,-0x4(%ebp)
8048429:   83 7d 08 00                 cmpl    $0x0,0x8(%ebp)
804842d:   7e 0b                       jle     804843a <add+0x1e>
804842f:   8b 45 0c                    mov     0xc(%ebp),%eax
8048432:   8b 55 08                    mov     0x8(%ebp),%edx
8048435:   01 d0                       add     %edx,%eax
8048437:   89 45 fc                    mov     %eax,-0x4(%ebp)
804843a:   8b 45 fc                    mov     -0x4(%ebp),%eax
804843d:   c9                          leave
804843e:   c3                          ret
804843f:   90                          nop`,
      stem: '二、一个 C 语言程序有两个源文件：main.c 和 test.c，它们的内容如下图所示',
      code: {
        lang: 'c',
        lines: [
          '/* main.c */',
          '1      #include <stdio.h>',
          '2',
          '3      int add(int a, int b);',
          '4      int a[2]={-1, 3};',
          '5      float b[2] = {-1.5, -0.75}',
          '6      void main( )',
          '7      {',
          '8              add(a[0],b[1]);',
          '9              unsigned char val=a[0];',
          '10             printf("val=%d\\n",val);',
          '10     }',
          '/* test.c */',
          '1',
          '2',
          '3      int val=0;',
          '4      int add(int a, int b)',
          '5      {',
          '6              int i=-1;',
          '7              if(a>0)',
          '8                  i= a+b;',
          '9              return i;',
          '10     }',
        ],
      },
      subQuestions: [
        {
          subId: 'pp-2014ji-Q2-1',
          originalNumber: '二、1',
          score: 4,
          prompt: '1、请简述从 C 语言源程序到可执行文件 test 的转换需要经过哪些步骤？（4 分）',
          analysis: [
            {
              title: '按教材四步列',
              method: '「源程序 → 可执行文件」的标准链路是 预处理 → 编译 → 汇编 → 链接。',
              result: '预处理（cpp）处理 #include 与宏，生成 .i；编译（cc1）把 C 翻译成汇编语言 .s；汇编（as）把汇编语言翻译成可重定位目标文件 main.o / test.o；链接（ld）把目标文件与库函数（如 printf 所在的 libc）合并成可执行文件 test。',
              basis: '教材 1.2.2 从源程序到可执行文件（p43）、5.1.1 编译和汇编（p975）、5.1.2 可执行文件的生成（p976）',
            },
            {
              title: '写出每步的产物',
              method: '每一步都写「谁干、产出什么」，避免只写「编译链接」两个词。',
              substitution: 'main.c → main.i → main.s → main.o；test.c 同理；main.o + test.o + libc → test',
              result: '四步齐全即可拿满 4 分。',
              basis: '教材 p43',
            },
          ],
          answer: {
            value:
              '原卷参考答案仅印「略」。独立推导：预处理（处理 #include、宏等，生成 .i）→ 编译（把 C 源程序翻译成汇编语言 .s）→ 汇编（把汇编语言翻译成可重定位目标文件 main.o、test.o）→ 链接（把目标文件与库函数（如 printf 所在的 C 标准库）链接成可执行文件 test）。',
            status: '独立推导',
            origin: '原卷第 1 页该小题下的红色参考答案逐字只有「略」两字，未给出步骤；步骤按教材 1.2.2 从源程序到可执行文件（p43）与 5.1.1 编译和汇编（p975）独立推导',
          },
          commonErrors: [
            '漏掉预处理这一步。',
            '把「编译」和「汇编」的顺序颠倒。',
            '只写「编译、链接」两步，没有写出中间产物。',
          ],
          points: [
            { unitId: 'u-1-2-2', role: 'primary' },
            { unitId: 'u-5-1-1', role: 'secondary' },
            { unitId: 'u-5-1-2', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2014ji-Q2-2',
          originalNumber: '二、2',
          score: 8,
          prompt:
            '2、如图所示程序片段，已知数组 a 首址为 0x080496dc，则 0x080496e0 到 0x080496e3 每个单元的内容依次是什么？假设数组 b 的首地址是 0x080496e4，则 0x080496e8 到 0x080496eb 每个单元的内容依次是什么？变量 val 的机器值是多少？printf 语句打印出的值是多少？（8 分）',
          analysis: [
            {
              title: '先把地址落到数组元素上',
              method: 'sizeof(int)=4，数组 a 首址 0x080496dc，所以 a[0] 占 0x080496dc–0x080496df，a[1] 占 0x080496e0–0x080496e3；数组 b 首址 0x080496e4，b[0] 占 0x080496e4–0x080496e7，b[1] 占 0x080496e8–0x080496eb。',
              substitution: 'a[1] = 3；b[1] = -0.75（float b[2] = {-1.5, -0.75}）',
              result: '0x080496e0 起存的是 a[1]=3，0x080496e8 起存的是 b[1]=-0.75。',
              basis: '共用材料 A（main.c 第 4、5 行）与卷面提示 sizeof(int)=4',
            },
            {
              title: 'a[1]=3 的机器值与小端排列',
              method: '3 的 32 位表示为 0x00000003；IA-32 小端方式，低地址存低位字节。',
              substitution: '0x00000003 → 低位字节 03H 在最低地址',
              result: '0x080496e0–0x080496e3 依次为 03H、00H、00H、00H。',
              basis: '教材 2.5.2 数据的存储和排列顺序（p208）',
            },
            {
              title: 'b[1]=-0.75 的 IEEE 754 单精度',
              method: '-0.75 = -1.1 × 2^-1，符号位 1，阶码 = 127 − 1 = 126 = 01111110B，尾数 = 10000000000000000000000B。',
              substitution: '1 01111110 10000000000000000000000 = 0xBF400000',
              result: '小端排列后 0x080496e8–0x080496eb 依次为 00H、00H、40H、BFH。',
              basis: '教材 2.3.3 IEEE 754 浮点数标准（p160）',
            },
            {
              title: 'val 的机器值与打印值',
              method: 'unsigned char val = a[0] = -1；把 int 赋给 unsigned char 只保留低 8 位；printf 用 %d 打印时 unsigned char 先整型提升为 int。',
              substitution: '(unsigned char)(-1) = 0xFF = 255；%d 打印 255',
              result: 'val 的机器值是 FFH，printf 打印 255。',
              basis: '教材 2.2.2 C 语言中的整数及其相互转换（p150）',
            },
          ],
          answer: {
            value:
              '在 0x080496e0 到 0x080496e3 这 4 个单元中存放的是 3，3 =11B， 在机器中的 32 位原码表示为 00000003H。因为 IA-32 是小端方式，因此，在 0x080496e0 到 0x080496e3 这 4 个单元的内容依次为：03H、00H、00H、00H。（2 分）在 0x080496e8 到 0x080496eb 这 4 个单元中存放的是浮点数-0.75，3 = BF400000H，因为 IA-32 是小端方式，因此，在 0x080496e8 到 0x080496eb 这 4 个单元的内容依次为：00H、00H、40H、BFH。（2 分）Val 的机器值是 FFH，（2 分）prinft 输出的值是 255 （2 分）',
            status: '随卷参考答案',
            origin:
              '原卷 2014级试题答案.pdf 第 2 页该小题下方的红色参考答案（逐字；卷面印为 4 行，首行上方另有红色「参考答案」四字，此处未收；原文含「3 =11B」与「3 = BF400000H」两处，按逐字转写保留；第 3 行原文作「Val」，首字母大写；第 4 行原文作「prinft」（卷面笔误，应为 printf），按逐字转写保留）',
          },
          verification:
            '复算：3 = 0x00000003，小端 → 03 00 00 00；-0.75 = -1.1×2^-1 → 符号 1、阶码 126 = 0x7E、尾数 1.0…0 → 0xBF400000，小端 → 00 00 40 BF；(unsigned char)(-1) 取低 8 位 = 0xFF；%d 打印整型提升后的 255。四项与卷面参考答案一致。',
          commonErrors: [
            '字节序写反（大端会写成 00 00 00 03 / BF 40 00 00），4 个字节全错。',
            '把 -0.75 的阶码算成 127（应为 126），得到 0xBF800000 之类的错值。',
            '以为 printf 会打印 -1（unsigned char 截断后是 255）。',
            '把 b[0] = -1.5 当成 b[1] 来算。',
          ],
          points: [
            { unitId: 'u-2-5-2', role: 'primary' },
            { unitId: 'u-2-3-3', role: 'primary' },
            { unitId: 'u-2-2-2', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2014ji-Q2-3',
          originalNumber: '二、3',
          score: 4,
          prompt: '3、根据下图 add 函数反汇编结果画出其栈帧，要求分别用 EBP 和 ESP 标示栈帧底部和顶部并标出 i 的位置。（4 分）',
          analysis: [
            {
              title: '先读序言三句',
              method: 'push %ebp；mov %esp,%ebp；sub $0x10,%esp —— 经典 IA-32 序言：保存旧 EBP、把 EBP 指向当前帧底、再为局部数据留 16 字节。',
              substitution: 'ESP = EBP − 0x10',
              result: '栈帧自 EBP 起向下共 16 字节局部数据区，ESP 指向帧顶（低地址端）。',
              basis: '教材 4.1.1 IA-32 的过程调用约定（p647）',
            },
            {
              title: '定位 i',
              method: '找对 -0x4(%ebp) 的写操作：movl $0xffffffff,-0x4(%ebp) 就是 i = -1。',
              substitution: 'i 位于 EBP − 4',
              result: 'i 紧挨着保存的旧 EBP，放在帧内偏移 -4 处；形参 a 在 0x8(%ebp)、b 在 0xc(%ebp)，返回地址在 0x4(%ebp)。',
              basis: '教材 4.1.5 非静态局部变量的存储分配（p659）',
            },
            {
              title: '画图要素',
              method: '自上而下画：返回地址 → 形参 b → 形参 a → 保存的旧 EBP → i → 未用空区；左侧标 EBP 与 ESP 箭头。',
              result: 'EBP 指向保存的旧 EBP，ESP 指向 sub $0x10 之后的帧顶。',
              basis: '教材 4.1.1（p647）',
            },
          ],
          answer: {
            value:
              '按卷面红色栈帧示意图（逐项转写）：表格自上而下 5 行，第 1 行为「EBP 在 P 中的旧值」，第 2 行为「i」，第 3–5 行为空（第 5 行行高略大于其余各行）；上方红色箭头标「EBP」并指向第 1 行下沿，下方红色箭头标「ESP」并指向表格最后一行下沿；表格左侧自上而下的黑色偏移标注为「-4」（第 2 / 3 行交界）、「-8」（第 3 / 4 行交界）、「-12」（第 4 / 5 行交界）；右侧一个大括号覆盖全部 5 行，红色文字标注「sum 的栈帧」。转写备注：图中右侧标注逐字为「sum 的栈帧」，而本题对应函数名为 add（共用材料 C 的 <add>），按原文保留未作改动。',
            status: '随卷参考答案',
            origin: '原卷 2014级试题答案.pdf 第 2 页该小题下方的红色参考答案（栈帧示意图，逐项转写）',
          },
          verification:
            '按反汇编复算：sub $0x10,%esp 说明 EBP 以下留了 16 字节；i 由 -0x4(%ebp) 访问；形参 a 用 0x8(%ebp)、b 用 0xc(%ebp) 访问；返回地址在 0x4(%ebp)。与示意图的 5 行结构一致（第 1 行存旧 EBP、第 2 行存 i、其下 3 行为未用空区，ESP 指向帧顶）。',
          commonErrors: [
            '把 i 画在 -8(%ebp)（应看 movl $0xffffffff,-0x4(%ebp)）。',
            '忘记 sub $0x10,%esp 留出的 16 字节空区，把 ESP 画在 EBP 正下方。',
            '把 EBP / ESP 箭头方向画反（ESP 在低地址端）。',
            '漏标 i 的位置，题目明确要求标出。',
          ],
          points: [
            { unitId: 'u-4-1-1', role: 'primary' },
            { unitId: 'u-4-1-5', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2014ji-Q2-4',
          originalNumber: '二、3（卷面第二个「3」）',
          score: 10,
          prompt: '3、如上图所示，cmpl 指令的执行将会影响 EFLAGS 寄存器中哪些常用标志？根据当前程序的数据，add 函数中 cmpl 指令的执行结果将如何影响下条 jle 指令？（10 分）',
          analysis: [
            {
              title: '定位指令与操作数顺序',
              method: '8048429: cmpl $0x0,0x8(%ebp)。AT&T 语法操作数顺序是「源, 目的」，语义为目的 − 源。',
              substitution: 'M[R(%ebp)+8] − 0 = a − 0',
              result: 'cmpl 实际做的是「a 减 0」。',
              basis: '教材 3.3.2 定点算术运算指令（p476）、3.3.4 程序执行流控制指令（p481）',
            },
            {
              title: '列出受影响的常用标志',
              method: '减法类指令影响 CF（借位）、ZF（结果为 0）、SF（结果符号）、OF（有符号溢出）。',
              result: 'cmpl 影响 EFLAGS 中的 OF、CF、ZF、SF 四个常用条件标志。',
              basis: '教材 3.3.4（p481）',
            },
            {
              title: '代入本题数据',
              method: 'main.c 中 a[0] = -1，add(a[0], b[1]) 的第一个实参就是 a，所以 a = -1。',
              substitution: '-1 − 0 = -1 → SF = 1、ZF = 0、CF = 0、OF = 0',
              result: '结果为负、不为 0、无借位、无溢出。',
              basis: '共用材料 A / B 与 8048429 行反汇编',
            },
            {
              title: '判断 jle',
              method: 'jle（小于等于则跳转）的条件是 ZF = 1 或 SF ≠ OF。',
              substitution: 'ZF = 0，SF = 1、OF = 0 → SF ≠ OF 成立',
              result: 'jle 条件成立，跳转到 0x804843a，跳过 i = a + b；i 保持 -1，函数返回 -1。',
              basis: '教材 3.3.4（p481）',
            },
          ],
          answer: {
            value:
              'cmpl 指令通过做减法来生成标志信息，其执行将影响 EFLAGS 寄存器中的 OF、CF、ZF 和 SF 这几位条件标志位。（4 分）因为 a=-1，cmpl 指令中的操作数 M[R（%ebp）+8]实际上就是 a，因此，cmpl 指令实际上是在以下电路中实现“-1 减 0”的功能。如果“-1<=0”,则跳转到 0x804843a 处执行，否则执行 0x804842f 语句。（6 分）',
            status: '随卷参考答案',
            origin: '原卷 2014级试题答案.pdf 第 2 页该小题下方的红色参考答案（逐字；「M[R（%ebp）+8]」一处括号为全角/半角混排，两处引号原文为中文弯引号，按图面逐字转写）',
          },
          verification:
            '复算：a = -1 → -1 − 0 = -1 → SF = 1、ZF = 0、CF = 0、OF = 0；jle 条件为 ZF = 1 或 SF ≠ OF，此处 SF ≠ OF 成立 → 跳转到 0x804843a。与卷面参考答案一致。',
          commonErrors: [
            '把 cmpl 的操作数顺序弄反（AT&T 是「源, 目的」，实际算的是内存操作数减立即数）。',
            '只答 ZF / SF，漏掉 CF / OF，4 分的标志位问只拿一半。',
            '把 jle 当成「小于则跳转」（jle 是「小于等于」，条件为 ZF = 1 或 SF ≠ OF）。',
            '把 b[1] = -0.75 直接当成 int 参与比较（实参转换后 b = 0，但 cmpl 比较的是 a）。',
          ],
          points: [
            { unitId: 'u-3-3-4', role: 'primary' },
            { unitId: 'u-3-3-2', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2014ji-Q2-5',
          originalNumber: '二、5',
          score: 8,
          prompt:
            '5、地址 0x804842f 处的 mov 指令中，源操作数采用什么寻址方式？0x8048435、0x8048437 处的汇编代码对应的 c 代码是哪一句？leave 指令和 ret 指令执行的操作是什么？（8 分）',
          analysis: [
            {
              title: '判断 0x804842f 的源操作数',
              method: '804842f: mov 0xc(%ebp),%eax，源操作数写成「位移(%基址寄存器)」形式。',
              substitution: '有效地址 = EBP + 0xc',
              result: '源操作数采用基址 + 位移寻址方式。',
              basis: '教材 3.2.3 寻址方式（p408）',
            },
            {
              title: '反推 0x8048435 / 0x8048437 对应的 C 语句',
              method: '804842f 取 0xc(%ebp)（形参 b）到 eax，8048432 取 0x8(%ebp)（形参 a）到 edx，8048435: add %edx,%eax 做 a + b，8048437: mov %eax,-0x4(%ebp) 把结果写回 i。',
              substitution: 'eax = b；edx = a；eax = eax + edx = a + b；M[EBP−4] = eax',
              result: '对应 C 语句 i = a + b;（test.c 第 8 行）。',
              basis: '教材 4.1.1 IA-32 的过程调用约定（p647）',
            },
            {
              title: 'leave 的操作',
              method: 'leave 等价于 movl %ebp,%esp 再 popl %ebp。',
              result: '先让 ESP 回到 EBP 处（丢弃局部数据区），再弹出保存的旧 EBP 恢复调用者的帧底。',
              basis: '教材 4.1.1（p647）',
            },
            {
              title: 'ret 的操作',
              method: 'ret 从栈顶取出返回地址送入 EIP，ESP 相应加 4。',
              result: '处理器回到调用点继续执行，调用者的栈帧恢复原状。',
              basis: '教材 4.1.1（p647）',
            },
          ],
          answer: {
            value:
              '基址+位移 （2 分）／i = a + b； （2 分）／leave 执行的是 movl %ebp, %esp／popl %ebp （2 分）／ret 执行的是 1）取出返回地址，2）将返回地址送入 EIP 中 （2 分）—— 卷面参考答案印为 5 行（首行上方另有红色「参考答案」四字，此处未收），其中「leave 执行的是 movl %ebp, %esp」与「popl %ebp （2 分）」分占两行，「popl %ebp」一行原文带缩进。',
            status: '随卷参考答案',
            origin: '原卷 2014级试题答案.pdf 第 3 页该小题下方的红色参考答案（逐字；原文 5 行，「popl %ebp」一行带缩进）',
          },
          commonErrors: [
            '把 0xc(%ebp) 说成「立即数寻址」或「寄存器寻址」（它是基址 + 位移）。',
            '把 add %edx,%eax 的源与目的弄反，写成 i = b + a 之外的其它形式。',
            'leave 只写「恢复 ESP」，漏掉 popl %ebp。',
            'ret 说成「弹出 EBP」（ret 弹出的是返回地址）。',
          ],
          points: [
            { unitId: 'u-3-2-3', role: 'primary' },
            { unitId: 'u-4-1-1', role: 'secondary' },
          ],
        },
      ],
      summary:
        '看见「C 源程序 + 反汇编 + 具体地址」→ 先按小端排字节、再按 IEEE 754 算浮点、再按 IA-32 栈帧规则读反汇编 → 最容易错在字节序方向、unsigned char 转换后的打印值、以及把形参 a / b 与数组 a / b 搞混。',
      pitfalls: [
        '卷面小问编号是 1、2、3、3、5（缺「4」），做题时按内容而不是按编号找对应材料。',
        '第 2–5 问都引用第 1 页的共用材料 A / B 与第 2 页的共用材料 C（add 反汇编），不要另找材料。',
        'main.c 第 5 行末在卷面上看不到分号（按所见转写），第 10 行行号在原文出现两次，均按卷面保留。',
      ],
      unitLinks: ['u-1-2-2', 'u-5-1-1', 'u-5-1-2', 'u-2-5-2', 'u-2-3-3', 'u-2-2-2', 'u-4-1-1', 'u-4-1-5', 'u-3-3-2', 'u-3-3-4', 'u-3-2-3'],
      source: { tag: 'exam', note: '题面与参考答案转写自 materials/notes/papers/pp-2014ji.md（据原卷 PDF 第 1–3 页）' },
    },

    /* ============================== 三 ============================== */
    {
      questionId: 'pp-2014ji-Q3',
      originalNumber: '三',
      kind: 'program',
      pdfPage: 3,
      shared: `程序模块 main.c 与 guess.c 的 C 源程序（卷面左列，见下方代码块）。

程序模块 main.o 的可重定位目标文件反汇编代码（卷面右列，AT&T 语法）：

00000000 <main>:
   0:   55                          push    %ebp
   1:   89 e5                       mov     %esp,%ebp
   3:   83 e4 f0                    and     $0xfffffff0,%esp
   6:   83 ec 20                    sub     $0x20,%esp
   9:   c7 04 24 00 00 00 00        movl    $0x0,(%esp)
  10:   e8 fc ff ff ff              call    11 <main+0x11>
  15:   8d 44 24 1c                 lea     0x1c(%esp),%eax
  19:   89 44 24 04                 mov     %eax,0x4(%esp)
  1d:   c7 04 24 11 00 00 00        movl    $0x11,(%esp)
  24:   e8 fc ff ff ff              call    25 <main+0x25>
  29:   8b 44 24 1c                 mov     0x1c(%esp),%eax
  2d:   89 04 24                    mov     %eax,(%esp)
  30:   e8 fc ff ff ff              call    31 <main+0x31>
  35:   a1 00 00 00 00              mov     0x0,%eax
  3a:   85 c0                       test    %eax,%eax
  3c:   75 cb                       jne     9 <main+0x9>
  3e:   c9                          leave
  3f:   c3                          ret

程序模块 guess.o 的可重定位目标文件反汇编代码（卷面右列，AT&T 语法；原文 0x10、0x32、0x4a 三条 movl 的机器码字节跨两行折行，按原折行保留）：

00000000 <guess>:
   0:   55                          push    %ebp
   1:   89 e5                       mov     %esp,%ebp
   3:   83 ec 18                    sub     $0x18,%esp
   6:   a1 00 00 00 00              mov     0x0,%eax
   b:   39 45 08                    cmp     %eax,0x8(%ebp)
   e:   75 18                       jne     28 <guess+0x28>
  10:   c7 05 00 00 00 00 00        movl    $0x0,0x0
  17:   00 00 00
  1a:   c7 04 24 00 00 00 00        movl    $0x0,(%esp)
  21:   e8 fc ff ff ff              call    22 <guess+0x22>
  26:   eb 4a                       jmp     72 <guess+0x72>
  28:   a1 00 00 00 00              mov     0x0,%eax
  2d:   39 45 08                    cmp     %eax,0x8(%ebp)
  30:   7e 18                       jle     4a <guess+0x4a>
  32:   c7 05 00 00 00 00 01        movl    $0x1,0x0
  39:   00 00 00
  3c:   c7 04 24 07 00 00 00        movl    $0x7,(%esp)
  43:   e8 fc ff ff ff              call    44 <guess+0x44>
  48:   eb 16                       jmp     60 <guess+0x60>
  4a:   c7 05 00 00 00 00 ff        movl    $0xffffffff,0x0
  51:   ff ff ff
  54:   c7 04 24 0d 00 00 00        movl    $0xd,(%esp)
  5b:   e8 fc ff ff ff              call    5c <guess+0x5c>
  60:   8b 15 00 00 00 00           mov     0x0,%edx
  66:   8b 45 08                    mov     0x8(%ebp),%eax
  69:   01 d0                       add     %edx,%eax
  6b:   d1 f8                       sar     %eax
  6d:   a3 00 00 00 00              mov     %eax,0x0
  72:   c9                          leave
  73:   c3                          ret`,
      stem: '三、有一 C 程序由如下两个模块 main.c 和 guess.c 组成（左边是 C 源程序，右边是其可重定位目标文件的反汇编代码）。回答下列问题：',
      code: {
        lang: 'c',
        lines: [
          '/* main.c */',
          '#include <stdio.h>',
          '',
          'unsigned int answer = 1;',
          'int value = 1;',
          '',
          'void main()',
          '{',
          '    int value;',
          '',
          '    do {',
          '        printf("Input a number: ");',
          '        scanf("%d", &value);',
          '',
          '        guess(value);',
          '    } while (answer != 0);',
          '}',
          '',
          '/* guess.c */',
          '#include <stdio.h>',
          '',
          'int answer;',
          '',
          'void guess( int value )',
          '{',
          '        static int seed = 2015;',
          '',
          '        if (value == seed) {',
          '            answer = 0;',
          '            printf("Bingo!\\n");',
          '            return;',
          '        }',
          '',
          '        if (value > seed) {',
          '            answer = 1;',
          '            printf("Less!\\n");',
          '        }',
          '        else {',
          '            answer = -1;',
          '            printf("More!\\n");',
          '        }',
          '',
          '        seed = (value + seed) >> 1;',
          '}',
        ],
      },
      table: {
        kind: 'table',
        caption: '第 1) 问的符号属性表（卷面为空表，供答题）',
        head: ['符号引用', '符号定义在何可重定位模块？', '类型 (global/local/auto)', '位于可执行目标文件的何节？'],
        rows: [
          ['guess（main 模块中）', '', '', ''],
          ['answer（guess 模块中）', '', '', ''],
          ['value（main 模块中）', '', '', ''],
          ['value（main 函数中）', '', '', ''],
          ['seed（guess 模块中）', '', '', ''],
        ],
        note: '表头跨 PDF 第 3–4 页：第 3 页底部印「符号引用 / 符号定义在何可 / 类型 / 位于可执行目标」，第 4 页顶部另起一行印「（空）/ 重定位模块？/ (global/local/auto) / 文件的何节？」，两行按列位与语义拼成完整表头。',
        source: { tag: 'exam', note: '原卷第 3–4 页表格（表体 5 行 4 列全空）' },
      },
      subQuestions: [
        {
          subId: 'pp-2014ji-Q3-1',
          originalNumber: '三、1)',
          score: 5,
          prompt: '1) 填写下表有关程序中符号的属性信息。注意：如相应表项不适用，请填写 n/a。（5 分）',
          analysis: [
            {
              title: '先弄清三列各自问什么',
              method: '第 2 列问「定义在哪个可重定位模块」，第 3 列问「绑定类型 global / local / auto」，第 4 列问「链接进可执行文件后落在哪个节」。',
              result: '函数与已初始化全局变量落在 .text / .data，未初始化全局变量落在 .bss（或以 COMMON 伪节出现在符号表里），自动变量不占目标文件的任何节。',
              basis: '教材 5.3.1 符号和符号表（p1047）、5.2.2 可重定位文件格式（p988）',
            },
            {
              title: '逐行判断',
              method: 'guess：main.o 中只有 call 引用，函数定义在 guess.o 的 .text，是全局符号。',
              substitution: 'guess（main 模块中）→ guess.o / global / .text',
              result: '第 1 行填：guess.o、global、.text。',
              basis: '共用材料 main.o 反汇编 0x30 处 call、guess.o 反汇编 <guess>',
            },
            {
              title: 'answer（guess 模块中）',
              method: 'guess.c 中 int answer; 是未初始化全局变量，符号表里表现为 COMMON 符号，链接进可执行文件后落在 .bss。',
              substitution: 'answer（guess 模块中）→ guess.o / global / .bss（COMMON 符号）',
              result: '注意 main.o 里还有一个 unsigned int answer = 1;（已初始化强定义，落在 .data），同名符号在链接时由链接器合并或报重复定义，本行按 guess 模块内的定义作答。',
              basis: '教材 5.3.1（p1048：COMMON 表示未被分配位置的未初始化全局变量）',
            },
            {
              title: 'value 与 seed',
              method: 'main.c 文件作用域的 int value = 1; 是已初始化全局变量 → .data、global；main 函数体内的 int value; 是自动变量 → auto，不在目标文件任何节，填 n/a；guess.c 中的 static int seed = 2015; 是带 static 的局部符号、已初始化静态变量 → .data、local。',
              substitution: 'value（main 模块中）→ main.o / global / .data；value（main 函数中）→ main.o / auto / n/a；seed（guess 模块中）→ guess.o / local / .data',
              result: '五行填完，每行 1 分。',
              basis: '教材 5.3.1（p1047：static 变量在 .data 或 .bss 中分配空间，符号带 local 绑定）',
            },
          ],
          answer: {
            value:
              'guess（main 模块中）：guess.o / global / .text。answer（guess 模块中）：guess.o / global / .bss（未初始化全局变量，符号表中为 COMMON 符号，链接后落在 .bss）。value（main 模块中）：main.o / global / .data。value（main 函数中）：main.o / auto / n/a（自动变量在栈帧中，不占可执行目标文件的任何节）。seed（guess 模块中）：guess.o / local / .data。',
            status: '独立推导',
            origin: '原卷第 3–4 页该小题下无任何红色参考答案文字；依据教材 5.3.1 符号和符号表（p1047–p1048）与 5.2.2 可重定位文件格式（p988）独立推导',
          },
          commonErrors: [
            '把 main 函数里的 value 填成 .data（它是 auto 变量，不在任何节，应填 n/a）。',
            '把 seed 填成 global（static 修饰的是 local 符号）。',
            '把未初始化的 answer 填成 .data（应为 .bss / COMMON）。',
            '漏写 n/a，题目已提示「如相应表项不适用，请填写 n/a」。',
          ],
          points: [
            { unitId: 'u-5-3-1', role: 'primary' },
            { unitId: 'u-5-2-2', role: 'secondary' },
            { unitId: 'u-5-2-3', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2014ji-Q3-2',
          originalNumber: '三、2)',
          score: 7,
          prompt: '2) 指出 main.o 可重定位目标模块中所有需要重定位之处的偏移量及其目标符号名。（7 分）',
          analysis: [
            {
              title: '先定判据：什么指令需要重定位',
              method: '指令中凡是引用了「其他模块定义的符号」或「本模块其他节里的对象」的地址字段，都需要重定位；节内相对跳转、栈上局部变量访问不需要。',
              result: 'main.o 的 .text 中，call 指令的位移字段、mov 指令里装符号地址的立即数字段都是待修改字段。',
              basis: '教材 5.4.1 重定位信息（p1083）',
            },
            {
              title: '逐条扫反汇编',
              method: '0x9 处 movl $0x0,(%esp) 把 printf 的第一个实参（格式串地址）压栈，立即数为 0 是待填的占位值；0x10、0x24、0x30 三条 call 的位移字段为 fc ff ff ff（加数 -4）；0x1d 处 movl $0x11,(%esp) 把 scanf 的格式串地址压栈，0x11 是加数；0x35 处 mov 0x0,%eax 装全局变量 answer 的绝对地址。',
              substitution: '0x9: 指令起始 0x9，待修改字段偏移 0xc；0x10: 字段偏移 0x11；0x1d: 字段偏移 0x20；0x24: 字段偏移 0x25；0x30: 字段偏移 0x31；0x35: 字段偏移 0x36',
              result: '共 6 处需要重定位。',
              basis: '共用材料 main.o 反汇编（卷面第 3 页）',
            },
            {
              title: '配类型与目标符号',
              method: 'call 的位移字段按 PC 相对方式修正 → R_386_PC32；绝对地址字段 → R_386_32。',
              substitution: '0x0c → R_386_32，.rodata 中的格式串 "Input a number: "（加数 0）；0x11 → R_386_PC32，printf；0x20 → R_386_32，.rodata 中的格式串 "%d"（加数 0x11）；0x25 → R_386_PC32，scanf；0x31 → R_386_PC32，guess；0x36 → R_386_32，answer',
              result: '两处字符串常量在卷面反汇编中未给出符号名，目标符号名按 .rodata 中的字符串常量填写，具体符号名未核实。',
              basis: '教材 5.4.1（p1083：R_386_PC32 为 PC 相对、R_386_32 为绝对地址）',
            },
            {
              title: '检查 .data 节',
              method: 'main.o 的两个已初始化全局变量 unsigned int answer = 1; 与 int value = 1; 的初值都是常数，不需要重定位表项。',
              result: '所以全部重定位都在 .text 节内。',
              basis: '教材 5.4.1（p1084）',
            },
          ],
          answer: {
            value:
              'main.o 的 .text 节共 6 处需要重定位（偏移量指待修改字段的地址）：0x0c（指令起始 0x9，R_386_32，目标为 .rodata 中格式串 "Input a number: "，加数 0）；0x11（call 指令起始 0x10，R_386_PC32，目标符号 printf）；0x20（指令起始 0x1d，R_386_32，目标为 .rodata 中格式串 "%d"，加数 0x11）；0x25（call 指令起始 0x24，R_386_PC32，目标符号 scanf）；0x31（call 指令起始 0x30，R_386_PC32，目标符号 guess）；0x36（指令起始 0x35，R_386_32，目标符号 answer）。',
            status: '独立推导',
            origin: '原卷第 4 页该小题下无任何红色参考答案文字；依据教材 5.4.1 重定位信息 / 5.4.2 重定位过程（p1083–p1085）与卷面 main.o 反汇编独立推导；两处字符串常量的具体符号名卷面未给出，未核实',
          },
          verification:
            '复算字段偏移：c7 04 24 00 00 00 00 占 0x9–0xf，立即数字段在 0xc–0xf；e8 fc ff ff ff 占 0x10–0x14，位移字段在 0x11–0x14；0x1d 处同理字段在 0x20；0x24 处字段在 0x25；0x30 处字段在 0x31；a1 00 00 00 00 占 0x35–0x39，地址字段在 0x36–0x39。jne 9 <main+0x9> 是节内相对跳转，不需要重定位。',
          commonErrors: [
            '漏掉 0x9 与 0x1d 两处字符串地址的重定位（只写 3 个 call 和 1 个 mov）。',
            '把重定位偏移写成指令起始地址，而不是待修改字段的地址。',
            '把 call 的重定位类型写成 R_386_32（call 的位移是 PC 相对，应为 R_386_PC32）。',
            '把 jne 9 <main+0x9> 当成需要重定位（节内相对跳转不需要）。',
          ],
          points: [
            { unitId: 'u-5-4-1', role: 'primary' },
            { unitId: 'u-5-4-2', role: 'secondary' },
            { unitId: 'u-5-2-2', role: 'secondary' },
          ],
        },
      ],
      summary:
        '看见「可重定位目标文件 + 符号表 + 重定位」→ 先按「定义在哪个模块 / 绑定类型 / 落在哪个节」三列填符号属性，再到反汇编里找「操作数是地址或符号」的地方 → 最容易错在把 auto 变量写进 .data、把未初始化全局写进 .data、以及漏掉字符串常量地址这类重定位。',
      pitfalls: [
        '符号属性表跨第 3–4 页，表头被拆成两行，拼表头时注意列位对应。',
        'main.o 与 guess.o 都有名为 answer 的全局符号，填表时按「guess 模块中」这一限定作答。',
        '重定位偏移量按教材口径是「待修改字段的地址」，不是指令起始地址。',
      ],
      unitLinks: ['u-5-3-1', 'u-5-2-2', 'u-5-2-3', 'u-5-4-1', 'u-5-4-2'],
      source: { tag: 'exam', note: '题面转写自 materials/notes/papers/pp-2014ji.md（据原卷 PDF 第 3–4 页）；本大题卷面无参考答案' },
    },

    /* ============================== 四 ============================== */
    {
      questionId: 'pp-2014ji-Q4',
      originalNumber: '四',
      kind: 'calc',
      pdfPage: 4,
      stem: '四、假设内存采用字节编址，每次内存访问的字大小为 1 字节，物理地址长度为 12 比特，采用 4 路组相联 cache，包含共 32 个 cache 行，块大小为 2 字节。下表显示当前 cache 中的内容（以十六进制表示）。回答下列问题：',
      table: {
        kind: 'table',
        caption: '共用材料 D：4-way Set Associative Cache（卷面表题逐字为「4-way Set Associative Cache」，4 路，每路列为 Tag / Valid / Byte 0 / Byte 1）',
        head: [
          'Index', 'Tag', 'Valid', 'Byte 0', 'Byte 1',
          'Tag', 'Valid', 'Byte 0', 'Byte 1',
          'Tag', 'Valid', 'Byte 0', 'Byte 1',
          'Tag', 'Valid', 'Byte 0', 'Byte 1',
        ],
        rows: [
          ['0', '1C', '0', '05', '20', '01', '0', '13', 'A4', 'F0', '0', 'DF', '3A', '7F', '1', 'C1', '3F'],
          ['1', '3B', '0', 'F3', '66', 'E0', '0', '95', '1F', '3B', '1', '49', 'B5', '37', '1', '70', 'AC'],
          ['2', '0F', '0', '79', 'AC', 'AF', '1', '96', 'FF', '99', '0', '22', 'B1', '3A', '1', '5F', '00'],
          ['3', '29', '0', '38', '68', '87', '0', 'F2', '29', '7D', '1', '64', '39', '8B', '1', 'AE', '34'],
          ['4', 'EA', '1', 'D3', 'DE', 'CC', '1', 'AA', '17', '8A', '0', '2C', '67', '18', '1', 'DB', 'B4'],
          ['5', 'A7', '1', '05', '3C', 'AB', '1', 'A4', '04', 'E3', '0', 'EE', 'D2', '01', '0', '04', 'E2'],
          ['6', 'F3', '1', '3C', 'A4', '3D', '1', 'DB', '8F', '4A', '1', 'A5', '0C', 'D9', '1', '3A', '0D'],
          ['7', '80', '1', 'AB', '8D', '2B', '0', '0E', '35', '49', '1', '70', '19', '00', '0', '57', '60'],
        ],
        note: '表中 Tag / Valid / Byte 0 / Byte 1 各列数值已按 300 dpi 裁剪图逐格核对，8 行 × 16 列无缺格。',
        source: { tag: 'exam', note: '原卷第 4 页共用材料 D' },
      },
      subQuestions: [
        {
          subId: 'pp-2014ji-Q4-1',
          originalNumber: '四、1)',
          score: 4,
          prompt: '1) 给出物理地址各位的划分，即块内偏移、行索引、标记分别对应物理地址中的哪些位？（4 分）',
          analysis: [
            {
              title: '先算块内偏移位数',
              method: '块大小 2 字节、按字节编址 → 块内偏移 = log2(2) = 1 位。',
              result: '物理地址第 0 位是块内偏移。',
              basis: '教材 6.4.1 cache 的基本工作原理（p1375）',
            },
            {
              title: '再算组数与索引位数',
              method: '32 个 cache 行、4 路组相联 → 32 / 4 = 8 组 → 行索引（组号）= log2(8) = 3 位。',
              result: '物理地址第 1–3 位是行索引（组号）。',
              basis: '教材 6.4.2 cache 的映射方式（p1376）',
            },
            {
              title: '剩下的都是标记',
              method: '标记位数 = 物理地址长度 − 偏移位数 − 索引位数。',
              substitution: '12 − 1 − 3 = 8',
              result: '物理地址第 4–11 位是标记（Tag）。',
              basis: '教材 6.4.2（p1376）',
            },
          ],
          answer: {
            value: '块内偏移占 1 位（物理地址第 0 位）；行索引（组号）占 3 位（第 1–3 位）；标记占 8 位（第 4–11 位）。',
            status: '独立推导',
            origin: '原卷第 4 页该小题下无任何红色参考答案文字；依据教材 6.4.1 / 6.4.2（p1375–p1376）与题面给出的几何参数独立推导',
          },
          verification:
            '与卷面表格自洽：表中 Index 取值 0–7（3 位），Tag 均为两位十六进制（8 位），每行有 Byte 0 / Byte 1 两个字节（1 位偏移），三者位数之和正好 12 位。',
          commonErrors: [
            '把组数算成 32（应为 32 / 4 = 8 组）。',
            '把索引位写成第 2–4 位（应紧接在偏移位之上，即第 1–3 位）。',
            '忘记块大小 2 字节只占 1 位偏移。',
          ],
          points: [
            { unitId: 'u-6-4-2', role: 'primary' },
            { unitId: 'u-6-4-1', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2014ji-Q4-2',
          originalNumber: '四、2)',
          score: 6,
          prompt: '2) 在下列表格中分别给出访问物理地址 0x7D7、0x01A、0x3DD 时 cache 相关信息（6 分）：',
          dependsOn: 'pp-2014ji-Q4-1',
          analysis: [
            {
              title: '按第 1) 问的划分拆位',
              method: '偏移 = 第 0 位；索引 = 第 1–3 位；标记 = 第 4–11 位。',
              substitution: '0x7D7 = 0111 1101 0111B；0x01A = 0000 0001 1010B；0x3DD = 0011 1101 1101B',
              result: '0x7D7 → 偏移 1、索引 011B = 3、标记 0111 1101B = 0x7D；0x01A → 偏移 0、索引 101B = 5、标记 0000 0001B = 0x01；0x3DD → 偏移 1、索引 110B = 6、标记 0011 1101B = 0x3D。',
              basis: '教材 6.4.2 cache 的映射方式（p1376）',
            },
            {
              title: '0x7D7：第 3 组查表',
              method: '在 Index = 3 的那一行四路中找 Tag = 7D 且 Valid = 1 的路。',
              substitution: '第 3 组四路：(29,0)、(87,0)、(7D,1,Byte0=64,Byte1=39)、(8B,1)',
              result: '第三路 Tag = 7D、Valid = 1 → 命中；偏移 1 → 取 Byte 1 = 39H。',
              basis: '共用材料 D（卷面第 4 页 cache 表）',
            },
            {
              title: '0x01A：第 5 组查表',
              method: '在 Index = 5 的那一行四路中找 Tag = 01。',
              substitution: '第 5 组四路：(A7,1)、(AB,1)、(E3,0)、(01,0)',
              result: '第四路 Tag = 01 但 Valid = 0 → 缺失，返回字节值填 n/a。',
              basis: '共用材料 D',
            },
            {
              title: '0x3DD：第 6 组查表',
              method: '在 Index = 6 的那一行四路中找 Tag = 3D 且 Valid = 1 的路。',
              substitution: '第 6 组四路：(F3,1)、(3D,1,Byte0=DB,Byte1=8F)、(4A,1)、(D9,1)',
              result: '第二路 Tag = 3D、Valid = 1 → 命中；偏移 1 → 取 Byte 1 = 8FH。',
              basis: '共用材料 D',
            },
          ],
          answer: {
            value:
              '0x7D7：块内偏移 1、Cache 行索引 3、Cache 标记 0x7D、命中、返回字节值 39H。0x01A：块内偏移 0、Cache 行索引 5、Cache 标记 0x01、缺失、返回字节值 n/a。0x3DD：块内偏移 1、Cache 行索引 6、Cache 标记 0x3D、命中、返回字节值 8FH。',
            status: '独立推导',
            origin: '原卷第 4 页该小题下无任何红色参考答案文字；依据教材 6.4.2 cache 的映射方式（p1376）与卷面 cache 表独立推导',
          },
          verification:
            '复算：0x7D7 = 2007 = 0b0111_1101_0111（位 11–4 = 0111 1101 = 0x7D，位 3–1 = 011 = 3，位 0 = 1）；0x01A = 26 = 0b0000_0001_1010（标记 0x01、索引 101 = 5、偏移 0）；0x3DD = 989 = 0b0011_1101_1101（标记 0x3D、索引 110 = 6、偏移 1）。三处索引分别对应表中 Index 3 / 5 / 6 行。',
          commonErrors: [
            '索引位取错（应取第 1–3 位，而不是第 0–2 位）。',
            '命中判断只看 Tag 不看 Valid 位：0x01A 的 Tag = 01 确实存在，但 Valid = 0，必须判缺失。',
            '偏移为 1 时误取 Byte 0。',
            '缺失时忘了按题目要求填 n/a。',
          ],
          points: [
            { unitId: 'u-6-4-2', role: 'primary' },
            { unitId: 'u-6-4-1', role: 'secondary' },
          ],
        },
      ],
      summary:
        '看见「物理地址位数 + 组相联路数 + cache 行数 + 块大小」→ 先用 log2 算出偏移 / 索引 / 标记三位数并自下而上排位 → 再按位串查表，先比 Tag 再看 Valid → 最容易错在把组数算成总行数、以及只比 Tag 不看 Valid 位。',
      pitfalls: [
        '组数 = 总行数 / 路数，不是总行数。',
        '偏移位永远在最底下，索引位紧接其上，标记位在最高位。',
        '表中 Valid = 0 的行即使 Tag 相等也必须判缺失。',
      ],
      unitLinks: ['u-6-4-1', 'u-6-4-2'],
      source: { tag: 'exam', note: '题面与 cache 表转写自 materials/notes/papers/pp-2014ji.md（据原卷 PDF 第 4 页）；本大题卷面无参考答案' },
    },

    /* ============================== 五 ============================== */
    {
      questionId: 'pp-2014ji-Q5',
      originalNumber: '五',
      kind: 'calc',
      score: 9,
      pdfPage: 4,
      shared: `共用材料 E（卷面第 1)、2) 问使用的函数 sum1_matrix，见下方代码块）。

共用材料 F（卷面：仅第 3) 问使用，函数改为如下形式）：

void sum2_matrix(int dest[ROWS][COLS], int src[ROWS][COLS])
{
    int i, j, sum;
    for (j=0; j<COLS; j++)
        for (i=0; i<ROWS; i++)
            sum += src[i][j] + dest[ROWS-1-i][j];
}`,
      stem: '五、考虑如下矩阵求和函数，其中 src 矩阵的存储开始于地址 0，dst 矩阵的存储紧接其后。假设使用数据区大小为 32KB 的直接映射 cache，块大小为 32 字节，size(int)=4。Cache 初始为空，局部变量 i、j、sum 保存于寄存器中。请计算如下不同设置情况下运行函数引起的 cache 缺失率（需给出计算过程或说明）。（9 分）',
      code: {
        lang: 'c',
        lines: [
          'void sum1_matrix(int dest[ROWS][COLS], int src[ROWS][COLS])',
          '{',
          '    int i, j, sum;',
          '    for (i=0; i<ROWS; i++)',
          '        for (j=0; j<COLS; j++)',
          '            sum += src[i][j] + dest[ROWS-1-i][j];',
          '}',
        ],
      },
      subQuestions: [
        {
          subId: 'pp-2014ji-Q5-1',
          originalNumber: '五、1)',
          prompt: '1) ROWS=64、COLS=64：',
          analysis: [
            {
              title: '先算几何参数',
              method: '块大小 32 字节、size(int)=4 → 每块 8 个 int；32KB / 32B = 1024 行；每行 64 个 int = 256 字节 = 8 块；每个矩阵 64 × 256 = 16384 字节 = 512 块。',
              substitution: 'src 起始地址 0；dst 起始地址 = 64 × 64 × 4 = 16384',
              result: 'src 占地址 0–16383，dst 占 16384–32767，两块合计正好 32KB。',
              basis: '题面给定的 cache 几何参数',
            },
            {
              title: '写出两个访问流的 cache 行号',
              method: '直接映射下 cache 行号 = 地址 / 32（对 1024 取模）。',
              substitution: 'src[i][j]：地址 256i + 4j → 行号 8i + ⌊j/8⌋；dest[63−i][j]：地址 16384 + 256(63−i) + 4j = 32512 − 256i + 4j → 行号 1016 − 8i + ⌊j/8⌋',
              result: '同一轮 i 内，src 行占行号 8i–8i+7，dst 行占行号 1016−8i–1023−8i。',
              basis: '教材 6.4.2 cache 的映射方式（p1376）',
            },
            {
              title: '判断会不会互相替换',
              method: '两段行号区间重叠当且仅当 8i = 1016 − 8i，即 16i = 1016。',
              substitution: 'i = 63.5，不是整数',
              result: '任何一轮 i 内 src 与 dst 都落在互不相同的行上；一个块在它的 8 次访问之间不会被替换。',
              basis: '教材 6.4.1 cache 的基本工作原理（p1375）',
            },
            {
              title: '数缺失',
              method: '每个块第一次访问是冷缺失，其余 7 次访问命中。',
              substitution: '缺失 = 512（src）+ 512（dst）= 1024；总访问 = 2 × 64 × 64 = 8192',
              result: '缺失率 = 1024 / 8192 = 12.5%。',
              basis: '教材 6.1.4 程序访问的局部性（p1213）',
            },
          ],
          answer: {
            value: '缺失率 12.5%：每个块含 8 个 int，src 512 块 + dst 512 块共 1024 个块，每个块首访缺失、其余 7 次命中；总访问 2 × 64 × 64 = 8192 次，缺失 1024 次。',
            status: '独立推导',
            origin: '原卷第 4 页该小题下无任何红色参考答案文字；依据教材 6.4.1 / 6.4.2 与题面 cache 几何参数独立推导',
          },
          verification:
            '复算：每行 64 × 4 = 256 字节 = 8 块，64 行共 512 块，两个矩阵 1024 块；每个矩阵元素恰好被访问一次，故每个块被访问 8 次，缺失 1 次。1024 / 8192 = 0.125。',
          commonErrors: [
            '把块内 int 个数算错（32B / 4B = 8）。',
            '把 cache 行数算错（32KB / 32B = 1024）。',
            '以为 src 与 dst 会互相冲突（本题两者行号区间不重叠）。',
            '把缺失率算成 1/64 或 1/4。',
          ],
          points: [
            { unitId: 'u-6-4-1', role: 'primary' },
            { unitId: 'u-6-4-2', role: 'primary' },
            { unitId: 'u-6-1-4', role: 'secondary' },
            { unitId: 'u-4-3-1', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2014ji-Q5-2',
          originalNumber: '五、2)',
          prompt: '2) ROWS=128、COLS=64：',
          analysis: [
            {
              title: '重新算几何参数',
              method: '每行仍是 64 个 int = 8 块，但每个矩阵变成 128 × 256 = 32768 字节 = 1024 块。',
              substitution: 'src 起始 0；dst 起始 = 128 × 64 × 4 = 32768，模 32768 后等于 0',
              result: '两个矩阵各 32KB，合计 64KB，是 cache 容量的两倍；dst 的第 r 行与 src 的第 r 行映射到同一组 cache 行（8r–8r+7）。',
              basis: '题面给定的 cache 几何参数',
            },
            {
              title: '看第 i 轮访问哪两行',
              method: 'sum1_matrix 第 i 轮访问 src 第 i 行与 dst 第 127−i 行。',
              substitution: 'src 第 i 行 → 行号 8i–8i+7；dst 第 127−i 行 → 行号 8(127−i)–8(127−i)+7',
              result: '两者行号区间相等当且仅当 i = 127 − i，即 i = 63.5，不是整数，所以同一轮内两行仍落在不同的 cache 行。',
              basis: '教材 6.4.2（p1376）',
            },
            {
              title: '确认冲突不产生额外缺失',
              method: 'src 第 i 行与 dst 第 i 行确实同映射，但它们分别出现在第 i 轮和第 127−i 轮，一前一后。',
              substitution: 'i ≤ 63 时 src 第 i 行先被访问、i ≥ 64 时 dst 第 i 行先被访问',
              result: '每个块仍然只被访问 8 次，且这 8 次之间没有别的访问映射到同一行；后访问的那一行首访必然缺失，但不会让先访问的行多丢一次。',
              basis: '教材 6.4.1（p1375）',
            },
            {
              title: '数缺失',
              method: '缺失数 = 块数。',
              substitution: '缺失 = 1024（src）+ 1024（dst）= 2048；总访问 = 2 × 128 × 64 = 16384',
              result: '缺失率 = 2048 / 16384 = 12.5%。',
              basis: '教材 6.1.4（p1213）',
            },
          ],
          answer: {
            value:
              '缺失率仍是 12.5%：两个矩阵各 32KB（各 1024 块），合计 64KB 超出 cache，但 sum1_matrix 每轮访问的 src 第 i 行与 dst 第 127−i 行落在不同的 cache 行，每个块只在首访缺失一次；缺失 2048 次，总访问 16384 次。',
            status: '独立推导',
            origin: '原卷第 4 页该小题下无任何红色参考答案文字；依据教材 6.4.1 / 6.4.2 与题面 cache 几何参数独立推导',
          },
          verification:
            '复算：128 × 64 × 4 = 32768 字节 = 1024 块；两个矩阵 2048 块，每块 8 次访问共 16384 次访问，缺失 2048 次 → 2048 / 16384 = 0.125。',
          commonErrors: [
            '以为数据量翻倍缺失率就翻倍（每个块只被访问 8 次，冲突发生在不同轮次，不产生额外缺失）。',
            '忘记 dst 起始地址 32768 模 32768 等于 0，导致两个矩阵完全同映射。',
            '把 dest[127−i][j] 看成 dest[i][j]，误判两个块交替挤占同一行。',
          ],
          points: [
            { unitId: 'u-6-4-1', role: 'primary' },
            { unitId: 'u-6-4-2', role: 'primary' },
            { unitId: 'u-6-1-4', role: 'secondary' },
            { unitId: 'u-4-3-1', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2014ji-Q5-3',
          originalNumber: '五、3)',
          prompt: '3) ROWS=64、COLS=96，同时函数改为如下形式：（卷面此处印出共用材料 F，即 sum2_matrix）',
          analysis: [
            {
              title: '重新算几何参数',
              method: '每行 96 个 int = 384 字节 = 12 块；每个矩阵 64 × 384 = 24576 字节 = 768 块；dst 起始地址 = 64 × 96 × 4 = 24576。',
              substitution: '记 f = ⌊j/8⌋。src 块号 = 12i + f，dst 块号 = 768 + 12(63−i) + f = 1524 − 12i + f。用块号对 1024 取余，才得到 Cache 行号。',
              result: '两个矩阵合计 1536 块，超过 cache 的 1024 行。',
              basis: '题面给定的 cache 几何参数与共用材料 F',
            },
            {
              title: '外层 j、内层 i 时一次内层循环用到多少行',
              method: '固定 j（记 f = ⌊j/8⌋），内层循环访问 64 个 src 块与 64 个 dst 块。',
              substitution: 'src 行号 12i + f（i = 0…63）；dst 行号 (1524 − 12i + f) mod 1024（i = 0…63）',
              result: 'src 的 64 个行号互不相同，dst 的 64 个行号也互不相同。',
              basis: '教材 6.4.2（p1376）',
            },
            {
              title: '验证 src 与 dst 不会撞在同一行',
              method: '令 12i + f ≡ 1524 − 12i′ + f (mod 1024)，即 12(i + i′) ≡ 1524 ≡ 500 (mod 1024)。',
              substitution: '12(i + i′) = 500 无整数解；12(i + i′) = 1524 → i + i′ = 127，超出 i + i′ ≤ 126 的范围',
              result: '一次内层循环用到的 128 个块落在 128 个互不相同的 cache 行上，1024 行的 cache 完全装得下。',
              basis: '教材 6.4.2（p1376）',
            },
            {
              title: '数缺失',
              method: '固定一组 8 列（j 从 8f 到 8f+7），每个块每列被访问一次。以先读 src 为例，第 1 次读 src[0][0]，第 129 次读同块的 src[0][1]。中间访问了另外 127 个块，都不会覆盖它。',
              substitution: '缺失 = 768（src）+ 768（dst）= 1536；总访问 = 2 × 64 × 96 = 12288',
              result: '缺失率 = 1536 / 12288 = 12.5%。',
              basis: '教材 6.1.4（p1213）',
            },
          ],
          answer: {
            value:
              '缺失率 12.5%：每个矩阵 768 块、两个矩阵共 1536 块；固定 j 时一次内层循环访问的 128 个块落在 128 个互不相同的 cache 行上，1024 行的 cache 装得下，块在 8 次访问之间不会被替换；缺失 1536 次，总访问 2 × 64 × 96 = 12288 次。',
            status: '独立推导',
            origin: '原卷第 4 页该小题下无任何红色参考答案文字；依据教材 6.4.1 / 6.4.2 与题面 cache 几何参数独立推导',
          },
          verification:
            '复算：64 × 96 × 4 = 24576 字节 = 768 块；两个矩阵 1536 块，每块被访问 8 次共 12288 次访问，缺失 1536 次 → 1536 / 12288 = 0.125。冲突检验：12(i + i′) ≡ 500 (mod 1024) 在 i + i′ ≤ 126 时无解。',
          commonErrors: [
            '把每行块数算成 96 / 8 = 12 时忘了行字节数是 384。',
            '以为列优先遍历一定抖动：本题一次内层循环只占 128 行，远小于 1024 行。',
            '没检查 src 与 dst 是否映射到同一行就直接下结论。',
            '把 dst 起始地址写成 24576 之外的值。',
          ],
          points: [
            { unitId: 'u-6-4-1', role: 'primary' },
            { unitId: 'u-6-4-2', role: 'primary' },
            { unitId: 'u-6-1-4', role: 'secondary' },
            { unitId: 'u-4-3-1', role: 'secondary' },
          ],
        },
      ],
      summary:
        '看见「矩阵 + 行列循环 + 直接映射 cache + 块大小 32B」→ 先算「每块 8 个 int、每个矩阵多少块、src 与 dst 首址差多少」→ 再判断一个块在它的 8 次访问之间会不会被别的访问替换 → 最容易错在块内 int 个数与 cache 行数的换算、以及漏看「每个块只被访问 8 次」。',
      pitfalls: [
        '三问的答案都是 12.5%，不要因为 ROWS / COLS 变了就硬凑一个不同的数。',
        '第 3) 问换成了 sum2_matrix（外层 j、内层 i），访问顺序与前两问不同，必须重新验证行冲突。',
        '局部变量 i、j、sum 保存在寄存器中，不产生访存，不计入缺失统计。',
      ],
      unitLinks: ['u-6-4-1', 'u-6-4-2', 'u-6-1-4', 'u-4-3-1'],
      source: { tag: 'exam', note: '题面与两个函数转写自 materials/notes/papers/pp-2014ji.md（据原卷 PDF 第 4 页）；本大题卷面无参考答案' },
    },

    /* ============================== 六 ============================== */
    {
      questionId: 'pp-2014ji-Q6',
      originalNumber: '六',
      kind: 'calc',
      score: 10,
      pdfPage: 5,
      shared: `共用材料 G（卷面图 (a) TLB：4 路组相联，4 组共 16 个页表项；每路列为 标记 / 页框号 / 有效位）：

组 0：03 / – / 0；09 / 0D / 1；00 / – / 0；07 / 02 / 1
组 1：13 / 2D / 1；02 / – / 0；04 / – / 0；0A / – / 0
组 2：02 / – / 0；08 / – / 0；06 / – / 0；03 / – / 0
组 3：07 / – / 0；63 / 0D / 1；0A / 34 / 1；72 / – / 0

共用材料 H（卷面图 (b) 部分页表，开始 16 项：虚页号 / 页框号 / 有效位）：

00 / 08 / 1；01 / 03 / 1；02 / 14 / 1；03 / 02 / 1；04 / – / 0；05 / 16 / 1；06 / – / 0；07 / 07 / 1；08 / 13 / 1；09 / 17 / 1；0A / 09 / 1；0B / – / 0；0C / 19 / 1；0D / – / 0；0E / 11 / 1；0F / 0D / 1

请问（假定图中数据都为十六进制形式）：`,
      stem: '六、假定一个计算机系统中有一个 TLB 和一个 L1 Data Cache。该系统按字节编址，虚拟地址 16 位，物理地址 12 位，页大小为 128B；TLB 采用 4 路组相联方式，共有 16 个页表项；L1 Data Cache 采用直接映射方式，块大小为 4B，共 16 行。在系统运行到某一时刻时，TLB、页表和 L1 Data Cache 中的部分内容如下（10 分）：',
      table: {
        kind: 'table',
        caption: '共用材料 I（卷面图 (c) L1 Data Cache：直接映射，共 16 行，块大小为 4B）',
        head: ['行索引', '标记', '有效位', '字节 3', '字节 2', '字节 1', '字节 0'],
        rows: [
          ['0', '19', '1', '12', '56', 'C9', 'AC'],
          ['1', '–', '0', '–', '–', '–', '–'],
          ['2', '1B', '1', '03', '45', '12', 'CD'],
          ['3', '–', '0', '–', '–', '–', '–'],
          ['4', '32', '1', '23', '34', 'C2', '2A'],
          ['5', '0D', '1', '46', '67', '23', '3D'],
          ['6', '–', '0', '–', '–', '–', '–'],
          ['7', '16', '1', '12', '54', '65', 'DC'],
          ['8', '24', '1', '23', '62', '12', '3A'],
          ['9', '–', '0', '–', '–', '–', '–'],
          ['A', '2D', '1', '43', '62', '23', 'C3'],
          ['B', '–', '0', '–', '–', '–', '–'],
          ['C', '12', '1', '76', '83', '21', '35'],
          ['D', '16', '1', 'A3', 'F4', '23', '11'],
          ['E', '33', '1', '2D', '4A', '45', '55'],
          ['F', '–', '0', '–', '–', '–', '–'],
        ],
        source: { tag: 'exam', note: '原卷第 5 页共用材料 I' },
      },
      subQuestions: [
        {
          subId: 'pp-2014ji-Q6-1',
          originalNumber: '六、(1)',
          prompt: '(1) 虚拟地址中哪几位表示虚拟页号？哪几位表示页内偏移量？虚拟页号中哪几位表示 TLB 标记？哪几位表示 TLB 组索引？',
          analysis: [
            {
              title: '先切虚拟地址',
              method: '页大小 128B = 2^7 → 页内偏移 7 位，其余高位是虚拟页号。',
              substitution: '16 − 7 = 9',
              result: '16 位虚拟地址中低 7 位（第 0–6 位）为页内偏移量，高 9 位（第 7–15 位）为虚拟页号。',
              basis: '教材 7.2.3 页式虚拟存储地址转换（p1559）',
            },
            {
              title: '再切 TLB 标记与组索引',
              method: 'TLB 共 16 个页表项、4 路组相联 → 16 / 4 = 4 组 → 组索引 2 位；标记 = 虚拟页号位数 − 组索引位数。',
              substitution: '9 − 2 = 7',
              result: '虚拟页号的高 7 位为 TLB 标记，低 2 位为 TLB 组索引。',
              basis: '教材 7.2.4 快表（p1560）',
            },
          ],
          answer: {
            value: '（1）16 位虚拟地址中低 7 位为页内偏移量，高 9 位为虚页号；虚页号中高 7 位为 TLB 标记，低 2 位为 TLB 组索引。',
            status: '随卷参考答案',
            origin: '原卷 2014级试题答案.pdf 第 5 页该小题下方的红色参考答案（逐字）',
          },
          verification: '与卷面图表自洽：TLB 表中组号取 0–3（2 位），标记写成两位十六进制（不超过 8 位），页框号两位十六进制（物理地址 12 位、页内偏移 7 位 → 物理页号 5 位）。',
          commonErrors: [
            '把 TLB 组索引取成虚拟页号的高 2 位（应为低 2 位）。',
            '把页内偏移算成 8 位（128B = 2^7，应为 7 位）。',
            '把 TLB 标记位数算成 8 位（应为 9 − 2 = 7 位）。',
          ],
          points: [
            { unitId: 'u-7-2-4', role: 'primary' },
            { unitId: 'u-7-2-3', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2014ji-Q6-2',
          originalNumber: '六、(2)',
          prompt: '(2) 物理地址中哪几位表示物理页号？哪几位表示页内偏移量？',
          analysis: [
            {
              title: '页内偏移位数与虚拟地址一致',
              method: '页大小 128B = 2^7，页内偏移 7 位；虚拟地址与物理地址的页内偏移部分必须相同。',
              result: '12 位物理地址中低 7 位（第 0–6 位）为页内偏移量。',
              basis: '教材 7.2.3（p1559）',
            },
            {
              title: '剩下的高位是物理页号',
              method: '物理页号位数 = 物理地址长度 − 页内偏移位数。',
              substitution: '12 − 7 = 5',
              result: '高 5 位（第 7–11 位）为物理页号。',
              basis: '教材 7.2.3（p1559）',
            },
          ],
          answer: {
            value: '（2）12 位物理地址中低 7 位为页内偏移量，高 5 位为物理页号。',
            status: '随卷参考答案',
            origin: '原卷 2014级试题答案.pdf 第 5 页该小题下方的红色参考答案（逐字）',
          },
          verification:
            '复算：页大小 128B = 2^7 → 页内偏移 7 位；物理地址 12 位 → 物理页号 12 − 7 = 5 位，与卷面红色答案一致。卷面页表中的页框号最大为 19H = 11001B（5 位以内）；但卷面 TLB 表中的页框号 2DH、34H 需要 6 位，与「物理页号 5 位」不自洽，卷面未说明该出入，此处按卷面红色答案与页表取值作答。',
          commonErrors: [
            '把物理页号算成 6 位（应为 12 − 7 = 5 位）。',
            '把物理地址的页内偏移写成与虚拟地址不同（两者必须一致）。',
          ],
          points: [
            { unitId: 'u-7-2-3', role: 'primary' },
            { unitId: 'u-7-2-2', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2014ji-Q6-3',
          originalNumber: '六、(3)',
          prompt: '(3) CPU 从虚拟地址 067AH 中取出的值为多少？说明 CPU 读取地址 067AH 中内容的过程。',
          dependsOn: 'pp-2014ji-Q6-1',
          analysis: [
            {
              title: '切虚拟地址',
              method: '按第 (1) 问：低 7 位是页内偏移，高 9 位是虚页号。',
              substitution: '067AH = 0000 0110 0111 1010B → 虚页号 000001100B = 0CH，页内偏移 111 1010B = 7AH',
              result: '虚页号 0CH、页内偏移 7AH。',
              basis: '教材 7.2.3（p1559）',
            },
            {
              title: '查 TLB',
              method: 'TLB 组索引 = 虚页号低 2 位 = 00B → 第 0 组；TLB 标记 = 虚页号高 7 位 = 0000011B = 03H。',
              substitution: '第 0 组四路标记：03（有效位 0）、09（0D，有效位 1）、00（有效位 0）、07（02，有效位 1）',
              result: '标记 03H 与第一路相等，但该路有效位为 0，其余三路标记都不等 → TLB 缺失，需要访问主存中的慢表。',
              basis: '教材 7.2.4 快表（p1560）',
            },
            {
              title: '查页表',
              method: '用虚页号 0CH 查页表项，有效位为 1 时取出页框号。',
              substitution: '虚页号 0C → 页框号 19H、有效位 1；19H = 11001B',
              result: '物理地址 = 11001B 与页内偏移 111 1010B 拼接 = 1100 1111 1010B = 0xCFA。',
              basis: '教材 7.2.3（p1559）',
            },
            {
              title: '查 L1 Data Cache',
              method: '块大小 4B → 块内偏移 2 位；16 行直接映射 → 行索引 4 位；标记 = 12 − 4 − 2 = 6 位。',
              substitution: '0xCFA = 1100 1111 1010B → 标记 110011B = 33H，行索引 1110B = 14（第 E 行），块内偏移 10B = 2',
              result: '第 E 行有效位为 1、标记 33H 与物理地址高 6 位相等 → cache 命中；块内偏移 2 → 取字节 2 的内容 4AH。',
              basis: '教材 7.3.2 CPU 访存过程（p1588）、6.4.2（p1376）',
            },
          ],
          answer: {
            value:
              '（3）地址 067AH=0000 0110 0111 1010B，所以，虚页号为 0000011 00B，映射到 TLB 的第 00 组，将 0000011B=03H 与 TLB 第 0 组的四个标记比较，虽然和其中一个相等，但对应的有效位为 0，其余都不等，所以 TLB 缺失，需要访问主存中的慢表。直接查看 0000011 00B =00CH 处的页表项，有效位为 1，取出物理页号 19H=11001B，和页内偏移 111 1010B 拼接成物理地址:11001 111 1010B。根据中间 4 位 1110 直接找到 cache 第 14 行(即：第 E 行)，有效位为 1，且标记为 33H=110011B，正好等于物理地址高 6 位，故命中。根据物理地址最低两位 10，取出字节 2 中的内容 4AH=01001010B。',
            status: '随卷参考答案',
            origin: '原卷 2014级试题答案.pdf 第 5 页该小题下方的红色参考答案（逐字；三处位串按原文逐字转写）',
          },
          verification:
            '复算：0x19 << 7 = 0xC80，0xC80 + 0x7A = 0xCFA；0xCFA = 1100 1111 1010B → 标记 110011B = 0x33、行索引 1110B = 14、块内偏移 10B = 2；第 E 行标记 33、有效位 1，字节 2 = 4A。卷面答案中的三处位串（0000 0110 0111 1010B、111 1010B、11001 111 1010B）经复算均正确。',
          commonErrors: [
            '把 TLB 组索引取成虚页号的高 2 位（应为低 2 位，本题是第 0 组）。',
            'TLB 命中判断只看标记不看有效位：第 0 组确实有标记 03，但有效位为 0，必须判 TLB 缺失。',
            '物理地址拼接时把页内偏移写成 8 位或 6 位。',
            '把 cache 标记位数算成 4 位（应为 12 − 4 − 2 = 6 位）。',
            '取字节时把偏移 2 读成字节 1（表列顺序是字节 3、2、1、0）。',
          ],
          points: [
            { unitId: 'u-7-2-3', role: 'primary' },
            { unitId: 'u-7-2-4', role: 'primary' },
            { unitId: 'u-7-3-2', role: 'secondary' },
            { unitId: 'u-6-4-2', role: 'secondary' },
          ],
        },
      ],
      summary:
        '看见「虚拟地址 + TLB + 页表 + L1 cache」→ 先按页大小切虚页号与页内偏移 → 再按 TLB 组数切标记与组索引 → TLB 命中直接取页框号，缺失则查页表 → 最后按 cache 的块大小与行数切物理地址取字节 → 最容易错在 TLB 组索引取错位、忽略 TLB 有效位、以及 cache 标记位数算错。',
      pitfalls: [
        'TLB 标记是虚页号的高 7 位、组索引是低 2 位，不要写反。',
        'TLB 与 cache 都有有效位，比完标记还要看有效位。',
        'cache 表的列顺序是「字节 3、字节 2、字节 1、字节 0」，取字节时别读错列。',
      ],
      unitLinks: ['u-7-2-2', 'u-7-2-3', 'u-7-2-4', 'u-7-3-2', 'u-6-4-2'],
      source: { tag: 'exam', note: '题面与三张表转写自 materials/notes/papers/pp-2014ji.md（据原卷 PDF 第 5 页）' },
    },

    /* ============================== 七 ============================== */
    {
      questionId: 'pp-2014ji-Q7',
      originalNumber: '七',
      kind: 'program',
      score: 5,
      pdfPage: 5,
      shared: '共用材料 J（卷面三个程序 A / B / C，见下方代码块；程序 B 跨页：第 5 页印至 int main() 与 {，第 6 页接续函数体）。',
      stem: '七、以下三个 I/O 程序 A、B、C 的输出各自是什么（5 分）？',
      code: {
        lang: 'c',
        lines: [
          '#include <stdio.h>',
          'A:  int main()',
          '    {',
          '        fprintf(stdout, "hello");',
          '        fprintf(stderr,"world!");',
          '        return 0;',
          '    }',
          'B:  int main()',
          '    {',
          '        fprintf(stdout, "hello");',
          '        fprintf(stderr,"world!\\n");',
          '        return 0;',
          '    }',
          'C:  int main()',
          '    {',
          '        fprintf(stdout, "hello\\n");',
          '        fprintf(stderr,"world!");',
          '        return 0;',
          '    }',
        ],
      },
      subQuestions: [
        {
          subId: 'pp-2014ji-Q7-1',
          originalNumber: '七（程序 A）',
          prompt: '程序 A 的输出是什么？（fprintf(stdout, "hello"); 之后 fprintf(stderr,"world!");）',
          analysis: [
            {
              title: '先判断两条流的缓冲方式',
              method: 'C 标准 I/O 中 stderr 不缓冲（写完立即输出）；stdout 在输出到终端时行缓冲、遇到换行才冲刷。',
              result: '程序 A 的 "hello" 没有换行，留在 stdout 缓冲区；"world!" 立即输出。',
              basis: '教材 9.2.4 C 标准 I/O 库函数（p1910）',
            },
            {
              title: '排顺序',
              method: '先出现的是 stderr 的 "world!"，程序结束时 stdout 缓冲区被冲刷，"hello" 随后出现。',
              result: '输出为 world!hello（同一行）。',
              basis: '教材 9.2.4（p1910）',
            },
          ],
          answer: {
            value: 'A: world!hello',
            status: '随卷参考答案',
            origin: '原卷 2014级试题答案.pdf 第 6 页该大题下方的红色参考答案（逐字）',
          },
          commonErrors: [
            '写成 helloworld!（忽略了 stderr 无缓冲）。',
            '以为 stdout 与 stderr 共用同一个缓冲区。',
          ],
          points: [
            { unitId: 'u-9-2-4', role: 'primary' },
            { unitId: 'u-9-2-3', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2014ji-Q7-2',
          originalNumber: '七（程序 B）',
          prompt: '程序 B 的输出是什么？（fprintf(stdout, "hello"); 之后 fprintf(stderr,"world!\\n");）',
          analysis: [
            {
              title: '与 A 的差别只在 stderr 多了换行',
              method: 'stderr 无缓冲，"world!\\n" 立即输出并换行；stdout 的 "hello" 仍留在缓冲区。',
              result: '第一行是 world!，程序结束时 stdout 冲刷，第二行是 hello。',
              basis: '教材 9.2.4（p1910）',
            },
            {
              title: '换行属于 stderr，不改变先后顺序',
              method: '换行只影响 stderr 自己的输出形态，不影响 stdout 的冲刷时机。',
              result: '输出为两行：world! 然后 hello。',
              basis: '教材 9.2.4（p1910）',
            },
          ],
          answer: {
            value: 'B: world!（换行）hello —— 卷面参考答案印为两行，第一行「world!」，第二行「hello」（原文带约 2 字符缩进）。',
            status: '随卷参考答案',
            origin: '原卷 2014级试题答案.pdf 第 6 页该大题下方的红色参考答案（逐字；两行中「hello」一行原文带约 2 字符缩进）',
          },
          commonErrors: [
            '因为 stderr 带了换行就以为 stdout 也会被冲刷，误写成 hello 后 world!。',
            '把两行写成一行 world!hello。',
          ],
          points: [
            { unitId: 'u-9-2-4', role: 'primary' },
            { unitId: 'u-9-2-3', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2014ji-Q7-3',
          originalNumber: '七（程序 C）',
          prompt: '程序 C 的输出是什么？（fprintf(stdout, "hello\\n"); 之后 fprintf(stderr,"world!");）',
          analysis: [
            {
              title: 'stdout 带换行 → 行缓冲立即冲刷',
              method: '输出到终端时 stdout 是行缓冲，"hello\\n" 遇到换行立刻冲刷，先于 stderr 出现。',
              result: '第一行是 hello。',
              basis: '教材 9.2.4（p1910）',
            },
            {
              title: '再输出 stderr',
              method: 'stderr 无缓冲，"world!" 立即输出，排在后面。',
              result: '输出为两行：hello 然后 world!。',
              basis: '教材 9.2.4（p1910）',
            },
          ],
          answer: {
            value:
              'C: hello（换行）world! —— 卷面参考答案印为两行，第一行「hello」，第二行逐字印作「World!」（首字母大写），而程序 C 的代码是 fprintf(stderr,"world!");（小写 w），按原文逐字保留。',
            status: '随卷参考答案',
            origin: '原卷 2014级试题答案.pdf 第 6 页该大题下方的红色参考答案（逐字；C 项第二行原文为「World!」，与代码中的小写 world! 不一致）',
          },
          verification:
            '卷面答案的顺序（hello 在前、world! 在后）只有在 stdout 为行缓冲（输出到终端）时成立；若把 stdout 重定向到文件或管道，stdout 变成全缓冲，C 的输出会变成 world!hello。卷面未写明输出到哪里，此处按卷面答案推断为输出到终端。',
          commonErrors: [
            '忽略 stdout 的行缓冲特性，仍按「stderr 先出」写成 world!hello。',
            '照抄卷面答案的大写 W：程序里写的是小写 world!。',
            '没注意到重定向到文件时 stdout 缓冲方式会变，顺序会与卷面答案不同。',
          ],
          points: [
            { unitId: 'u-9-2-4', role: 'primary' },
            { unitId: 'u-9-2-3', role: 'secondary' },
          ],
        },
      ],
      summary:
        '看见「同一程序里先后写 stdout 和 stderr」→ 先判断缓冲方式（stderr 无缓冲、stdout 行缓冲或全缓冲）→ 再按「谁先被冲刷」排输出顺序 → 最容易错在忽略 stderr 无缓冲、以及把 C 的换行当成不影响顺序。',
      pitfalls: [
        '卷面整题没有小问编号，本站按卷面自带的 A / B / C 标签拆成三个小问。',
        '卷面答案的顺序隐含「stdout 输出到终端（行缓冲）」这一前提，重定向到文件时 C 的顺序会变。',
        '卷面答案 C 项第二行印作「World!」，与代码中的小写 world! 不一致，抄答案时注意。',
      ],
      unitLinks: ['u-9-2-4', 'u-9-2-3', 'u-9-2-1'],
      source: { tag: 'exam', note: '题面与参考答案转写自 materials/notes/papers/pp-2014ji.md（据原卷 PDF 第 5–6 页）' },
    },
  ],
  gaps: [
    '共用材料 A（main.c，PDF 第 1 页）第 5 行末尾在卷面图像上未见分号，逐字转写为 float b[2] = {-1.5, -0.75}；该文件末两行行号原文均印作「10」（第 10 行出现两次），按原样保留。',
    'pp-2014ji-Q2-4：卷面小问编号序列为 1、2、3、3、5，缺「4」且「3」出现两次，按卷面逐字保留原编号，未补号。',
    'pp-2014ji-Q3-1：符号属性表表头跨 PDF 第 3–4 页分成两行四列，两行的拼合关系按列位与语义推断，已在表格 note 中写明。',
    'pp-2014ji-Q3-2：main.o 反汇编中 0x9 与 0x1d 两处字符串常量地址对应的目标符号名卷面未给出，本卷答案按「.rodata 中的格式串」填写，具体符号名未核实。',
    'pp-2014ji-Q7：卷面整题无小问编号，本站按卷面自带的 A / B / C 标签拆成三个小问，未新增题面内容。',
    'pp-2014ji-Q4-2：卷面第 4 页该小问下另印一张 6 行 4 列的空白答题表（行标依次为「物理地址 / 块内偏移 / Cache 行索引 / Cache 标记 / Cache 命中/缺失？ / 返回字节值(缺失时填 n/a)」，列标为 0x7D7 / 0x01A / 0x3DD），因 Question 只支持一张 table（已用于共用材料 D 的 cache 表），该空白答题表未转写。',
    '共用材料 C（add 反汇编）与共用材料 main.o / guess.o 反汇编：卷面用等宽字体排版，机器码字节列与助记符列之间的列间距比本站 objdump 风格转写更宽（疑为制表符），逐字内容一致，空白宽度无法核实，按统一列宽转写。',
  ],
  source: {
    tag: 'exam',
    note: '题面与红色参考答案逐字转写自 materials/notes/papers/pp-2014ji.md（据原卷 2014级试题答案.pdf 逐页转写）；卷面无参考答案的小问由本站独立推导',
  },
};

export default paper;
