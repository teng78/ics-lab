import type { Paper } from '../../types';

/**
 * pp-2013ji · 2013 级《计算机系统基础（A 卷）》期末试卷。
 *
 * 题面与参考答案全部来自转写笔记 `materials/notes/papers/pp-2013ji.md` 与本地渲染页图
 * （`materials/pages/pp-2013ji-p0N.png`），未使用任何外部 OCR。
 * 卷面未印总分；参考答案中有 4 处只印「（略）」（题 一、题 六 第 5 问、题 十二、题 十三）。
 */

/* ------------------------------------------------------------------ */
/* 共用材料                                                            */
/* ------------------------------------------------------------------ */

/** main.c，卷面行号 1–10（不含卷面代码框标题 /* main.c *\/） */
const MAIN_C: string[] = [
  '#include <stdio.h>',
  '',
  'int sum();',
  'int a[4]={-1,-100,2, 3};',
  'extern int val;',
  'void main( )',
  ' {',
  '     val=sum();',
  '     printf(“sum=%d\\n”,val);',
  ' }',
];

/** test.c，卷面行号 1–10（不含卷面代码框标题 /* test.c *\/） */
const TEST_C: string[] = [
  'extern int a[];',
  '#define N 4',
  'int val=0;',
  'int sum()',
  '{',
  '    int i;',
  '    for (i=0; i<N; i++)',
  '        val += a[i];',
  '    return val;',
  '}',
];

/** 两个源文件顺序拼接（中间一行是卷面代码框标题 /* test.c *\/） */
const BOTH_C: string[] = [...MAIN_C, '/* test.c */', ...TEST_C];

/** 可执行文件 test 中 sum 函数的反汇编（PDF 第 2 页，题 三、四、五、六、七、十 共用） */
const SUM_ASM: string[] = [
  '08048448 <sum>:',
  ' 8048448:   55                   push   %ebp',
  ' 8048449:   89 e5                mov    %esp,%ebp',
  ' 804844b:   83 ec 10             sub    $0x10,%esp',
  ' 804844e:   c7 45 fc 00 00 00 00 movl   $0x0,-0x4(%ebp)',
  ' 8048455:   eb 1a                jmp    8048471 <sum+0x29>',
  ' 8048457:   8b 45 fc             mov    -0x4(%ebp),%eax',
  ' 804845a:   8b 14 85 dc 96 04 08 mov    0x80496dc(,%eax,4),%edx',
  ' 8048461:   a1 f0 96 04 08       mov    0x80496f0,%eax',
  ' 8048466:   01 d0                add    %edx,%eax',
  ' 8048468:   a3 f0 96 04 08       mov    %eax,0x80496f0',
  ' 804846d:   83 45 fc 01          addl   $0x1,-0x4(%ebp)',
  ' 8048471:   83 7d fc 03          cmpl   $0x3,-0x4(%ebp)',
  ' 8048475:   7e e0                jle    8048457 <sum+0xf>',
  ' 8048477:   a1 f0 96 04 08       mov    0x80496f0,%eax',
  ' 804847c:   c9                   leave',
  ' 804847d:   c3                   ret',
];

/** 可重定位文件 test.o 中 sum 函数的反汇编（PDF 第 4 页，印于题 十「参考答案」区） */
const SUM_ASM_OBJ: string[] = [
  'test.o:     file format elf32-i386',
  'Disassembly of section .text:',
  '',
  '00000000 <sum>:',
  '   0:   55                      push   %ebp',
  '   1:   89 e5                   mov    %esp,%ebp',
  '   3:   83 ec 10                sub    $0x10,%esp',
  '   6:   c7 45 fc 00 00 00 00    movl   $0x0,-0x4(%ebp)',
  '   d:   eb 1a                   jmp    29 <sum+0x29>',
  '   f:   8b 45 fc                mov    -0x4(%ebp),%eax',
  '  12:   8b 14 85 00 00 00 00    mov    0x0(,%eax,4),%edx',
  '  19:   a1 00 00 00 00          mov    0x0,%eax',
  '  1e:   01 d0                   add    %edx,%eax',
  '  20:   a3 00 00 00 00          mov    %eax,0x0',
  '  25:   83 45 fc 01             addl   $0x1,-0x4(%ebp)',
  '  29:   83 7d fc 03             cmpl   $0x3,-0x4(%ebp)',
  '  2d:   7e e0                   jle    f <sum+0xf>',
  '  2f:   a1 00 00 00 00          mov    0x0,%eax',
  '  34:   c9                      leave',
  '  35:   c3                      ret',
];

/** 题 十 需要同时给出 test.o 与 test 两份清单 */
const BOTH_ASM: string[] = [...SUM_ASM_OBJ, '', ...SUM_ASM];

const SHARED =
  '全卷共用材料：一个 C 语言程序有两个源文件 main.c 和 test.c，它们的内容如卷面两个带行号（1–10）的代码框所示。' +
  '假设在 IA-32/Linux 平台上用 GCC 编译驱动程序处理，main.c 和 test.c 的可重定位目标文件名分别是 main.o 和 test.o，生成的可执行文件名为 test。' +
  '提示：IA-32 为小端方式，字长为 32 位，即 sizeof(int)=4，虚拟地址空间中的只读数据和代码段、可读写数据段都按 4KB 边界对齐。';

const MAIN_NOTE =
  '本代码块为 main.c（卷面代码框标题 /* main.c */），左栏行号即卷面行号 1–10。';

const BOTH_NOTE =
  '本代码块按 main.c、test.c 顺序拼接：main.c 的卷面行号 1–10 对应代码块第 1–10 行，第 11 行为卷面代码框标题 /* test.c */，test.c 的卷面行号 1–10 对应代码块第 12–21 行。';

const ASM_NOTE =
  '题面所称「反汇编结果如下」即下方清单（PDF 第 2 页，题 三、四、五、六、七、十 共用）。' +
  '清单中 804845a 行、8048471 行、8048475 行下方各印有一条黑色横线（卷面原样，非红色答案笔迹）。';

const paper: Paper = {
  paperId: 'pp-2013ji',
  title: '计算机系统基础（A 卷）',
  subtitle:
    '2014—2015 学年第 1 学期 · 2015 年 1 月期末考试试卷 · 年级 2013 · 开卷 · 教师：袁春风 路通 苏丰 唐杰 汪亮',
  guide: {
    title: '2013 级计算机系统基础 A 卷逐题详解',
    file: './papers/pp-2013ji-guide.md',
    filename: '2013级计算机系统基础A卷逐题详解.md',
    aliases: [
      '2013级A卷', '2013级逐题精讲', '2013级精讲', '2013精讲', '2013级逐题详解', '2013级详解', '2013详解',
      'sum 精讲', 'sum 详解', 'sum=-96', '2015年1月A卷',
    ],
    anchors: {
      ...Object.fromEntries(Array.from({ length: 13 }, (_, i) => ['pp-2013ji-Q' + (i + 1), 'q' + (i + 1)])),
      'pp-2013ji-Q4-1': 'stack',
      'pp-2013ji-Q6-5': 'answer6',
      'pp-2013ji-Q7-1': 'layout',
      'pp-2013ji-Q8-2': 'groups',
      'pp-2013ji-Q9-1': 'symtab',
      'pp-2013ji-Q12-1': 'answer12',
    },
    anchorLabels: {
      stack: 'sum 的栈帧图', answer6: '访存过程完整作答', layout: '虚拟地址空间图',
      groups: 'Cache 分组表', symtab: 'test.o 符号表', answer12: '输出过程完整作答',
    },
  },
  sourceFile: '2013级试题答案.pdf',
  pages: 5,
  totalScore: 100,
  dataStatus: 'partial',
  limitations: [
    '卷头「分数」表各格为空、卷面未印总分；本文件的 totalScore 取卷面各题标注分值之和（4+6+2+4+10+20+10+10+6+4+4+10+10=100），题 六 与题 十二 另各注明「额外加 10 分」，未计入该和。',
    '题 一、题 六 第 5 问、题 十二、题 十三 的参考答案卷面只印「（略）」，这 4 个小问的答案状态为「资料不全」；本站只在「推导」里给出独立推导，不冒充随卷答案。',
    '卷面页脚统一印「第 N 页 共 2 页」，而实际 PDF 共 5 页；页眉印「2015 年 1 月 计算机系统基础 期末考试试卷」，卷头学年为「2014—2015 学年第 1 学期」、年级 2013。',
    '卷面未印考试时间；卷面未印任何大题标题，全卷为题号 一～十三 的连续题目。',
    '卷面图形（题 四 的栈帧图、题 五 的减法电路图、题 七 的虚拟地址空间图）都属于答案侧的图，本文件未做 SVG 重绘，改以逐格文字描述写进对应小问的答案与推导。',
    '题 八 的参考答案把「最后一个元素地址」（3 分）与「映射组 + 命中率」（4 分）分两段排印，未按小问逐条标分，因此 Q8-2 的分值随卷未单独标。',
    '题 九 的随卷答案把 val 的所在节填为 .data；按教材 5.2.2（p991）「.bss：所有未初始化或者初始化为 0 的全局变量和静态变量」，val 初值为 0，本应落在 .bss。本文件以卷面答案为准，差异如实记录在 Q9-1 的「独立核查」里。',
    'PDF 文字层的中文映射错乱，本文件内容全部来自渲染页图与转写笔记，未使用任何外部 OCR 或在线工具。',
  ],
  overview: {
    structure:
      '全卷只有一组连续编号的题目：卷面题号 一～十三（卷头「分数」表同样列出这 13 个题号），卷面未印任何大题标题。' +
      '全卷共用两段材料：main.c 与 test.c 两个带行号 1–10 的源文件代码框，以及 sum 函数在可执行文件 test 中的反汇编清单（PDF 第 2 页）。' +
      '13 道题共 25 个小问：题 二、三、五、六、七、八、十一 拆出多个小问（2+2+2+5+2+3+3=19 个），题 一、四、九、十、十二、十三 各 1 个小问。PDF 共 5 页，页脚统一印「共 2 页」。',
    pointDistribution:
      '按卷面标注的分值与主要考点归类：第 1 章（计算机系统概述）——题 十三（10 分），题 一（4 分）跨第 1 章与第 5 章；' +
      '第 2 章（数据的机器级表示与处理）——题 二（6 分）、题 五 第 2 问（6 分）；' +
      '第 3 章（程序转换与指令系统）——题 三（2 分）、题 五 第 1 问（4 分）、题 六 第 1/3/4 问（各 1 分）；' +
      '第 4 章（程序的机器级表示）——题 四（4 分）、题 六 第 2 问（1 分）；' +
      '第 5 章（程序的链接与加载执行）——题 九（6 分）、题 十（4 分）、题 七 第 2 问（3 分）；' +
      '第 6 章（存储器层次结构）——题 八（10 分）；' +
      '第 7 章（虚拟存储器）——题 七 第 1 问（7 分）、题 六 第 5 问（属题 六 的 20 分，随卷未单独标分）；' +
      '第 8、9 章（进程与异常控制流、I/O 操作的实现）——题 十一（4 分）、题 十二（10 分）。' +
      '题 六 与题 十二 另各注明「额外加 10 分」。多数题目跨章，上列归类按主要考点。',
    perQuestionOneLine: [
      { questionId: 'pp-2013ji-Q1', line: '预处理 → 编译 → 汇编 → 链接四步；随卷答案为「（略）」，本站给出独立推导。' },
      { questionId: 'pp-2013ji-Q2', line: '0x080496e0 起是 a[1]=-100：int 时为 9CH、FFH、FFH、FFH，float 时为 00H、00H、C8H、C2H。' },
      { questionId: 'pp-2013ji-Q3', line: 'IA-32 是 CISC，理由是清单中指令长度参差不齐（1、2、3、7 字节）。' },
      { questionId: 'pp-2013ji-Q4', line: '栈帧 5 格：旧 EBP、i（EBP-4）、12B 空闲区，EBP 在上、ESP 在最底边。' },
      { questionId: 'pp-2013ji-Q5', line: 'cmpl 影响 OF/CF/ZF/SF；i=4 时 4-3=1，OF=CF=ZF=SF=0，jle 不跳转、跳出循环。' },
      { questionId: 'pp-2013ji-Q6', line: '比例变址+位移量，EA=i×4+0x80496dc；访问过程要依次经段转换、TLB、页表/缺页、cache。' },
      { questionId: 'pp-2013ji-Q7', line: '只读数据和代码段起于 0x8048000、可读写数据段起于 0x8049000；a、val 在可读写数据段，sum 在只读数据和代码段。' },
      { questionId: 'pp-2013ji-Q8', line: '地址划分为标记 19 位 / 组索引 7 位 / 块内 6 位；a 映射到第 27~33 组，命中率 93%。' },
      { questionId: 'pp-2013ji-Q9', line: 'a 为外部符号（main.o 定义），val、sum 为 test.o 的全局符号（.data、.text），i、N 不进符号表。' },
      { questionId: 'pp-2013ji-Q10', line: '重定位发生在 test.o 中偏移 0x12、0x19、0x20、0x2f 四条指令。' },
      { questionId: 'pp-2013ji-Q11', line: 'stdio.h 提供 printf 原型；预处理把原型嵌进 main.c；printf 的输出流隐含为 stdout。' },
      { questionId: 'pp-2013ji-Q12', line: 'call → printf 格式化与缓冲 → 系统调用陷入内核 → 驱动与中断服务程序 → 屏幕显示 sum=-96；随卷答案为「（略）」。' },
      { questionId: 'pp-2013ji-Q13', line: '按抽象层自顶向下说明求解和问题，最大特点是存储程序工作方式；随卷答案为「（略）」。' },
    ],
    easyLosses: [
      '题 二：把 0x080496e0 当成 a[0]（首址 0x080496dc 才是 a[0]），或按大端排列字节。',
      '题 二 第 2 问：float 的阶码忘记加偏置 127。',
      '题 四：把 i 画到 EBP+4，或漏掉 sub 指令留出的 16B 局部空间。',
      '题 五 第 2 问：AT&T 语法下 cmpl 的操作数顺序弄反，或把 jle 当成无符号比较。',
      '题 六 第 5 问：把 TLB 缺失与缺页混为一谈，或把 cache 查找写到地址转换之前。',
      '题 七：把数组 a 的首地址 0x080496dc 当成可读写数据段的起始地址。',
      '题 八：忽略首地址的块内偏移（0x406dc 的低 6 位是 011100B），把 400B/64B=6.25 直接当成 6 组。',
      '题 九：把 a 的定义模块写成 test.o，或给外部符号硬填一个节。',
      '题 十：把 jmp / jle 这类相对转移指令也算成需要重定位。',
    ],
    reviewRoute: [
      '先把共用材料读熟：main.c / test.c 的 10 行代码与 sum 的反汇编清单，后面 12 道题都建立在这两段材料上。',
      '按「数据表示 → 指令与机器级表示 → 链接 → 存储层次与虚拟存储 → 异常与 I/O」的顺序过一遍：题 二 → 题 三、五、六 → 题 四、七、九、十 → 题 八 → 题 十一、十二。',
      '题 二 与题 八 是可以完全复算的手算题，先把这两题的字节序列与组索引亲手算一遍。',
      '题 六 第 5 问、题 十二、题 十三 是 300 字以上的叙述题，随卷答案为「（略）」，建议按本站推导的层次顺序自己默写一遍。',
      '最后回到题 一 与题 十三，把「源程序到可执行文件」「抽象层转换」「存储程序工作方式」三条主线串起来。',
    ],
  },
  questions: [
    /* ---------------------------------------------------------------- */
    {
      questionId: 'pp-2013ji-Q1',
      originalNumber: '一',
      kind: 'short',
      score: 4,
      pdfPage: 1,
      shared: SHARED + ' ' + BOTH_NOTE,
      stem: '从 C 语言源程序到可执行文件 test 的转换需要经过哪些步骤? 简要说明每个步骤的工作内容。（4 分）',
      code: { lang: 'c', lines: BOTH_C },
      subQuestions: [
        {
          subId: 'pp-2013ji-Q1-1',
          originalNumber: '一',
          score: 4,
          prompt: '从 C 语言源程序到可执行文件 test 的转换需要经过哪些步骤? 简要说明每个步骤的工作内容。',
          analysis: [
            {
              title: '先看题目问的是哪一级转换',
              method:
                '题面给的是两个 .c 源文件、两个可重定位目标文件 main.o / test.o 和最终的可执行文件 test，所以要答的是 GCC 编译驱动程序把源程序变成可执行文件的整条链路，而不是单个函数的翻译。',
              result: '四步：预处理 → 编译 → 汇编 → 链接',
              basis: '卷面共用材料（main.c、test.c → main.o、test.o → test）',
            },
            {
              title: '预处理',
              method:
                '编译驱动程序先对每个 .c 文件单独做预处理：展开 #include 与宏定义，删去注释，生成预处理后的源程序文本。',
              substitution: 'main.c 第 1 行 #include <stdio.h> 被展开；test.c 第 2 行 #define N 4 把 for 循环里的 N 替换成 4',
              result: '预处理后的源程序（.i）',
              basis: '教材 1.2.2 从源程序到可执行文件；教材 5.1.1 编译和汇编',
            },
            {
              title: '编译',
              method: '把预处理后的源程序翻译成汇编语言源程序，同时完成词法、语法、语义检查。',
              result: '汇编语言源程序（.s）',
              basis: '教材 5.1.1 编译和汇编',
            },
            {
              title: '汇编',
              method:
                '汇编器把汇编语言源程序翻译成可重定位目标文件，机器指令变成二进制代码，并在 .symtab 中记录符号、在 .rel.text / .rel.data 中记录重定位信息。',
              substitution: 'main.c → main.o，test.c → test.o；题 九 的符号表与题 十 的重定位正是这一级的产物',
              result: 'main.o 与 test.o 两个可重定位目标文件',
              basis: '教材 5.1.1；教材 5.2.2 可重定位文件格式',
            },
            {
              title: '链接',
              method:
                '链接器把 main.o 与 test.o 的同名节合并、解析符号（a、val、sum），按重定位信息改写指令中的地址字段，生成可执行文件。',
              substitution: '题 十 中 test.o 的 4 处 0x0 被改写成 0x80496dc / 0x80496f0',
              result: '可执行文件 test',
              basis: '教材 5.1.2 可执行文件的生成；教材 5.3.2 符号解析；教材 5.4.2 重定位过程',
            },
          ],
          answer: {
            value:
              '原卷参考答案只印「（略）」，卷面未给出可转写的答案；上方「推导」是本站依据卷面共用材料与教材第 1、5 章给出的独立推导，不作为随卷答案。',
            status: '资料不全',
            origin: '2013级试题答案.pdf 第 1 页，题 一「参考答案：（略）」',
          },
          commonErrors: [
            '只答「编译」，漏掉预处理与汇编。',
            '只答到生成 .o，漏掉链接这一步。',
            '把两个源文件说成「先合并成一个源文件再编译」——卷面明确给出 main.o 与 test.o 两个目标文件，说明是分别编译再链接。',
            '把可重定位目标文件 .o 直接当成可执行文件。',
          ],
          points: [
            { unitId: 'u-1-2-2', role: 'primary' },
            { unitId: 'u-5-1-1', role: 'secondary' },
            { unitId: 'u-5-1-2', role: 'secondary' },
          ],
        },
      ],
      summary:
        '看见「两个 .c 源文件 → 两个 .o → 一个可执行文件」这组已知条件，就按 GCC 编译驱动程序的四步（预处理、编译、汇编、链接）逐级作答，并写清每一步的输入与输出；最容易错的是漏掉预处理，或把链接并进编译。本题随卷答案为「（略）」，本站推导以卷面共用材料以及题 九、题 十 的证据为依据。',
      pitfalls: ['漏答预处理（#include / #define 的展开）。', '把汇编与编译混为一谈。', '没有写出「链接」这一步。'],
      unitLinks: ['u-1-2-2', 'u-5-1-1', 'u-5-1-2'],
      source: { tag: 'exam', page: 1, note: '2013级试题答案.pdf 第 1 页，题 一' },
    },
    /* ---------------------------------------------------------------- */
    {
      questionId: 'pp-2013ji-Q2',
      originalNumber: '二',
      kind: 'calc',
      score: 6,
      pdfPage: 1,
      shared: SHARED + ' ' + MAIN_NOTE,
      stem: '已知数组 a 在虚拟空间中首址为 0x080496dc, 则 0x080496e0 到 0x080496e3 这 4 个单元内容依次是什么? 若 a 改为 float 型（即 main.c 第 4 行的 int 改为 float），则这 4 个单元内容依次是什么？（6 分）',
      code: { lang: 'c', lines: MAIN_C },
      subQuestions: [
        {
          subId: 'pp-2013ji-Q2-1',
          originalNumber: '二（无编号，第 1 问）',
          score: 2,
          prompt: '已知数组 a 在虚拟空间中首址为 0x080496dc, 则 0x080496e0 到 0x080496e3 这 4 个单元内容依次是什么?',
          analysis: [
            {
              title: '先定元素下标',
              method: '首址 0x080496dc 是 a[0]，每个 int 占 4B，0x080496e0 = 0x080496dc + 4，所以这 4 个单元里放的是 a[1]。',
              substitution: 'main.c 第 4 行 int a[4]={-1,-100,2, 3};',
              result: 'a[1] = -100',
              basis: '卷面共用材料 main.c 第 4 行；卷面提示 sizeof(int)=4',
            },
            {
              title: '求 -100 的 32 位补码',
              method:
                '先写出绝对值 100 = 64+32+4 = 1100100B（8 位为 01100100B），按位取反得 10011011B，再加 1 得 10011100B，符号扩展到 32 位。',
              substitution: '01100100B → 取反 10011011B → 加 1 得 10011100B',
              result: '32 位补码 FFFFFF9CH',
              basis: '教材 2.2.1 无符号整数和带符号整数；教材 2.1.4 定点数的编码表示',
            },
            {
              title: '按小端方式排字节',
              method: 'IA-32 为小端方式，低地址存放低位字节，因此从 0x080496e0 到 0x080496e3 依次是 9CH、FFH、FFH、FFH。',
              result: '9CH、FFH、FFH、FFH',
              basis: '教材 2.5.2 数据的存储和排列顺序；卷面提示「IA-32 为小端方式」',
            },
          ],
          answer: {
            value:
              '在 0x080496e0 到 0x080496e3 这 4 个单元中存放的是-100，-100=-(64+32+4)=-1100100B，其对应的 8 位补码表示为 10011100，在机器中的 32 位补码表示为 FFFFFF9CH。因为 IA-32 是小端方式，因此，在 0x080496e0 到 0x080496e3 这 4 个单元的内容依次为：9CH、FFH、FFH、FFH。（2 分）',
            status: '随卷参考答案',
            origin: '2013级试题答案.pdf 第 1 页，题 二 第 1 问参考答案',
          },
          verification:
            '独立核查：0x080496e0 - 0x080496dc = 4 = sizeof(int)，故为 a[1] = -100；-100 的 32 位补码 = 2^32 - 100 = 4294967196 = 0xFFFFFF9C；小端排列即 9C FF FF FF。',
          commonErrors: [
            '把 0x080496e0 当成 a[0]（首址 0x080496dc 才是 a[0]）。',
            '把 -100 的机器数写成 0x00000064 或符号-幅值形式。',
            '按大端方式排列成 FFH、FFH、FFH、9CH。',
          ],
          points: [
            { unitId: 'u-2-2-1', role: 'primary' },
            { unitId: 'u-2-5-2', role: 'primary' },
            { unitId: 'u-2-1-4', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2013ji-Q2-2',
          originalNumber: '二（无编号，第 2 问）',
          score: 4,
          prompt: '若 a 改为 float 型（即 main.c 第 4 行的 int 改为 float），则这 4 个单元内容依次是什么？',
          analysis: [
            {
              title: '换成 IEEE 754 单精度',
              method: 'float 用 IEEE 754 单精度格式：1 位符号、8 位阶码（偏置 127）、23 位尾数。先把 -100 规格化。',
              substitution: '-100 = -1100100B = -1.1001B × 2^6；符号位 1，阶码 E = 6 + 127 = 133 = 10000101B，尾数为 1001 后补 0 到 23 位',
              result: '机器数 1 10000101 100 1000 0000 0000 0000 0000',
              basis: '教材 2.3.3 IEEE 754 浮点数标准；教材 2.3.2 浮点数的规格化',
            },
            {
              title: '转十六进制并按小端排列',
              method: '把 32 位机器数按 4 位一组转成十六进制，再按小端方式从低地址到高地址写出 4 个单元。',
              substitution: '1 10000101 1001000…0 → C2C80000H',
              result: '0x080496e0~0x080496e3 依次为 00H、00H、C8H、C2H',
              basis: '教材 2.5.2 数据的存储和排列顺序；卷面提示「IA-32 为小端方式」',
            },
          ],
          answer: {
            value:
              '若 a 改为 float 类型，则-100 用 IEEE 754 单精度格式表示，因为-1100100B=-1.1001B×2⁶，因此其机器数为 1 10000101 100 1000 0000 0000 0000 0000，用十六进制表示为 C2C80000H，因此，在 0x080496e0 到 0x080496e3 这 4 个单元的内容依次为：00H、00H、C8H、C2H。（4 分）',
            status: '随卷参考答案',
            origin: '2013级试题答案.pdf 第 1 页，题 二 第 2 问参考答案',
          },
          verification:
            '独立核查：0xC2C80000 的符号位为 1，阶码 10000101B = 133，真实阶码 133 - 127 = 6，尾数 1.1001B = 1.5625，数值 = -(1.5625 × 2^6) = -100；小端排列为 00 00 C8 C2。',
          commonErrors: [
            '阶码忘记加偏置 127（写成 00000110B）。',
            '尾数没有规格化，直接把 1100100B 填进尾数字段。',
            '按大端方式排列成 C2H、C8H、00H、00H。',
            '误以为 a 改成 float 后这 4 个单元与 int 时相同。',
          ],
          points: [
            { unitId: 'u-2-3-3', role: 'primary' },
            { unitId: 'u-2-5-2', role: 'secondary' },
            { unitId: 'u-2-3-2', role: 'secondary' },
          ],
        },
      ],
      summary:
        '看见「首址 + 偏移 + 4 个单元」先定元素下标，再定机器数（int 用补码、float 用 IEEE 754 单精度），最后按小端排字节；最容易错的是把 0x080496e0 当成 a[0]、阶码漏加 127，以及按大端排列。',
      pitfalls: ['偏移 4 才是 a[1]。', 'float 的阶码要加偏置 127。', '小端：低地址放低位字节。'],
      unitLinks: ['u-2-2-1', 'u-2-5-2', 'u-2-1-4', 'u-2-3-3', 'u-2-3-2'],
      source: { tag: 'exam', page: 1, note: '2013级试题答案.pdf 第 1 页，题 二' },
    },
    /* ---------------------------------------------------------------- */
    {
      questionId: 'pp-2013ji-Q3',
      originalNumber: '三',
      kind: 'judge',
      score: 2,
      pdfPage: 1,
      shared: ASM_NOTE,
      stem: '使用‘objdump –d test’得到 sum 函数的反汇编结果如下,从反汇编结果可看出 IA-32 是 CISC 还是 RISC? 为什么？（2 分）',
      code: { lang: 'asm', lines: SUM_ASM },
      subQuestions: [
        {
          subId: 'pp-2013ji-Q3-1',
          originalNumber: '三（无编号，第 1 问）',
          score: 1,
          prompt: '从反汇编结果可看出 IA-32 是 CISC 还是 RISC?',
          analysis: [
            {
              title: '数机器码列的字节数',
              method:
                '清单里每条指令的机器码长度并不相同：push %ebp 只有 1 字节（55），mov %esp,%ebp 是 2 字节（89 e5），sub 指令是 3 字节（83 ec 10），带 32 位立即数与位移量的 movl 是 7 字节（c7 45 fc 00 00 00 00）。指令长度不固定是复杂指令集的可观察特征。',
              result: 'IA-32 是 CISC',
              basis: '教材 3.1.3 指令系统设计风格；教材 3.2.4 机器指令格式',
            },
          ],
          answer: {
            value: '参考答案：CISC。（1 分）',
            status: '随卷参考答案',
            origin: '2013级试题答案.pdf 第 1 页末尾，题 三 参考答案第 1 行（理由一行印在第 2 页首行）',
          },
          commonErrors: ['答成 RISC。', '只写结论、不写理由（理由在第 2 问）。'],
          points: [
            { unitId: 'u-3-1-3', role: 'primary' },
            { unitId: 'u-3-2-4', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2013ji-Q3-2',
          originalNumber: '三（无编号，第 2 问）',
          score: 1,
          prompt: '为什么?',
          analysis: [
            {
              title: '把理由落到指令长度上',
              method:
                '逐行数机器码字节数：8048448 行 55（1B）、8048449 行 89 e5（2B）、804844b 行 83 ec 10（3B）、804844e 行 c7 45 fc 00 00 00 00（7B）、804845a 行 8b 14 85 dc 96 04 08（7B）。同一段指令流里出现 1、2、3、7 字节等不同长度，说明指令格式不固定、长度参差不齐。',
              result: '因为指令的长度参差不齐，有一个、两个、三个、四个字节等不同长度',
              basis: '教材 3.2.4 机器指令格式；教材 3.1.3 指令系统设计风格',
            },
          ],
          answer: {
            value: '因为指令的长度参差不齐，有一个、两个、三个、四个字节等不同长度。（1 分）',
            status: '随卷参考答案',
            origin: '2013级试题答案.pdf 第 2 页首行，题 三 参考答案第 2 行',
          },
          commonErrors: [
            '把理由写成「指令条数多」「寄存器多」，答非所问。',
            '只说「指令功能强」，没有落到指令长度不固定这一可观察证据。',
          ],
          points: [
            { unitId: 'u-3-2-4', role: 'primary' },
            { unitId: 'u-3-1-3', role: 'secondary' },
          ],
        },
      ],
      summary:
        '看见「由反汇编结果判断 CISC/RISC」就直接数机器码列的字节数：长度不固定（1/2/3/7 字节）就是 CISC 的可观察证据；最容易错的是把理由写成「功能强 / 寄存器多」而不是指令长度。',
      pitfalls: [
        '理由必须落到指令长度参差不齐。',
        '卷面把「CISC。（1 分）」印在第 1 页末尾、理由印在第 2 页首行，是同一题参考答案的两行。',
      ],
      unitLinks: ['u-3-1-3', 'u-3-2-4'],
      source: { tag: 'exam', page: 1, note: '2013级试题答案.pdf 第 1–2 页，题 三（题干在第 1 页，参考答案跨第 1–2 页）' },
    },
    /* ---------------------------------------------------------------- */
    {
      questionId: 'pp-2013ji-Q4',
      originalNumber: '四',
      kind: 'short',
      score: 4,
      pdfPage: 2,
      shared: ASM_NOTE,
      stem: '根据 sum 函数反汇编结果画出其栈帧，要求分别用 EBP 和 ESP 标示栈帧底部和顶部并标出 i 的位置。（4 分）',
      code: { lang: 'asm', lines: SUM_ASM },
      subQuestions: [
        {
          subId: 'pp-2013ji-Q4-1',
          originalNumber: '四',
          score: 4,
          prompt: '根据 sum 函数反汇编结果画出其栈帧，要求分别用 EBP 和 ESP 标示栈帧底部和顶部并标出 i 的位置。',
          analysis: [
            {
              title: '读序言定出 EBP 与 ESP',
              method:
                '前三条指令是标准序言：保存调用者的 EBP、把当前 ESP 送入 EBP 建立本帧的 EBP、再把 ESP 下移 16B 开辟局部空间。',
              substitution: '8048448: push %ebp；8048449: mov %esp,%ebp；804844b: sub 0x10,%esp',
              result: 'EBP 指向保存的旧 EBP，ESP = EBP - 0x10',
              basis: '教材 4.1.1 IA-32 的过程调用约定',
            },
            {
              title: '由 -0x4(%ebp) 定位 i',
              method:
                '循环变量 i 被放在 EBP-4：初始化、i++ 与循环条件比较三条指令的操作数都是 -0x4(%ebp)。',
              substitution: '804844e: movl 0x0,-0x4(%ebp)（i=0）；804846d: addl 0x1,-0x4(%ebp)（i++）；8048471: cmpl 0x3,-0x4(%ebp)',
              result: 'i 位于 EBP-4，即紧挨旧 EBP 下面的那一格',
              basis: '教材 4.1.5 非静态局部变量的存储分配；教材 4.2.2 循环语句的机器级表示',
            },
            {
              title: '按卷面答案图画出 5 格',
              method:
                '自上而下画 5 格：第 1 格是保存的旧 EBP，第 2 格是 i（对应 EBP-4），下面 3 格是 sub 指令留出的 12B 空闲区；左侧标 EBP（指向第 1、2 格之间的分隔线）与 ESP（指向矩形最底边），右侧用大括号标出整个栈帧。',
              result: '左侧自上而下依次为 EBP、-4、-8、-12、ESP',
              basis: '2013级试题答案.pdf 第 2 页，题 四 参考答案图',
            },
          ],
          answer: {
            value:
              '参考答案：（卷面为红色栈帧图，印于「参考答案：」之下）一个竖直矩形，被 4 条横线分成 5 个格子，自上而下：第 1 格内文字「EBP 在 P 中的旧值」，第 2 格内文字「i」，第 3、4、5 格空白。左侧标注自上而下：红色「EBP」带箭头，箭头指向第 1 格与第 2 格之间的分隔线；随后依次为「-4」「-8」「-12」，分别与第 2/3 格、第 3/4 格、第 4/5 格之间的分隔线对齐；最下方为红色「ESP」带箭头，箭头指向矩形最底边。右侧一个右大括号，跨度自矩形最顶边至矩形最底边，红色文字「sum 的栈帧」。',
            status: '随卷参考答案',
            origin: '2013级试题答案.pdf 第 2 页，题 四 参考答案（含红色栈帧图）',
          },
          commonErrors: [
            '把 EBP 画在栈顶（EBP 指向保存的旧 EBP，是栈帧的高地址端）。',
            '忘了 sub 指令留出的 16B，只画 i 一格。',
            '把 i 画在 EBP+4（那是参数区），实际在 EBP-4。',
            '漏标 ESP，或把 ESP 画在 EBP 上方。',
          ],
          points: [
            { unitId: 'u-4-1-1', role: 'primary' },
            { unitId: 'u-4-1-5', role: 'secondary' },
          ],
        },
      ],
      summary:
        '看见「画栈帧」就按序言三条指令（保存旧 EBP、建立 EBP、ESP 下移 16B）定出 EBP 与 ESP，再按 -0x4(%ebp) 出现的三条指令定位 i；最容易错的是把 i 放到 EBP+4，或忘了 16B 的局部空间。',
      pitfalls: ['EBP 指向保存的旧 EBP，ESP 在低地址端。', 'i 的位置由 -0x4(%ebp) 决定。'],
      unitLinks: ['u-4-1-1', 'u-4-1-5'],
      source: { tag: 'exam', page: 2, note: '2013级试题答案.pdf 第 2 页，题 四' },
    },
    /* ---------------------------------------------------------------- */
    {
      questionId: 'pp-2013ji-Q5',
      originalNumber: '五',
      kind: 'short',
      score: 10,
      pdfPage: 2,
      shared: ASM_NOTE,
      stem: 'cmpl 指令的执行将会影响 EFLAGS 寄存器中哪些常用标志? 当 i=4 时，sum 函数中 cmpl 指令的执行结果将如何影响下条 jle 指令？（10 分）',
      code: { lang: 'asm', lines: SUM_ASM },
      subQuestions: [
        {
          subId: 'pp-2013ji-Q5-1',
          originalNumber: '五（无编号，第 1 问）',
          score: 4,
          prompt: 'cmpl 指令的执行将会影响 EFLAGS 寄存器中哪些常用标志?',
          analysis: [
            {
              title: '先明确 cmpl 做什么',
              method:
                'cmpl 用减法生成标志信息：它做「目的操作数 - 源操作数」但不保存结果，只把结果送进标志寄存器。',
              substitution: '8048471: cmpl 0x3,-0x4(%ebp)，即用 M[R[ebp]-4] - 3 生成标志',
              result: '影响 OF、CF、ZF、SF 四个常用条件标志位',
              basis: '教材 3.3.2 定点算术运算指令；教材 2.6.4 整数加减运算',
            },
          ],
          answer: {
            value:
              'cmpl 指令通过做减法来生成标志信息，其执行将影响 EFLAGS 寄存器中的 OF、CF、ZF 和 SF 这几位条件标志位。（4 分）',
            status: '随卷参考答案',
            origin: '2013级试题答案.pdf 第 2 页，题 五 第 1 问参考答案',
          },
          commonErrors: [
            '漏掉 OF，或多写 PF / AF 等本指令不作为判据的标志。',
            '误以为 cmpl 会改写操作数（它只改标志，不保存结果）。',
          ],
          points: [
            { unitId: 'u-3-3-2', role: 'primary' },
            { unitId: 'u-2-6-4', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2013ji-Q5-2',
          originalNumber: '五（无编号，第 2 问）',
          score: 6,
          prompt: '当 i=4 时，sum 函数中 cmpl 指令的执行结果将如何影响下条 jle 指令？',
          analysis: [
            {
              title: '定出两个操作数',
              method: 'i 存放在 EBP-4，所以 cmpl 的目的操作数 M[R[ebp]-4] 在 i=4 时就是 4，源操作数是立即数 3。',
              substitution: 'X = 0000 0004H（被减数），Y = 0000 0003H（减数）',
              result: '实际执行的是 4 减 3',
              basis: '卷面反汇编 8048471 行；教材 4.2.2 循环语句的机器级表示',
            },
            {
              title: '走补码减法电路',
              method: '减法用加法器实现：减数 Y 按位取反得 Y’，Sub=1 作为最低位进位输入，X + Y’ + 1。',
              substitution: 'X=0000 0004H，Y’=FFFF FFFCH，Sub=1',
              result: 'result = 0000 0001H，OF=0，CF=0，ZF=0，SF=0',
              basis: '教材 2.6.4 整数加减运算（补码加减电路）',
            },
            {
              title: '按 jle 的判据判断',
              method: 'jle 是带符号整数的「小于或等于」跳转，条件是 ZF=1 或 SF≠OF。这里 ZF=0 且 SF=OF=0，两个条件都不成立。',
              result: '不跳转，跳出循环执行',
              basis: '教材 3.3.4 程序执行流控制指令',
            },
          ],
          answer: {
            value:
              '当 i 为 4 时，cmpl 指令中的操作数 M[R[ebp]-4]实际上就是 4，因此，cmpl 指令实际上是在以下电路中实现“4 减 3”的功能，也即，在电路中 X=0000 0004H，Y=0000 0003H，Y’=FFFF FFFCH，Sub=1，因此，result=0000 0001H，OF=0，CF=0，ZF=0，SF=0，执行到 jle 指令时，根据指令功能得知是带符号整数比较，因为 OF=SF，因而是大于关系，不满足 jle 指令的“小于或等于”关系，因而不会跳转到循环体内执行，而是跳出循环执行。（6 分）' +
              '卷面所称「以下电路」图（黑色）：顶部标 Sub，其下为一条竖直虚线；虚线上端有一个实心节点，向右引出导线后折向下、以箭头接入加法器顶部，标注「进位输入」；左侧输入 X（标 n 位）直接接入加法器上方输入端；左侧输入 Y（标 n 位）在入口处有一个实心节点分出两路，一路直接接入 MUX 的「0」输入端，另一路经一个非门得到 Y 上带横线的反码，接入 MUX 的「1」输入端；MUX 输出标注 Y’（标 n 位），接入加法器下方输入端；加法器（框内竖排文字「加法器」）右侧自上而下输出三个箭头：零标志（ZF）、结果（result，标 n 位）、溢出标志（OF）；加法器底部向下输出一个箭头，标注「进位输出 C」。',
            status: '随卷参考答案',
            origin: '2013级试题答案.pdf 第 2 页，题 五 第 2 问参考答案（含减法电路图）',
          },
          verification:
            '独立核查：4 - 3 = 1，32 位补码结果 0000 0001H；两个操作数均为正且结果未超出范围故 OF=0；没有借位故 CF=0；结果非 0 故 ZF=0；最高位为 0 故 SF=0。jle 的条件 ZF=1 或 SF≠OF 均不成立，因此不跳转，循环在 i=4 时退出，与 N=4、循环条件 i<4 一致。',
          commonErrors: [
            '把 cmpl 的操作数顺序弄反（AT&T 语法下是后一个操作数减前一个操作数，即 M[R[ebp]-4] - 3）。',
            '把 Y’ 写成 Y 本身，忘记「按位取反再加 1」。',
            '把 jle 当成无符号比较（无符号的「小于或等于」是 jbe）。',
            '只看 ZF，漏掉 SF≠OF 这个条件。',
          ],
          points: [
            { unitId: 'u-3-3-4', role: 'primary' },
            { unitId: 'u-2-6-4', role: 'secondary' },
            { unitId: 'u-3-3-2', role: 'secondary' },
          ],
        },
      ],
      summary:
        '看见「cmpl 影响哪些标志 + i=4 时对 jle 的影响」就按「减法电路 → 四个标志 → 条件跳转判据」三步写；最容易错的是 AT&T 操作数顺序、忘记取反加 1，以及把 jle 当成无符号比较。',
      pitfalls: ['cmpl 只改标志，不改操作数。', 'jle 是带符号比较，条件为 ZF=1 或 SF≠OF。'],
      unitLinks: ['u-3-3-2', 'u-3-3-4', 'u-2-6-4'],
      source: { tag: 'exam', page: 2, note: '2013级试题答案.pdf 第 2 页，题 五' },
    },
    /* ---------------------------------------------------------------- */
    {
      questionId: 'pp-2013ji-Q6',
      originalNumber: '六',
      kind: 'short',
      score: 20,
      pdfPage: 3,
      shared: ASM_NOTE + ' 卷面另注：若能结合题目中给出的具体例子清楚描述 IA-32/Linux 中的地址转换过程，则额外加 10 分。',
      stem: '地址 0x804845a 处的 mov 指令中，源操作数采用什么寻址方式? 其中，EAX 寄存器存放的是哪个变量? 为何比例因子为 4? 如何计算源操作数的有效地址? 源操作数的访问过程需要经过哪些步骤? （要求从有效地址计算开始进行简要说明，包括何时判断及如何判断 TLB 缺失、缺页和 cache 缺失等，在 300 字以上。）（20 分，若能结合题目中给出的具体例子清楚描述 IA-32/Linux 中的地址转换过程，则额外加 10 分）',
      code: { lang: 'asm', lines: SUM_ASM },
      subQuestions: [
        {
          subId: 'pp-2013ji-Q6-1',
          originalNumber: '六（无编号，第 1 问）',
          score: 1,
          prompt: '源操作数采用什么寻址方式?',
          analysis: [
            {
              title: '拆操作数写法',
              method:
                '源操作数写作 0x80496dc(,%eax,4)：括号内逗号前为空，说明没有基址寄存器；逗号后是变址寄存器 EAX 与比例因子 4；括号外是位移量 0x80496dc。',
              result: '比例变址 + 位移量',
              basis: '教材 3.2.3 寻址方式（EA = (B) + (I)×S + A）',
            },
          ],
          answer: {
            value: '采用“比例变址+位移量”寻址方式。（1 分）',
            status: '随卷参考答案',
            origin: '2013级试题答案.pdf 第 3 页，题 六 第 1 问参考答案',
          },
          commonErrors: [
            '答成「变址寻址」而漏掉比例因子，或答成「基址+变址」。',
            '把 0x80496dc 说成基址寄存器的内容（它是位移量）。',
          ],
          points: [{ unitId: 'u-3-2-3', role: 'primary' }],
        },
        {
          subId: 'pp-2013ji-Q6-2',
          originalNumber: '六（无编号，第 2 问）',
          score: 1,
          prompt: '其中，EAX 寄存器存放的是哪个变量?',
          analysis: [
            {
              title: '顺着上一条指令找 EAX 的来源',
              method: '上一行把 EBP-4 处的值送进 EAX，而 EBP-4 正是循环变量 i（题 四 的栈帧图中标为 i）。',
              substitution: '8048457: mov -0x4(%ebp),%eax',
              result: 'EAX 中存放的是 i',
              basis: '卷面反汇编 8048457 行；教材 4.2.2 循环语句的机器级表示；教材 4.1.5 非静态局部变量的存储分配',
            },
          ],
          answer: {
            value: 'EAX 中存放的是 i。（1 分）',
            status: '随卷参考答案',
            origin: '2013级试题答案.pdf 第 3 页，题 六 第 2 问参考答案',
          },
          commonErrors: ['答成「数组元素 a[i]」或「地址」。', '把 EBP-4 误认为是参数。'],
          points: [
            { unitId: 'u-4-2-2', role: 'primary' },
            { unitId: 'u-4-1-5', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2013ji-Q6-3',
          originalNumber: '六（无编号，第 3 问）',
          score: 1,
          prompt: '为何比例因子为 4?',
          analysis: [
            {
              title: '比例因子等于元素字节数',
              method:
                '比例因子 S 表示变址寄存器每加 1 对应的地址增量，取值含义是操作数的字节数。main.c 第 4 行声明 int a[4]，卷面提示 sizeof(int)=4，且 IA-32 按字节编址。',
              substitution: 'int a[4] → 每个元素 4B → S = 4',
              result: '比例因子为 4',
              basis: '卷面共用材料与提示；教材 3.2.3 寻址方式；教材 2.5.1 数据的宽度和单位',
            },
          ],
          answer: {
            value: '比例因子为 4 是因为 a 的每个元素占 4B，且 IA-32 按字节编址。（1 分）',
            status: '随卷参考答案',
            origin: '2013级试题答案.pdf 第 3 页，题 六 第 3 问参考答案',
          },
          commonErrors: [
            '只说「字长 32 位所以是 4」，没有落到数组元素的字节数。',
            '忽略「按字节编址」这一前提。',
          ],
          points: [
            { unitId: 'u-3-2-3', role: 'primary' },
            { unitId: 'u-2-5-1', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2013ji-Q6-4',
          originalNumber: '六（无编号，第 4 问）',
          score: 1,
          prompt: '如何计算源操作数的有效地址?',
          analysis: [
            {
              title: '套 EA 公式',
              method: '按 EA = (B) + (I)×S + A，本条指令 B 为空、I = EAX、S = 4、A = 0x80496dc。',
              substitution: 'EA = R[eax]×4 + 0x80496dc = i×4 + 0x80496dc',
              result: 'EA = i×4 + 0x80496dc（0x80496dc 是数组 a 的首地址）',
              basis: '教材 3.2.3 寻址方式；教材 4.3.1 数组的分配和访问',
            },
          ],
          answer: {
            value: '有效地址 EA=R[eax]*4+0x80496dc=i*4+0x80496dc（其中 0x80496dc 是数组 a 的首地址）（1 分）',
            status: '随卷参考答案',
            origin: '2013级试题答案.pdf 第 3 页，题 六 第 4 问参考答案',
          },
          commonErrors: [
            '把位移量写成 0x80496f0（那是 val 的地址）。',
            '漏掉比例因子 4。',
            '把 EA 说成物理地址（EA 只是段内偏移）。',
          ],
          points: [
            { unitId: 'u-3-2-3', role: 'primary' },
            { unitId: 'u-4-3-1', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2013ji-Q6-5',
          originalNumber: '六（无编号，第 5 问）',
          prompt: '源操作数的访问过程需要经过哪些步骤? （要求从有效地址计算开始进行简要说明，包括何时判断及如何判断 TLB 缺失、缺页和 cache 缺失等，在 300 字以上。）',
          analysis: [
            {
              title: '第一步：算有效地址',
              method: '由寻址方式算出有效地址 EA = i×4 + 0x80496dc，它是段内偏移量。',
              result: 'EA（32 位段内偏移量）',
              basis: '第 4 问的结果；教材 3.2.3 寻址方式',
            },
            {
              title: '第二步：逻辑地址到线性地址',
              method:
                'MMU 用段寄存器对应的描述符 cache 中的 32 位基地址，与 32 位段内偏移量（EA）相加，得到 32 位线性地址。',
              result: '线性地址 LA',
              basis: '教材 3.2.3 寻址方式和 7.5.1 逻辑地址到线性地址的转换',
            },
            {
              title: '第三步：查快表 TLB',
              method:
                '用线性地址高位的虚页号先查 TLB。命中时检查缓存的访问权限并取得页框号。未命中时，从页目录开始逐级查找，称为页表遍历（page walk）。',
              result: 'TLB 命中且权限允许就能取得翻译，未命中则查页表',
              basis: '教材 7.2.4 快表',
            },
            {
              title: '第四步：查页表项并判断缺页',
              method:
                '按索引读目录项和页表项，沿途检查存在位及权限。存在且允许读时取得页框号。遇到缺席或权限冲突时触发页故障，交由内核判断原因。合法但尚未驻留的页可在建立映射后重试，非法访问不能靠调页解决。',
              result: '得到物理页号，或触发缺页异常',
              basis: '教材 7.2.3 页式虚拟存储地址转换',
            },
            {
              title: '第五步：拼物理地址并查 cache',
              method:
                '物理地址由物理页号与页内地址拼接而成（页内地址直接取线性地址的低位字段）。用物理地址查数据 cache：先按组索引定位到某一组，再比较该组内各行的标记位与有效位；标记相等且有效位为 1 即命中，否则 cache 缺失，需从主存把整个主存块调入 cache。',
              result: '命中则直接取出 a[i] 的 4B；缺失则先访主存取块再取数',
              basis: '教材 7.3.2 CPU 访存过程；教材 7.3.3 cache 的 4 种查找方式；教材 6.4.2 cache 的映射方式',
            },
            {
              title: '第六步：把数据送进目的寄存器',
              method: '本条指令是读操作，取出的 4B 送入 EDX，指令执行结束。',
              result: 'EDX ← a[i]',
              basis: '卷面反汇编 804845a 行',
            },
          ],
          answer: {
            value:
              '原卷参考答案只印「（略）」，卷面未给出可转写的答案；上方「推导」是本站依据卷面反汇编、题 八 的 cache 参数与教材第 3、6、7 章给出的独立推导，不作为随卷答案。',
            status: '资料不全',
            origin: '2013级试题答案.pdf 第 3 页，题 六 第 5 问「（略）」',
          },
          commonErrors: [
            '从 EA 直接跳到物理地址，漏掉段转换与页转换。',
            '把 TLB 缺失与缺页混为一谈（TLB 缺失只是快表未命中，页面可能仍在主存）。',
            '把 cache 查找写在地址转换之前（本题按物理地址查 cache，转换在前）。',
            '没有写判断依据：TLB 看虚拟页号是否命中，缺页看页表项装入位，cache 缺失看标记位与有效位。',
          ],
          points: [
            { unitId: 'u-7-2-3', role: 'primary' },
            { unitId: 'u-7-3-2', role: 'primary' },
            { unitId: 'u-7-5-1', role: 'primary' },
            { unitId: 'u-7-5-2', role: 'secondary' },
            { unitId: 'u-7-2-4', role: 'secondary' },
            { unitId: 'u-7-3-3', role: 'secondary' },
          ],
        },
      ],
      summary:
        '看见「比例变址 + 位移量」先写 EA 公式，再逐级写「段转换 → TLB → 页表与缺页 → 物理地址 → cache」；最容易错的是把 TLB 缺失当成缺页，以及把 cache 查找放到地址转换之前。本题第 5 问随卷答案为「（略）」，卷面要求 300 字以上，并规定讲清地址转换过程可额外加 10 分。',
      pitfalls: [
        '前 4 问各 1 分，第 5 问是 20 分里的主体，随卷未单独标分。',
        '第 5 问必须从有效地址开始写，不能只写 cache。',
        '别把描述符地址当成数据地址。装入 DS 时查描述符，访存时用缓存的段基址加有效偏移，再按页翻译。',
      ],
      unitLinks: ['u-3-2-3', 'u-4-2-2', 'u-4-1-5', 'u-2-5-1', 'u-4-3-1', 'u-7-2-3', 'u-7-3-2', 'u-7-2-4', 'u-7-3-3', 'u-7-5-1', 'u-7-5-2'],
      source: { tag: 'exam', page: 3, note: '2013级试题答案.pdf 第 3 页，题 六' },
    },
    /* ---------------------------------------------------------------- */
    {
      questionId: 'pp-2013ji-Q7',
      originalNumber: '七',
      kind: 'short',
      score: 10,
      pdfPage: 3,
      shared: ASM_NOTE,
      stem: '画出 test 的一个进程对应的虚拟地址空间。要求根据 sum 函数的反汇编结果，给出只读数据和代码段的起始地址、可读写数据段的起始地址，并说明符号 a、val、sum 分别定义在哪个段内。（10 分）',
      code: { lang: 'asm', lines: SUM_ASM },
      subQuestions: [
        {
          subId: 'pp-2013ji-Q7-1',
          originalNumber: '七（无编号，第 1 问）',
          score: 7,
          prompt: '画出 test 的一个进程对应的虚拟地址空间。要求根据 sum 函数的反汇编结果，给出只读数据和代码段的起始地址、可读写数据段的起始地址。',
          analysis: [
            {
              title: '从反汇编里捞出三个地址',
              method:
                'sum 的入口地址是 0x08048448，数组 a 的首地址是 0x080496dc，val 的地址是 0x080496f0。卷面提示只读数据和代码段、可读写数据段都按 4KB 边界对齐，所以把这两个地址各自向下取到 4KB 边界就是段起始地址。',
              substitution: '0x08048448 落在 0x08048000~0x08048fff；0x080496dc 与 0x080496f0 落在 0x08049000 以上',
              result: '只读数据和代码段起始地址 0x08048000，可读写数据段起始地址 0x08049000',
              basis: '卷面反汇编 8048448 / 804845a / 8048461 行；卷面提示「按 4KB 边界对齐」',
            },
            {
              title: '按卷面答案图排布各区',
              method:
                '自上而下依次画出操作系统内核区、用户栈、中间空闲区、共享库的存储映射区、空闲区、堆、可读写数据、只读数据和代码、未使用区，并把 0x08049000 / 0x08048000 标在对应格的底边。',
              result: '与卷面答案图一致',
              basis: '2013级试题答案.pdf 第 3 页，题 七 答案图',
            },
          ],
          answer: {
            value:
              '根据 sum 反汇编结果可知只读数据和代码段的起始地址、可读写数据段的起始地址分别是 0x8048000 和 0x8049000。（7 分）' +
              '卷面答案图（黑色为题干图，红色为答案补充的地址）：一个竖直矩形，自上而下依次为——顶边标注 0xffffffff 的「操作系统内核区」（右侧有一个向上的箭头，旁注「用户代码 不可见区」）；分隔线标注 0xc0000000 的「用户栈（运行时创建）」（右侧有一个向左的箭头，旁注「栈指针」，箭头指向该格底边）；一个灰色空格（格内上部有一个向下箭头、下部有一个向上箭头）；「共享库的存储映射区」（右侧旁注「printf()函数 所在区域」）；分隔线标注 0x40000000 的灰色空格（格内有一个向上箭头）；「动态生成的堆（运行时由malloc创建）」；「可读写数据」（该格底边处红色标注 0x08049000）；「只读数据和代码」（该格底边处红色标注 0x08048000）；灰色「未使用区」（矩形底边标注 0）。右侧有一个右大括号，跨度自「可读写数据」格顶边至「只读数据和代码」格底边，旁注「从hello可执行文件装入的数据及代码」。',
            status: '随卷参考答案',
            origin: '2013级试题答案.pdf 第 3 页，题 七 第 1 问参考答案（含答案图）',
          },
          commonErrors: [
            '把可读写数据段起始地址写成 0x080496dc（那是数组 a 的首地址，不是段起始地址）。',
            '没用上「4KB 边界对齐」的提示，不会从 0x08048448 / 0x080496dc 反推段起始地址。',
            '把用户栈画在低地址端。',
            '漏画共享库的存储映射区，或把 printf 画进可执行文件装入区。',
          ],
          points: [
            { unitId: 'u-7-1-2', role: 'primary' },
            { unitId: 'u-5-2-4', role: 'secondary' },
            { unitId: 'u-5-2-3', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2013ji-Q7-2',
          originalNumber: '七（无编号，第 2 问）',
          score: 3,
          prompt: '并说明符号 a、val、sum 分别定义在哪个段内。',
          analysis: [
            {
              title: '按符号类别判段',
              method:
                'a 与 val 都是带初值的全局变量（main.c 第 4 行 int a[4]={-1,-100,2, 3};、test.c 第 3 行 int val=0;），全局变量落在可读写数据段；sum 是函数名，它的机器指令落在只读数据和代码段。',
              result: 'a、val 在可读写数据段，sum 在只读数据和代码段',
              basis: '教材 5.2.4 可执行文件的存储器映像；教材 5.3.1 符号和符号表',
            },
          ],
          answer: {
            value: '因为符号 a 和 val 都是初始化的全局变量，所以被定义在可读写数据段中，sum 是函数名，所以被定义在只读数据和代码段。（3 分）',
            status: '随卷参考答案',
            origin: '2013级试题答案.pdf 第 3 页，题 七 第 2 问参考答案',
          },
          commonErrors: [
            '把 a 说成在 .bss（只有未初始化或初值为 0 的全局变量才在 .bss）。',
            '把 sum 说成在数据段。',
            '以为 a 在 main.c、val 在 test.c 就分属不同段——它们都进可执行文件的可读写数据段。',
          ],
          points: [
            { unitId: 'u-5-2-4', role: 'primary' },
            { unitId: 'u-5-3-1', role: 'primary' },
            { unitId: 'u-5-2-2', role: 'secondary' },
          ],
        },
      ],
      summary:
        '看见「根据反汇编结果给出段起始地址」就用反汇编里出现的三个地址（0x08048448、0x080496dc、0x080496f0）配合「4KB 对齐」提示反推段界；最容易错的是把 a 的首地址当成数据段起始地址，以及把 a 判进 .bss。',
      pitfalls: [
        '段起始地址要向下取到 4KB 边界。',
        '卷面括注写「从hello可执行文件装入的数据及代码」，与本卷程序名 test 不一致，属卷面原样。',
      ],
      unitLinks: ['u-7-1-2', 'u-5-2-4', 'u-5-2-3', 'u-5-3-1', 'u-5-2-2'],
      source: { tag: 'exam', page: 3, note: '2013级试题答案.pdf 第 3 页，题 七' },
    },
    /* ---------------------------------------------------------------- */
    {
      questionId: 'pp-2013ji-Q8',
      originalNumber: '八',
      kind: 'calc',
      score: 10,
      pdfPage: 3,
      shared: SHARED + ' ' + BOTH_NOTE + ' 题干自 PDF 第 3 页底部起、续至第 4 页顶部；参考答案全部印在第 4 页。',
      stem: '已知页大小为 4KB，主存地址位数为 32 位。假设数据 cache 的数据区大小为 32KB，采用 4 路组相联映射方式，主存块大小为 64B，则主存地址如何划分? 若 main.c 中数组 a 有 100 个元素被初始化，test.c 中的 N 定义为 100，即 for 循环访问的数组元素为 a[0]~a[99]，执行 sum 函数前，数组 a 未调入 cache 但已调入主存，数组 a 在主存的首地址为 0x406dc，则数组 a 的所有元素将被复制到 cache 的哪些组中? 在执行 sum 函数过程中访问数组 a 的 cache 命中率是多少？（10 分）',
      code: { lang: 'c', lines: BOTH_C },
      subQuestions: [
        {
          subId: 'pp-2013ji-Q8-1',
          originalNumber: '八（无编号，第 1 问）',
          score: 3,
          prompt: '则主存地址如何划分?',
          analysis: [
            {
              title: '先算行数与组数',
              method: '数据区 32KB、块大小 64B，所以 cache 行数为 32KB/64B；4 路组相联，所以组数为行数除以 4。',
              substitution: '32KB = 32768B；32768 / 64 = 512 行；512 / 4 = 128 组',
              result: '512 行、128 个 cache 组',
              basis: '教材 6.4.1 cache 的基本工作原理；教材 6.4.2 cache 的映射方式',
            },
            {
              title: '再定三段地址的位数',
              method: '块内地址位数 = log2(块大小)，组索引位数 = log2(组数)，其余高位是标记。',
              substitution: 'log2(64) = 6；log2(128) = 7；32 - 6 - 7 = 19',
              result: '块内地址 6 位、组索引 7 位、高 19 位是标记',
              basis: '教材 6.4.2 cache 的映射方式',
            },
          ],
          answer: {
            value:
              '数据 cache 共有 32KB/64B=512 行，共有 512/4=128 个 cache 组。因此，32 位主存地址中，块内地址占 6 位，组索引占 7 位，高 19 位是标记。（3 分）',
            status: '随卷参考答案',
            origin: '2013级试题答案.pdf 第 4 页，题 八 参考答案第 1 段',
          },
          commonErrors: [
            '把组数算成 512（忘记除以 4 路）。',
            '把块内地址位数算成 64 或 6 位以外的值。',
            '把标记位数算成 32 - 6 = 26（漏掉组索引）。',
          ],
          points: [
            { unitId: 'u-6-4-2', role: 'primary' },
            { unitId: 'u-6-4-1', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2013ji-Q8-2',
          originalNumber: '八（无编号，第 2 问）',
          prompt: '则数组 a 的所有元素将被复制到 cache 的哪些组中?',
          analysis: [
            {
              title: '先算数组占的字节与末元素地址',
              method: '100 个 int 元素、每个 4B，共 400B；最后一个元素 a[99] 的地址是首地址加 99×4。',
              substitution: '0x406dc + 396 = 0x406dc + 0x18c = 0x40868',
              result: 'a[0] 在 0x406dc，a[99] 在 0x40868；400B/64B = 6.25 个主存块',
              basis: '卷面题干「100 个元素」与卷面提示 sizeof(int)=4',
            },
            {
              title: '展开地址读组索引',
              method: '把首末地址写成二进制，取第 12~6 位（7 位组索引）：0x406dc 展开为 100 000 0011011 011100，组索引 0011011B = 27；0x40868 展开为 100 000 0100001 101000，组索引 100001B = 33。',
              result: 'a 中的元素依次映射到第 27、28、…、33 组，共 7 组',
              basis: '第 1 问的地址划分；教材 6.4.2 cache 的映射方式',
            },
          ],
          answer: {
            value:
              '数组 a 中有 100 个元素，每个元素占 4 个字节，因此，a 共占 400B，400B/64B=6.25。其首地址为 0x406dc，因此，其最后一个元素的地址为 0x406dc+396=0x406dc+0x18c=0x40868。（3 分）' +
              '将 0x406dc 展开后为 100 000 0011011 011100，将 0x40868 展开为 100 000 0100001 101000，因此，可以看出 a 中的元素依次映射到 cache 的第 11011B=27 组、28 组、…、100001=33 组，共 7 组。',
            status: '随卷参考答案',
            origin: '2013级试题答案.pdf 第 4 页，题 八 参考答案第 2、3 段（卷面把「最后一个元素地址」标 3 分、「映射组 + 命中率」标 4 分，未按小问逐条标分）',
          },
          verification:
            '独立核查：0x406dc >> 6 = 4123，4123 mod 128 = 27；0x40868 >> 6 = 4129，4129 mod 128 = 33；主存块号 4123~4129 共 7 块，对应 cache 第 27~33 组，与 400B/64B = 6.25 跨 7 块一致。',
          commonErrors: [
            '忽略首地址的块内偏移（0x406dc 的低 6 位是 011100B = 28，不是块首），把 6.25 直接当成 6 组或 7 组而不看首末块号。',
            '组索引取错位段（应取第 12~6 位）。',
            '把末元素地址算成 0x406dc + 400（应为 +396）。',
          ],
          points: [
            { unitId: 'u-6-4-2', role: 'primary' },
            { unitId: 'u-6-4-1', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2013ji-Q8-3',
          originalNumber: '八（无编号，第 3 问）',
          score: 4,
          prompt: '在执行 sum 函数过程中访问数组 a 的 cache 命中率是多少？',
          analysis: [
            {
              title: '数访问次数与未命中次数',
              method:
                'for 循环对 a[0]~a[99] 各访问一次，共 100 次访问；7 个主存块各自在第一次被访问时发生一次缺失，其余访问都命中。',
              substitution: '未命中 7 次，命中 100 - 7 = 93 次；命中率 = 93/100 = 93%',
              result: '93%',
              basis: '第 2 问的 7 组结论；教材 6.4.1 cache 的基本工作原理；教材 6.1.4 程序访问的局部性',
            },
          ],
          answer: {
            value: '因此，共有 7 次未命中，命中率为 93/100=93%。（4 分）',
            status: '随卷参考答案',
            origin: '2013级试题答案.pdf 第 4 页，题 八 参考答案第 3 段',
          },
          verification:
            '独立核查：第 1 个主存块含 a[0]~a[8]（0x406dc 的块内偏移为 28，块内还能放 9 个 int），首次访问 a[0] 缺失、其后 8 次命中；其余 6 块各含 16 个元素、各在首次访问时缺失。合计 7 次缺失、93 次命中，命中率 93%。',
          commonErrors: [
            '把 100 次访问全部当成首次访问，命中率写成 0%。',
            '把未命中次数算成 6（直接取 6.25 的整数部分）。',
            '忘记每个主存块只有第一次访问会缺失。',
          ],
          points: [
            { unitId: 'u-6-4-1', role: 'primary' },
            { unitId: 'u-6-4-2', role: 'primary' },
            { unitId: 'u-6-1-4', role: 'secondary' },
          ],
        },
      ],
      summary:
        '看见「32KB 数据区 + 4 路 + 64B 块」先算行数与组数定出地址三段，再把数组首末地址展开读组索引，最后按「主存块数 = 未命中次数」算命中率；最容易错的是忽略首地址的块内偏移、把 6.25 直接当 6 组，以及把 100 次访问全算成缺失。',
      pitfalls: [
        '卷面未按小问逐条标分，第 2 问的分值随卷未单独标。',
        '命中率的分母是 100 次访问，不是 400B。',
      ],
      unitLinks: ['u-6-4-1', 'u-6-4-2', 'u-6-1-4'],
      source: { tag: 'exam', page: 3, note: '2013级试题答案.pdf 第 3–4 页，题 八（题干跨页，参考答案在第 4 页）' },
    },
    /* ---------------------------------------------------------------- */
    {
      questionId: 'pp-2013ji-Q9',
      originalNumber: '九',
      kind: 'fill',
      score: 6,
      pdfPage: 4,
      shared: SHARED + ' ' + BOTH_NOTE,
      stem: '填写下表中各标识符的情况，说明每个标识符是否出现在 test.o 的符号表（.symtab 节）中，如果是的话，进一步说明定义该符号的模块是 main.o 还是 test.o、该符号的类型是全局、外部还是本地符号、该符号出现在 test.o 中的哪个节（.text、.data 或.bss）。（6 分）',
      code: { lang: 'c', lines: BOTH_C },
      table: {
        kind: 'table',
        caption: '题 九 的表格（卷面只印出已填答案的版本，此处按卷面黑色题干部分还原空白表）',
        head: ['标识符', '在 test.o 的符号表中?', '定义模块', '符号类型', '节'],
        rows: [
          ['a', '', '', '', ''],
          ['val', '', '', '', ''],
          ['sum', '', '', '', ''],
          ['i', '', '', '', ''],
          ['N', '', '', '', ''],
        ],
        note: '卷面的表头与第一列标识符是黑色题干内容，填入内容是红色答案；空白原表的边框、行高与列宽未核实。',
        source: { tag: 'exam', page: 4, note: '2013级试题答案.pdf 第 4 页，题 九' },
      },
      subQuestions: [
        {
          subId: 'pp-2013ji-Q9-1',
          originalNumber: '九',
          score: 6,
          prompt: '填写下表中各标识符的情况，说明每个标识符是否出现在 test.o 的符号表（.symtab 节）中，如果是的话，进一步说明定义该符号的模块是 main.o 还是 test.o、该符号的类型是全局、外部还是本地符号、该符号出现在 test.o 中的哪个节（.text、.data 或.bss）。',
          analysis: [
            {
              title: '先在两个源文件里逐个定位标识符',
              method:
                'a 在 main.c 第 4 行定义、在 test.c 第 1 行以 extern int a[] 引用；val 在 test.c 第 3 行定义、在 main.c 第 5 行以 extern int val 引用；sum 在 test.c 第 4 行定义、在 main.c 第 3 行声明；i 是 test.c 第 6 行的局部自动变量；N 是 test.c 第 2 行的宏。',
              result: 'a、val、sum 是跨模块符号；i、N 不产生符号',
              basis: '卷面共用材料；教材 5.3.1 符号和符号表',
            },
            {
              title: '再从 test.o 的角度判类型与所在节',
              method:
                'a 由别的模块（main.o）定义、test.o 只引用，所以在 test.o 中是外部符号、不属于 test.o 的任何节；val 在 test.o 定义，类型为全局；sum 在 test.o 定义，类型为全局，机器指令在 .text；局部自动变量 i 不进符号表；宏 N 在预处理阶段就被替换，也不进符号表。',
              result: 'a：外部 / main.o / —；val：全局 / test.o / .data；sum：全局 / test.o / .text；i、N：否',
              basis: '教材 5.2.2 可重定位文件格式；教材 5.3.2 符号解析',
            },
          ],
          answer: {
            value:
              '参考答案（红色填入内容）：a —— 是 / main.o / 外部 / —；val —— 是 / test.o / 全局 / .data；sum —— 是 / test.o / 全局 / .text；i —— 否 / — / — / —；N —— 否 / — / — / —。',
            status: '随卷参考答案',
            origin: '2013级试题答案.pdf 第 4 页，题 九 参考答案表（红色填入内容）',
          },
          verification:
            '独立核查：卷面把 val 的所在节填为 .data。按教材 5.2.2（p991）「.bss：所有未初始化或者初始化为 0 的全局变量和静态变量」，test.c 第 3 行的 int val=0 初值为 0，通常应落在 .bss 而不是 .data；卷面答案与教材表述存在差异，此处以卷面答案为准，差异如实记录。',
          scoring: '卷面评分说明：（i 和 N 各占 1 分，其余每 3 格占 1 分，共 6 分）',
          commonErrors: [
            '把 a 的定义模块写成 test.o（a 在 main.c 定义，test.o 只是 extern 引用）。',
            '给外部符号 a 硬填一个节（它不属于 test.o 的任何节）。',
            '把 i 填进符号表（局部自动变量分配在栈中，不进 .symtab）。',
            '把 N 填进符号表（宏在预处理阶段被替换，不产生符号）。',
            '把 val 的符号类型写成外部（它在 test.o 定义，是全局符号）。',
          ],
          missing:
            '卷面只印出已填答案的表格（红色为答案），未单独印出空白原表；本站按卷面黑色题干部分（表头与第一列标识符 a / val / sum / i / N）还原空白表，空白原表的边框、行高与列宽未核实。',
          points: [
            { unitId: 'u-5-3-1', role: 'primary' },
            { unitId: 'u-5-2-2', role: 'secondary' },
            { unitId: 'u-5-3-2', role: 'secondary' },
          ],
        },
      ],
      summary:
        '看见「是否出现在 test.o 的符号表」先分清「定义在哪个模块」与「从 test.o 看是什么类型」：本模块定义的是全局符号、别的模块定义的是外部符号，局部变量与宏都不进符号表；最容易错的是把 a 的定义模块写成 test.o，或给外部符号硬填一个节。',
      pitfalls: [
        '外部符号在 test.o 中没有对应的节。',
        '卷面只印出已填答案的表格，空白原表未单独印。',
        'val 的所在节，卷面填 .data，与教材 5.2.2 的 .bss 规则存在差异。',
      ],
      unitLinks: ['u-5-3-1', 'u-5-2-2', 'u-5-3-2'],
      source: { tag: 'exam', page: 4, note: '2013级试题答案.pdf 第 4 页，题 九' },
    },
    /* ---------------------------------------------------------------- */
    {
      questionId: 'pp-2013ji-Q10',
      originalNumber: '十',
      kind: 'short',
      score: 4,
      pdfPage: 4,
      shared:
        '下方代码块依次为可重定位文件 test.o 的 sum 反汇编（卷面印于「参考答案：（一个占 1 分）」之下，黑色等宽字体）与可执行文件 test 的 sum 反汇编（PDF 第 2 页共用清单）；左栏为代码块内行号，指令前的位移量 / 地址为卷面原样。',
      stem: '使用“objdump –d test.o”得到 sum 函数的反汇编结果如下。对照在可重定位文件 test.o 和可执行文件 test 中的两个 sum 函数的反汇编结果，说明在哪些指令中进行了重定位（可在相应指令下方划线或给出相应指令所在的位移量）。（4 分）',
      code: { lang: 'asm', lines: BOTH_ASM },
      subQuestions: [
        {
          subId: 'pp-2013ji-Q10-1',
          originalNumber: '十',
          score: 4,
          prompt: '使用“objdump –d test.o”得到 sum 函数的反汇编结果如下。对照在可重定位文件 test.o 和可执行文件 test 中的两个 sum 函数的反汇编结果，说明在哪些指令中进行了重定位（可在相应指令下方划线或给出相应指令所在的位移量）。',
          analysis: [
            {
              title: '逐行对照两份清单',
              method:
                '把两个清单逐行比操作数：凡是在 test.o 里写成 0x0、而在 test 里变成 0x80496dc 或 0x80496f0 的指令，就是需要重定位的指令。',
              substitution:
                '偏移 0x12: mov 0x0(,%eax,4),%edx → mov 0x80496dc(,%eax,4),%edx；偏移 0x19: mov 0x0,%eax → mov 0x80496f0,%eax；偏移 0x20: mov %eax,0x0 → mov %eax,0x80496f0；偏移 0x2f: mov 0x0,%eax → mov 0x80496f0,%eax',
              result: '共 4 条指令',
              basis: '教材 5.4.1 重定位信息；教材 5.4.2 重定位过程',
            },
            {
              title: '说明为什么是这 4 条',
              method:
                '这 4 条指令引用的是外部符号 a（定义在 main.o）与本模块符号 val 的绝对地址，汇编时这些地址还未知；链接器根据 .rel.text 中的重定位项把符号地址填进指令的地址字段。',
              result: '重定位发生在偏移 0x12、0x19、0x20、0x2f 四条指令',
              basis: '教材 5.4.2 重定位过程；教材 5.2.2 可重定位文件格式',
            },
          ],
          answer: {
            value:
              '参考答案：（一个占 1 分）——卷面在 test.o 清单中偏移 12:、19:、20:、2f: 四行的下方各印一条红色横线，标示这四条指令进行了重定位（即 mov 0x0(,%eax,4),%edx、mov 0x0,%eax、mov %eax,0x0、mov 0x0,%eax）。',
            status: '随卷参考答案',
            origin: '2013级试题答案.pdf 第 4 页，题 十 参考答案（红色横线标注）',
          },
          verification:
            '独立核查：4 条指令的 4 字节地址字段在 test.o 中是 00 00 00 00，在 test 中分别是 dc 96 04 08（a）与 f0 96 04 08（val）；其余指令（push、mov %esp,%ebp、sub、add、addl、cmpl、leave、ret）以及相对转移 jmp / jle 都不需要重定位，因为相对位移在汇编时即可确定。',
          commonErrors: [
            '把 jmp / jle 也算成需要重定位（相对转移指令的位移在汇编时已确定）。',
            '漏掉偏移 0x20 处写 val 的那条 mov。',
            '只划线、不说明为什么需要重定位。',
          ],
          points: [
            { unitId: 'u-5-4-1', role: 'primary' },
            { unitId: 'u-5-4-2', role: 'primary' },
            { unitId: 'u-5-2-2', role: 'secondary' },
          ],
        },
      ],
      summary:
        '看见「对照 test.o 与 test 的反汇编」就直接比操作数里的地址：test.o 里是 0x0、test 里变成 0x80496dc / 0x80496f0 的就是要重定位的指令；最容易错的是把相对跳转也算进去，或漏掉写 val 的那条 mov。',
      pitfalls: [
        '相对转移指令不需要重定位。',
        '卷面把 test.o 的清单排在「参考答案」区内，属卷面排版。',
      ],
      unitLinks: ['u-5-4-1', 'u-5-4-2', 'u-5-2-2'],
      source: { tag: 'exam', page: 4, note: '2013级试题答案.pdf 第 4 页，题 十' },
    },
    /* ---------------------------------------------------------------- */
    {
      questionId: 'pp-2013ji-Q11',
      originalNumber: '十一',
      kind: 'short',
      score: 4,
      pdfPage: 4,
      shared: SHARED + ' ' + MAIN_NOTE + ' 题干印在 PDF 第 4 页底部，「参考答案：」起于第 5 页顶部。',
      stem: '为什么在 main.c 的开头需加“#include <stdio.h>”？ 为什么 main.c 中没有定义 printf()函数，也没它的原型声明，但 main()函数引用它时没有发生错误? 为什么 printf( )函数中未指定输出文件名，但执行 test 程序后会在屏幕上显示字符串？（4 分）',
      code: { lang: 'c', lines: MAIN_C },
      subQuestions: [
        {
          subId: 'pp-2013ji-Q11-1',
          originalNumber: '十一（无编号，第 1 问）',
          score: 1,
          prompt: '为什么在 main.c 的开头需加“#include <stdio.h>”？',
          analysis: [
            {
              title: '从 main.c 的第 9 行找依据',
              method: 'main.c 第 9 行调用了 printf，printf 是 C 标准 I/O 库函数，它的原型说明放在头文件 stdio.h 中。',
              result: '需要在 main.c 开头包含 stdio.h',
              basis: '卷面共用材料 main.c 第 1、9 行；教材 1.2.1 程序设计语言和翻译程序；教材 9.2.4 C 标准 I/O 库函数',
            },
          ],
          answer: {
            value: '因为 main.c 中使用了标准 I/O 函数 printf()，这个函数的原型说明在 stdio.h 中，所以应该在 main.c 的开头加“#include <stdio.h>”。（1 分）',
            status: '随卷参考答案',
            origin: '2013级试题答案.pdf 第 5 页，题 十一 第 1 问参考答案',
          },
          commonErrors: [
            '把 stdio.h 说成「printf 的实现文件」（头文件只放原型说明与宏）。',
            '说成「为了链接 printf」（链接由链接器完成，与头文件无关）。',
          ],
          points: [
            { unitId: 'u-1-2-1', role: 'primary' },
            { unitId: 'u-9-2-4', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2013ji-Q11-2',
          originalNumber: '十一（无编号，第 2 问）',
          score: 2,
          prompt: '为什么 main.c 中没有定义 printf()函数，也没它的原型声明，但 main()函数引用它时没有发生错误?',
          analysis: [
            {
              title: '把预处理这一步补上',
              method:
                '预处理阶段会把 stdio.h 的内容原样嵌入 main.c，printf 的原型说明因此出现在 main.c 中，编译器据此检查调用；真正的函数实现由链接器从库中解析。',
              result: '引用 printf 不会发生错误',
              basis: '教材 1.2.1 程序设计语言和翻译程序；教材 5.1.1 编译和汇编',
            },
          ],
          answer: {
            value: '因为在 main.c 的开头加了“#include <stdio.h>”，因此，在预处理后，printf()函数的原型说明被嵌入到了 main.c 中，因此，在 main 函数中引用 printf 函数不会发生错误。（2 分）',
            status: '随卷参考答案',
            origin: '2013级试题答案.pdf 第 5 页，题 十一 第 2 问参考答案',
          },
          commonErrors: [
            '说成「编译器自带 printf」（printf 来自标准库，不是编译器内建）。',
            '只答「因为有头文件」，没说出「预处理后原型说明被嵌入 main.c」这一步。',
          ],
          points: [
            { unitId: 'u-1-2-1', role: 'primary' },
            { unitId: 'u-5-1-1', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2013ji-Q11-3',
          originalNumber: '十一（无编号，第 3 问）',
          score: 1,
          prompt: '为什么 printf( )函数中未指定输出文件名，但执行 test 程序后会在屏幕上显示字符串？',
          analysis: [
            {
              title: '看 printf 的输出流',
              method: 'printf 的输出流由系统隐含指定为 stdout（标准输出），进程启动时 stdout 已经打开并关联到终端。',
              result: '字符串显示在屏幕上',
              basis: '教材 9.2.4 C 标准 I/O 库函数；教材 9.2.3 系统级 I/O 函数',
            },
          ],
          answer: {
            value: '因为 printf 函数隐含的输出文件名是 stdout，即标准输出，因此，执行 test 程序后会在屏幕上显示字符串。（1 分）',
            status: '随卷参考答案',
            origin: '2013级试题答案.pdf 第 5 页，题 十一 第 3 问参考答案',
          },
          commonErrors: [
            '把 stdout 直接等同于「屏幕」（stdout 是标准输出流，指向终端设备）。',
            '说成「printf 默认写到 stderr」。',
          ],
          points: [
            { unitId: 'u-9-2-4', role: 'primary' },
            { unitId: 'u-9-2-3', role: 'secondary' },
          ],
        },
      ],
      summary:
        '三个小问串的是同一条链：预处理把 stdio.h 嵌进 main.c（所以不报错）→ printf 是标准 I/O 库函数 → 它的输出流隐含是 stdout（所以显示在屏幕）；最容易错的是把头文件说成库实现、把 stdout 直接等同于屏幕。',
      pitfalls: ['头文件只提供原型说明，不提供实现。', 'printf 的输出流是 stdout。'],
      unitLinks: ['u-1-2-1', 'u-9-2-4', 'u-5-1-1', 'u-9-2-3'],
      source: { tag: 'exam', page: 4, note: '2013级试题答案.pdf 第 4–5 页，题 十一（题干在第 4 页，参考答案在第 5 页）' },
    },
    /* ---------------------------------------------------------------- */
    {
      questionId: 'pp-2013ji-Q12',
      originalNumber: '十二',
      kind: 'short',
      score: 10,
      pdfPage: 5,
      shared: SHARED + ' ' + MAIN_NOTE + ' 卷面另注：若能结合题目中给出的具体例子清楚描述 IA-32/Linux 中的异常/中断处理机制，则额外加 10 分。',
      stem: 'main 函数中的 printf 语句所对应的指令为“call 8048300”。简述从执行该指令开始到在屏幕上显示出“sum=-96”为止的大概过程。要求 300 字以上。（10 分，若能结合题目中给出的具体例子清楚描述 IA-32/Linux 中的异常/中断处理机制，则额外加 10 分）',
      code: { lang: 'c', lines: MAIN_C },
      subQuestions: [
        {
          subId: 'pp-2013ji-Q12-1',
          originalNumber: '十二',
          score: 10,
          prompt: 'main 函数中的 printf 语句所对应的指令为“call 8048300”。简述从执行该指令开始到在屏幕上显示出“sum=-96”为止的大概过程。要求 300 字以上。',
          analysis: [
            {
              title: '先核对要显示的数值',
              method: 'sum 函数把 a[0]~a[3] 依次累加到全局变量 val，val 初值为 0。',
              substitution: 'val = 0 + (-1) + (-100) + 2 + 3 = -96',
              result: 'printf 要输出的是 sum=-96',
              basis: '卷面共用材料 test.c 第 3、7、8 行与 main.c 第 4、9 行',
            },
            {
              title: 'call 指令建立调用',
              method: 'call 指令把返回地址压栈并把 EIP 改为 0x8048300，控制流转到 printf 的入口；printf 的执行遵循 IA-32 的过程调用约定，先建立自己的栈帧，再从调用者栈上取参数。',
              result: '控制流转到 printf',
              basis: '教材 4.1.1 IA-32 的过程调用约定；卷面题 十二 题干',
            },
            {
              title: '格式化并写入缓冲区',
              method: 'printf 按格式串把 val 的值格式化成字符串，写入 stdout 对应的用户态缓冲区。',
              substitution: '格式串 sum=%d\\n 与 val = -96',
              result: '缓冲区中得到字符串 sum=-96',
              basis: '教材 9.2.4 C 标准 I/O 库函数',
            },
            {
              title: '系统调用陷入内核',
              method:
                '缓冲区满或程序结束时，标准 I/O 库通过系统调用（如 write）陷入内核：执行系统调用指令后 CPU 触发异常，保存现场、切换到内核态，按系统调用号进入内核的 I/O 处理程序。',
              result: '进入内核态执行 I/O 处理',
              basis: '教材 8.2.1 异常和中断的基本概念；教材 8.2.4 异常和中断的响应；教材 9.2.3 系统级 I/O 函数',
            },
            {
              title: '设备驱动与中断',
              method:
                '内核经设备无关的 I/O 软件层把数据交给设备驱动程序，驱动程序启动设备；设备完成输出后用中断通知 CPU，CPU 响应中断并执行中断服务程序，把字符送到显示设备。',
              result: '屏幕上显示出 sum=-96',
              basis: '教材 9.3.1 设备无关的 I/O 软件层；教材 9.3.2 设备驱动程序；教材 9.3.3 中断服务程序；教材 9.4.5 中断系统',
            },
          ],
          answer: {
            value:
              '原卷参考答案只印「（略）」，卷面未给出可转写的答案；上方「推导」是本站依据卷面共用材料、题 二 / 题 四 / 题 十一 的结论与教材第 4、8、9 章给出的独立推导，不作为随卷答案。',
            status: '资料不全',
            origin: '2013级试题答案.pdf 第 5 页，题 十二「参考答案：（略）」',
          },
          commonErrors: [
            '漏掉 call 指令建立栈帧、传递参数的过程。',
            '把 printf 的输出直接说成「写到屏幕」，跳过用户态缓冲区与系统调用。',
            '把异常 / 中断的响应写成一句话，没有说明保存现场、切换内核态、查中断描述符表、执行中断服务程序。',
            '没有交代 sum=-96 这个数值是怎么来的。',
          ],
          points: [
            { unitId: 'u-8-2-4', role: 'primary' },
            { unitId: 'u-9-2-4', role: 'primary' },
            { unitId: 'u-9-3-3', role: 'secondary' },
            { unitId: 'u-4-1-1', role: 'secondary' },
          ],
        },
      ],
      summary:
        '本题是一条完整链路题：从 call 指令的过程调用开始，经 printf 的格式化与缓冲、系统调用陷入内核、设备驱动与中断服务程序，最后到屏幕显示；最容易错的是跳过缓冲区与系统调用，以及把异常 / 中断响应写成一句话。卷面要求 300 字以上，额外加 10 分的条件是结合本例讲清异常 / 中断处理机制。',
      pitfalls: [
        '随卷答案为「（略）」。',
        '卷面未给出 main 的反汇编，0x8048300 具体是 printf 的入口还是其他跳转目标未核实。',
      ],
      unitLinks: ['u-8-2-4', 'u-9-2-4', 'u-9-3-3', 'u-4-1-1'],
      source: { tag: 'exam', page: 5, note: '2013级试题答案.pdf 第 5 页，题 十二' },
    },
    /* ---------------------------------------------------------------- */
    {
      questionId: 'pp-2013ji-Q13',
      originalNumber: '十三',
      kind: 'short',
      score: 10,
      pdfPage: 5,
      shared: SHARED + ' ' + BOTH_NOTE,
      stem: '已知 test 程序用于解决求和问题。请运用计算机系统层次结构概念，简要说明如何使用通用计算机系统解决求和问题。与使用普通计算器进行求和的方法比较，使用通用计算机系统解决问题的最大特点是计算机系统采用什么工作方式？（10 分）',
      code: { lang: 'c', lines: BOTH_C },
      subQuestions: [
        {
          subId: 'pp-2013ji-Q13-1',
          originalNumber: '十三',
          score: 10,
          prompt: '已知 test 程序用于解决求和问题。请运用计算机系统层次结构概念，简要说明如何使用通用计算机系统解决求和问题。与使用普通计算器进行求和的方法比较，使用通用计算机系统解决问题的最大特点是计算机系统采用什么工作方式？',
          analysis: [
            {
              title: '按抽象层自顶向下说',
              method:
                '从问题出发逐层向下：求和问题 → 用 C 语言写出的算法（test.c 的循环累加）→ 编译器与汇编器把它翻译成机器指令 → 链接器生成可执行文件 test → 操作系统把 test 装入内存 → CPU 逐条取指执行。',
              result: '每一层只关心自己的抽象，上层描述「怎么算」，下层负责「怎么在机器上算」',
              basis: '教材 1.3.1 计算机系统抽象层的转换',
            },
            {
              title: '落到本卷的程序上',
              method:
                'test.c 的 sum() 用 for 循环把 a[0]~a[3] 累加进 val，main() 调用 sum() 并用 printf 输出结果；这一串动作由 CPU 取指、译码、执行完成，数据在寄存器、栈帧、cache 与主存之间流动。',
              substitution: 'val = 0 + (-1) + (-100) + 2 + 3 = -96',
              result: '得到并显示 sum=-96',
              basis: '卷面共用材料；教材 1.1.3 程序和指令的执行过程',
            },
            {
              title: '与计算器对比',
              method:
                '普通计算器要人一步步按键；通用计算机系统只需把解题步骤写成程序存入存储器，CPU 按程序自动逐条取指执行，这就是「存储程序」工作方式。',
              result: '最大特点是采用存储程序工作方式',
              basis: '教材 1.1.1 冯·诺依曼结构的基本思想',
            },
          ],
          answer: {
            value:
              '原卷参考答案只印「（略）」，卷面未给出可转写的答案；上方「推导」是本站依据卷面共用材料与教材第 1 章给出的独立推导，不作为随卷答案。',
            status: '资料不全',
            origin: '2013级试题答案.pdf 第 5 页，题 十三「参考答案：（略）」',
          },
          commonErrors: [
            '只答「用程序计算」，没有按抽象层逐层说明。',
            '把最大特点答成「运算速度快」或「精度高」，而不是存储程序工作方式。',
            '把「存储程序」只说成「程序存在磁盘里」，没有提到 CPU 按程序自动逐条取指执行。',
          ],
          points: [
            { unitId: 'u-1-1-1', role: 'primary' },
            { unitId: 'u-1-3-1', role: 'primary' },
            { unitId: 'u-1-1-3', role: 'secondary' },
          ],
        },
      ],
      summary:
        '本题是全卷的收尾概念题：先按抽象层自顶向下把「求和问题」落到本卷的 main.c / test.c，再与计算器对比答出「存储程序」工作方式；最容易错的是把特点答成速度或精度。',
      pitfalls: ['随卷答案为「（略）」。', '必须落到「存储程序」工作方式。'],
      unitLinks: ['u-1-1-1', 'u-1-3-1', 'u-1-1-3'],
      source: { tag: 'exam', page: 5, note: '2013级试题答案.pdf 第 5 页，题 十三' },
    },
  ],
  gaps: [
    'pp-2013ji-Q9-1：卷面只印出已填答案的表格（红色为答案），未单独印出空白原表；本站按卷面黑色题干部分（表头与第一列标识符 a / val / sum / i / N）还原空白表，空白原表的边框、行高与列宽未核实。',
    'pp-2013ji-Q1-1（共用材料 main.c 第 9 行）：printf 的引号在卷面上为中文弯引号「“ ”」，非 ASCII 直引号；已按卷面原样转写，编译语义等效写法未核实。',
    'pp-2013ji-Q1-1（共用材料 main.c / test.c）：缩进只能从渲染图看出相对位置，原文档使用制表符还是空格、精确列位数无法从图像判定，已按相对层次转写。',
    '全卷（pp-2013ji-Q1-1 至 pp-2013ji-Q13-1）：PDF 第 1–5 页多处句末问号与逗号的全角 / 半角（如 ? 与 ？、, 与 ，）在 200–600 dpi 渲染图上无法逐字判定，已按图面观感转写，未逐处标注。',
    'pp-2013ji-Q4-1：卷面栈帧图共 5 格，左侧「-4 / -8 / -12」与各分隔线的对齐关系按 500 dpi 放大图判定；EBP / ESP 箭头所指分隔线的精确语义按图面记录，未作推断。',
    'pp-2013ji-Q7-1：卷面虚拟地址空间图右侧括注印「从hello可执行文件装入的数据及代码」，而全卷程序名为 test，属卷面内部不一致，已按图面逐字转写，未作改动。',
    'pp-2013ji-Q8-2：卷面参考答案把「最后一个元素地址」（3 分）与「映射组 + 命中率」（4 分）分两段排印，未按小问逐条标分，因此 Q8-2 的分值随卷未单独标。',
    'pp-2013ji-Q10-1：可重定位文件 test.o 的反汇编清单印在「参考答案：（一个占 1 分）」之下（黑色等宽字体），即卷面把它排在答案区内；本文件按卷面位置收录。',
    'pp-2013ji-Q12-1：题面指令写作「call 8048300」，call 与地址之间有一处明显空白（疑为制表符），地址为 7 位十六进制且无 0x 前缀；已按图面原样转写，实际空白字符类型未核实。卷面未给出 main 的反汇编，0x8048300 的具体含义未核实。',
    '卷头：未印总分（分数表各格为空）；未印考试时间（页眉仅印「2015 年 1 月」）；页脚统一印「共 2 页」而实际 PDF 共 5 页。',
  ],
  source: {
    tag: 'exam',
    note: '题面与参考答案来自 materials/notes/papers/pp-2013ji.md（转写笔记）与本地渲染页图 materials/pages/pp-2013ji-p01.png … p05.png；未使用任何外部 OCR 或在线工具。',
  },
};

export default paper;
