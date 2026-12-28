/**
 * pp-2015ji · 2015 级《计算机系统基础》期终考试试卷（A 卷）
 *
 * 卷面信息（以 PDF 页面图像逐字核对）：
 *   页眉「2017 年 1 月　计算机系统基础　期终考试试卷」，标题行「考试科目名称 计算机系统基础 （A 卷）」，
 *   「2016—2017 学年第 1 学期」，年级 2015，系（专业）计算机科学与技术，考试方式 开卷。
 *   原卷文件名 2015级试题答案.pdf；参考答案以红字直接排在各题题干下方，卷面未印「答案册」字样。
 *
 * 转写来源：materials/notes/papers/pp-2015ji.md，并逐页对照原卷渲染图核对。
 * 共用材料（PDF 第 1 页起的 C 源程序 + objdump 反汇编）在卷面未印题号，按「共用材料」处理。
 */

import type { Paper } from '../../types';

/* ------------------------------------------------------------------ */
/* 共用材料                                                            */
/* ------------------------------------------------------------------ */

const SHARED_HEAD =
  'PDF 第 1 页起（卷面未印题号）的共用材料。卷面引言（逐字）：某生写了一个 C 语言程序，用于计算 f(n)=2ⁿ+2ⁿ⁻¹+…+2⁰=11…1B（n+1 个 1）。该程序有两个源文件：main.c 和 test.c，它们的内容如下图所示。假设在 IA-32/Linux 平台上用 GCC 编译驱动程序处理，main.c 和 test.c 的可重定位目标文件名分别是 main.o 和 test.o，生成的可执行文件名为 test。使用“objdump –d test”得到反汇编后的部分结果如下。卷面第 2 页另印（逐字）：回答下列问题或完成下列任务。（提示：IA-32 为小端方式，按字节编址，字长为 32 位，即 sizeof(int)=4，页大小为 4KB，虚拟地址空间中的只读数据和代码段、可读写数据段都按 4KB 边界对齐）。共用材料内容：main.c 与 test.c 源程序，以及 “objdump –d test” 得到的部分反汇编（i_max 段 0x804844b~0x8048484，main 段 0x8048485~0x80484b4）。';

/** 卷面第 1 页的 C 源程序（main.c 与 test.c 各自编号 1~11；此处代码块行号为连续编号） */
const C_SOURCE_LINES: string[] = [
  '/* main.c */',
  '#include <stdio.h>',
  'typedef int ret_type;',
  'extern ret_type i_max( unsigned int );',
  'int inval;',
  '',
  'void main( ) {',
  '    ret_type result;',
  '    scanf( "%d", &inval );',
  '    result = i_max( inval );',
  '    printf( "Result = %d\\n", result );',
  '}',
  '',
  '/* test.c */',
  'typedef int ret_type;',
  'ret_type i_max(unsigned inval) {',
  '    ret_type sum, tmp;',
  '    unsigned i;',
  '    sum = 1;   tmp = 1;',
  '    for( i=0; i<=inval-1; i++ ) {',
  '        tmp = tmp* 2;',
  '        sum = sum + tmp;',
  '    }',
  '    return sum;',
  '}',
];

/** 卷面第 1 页的 i_max 反汇编（AT&T 语法；负位移前的减号卷面印为长横线，此处统一转写为 ASCII “-”） */
const I_MAX_ASM_LINES: string[] = [
  '0804844b <i_max>:',
  ' 804844b:    55                   push   %ebp',
  ' 804844c:    89 e5                mov    %esp,%ebp',
  ' 804844e:    83 ec 10             sub    $0x10,%esp',
  ' 8048451:    c7 45 fc 01 00 00 00 movl   $0x1,-0x4(%ebp)',
  ' 8048458:    c7 45 f8 01 00 00 00 movl   $0x1,-0x8(%ebp)',
  ' 804845f:    c7 45 f4 00 00 00 00 movl   $0x0,-0xc(%ebp)',
  ' 8048466:    eb 0d                jmp    8048475 <i_max+0x2a>',
  ' 8048468:    d1 65 f8             shll   -0x8(%ebp)',
  ' 804846b:    8b 45 f8             mov    -0x8(%ebp),%eax',
  ' 804846e:    01 45 fc             add    %eax,-0x4(%ebp)',
  ' 8048471:    83 45 f4 01          addl   $0x1,-0xc(%ebp)',
  ' 8048475:    8b 45 08             mov    0x8(%ebp),%eax',
  ' 8048478:    83 e8 01             sub    $0x1,%eax',
  ' 804847b:    3b 45 f4             cmp    -0xc(%ebp),%eax',
  ' 804847e:    73 e8                jae    8048468 <i_max+0x1d>',
  ' 8048480:    8b 45 fc             mov    -0x4(%ebp),%eax',
  ' 8048483:    c9                   leave',
  ' 8048484:    c3                   ret',
];

/* ------------------------------------------------------------------ */
/* 试卷数据                                                            */
/* ------------------------------------------------------------------ */

const paper: Paper = {
  paperId: 'pp-2015ji',
  title: '计算机系统基础 期终考试试卷（A 卷）',
  subtitle: '2017 年 1 月 · 2016—2017 学年第 1 学期 · 年级 2015 · 计算机科学与技术 · 开卷',
  guide: {
    title: '2015 级计算机系统基础 A 卷逐题精讲',
    file: './papers/pp-2015ji-guide.md',
    filename: '2015级计算机系统基础A卷逐题精讲.md',
    aliases: ['2015级A卷', '2015级逐题精讲', '2015精讲', '2015级精讲', 'i_max 精讲', '2017年1月A卷'],
    anchors: {
      ...Object.fromEntries(Array.from({ length: 12 }, (_, i) => ['pp-2015ji-Q' + (i + 1), 'q' + (i + 1)])),
      'pp-2015ji-Q6-1': 'stack',
      'pp-2015ji-Q9-3': 'bonus',
      'pp-2015ji-Q10-4': 'blocks',
    },
    anchorLabels: { stack: '栈帧图', bonus: '页表加分步骤', blocks: 'Cache 块图' },
  },
  sourceFile: '2015级试题答案.pdf',
  pages: 4,
  totalScore: null,
  dataStatus: 'partial',
  limitations: [
    '卷面未印总分：计分表「分数」栏与卷头「成绩」栏均空白，故 totalScore 记为 null；各题题干标注的分值合计为 100 分（第九题另注「额外加 10 分」），此合计为本站按题面加总，不是卷面印出的总分。',
    '卷面页数与实际不符：PDF 实际 4 页，4 页页脚却都印「第 n 页　共 2 页」，原卷页数未核实。',
    '考试日期与时长未印：卷面只印「2017 年 1 月」，具体日期与考试时长未核实。',
    '三处参考答案只有「略」：第一题第 3 问印「中断过程（略）」，第九题第 3 问印「操作数的访问过程（略）」，第十二题印「（略）」，卷面没有可对照的采分点；本文件对这三问改写为「独立推导」，并注明推导依据。',
    '第六题的栈帧配图自上而下共 5 格：第 1 格「EBP 在 P 中的旧值」（黄色底纹）、第 2 格 sum、第 3 格 tmp、第 4 格 i、第 5 格为空白（行高略大，左侧未标偏移数字）；红色 EBP 箭头指向第 1 格下沿，黑色 -4 / -8 / -12 分别标在 sum / tmp / i 三格的下沿，红色 ESP 箭头指向表格底边，右侧大括号标注「i_max 的栈帧」。按 sub $0x10,%esp 推算 EBP 以下正好 4 格（16 字节），与配图一致，未见笔误。',
    '第八题答案表「节」列填的是「text」（无前导点），题干写的是「.text、.data 或.bss」，两处按卷面原样保留，未作统一。',
    '计分表列有题号「十三」，但正文第 1~4 页未见「十三」题，无法核实该题是否存在或在扫描 / 拼版中丢失。',
    '文件名标为「试题答案」，但卷面页眉与标题行印的是「期终考试试卷」「（A 卷）」，卷面未印「答案册」字样；参考答案以红字直接排在各题题干下方。',
  ],
  overview: {
    structure:
      '卷面共 4 页。第 1 页是卷头（学年学期、教师、考试方式、年级 / 专业）与计分表（题号一～十三，分数栏空白），随后是一段未印题号的共用材料：main.c 与 test.c 源程序，以及 objdump –d test 的部分反汇编（跨第 1、2 页）。第 2～4 页是「一」～「十二」共 12 道大题，卷面没有「第一大题」之类的大题层级，每题题干下方用红字给出参考答案。全卷以简答、计算、填表、作图为主，没有选择题与判断题。卷面另印有提示：IA-32 为小端方式、按字节编址、字长 32 位（sizeof(int)=4）、页大小 4KB、只读数据与代码段及可读写数据段都按 4KB 边界对齐。',
    pointDistribution:
      '各题题干标注分值：一 8 分、二 2 分、三 4 分、四 6 分、五 4 分、六 6 分、七 8 分、八 6 分、九 18 分（另注「若能结合题目中给出的具体例子清楚描述 IA-32/Linux 中的地址转换过程，则额外加 10 分」）、十 20 分、十一 6 分、十二 12 分，合计 100 分。卷面计分表分数栏空白，总分未印。考点按分值集中在三块：地址转换与存储层次（第九、十、十一题共 44 分）、整数与浮点数的机器级表示（第三、四题共 10 分）、ELF 符号与段（第七、八题共 14 分）；其余为过程栈帧、指令与寻址、异常与中断、系统级 I/O。',
    perQuestionOneLine: [
      { questionId: 'pp-2015ji-Q1', line: '输入 0 时 inval-1 回绕成 0xFFFFFFFF，无符号比较让循环永不终止；Ctrl+C 属外部中断，卷面参考答案对中断过程只写「略」。' },
      { questionId: 'pp-2015ji-Q2', line: 'unsigned 改 int 后只有 804847e 的 jae 要改成 jge（无符号比较改带符号比较）。' },
      { questionId: 'pp-2015ji-Q3', line: '输入 31 得 32 个 1，按 %d 解释为 -1；输入 32 时 tmp 左移到 2^32 机器数为 0，结果仍是 -1。' },
      { questionId: 'pp-2015ji-Q4', line: 'float 只有 24 位有效数字，输入 24 时舍入进位使 f_max 比 i_max 大 1；输入 127 时右规后阶码全 1，得 inf（0x7F800000）。' },
      { questionId: 'pp-2015ji-Q5', line: 'tmp=tmp*2 由 shll -0x8(%ebp) 实现；f_max 不能用移位，可用浮点加法 tmp+tmp 实现乘 2。' },
      { questionId: 'pp-2015ji-Q6', line: '栈帧自高地址到低地址为：旧 EBP、-4 处 sum、-8 处 tmp、-12 处 i，EBP 在顶部、ESP 在底部。' },
      { questionId: 'pp-2015ji-Q7', line: '只读代码段起始 0x8048000、可读写数据段起始 0x8049000；main.c 定义 inval 与 main，test.c 定义 i_max，格式符在只读代码段。' },
      { questionId: 'pp-2015ji-Q8', line: 'test.o 的符号表里只有 i_max（test.o、全局、text），inval 与 sum 都不出现。' },
      { questionId: 'pp-2015ji-Q9', line: '源操作数是「基址+位移量」寻址，EA = 0xbfffeffc；访问过程要依次经 TLB、页表（缺页判断）、cache，卷面答案只写「略」。' },
      { questionId: 'pp-2015ji-Q10', line: '32 位地址划分为 20 位标记 + 6 位组号 + 6 位块内地址；cache 总容量 274944 位；i_max 映射到 17、18 两组，可能缺失 0 次或 1 次。' },
      { questionId: 'pp-2015ji-Q11', line: 'i_max 与 main 同处一页，不会缺页；反汇编里没有 INTO，不会因溢出转内核。' },
      { questionId: 'pp-2015ji-Q12', line: 'printf 走 write 系统调用陷入内核，经文件系统与设备驱动把字符串送到显示设备；卷面答案只写「略」。' },
    ],
    easyLosses: [
      '把「机器数」与「解释方式」混为一谈：第三题输入 31 与 32 的结果都是 -1，关键在 %d 按带符号解释，而不在算错和。',
      '第四题把 float 的有效数字位数记成 23 位，忘了规格化后还有隐含的 1 位；右规时也容易漏掉阶码加 1。',
      '第六题画栈帧时把 sum（-4）与 tmp（-8）写反，或把 EBP / ESP 的上下位置弄反（IA-32 栈向低地址增长，ESP 在低地址端）。',
      '第八题把形参 inval 或局部变量 sum 填进 test.o 的符号表。',
      '第九题把 TLB 缺失与缺页混为一谈，或漏掉「缺页处理后重新执行该指令」。',
      '第十题忘记组相联要除以路数、忘记 LRU 位与修改位，或把组号算错（17 与 18）。',
      '第一题第 3 问、第九题第 3 问、第十二题的卷面答案是「略」，没有现成采分点，答题时容易写不全环节。',
    ],
    reviewRoute: [
      '先复习 2.2.1 无符号整数和带符号整数、2.6.4 整数加减运算：把「机器数」与「按什么解释」分开（对应第一、三题）。',
      '再复习 2.3.2 浮点数的规格化与 2.3.3 IEEE 754 浮点数标准：能复算 24 位有效数字、舍入进位、右规与 inf 的机器数（对应第四题）。',
      '复习 3.2.3 寻址方式与 3.3.3 / 3.3.4 指令：读懂 -0x4(%ebp)、shll、jae 与 jge 的差别（对应第二、五、九题）。',
      '复习 4.1.1 IA-32 的过程调用约定与 4.1.5 非静态局部变量的存储分配：照着序言指令画栈帧（对应第六题）。',
      '复习 5.2.1 ELF 目标文件格式、5.2.2 可重定位文件格式与 5.3.1 符号和符号表：分清 .text / .data / .bss 与符号类型（对应第七、八题）。',
      '复习 6.4.1~6.4.4：cache 映射方式、替换算法、写策略与地址划分（对应第十题）。',
      '复习 7.2.3 页式虚拟存储地址转换、7.2.4 快表与 7.3.2 CPU 访存过程：按「有效地址 → TLB → 页表 / 缺页 → 物理地址 → cache」的顺序复述（对应第九、十一题）。',
      '最后复习 8.2.2~8.2.4 与 9.2.3 / 9.3.2：异常分类、中断响应、系统级 I/O 函数（对应第一、十一、十二题）。',
    ],
  },
  questions: [
    /* ---------------------------------------------------------------- */
    {
      questionId: 'pp-2015ji-Q1',
      originalNumber: '一',
      kind: 'short',
      score: 8,
      pdfPage: 2,
      shared:
        SHARED_HEAD +
        '本题用到的关键指令：8048475: 8b 45 08 mov 0x8(%ebp),%eax；8048478: 83 e8 01 sub $0x1,%eax；804847b: 3b 45 f4 cmp -0xc(%ebp),%eax；804847e: 73 e8 jae 8048468 <i_max+0x1d>。下列代码块是卷面第 1 页的 C 源程序，代码块行号为连续编号（卷面上 main.c 与 test.c 各自编号 1~11）。',
      stem:
        '执行程序时，该生在键盘上输入 0 后程序一直没有反应，为什么？此时，若在键盘上按下“Ctrl+C”即可让程序退出执行，这种导致程序终止的事件属于内部异常还是外部中断？从键盘上按下“Ctrl+C”到程序终止过程中计算机系统进行了哪些处理？（要求用 100~200 字简要描述处理过程）（8 分）',
      code: { lang: 'c', lines: C_SOURCE_LINES },
      subQuestions: [
        {
          subId: 'pp-2015ji-Q1-1',
          originalNumber: '一 · 第 1 问（卷面未单独编号）',
          score: 2,
          prompt: '执行程序时，该生在键盘上输入 0 后程序一直没有反应，为什么？',
          analysis: [
            {
              title: '读出循环条件对应的指令',
              method:
                'test.c 的 for 循环是 i=0; i<=inval-1; i++，反汇编中对应 8048475~804847e 四条指令：把形参 inval 取到 EAX、减 1、与 -0xc(%ebp) 处的 i 比较，再用 jae 决定是否回到循环体。',
              basis: '卷面第 1 页共用材料（test.c 第 6 行）与第 1 页反汇编',
            },
            {
              title: '算 inval-1 的机器数',
              method: '形参 inval 的类型是 unsigned（test.c 第 2 行），传入 0 时做的是无符号减法，结果回绕。',
              substitution: '$0-1$ 按 32 位无符号解释为 $2^{32}-1$',
              result: 'inval-1 的机器数为 0xFFFFFFFF（32 个 1）',
            },
            {
              title: '判断终止条件能否满足',
              method:
                'i 也是 unsigned，条件 i<=inval-1 用无符号比较指令 jae 实现，相当于 i <= 4294967295；循环变量 i 每次加 1，最大只能到 0xFFFFFFFF，条件始终成立。',
              result: 'for 循环成为死循环，main 里的 printf 永远执行不到，屏幕没有输出',
              basis: '教材 2.2.1 无符号整数和带符号整数、4.2.2 循环语句的机器级表示',
            },
          ],
          answer: {
            value:
              '因为 i_max 函数的入口参数为 0 时，inval-1=-1,其机器数为 11…1,因此，for 循环的终止条件“i>inval-1”永远不会满足，for 循环为死循环，因而程序没有反应。',
            status: '随卷参考答案',
            origin: '卷面第 2 页第一题红字参考答案（2 分）',
          },
          verification:
            '独立核查：inval=0 时 EAX=0xFFFFFFFF；jae 是无符号「≥」跳转，条件 i<=0xFFFFFFFF 对任何 unsigned 的 i 都成立，故循环不终止，与卷面结论一致。',
          commonErrors: [
            '把 inval-1 当成带符号的 -1 去比大小，误以为 i=0 时就满足终止条件',
            '忽略 i 也是 unsigned，循环变量同样会回绕',
            '只答「死循环」，不写 inval-1 的机器数和无符号比较这条链路',
          ],
          points: [
            { unitId: 'u-2-2-1', role: 'primary' },
            { unitId: 'u-4-2-2', role: 'secondary' },
            { unitId: 'u-3-3-4', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2015ji-Q1-2',
          originalNumber: '一 · 第 2 问（卷面未单独编号）',
          score: 1,
          prompt: '此时，若在键盘上按下“Ctrl+C”即可让程序退出执行，这种导致程序终止的事件属于内部异常还是外部中断？',
          analysis: [
            {
              title: '看事件来源',
              method:
                '内部异常由当前正在执行的指令本身引起（如缺页、除零）；外部中断由 CPU 之外的设备事件引起。Ctrl+C 来自键盘设备，与 i_max 正在执行的指令无关。',
              result: '属于外部中断',
              basis: '教材 8.2.1 异常和中断的基本概念、8.2.3 中断的分类',
            },
          ],
          answer: {
            value: '用按键 Ctrl+C 终止程序属于外部中断。',
            status: '随卷参考答案',
            origin: '卷面第 2 页第一题红字参考答案（1 分）',
          },
          commonErrors: [
            '把「程序被终止」当成内部异常（内部异常由当前指令本身引起）',
            '混淆「键盘输入」与「当前指令执行」的关系',
          ],
          points: [
            { unitId: 'u-8-2-3', role: 'primary' },
            { unitId: 'u-8-2-1', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2015ji-Q1-3',
          originalNumber: '一 · 第 3 问（卷面未单独编号）',
          score: 5,
          prompt: '从键盘上按下“Ctrl+C”到程序终止过程中计算机系统进行了哪些处理？（要求用 100~200 字简要描述处理过程）',
          analysis: [
            {
              title: '键盘发出中断请求',
              method: '按键被键盘控制器接收后向 CPU 发出中断请求，CPU 在当前指令执行完、中断允许时响应中断。',
              basis: '教材 8.2.4 异常和中断的响应、9.4.5 中断系统',
            },
            {
              title: '保护现场并转入内核态',
              method:
                'CPU 保存断点（CS:EIP、EFLAGS 等）并把特权级从用户态切到内核态，按中断向量表进入键盘的中断服务程序。',
              basis: '教材 8.2.4 异常和中断的响应',
            },
            {
              title: '中断服务程序取按键',
              method: '中断服务程序从键盘接口的数据端口读出按键码，转换成字符后送入内核缓冲区。',
              basis: '教材 9.3.3 中断服务程序',
            },
            {
              title: '内核识别 Ctrl+C 并发信号',
              method: '终端驱动程序（行规程）从缓冲区取出字符，识别出 Ctrl+C 后向前台进程组发送 SIGINT 信号。',
              basis: '教材 9.3.2 设备驱动程序',
            },
            {
              title: '进程终止',
              method:
                '内核在中断返回用户态时发现该进程有未处理的 SIGINT，按默认处置终止进程，死循环的 i_max 因此结束，屏幕上通常会回显 ^C。',
              result: '进程终止，回到 shell',
            },
          ],
          answer: {
            value:
              '① 按下 Ctrl+C，键盘控制器向 CPU 发出中断请求，CPU 在当前指令执行完后响应；② CPU 保存断点（CS:EIP、EFLAGS）并从用户态切到内核态，按中断向量进入键盘中断服务程序；③ 中断服务程序从键盘接口读出按键码并送入内核缓冲区；④ 终端驱动程序识别出 Ctrl+C，向前台进程组发送 SIGINT 信号；⑤ 内核返回用户态时发现该进程有未处理的 SIGINT，按默认处置终止进程，程序退出。',
            status: '独立推导',
            origin:
              '卷面第 2 页该小问只印「中断过程（略）（5 分）」，没有具体参考答案；本答案由本站依据教材 8.2.4（异常和中断的响应）、9.4.5（中断系统）与 9.3.3（中断服务程序）独立整理。',
          },
          scoring:
            '本站评分建议（与原卷分开）：中断请求与响应 1 分、保护现场与转内核态 1 分、中断服务程序取按键 1 分、识别 Ctrl+C 发信号 1 分、信号终止进程 1 分。',
          commonErrors: [
            '把「中断响应」与「中断处理」混为一谈，漏掉保护现场与转入内核态',
            '漏掉终端驱动程序识别 Ctrl+C 并发送信号这一步',
            '直接写「内核杀掉进程」，不说明信号机制',
            '超出卷面要求的 100~200 字',
          ],
          points: [
            { unitId: 'u-8-2-4', role: 'primary' },
            { unitId: 'u-9-4-5', role: 'secondary' },
            { unitId: 'u-9-3-3', role: 'secondary' },
          ],
        },
      ],
      summary:
        '看见「形参是 unsigned、循环条件里出现 inval-1」就想到无符号减法回绕：先算出 inval-1 的机器数，再看比较用的是哪条条件转移指令（jae 是无符号比较），结论是终止条件永不满足。第二问只要判断事件来源是 CPU 之外（键盘）就是外部中断。第三问是过程描述题，按「中断请求 → 保护现场转内核 → 中断服务程序 → 终端驱动发信号 → 进程终止」串起来写。',
      pitfalls: [
        '把 unsigned 的减法当普通减法，忽略回绕',
        '忽略 jae 与 jge 的区别',
        '第三问只写「产生中断」四个字，过程描述不完整',
      ],
      unitLinks: ['u-2-2-1', 'u-4-2-2', 'u-8-2-3', 'u-8-2-4'],
      source: {
        tag: 'exam',
        page: 2,
        note: '卷面第 2 页第一题，原题与红字参考答案均已对照页面图像核对；第 3 问参考答案只印「中断过程（略）」。',
        verified: true,
      },
    },

    /* ---------------------------------------------------------------- */
    {
      questionId: 'pp-2015ji-Q2',
      originalNumber: '二',
      kind: 'short',
      score: 2,
      pdfPage: 2,
      shared: SHARED_HEAD + '本题只看 i_max 段的反汇编，完整 i_max 反汇编见下列代码块。',
      stem: '若把 test.c 中所有 unsigned 改为 int，则 i_max 函数的反汇编结果中哪条指令会发生改变？应改变成什么指令？（2 分）',
      code: { lang: 'asm', lines: I_MAX_ASM_LINES },
      subQuestions: [
        {
          subId: 'pp-2015ji-Q2-1',
          originalNumber: '二（卷面未拆小问）',
          score: 2,
          prompt: '若把 test.c 中所有 unsigned 改为 int，则 i_max 函数的反汇编结果中哪条指令会发生改变？应改变成什么指令？',
          analysis: [
            {
              title: '找出与类型相关的指令',
              method:
                '循环条件 i<=inval-1 的比较落在 804847b~804847e：cmp -0xc(%ebp),%eax 之后跟 jae 8048468。jae 是无符号的「≥」条件转移（CF=0 时转移）。',
              basis: '卷面第 1 页 i_max 反汇编',
            },
            {
              title: '换成带符号比较',
              method:
                '把 unsigned 全部改成 int 后，i 与 inval-1 都要按带符号整数比较，判据由 CF 换成 SF 与 OF 的异或，对应指令是 jge。',
              result: '804847e: 73 e8 jae 8048468 → jge 8048468',
              basis: '教材 3.3.4 程序执行流控制指令、2.2.1 无符号整数和带符号整数',
            },
            {
              title: '确认其余指令不变',
              method:
                'add / sub / mov / cmp / shll 对有符号与无符号的机器码相同，shll 左移一位在两种解释下都成立，所以只有这一条条件转移指令改变。',
              result: '只有 jae 一条指令需要改',
            },
          ],
          answer: {
            value: '应该将 jae 改成 jge。',
            status: '随卷参考答案',
            origin: '卷面第 2 页第二题红字参考答案（2 分）',
          },
          verification:
            '独立核查：卷面 804847e 的机器码是 73 e8，0x73 正是 jae 的操作码；改成带符号比较后应为 jge（操作码 0x7d）。',
          commonErrors: [
            '把 jae 改成 jg（jg 是「>」，而条件是 i<=inval-1 即 inval-1>=i，必须用 jge）',
            '以为 shll 或 add 也要改',
            '答成 cmp 改成别的比较指令（cmp 本身不变）',
          ],
          points: [
            { unitId: 'u-3-3-4', role: 'primary' },
            { unitId: 'u-2-2-1', role: 'secondary' },
            { unitId: 'u-4-2-2', role: 'secondary' },
          ],
        },
      ],
      summary:
        '看见「unsigned 改 int」就想到条件转移指令分无符号（jae / jb / jbe / ja）与带符号（jge / jl / jle / jg）两套：先在反汇编里找到比较之后的条件转移指令，再判断判据用的是 CF 还是 SF⊕OF。',
      pitfalls: [
        '把 jae 改成 jg，漏掉「等于」的情形',
        '误以为移位、加减指令也要跟着改',
      ],
      unitLinks: ['u-3-3-4', 'u-2-2-1', 'u-4-2-2'],
      source: {
        tag: 'exam',
        page: 2,
        note: '卷面第 2 页第二题，原题与红字参考答案均已对照页面图像核对。',
        verified: true,
      },
    },

    /* ---------------------------------------------------------------- */
    {
      questionId: 'pp-2015ji-Q3',
      originalNumber: '三',
      kind: 'short',
      score: 4,
      pdfPage: 2,
      shared:
        SHARED_HEAD + '本题只需要读 C 源程序：i_max 的返回值由 test.c 的循环算出，输出格式由 main.c 第 10 行的 printf 决定。代码块行号为连续编号（卷面上 main.c 与 test.c 各自编号 1~11）。',
      stem: '在键盘上输入 31 时程序执行结果为 Result =-1，为什么？若输入 32，则程序执行结果是什么？（4 分）',
      code: { lang: 'c', lines: C_SOURCE_LINES },
      subQuestions: [
        {
          subId: 'pp-2015ji-Q3-1',
          originalNumber: '三 · 第 1 问（卷面未单独编号）',
          score: 2,
          prompt: '在键盘上输入 31 时程序执行结果为 Result =-1，为什么？',
          analysis: [
            {
              title: '算出 i_max 的返回值',
              method:
                'test.c 中 sum 初值为 1、tmp 初值为 1，循环从 i=0 到 inval-1 共执行 inval 次，每轮先 tmp=tmp*2 再 sum=sum+tmp；inval=31 时循环 31 次。',
              substitution: 'sum = 1+2+4+…+$2^{31}$ = $2^{32}-1$',
              result: '返回值的机器数为 32 个 1，即 0xFFFFFFFF',
            },
            {
              title: '按输出格式解释',
              method: 'main.c 第 10 行用 printf("Result = %d\\n", result) 输出，%d 把这 32 位按带符号整数解释。',
              substitution: '0xFFFFFFFF 按补码解释为 -1',
              result: '屏幕输出 Result =-1',
              basis: '教材 2.2.1 无符号整数和带符号整数、2.1.4 定点数的编码表示',
            },
          ],
          answer: {
            value: '因为 inval=31，函数 i_max 返回的机器数为 32 个 1，按照%d 格式解释，为带符号整数-1。',
            status: '随卷参考答案',
            origin: '卷面第 2 页第三题红字参考答案（2 分）',
          },
          verification:
            '独立核查：1+2+4+…+2^31 = 2^32-1 = 4294967295，32 位机器数为 0xFFFFFFFF；%d 按补码解释为 -1。',
          commonErrors: [
            '把结果算成 2^31-1，忘了 sum 的初值 1 本身就是 2^0',
            '按 %u 解释，答成 4294967295',
            '忽略 %d 格式符决定了最终的解释方式',
          ],
          points: [
            { unitId: 'u-2-2-1', role: 'primary' },
            { unitId: 'u-2-1-4', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2015ji-Q3-2',
          originalNumber: '三 · 第 2 问（卷面未单独编号）',
          score: 2,
          prompt: '若输入 32，则程序执行结果是什么？',
          analysis: [
            {
              title: '多跑一轮会怎样',
              method: 'inval=32 时循环 32 次，最后一轮 tmp 由 2^31 左移一位变成 2^32，32 位中只剩下低 32 位。',
              substitution: 'sum = 1+2+…+$2^{32}$ = $2^{33}-1$，按模 $2^{32}$ 保留低 32 位',
              result: 'tmp 的机器数为 0，sum 的机器数仍为 0xFFFFFFFF',
            },
            {
              title: '再按 %d 解释',
              method: '0xFFFFFFFF 按带符号整数解释仍是 -1。',
              result: '输出 Result =-1',
              basis: '教材 2.6.4 整数加减运算（模 2^32 回绕）',
            },
          ],
          answer: {
            value: 'inval=32 时，程序执行结果还是-1。',
            status: '随卷参考答案',
            origin: '卷面第 2 页第三题红字参考答案（2 分）',
          },
          verification:
            '独立核查：最后一轮 tmp=2^32 在 32 位中机器数为 0，sum = (2^32-1)+0 = 2^32-1（模 2^32），仍是 0xFFFFFFFF。',
          commonErrors: [
            '以为结果会变成 2^33-1 或程序报错',
            '忘记 tmp 左移到 2^32 时机器数是 0',
            '把「溢出」当成程序崩溃',
          ],
          points: [
            { unitId: 'u-2-6-4', role: 'primary' },
            { unitId: 'u-2-2-1', role: 'secondary' },
          ],
        },
      ],
      summary:
        '两问都是「先算机器数，再看解释方式」：i_max 返回的是 32 位机器数，printf 的 %d 决定按带符号解释。输入 31 时正好是 32 个 1；输入 32 时 tmp 左移出最高位变成 0，机器数不变，所以结果仍是 -1。',
      pitfalls: [
        '把「和」的精确值与 32 位机器数混用',
        '忘记 tmp=tmp*2 在 32 位下会丢高位',
        '不说明 %d 的解释作用',
      ],
      unitLinks: ['u-2-2-1', 'u-2-1-4', 'u-2-6-4'],
      source: {
        tag: 'exam',
        page: 2,
        note: '卷面第 2 页第三题，原题与红字参考答案均已对照页面图像核对；卷面题干「Result =-1」在「=」前印有空格，按原样保留。',
        verified: true,
      },
    },

    /* ---------------------------------------------------------------- */
    {
      questionId: 'pp-2015ji-Q4',
      originalNumber: '四',
      kind: 'calc',
      score: 6,
      pdfPage: 2,
      shared:
        SHARED_HEAD +
        '本题讨论的是把 ret_type 改成 float、函数名改为 f_max、printf 的 %d 改成 %f 之后的版本；卷面没有给出修改后的源程序，下列代码块仍是卷面第 1 页的原始 C 源程序，代码块行号为连续编号。',
      stem:
        '为了在更大输入值时也能正确执行，该生把程序中的 ret_type 改成 float 类型，i_max 函数名改为 f_max，printf 函数中%d 改成%f。结果发现当键盘输入值超过 23 时，i_max 的返回值总是比 f_max 的返回值小 1，例如，输入 24 时，前者为 33554431，后者为 33554432.000000。为什么？当输入为 127 时，函数 f_max 的返回值为 inf，为什么？此时返回结果的机器数是什么？（提示：inf 为无穷大）（6 分）',
      code: { lang: 'c', lines: C_SOURCE_LINES },
      subQuestions: [
        {
          subId: 'pp-2015ji-Q4-1',
          originalNumber: '四 · 第 1 问（卷面未单独编号）',
          score: 2,
          prompt: '当键盘输入值超过 23 时，i_max 的返回值总是比 f_max 的返回值小 1（例如输入 24 时，前者为 33554431，后者为 33554432.000000），为什么？',
          analysis: [
            {
              title: '写出精确结果',
              method: 'inval=24 时精确结果是 25 个 1，即 2^25-1。',
              substitution: '$2^{25}-1$ = 33554431',
              result: 'i_max（int）返回 33554431',
            },
            {
              title: '数有效数字位数',
              method:
                'float 的尾数 23 位，加上规格化后隐含的 1 位，共 24 位有效数字；2^25-1 需要 25 位有效数字才能精确表示。',
              substitution: '33554431 = 1.1111…1（25 个 1）× $2^{24}$',
              result: '最低的那一位有效数字必须被舍去',
              basis: '教材 2.3.2 浮点数的规格化、2.3.3 IEEE 754 浮点数标准',
            },
            {
              title: '判断舍入方向',
              method:
                'IEEE 754 默认舍入到最近；被舍去的那位是 1 且其后全为 0，正好是一半，按偶数舍入看保留部分的最低位——它是 1（奇数），因此进位。',
              result: '尾数加 1 后变成 1.0×2^25 = 33554432，所以 f_max 比 i_max 大 1',
            },
          ],
          answer: {
            value:
              'inval=24 时，对应的结果应该为 25 个 1，而 float 型有效数字只有 23+1=24 位，故函数 f_max 返回的值有舍入。舍入位为 1，舍入后尾数加 1，数值变大。',
            status: '随卷参考答案',
            origin: '卷面第 2 页第四题红字参考答案（2 分）',
          },
          verification:
            '独立核查：33554431 = 0x01FFFFFF；规格化后为 1.1111111111111111111111111×2^24（25 位有效数字），保留 24 位需舍去最后一位 1，恰为「一半」，按偶数舍入进位得 1.0×2^25 = 33554432，与卷面给出的 33554432.000000 一致。',
          commonErrors: [
            '把 float 的有效数字位数记成 23 位，忘了隐含的 1 位',
            '以为会直接截断而不是舍入',
            '没解释为什么「超过 23」之后才出现差 1',
          ],
          points: [
            { unitId: 'u-2-3-3', role: 'primary' },
            { unitId: 'u-2-3-2', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2015ji-Q4-2',
          originalNumber: '四 · 第 2 问（卷面未单独编号）',
          score: 3,
          prompt: '当输入为 127 时，函数 f_max 的返回值为 inf，为什么？',
          analysis: [
            {
              title: '写出精确结果',
              method: 'inval=127 时精确结果应为 128 个 1，规格化后写成 1.11…1 × 2^127（128 位有效数字）。',
              basis: '卷面第 2 页第四题红字参考答案',
            },
            {
              title: '舍入进位后右规',
              method: 'float 只能保留 24 位有效数字，23 位尾数之后的 1 舍入后进位，尾数变成 10.00…0，需要右规：尾数右移一位，阶码加 1。',
              result: '规格化后的真实阶码变成 128',
              basis: '教材 2.3.2 浮点数的规格化',
            },
            {
              title: '阶码全 1 即无穷大',
              method: 'float 阶码用偏置 127 的移码表示，移码值 = 128 + 127 = 255，即阶码全 1；此时尾数全 0，按 IEEE 754 表示为无穷大。',
              substitution: '阶码 = 127 + 127 + 1 = 255',
              result: '结果为 inf（+∞）',
              basis: '教材 2.3.1 浮点数的表示范围、2.3.3 IEEE 754 浮点数标准',
            },
          ],
          answer: {
            value:
              'inval=127 时，对应的精确结果应该为 128 个 1，即 1.11…1×2^127。但程序在计算过程中会发生舍入，用 float 型格式表示时，23 位尾数后面的 1 舍入后会有进位，因而尾数变为 10.00…0，进行右规操作，尾数右移，阶码加 1，用 float 型格式表示：阶码为 127+127+1=255，即阶码全 1、尾数全 0，结果为无穷大。',
            status: '随卷参考答案',
            origin: '卷面第 2 页第四题红字参考答案（3 分）',
          },
          verification:
            '独立核查：右规后真实阶码为 128，移码值 128+127 = 255 = 11111111，超过 float 的最大阶码 254，按 IEEE 754 判为 +∞。',
          commonErrors: [
            '忘记右规会让阶码加 1，少算一次',
            '把偏置 127 写成 128',
            '答成 NaN（阶码全 1 且尾数非 0 才是 NaN）',
          ],
          points: [
            { unitId: 'u-2-3-3', role: 'primary' },
            { unitId: 'u-2-3-2', role: 'secondary' },
            { unitId: 'u-2-3-1', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2015ji-Q4-3',
          originalNumber: '四 · 第 3 问（卷面未单独编号）',
          score: 1,
          dependsOn: 'pp-2015ji-Q4-2',
          prompt: '此时返回结果的机器数是什么？',
          analysis: [
            {
              title: '按 IEEE 754 单精度拼位',
              method: '单精度 32 位 = 1 位符号 + 8 位阶码 + 23 位尾数；+∞ 是符号 0、阶码全 1、尾数全 0。',
              substitution: '0 1111 1111 000 0000 0000 0000 0000 0000 0000B',
              result: '0x7F800000',
              basis: '教材 2.3.3 IEEE 754 浮点数标准',
            },
          ],
          answer: {
            value: '结果的机器数为 0 1111 1111 000 0000 0000 0000 0000 0000 0000B=7F80 0000H。',
            status: '随卷参考答案',
            origin: '卷面第 2 页第四题红字参考答案（1 分）',
          },
          verification:
            '独立核查：0x7F800000 = 0111 1111 1000 0000 0000 0000 0000 0000，阶码 0xFF、尾数 0，正是 IEEE 754 单精度的 +∞。',
          commonErrors: [
            '把尾数写成全 1（那是 NaN）',
            '符号位写成 1（那是 -∞）',
            '十六进制写成 7F7FFFFF',
          ],
          points: [
            { unitId: 'u-2-3-3', role: 'primary' },
            { unitId: 'u-2-3-1', role: 'secondary' },
          ],
        },
      ],
      summary:
        '看见「i_max 与 f_max 差 1」先算精确值的有效数字位数，再看 float 的 24 位有效数字够不够；看见「返回 inf」就按「舍入进位 → 右规 → 阶码加 1 → 阶码全 1」这条链推。三问共用同一条浮点表示规则，最后一问只是把结论写成 32 位机器数。',
      pitfalls: [
        '有效数字位数记成 23 位',
        '漏掉右规的阶码加 1',
        'inf 与 NaN 的机器数混淆',
      ],
      unitLinks: ['u-2-3-3', 'u-2-3-2', 'u-2-3-1'],
      source: {
        tag: 'exam',
        page: 2,
        note: '卷面第 2 页第四题，原题与红字参考答案均已对照页面图像核对；卷面「2^127」的指数为上标排版，此处转写为 2^127。',
        verified: true,
      },
    },

    /* ---------------------------------------------------------------- */
    {
      questionId: 'pp-2015ji-Q5',
      originalNumber: '五',
      kind: 'short',
      score: 4,
      pdfPage: 2,
      shared: SHARED_HEAD + '本题看 i_max 段反汇编中与乘法有关的指令，完整 i_max 反汇编见下列代码块。',
      stem: 'i_max 函数中哪条指令实现了 tmp=tmp*2 的功能？对于第四题中提到的函数 f_max，能否也不用乘法指令来实现 tmp=tmp*2？为什么？（4 分）',
      code: { lang: 'asm', lines: I_MAX_ASM_LINES },
      subQuestions: [
        {
          subId: 'pp-2015ji-Q5-1',
          originalNumber: '五 · 第 1 问（卷面未单独编号）',
          score: 2,
          prompt: 'i_max 函数中哪条指令实现了 tmp=tmp*2 的功能？',
          analysis: [
            {
              title: '把 C 语句对到指令',
              method:
                'test.c 第 7 行 tmp = tmp * 2 对应 8048468: d1 65 f8 shll -0x8(%ebp)；tmp 的存放位置由 8048458 的 movl $0x1,-0x8(%ebp)（tmp=1）确定。',
              basis: '卷面第 1 页 test.c 与 i_max 反汇编',
            },
            {
              title: '说明左移等价于乘 2',
              method: 'shll 是逻辑左移指令，位移量为 1，左移一位相当于乘 2。',
              result: 'tmp=tmp*2 由 shll -0x8(%ebp) 实现',
              basis: '教材 3.3.3 按位运算指令、2.6.2 左移和右移运算、2.6.6 常量的乘除运算',
            },
          ],
          answer: {
            value: 'i_max 的机器级代码中，shll 指令是左移指令，左移一位相当于乘 2。',
            status: '随卷参考答案',
            origin: '卷面第 2 页第五题红字参考答案（2 分）',
          },
          verification:
            '独立核查：机器码 d1 65 f8 中 D1 是 shl/shll 的操作码，ModRM 65 表示位移量 1、寻址方式为「基址+位移量」；-0x8(%ebp) 正是 tmp 的存放单元。',
          commonErrors: [
            '答成 add %eax,-0x4(%ebp)（那是 sum=sum+tmp）',
            '把 -0x8(%ebp)（tmp）与 -0x4(%ebp)（sum）弄反',
            '说不清 shll 的位移量是 1',
          ],
          points: [
            { unitId: 'u-3-3-3', role: 'primary' },
            { unitId: 'u-2-6-2', role: 'secondary' },
            { unitId: 'u-2-6-6', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2015ji-Q5-2',
          originalNumber: '五 · 第 2 问（卷面未单独编号）',
          score: 2,
          prompt: '对于第四题中提到的函数 f_max，能否也不用乘法指令来实现 tmp=tmp*2？为什么？',
          analysis: [
            {
              title: '移位为什么不行',
              method:
                'f_max 中 tmp 是 float，移位指令只对整数位模式有意义；把 float 的 32 位当整数左移会同时改动符号、阶码和尾数，得到的不是原值的 2 倍。',
              basis: '教材 2.3.3 IEEE 754 浮点数标准、3.3.3 按位运算指令',
            },
            {
              title: '改用加法',
              method: '可以用浮点加法指令实现 tmp = tmp + tmp，由浮点加法器按规格化规则得到 2×tmp。',
              result: '可以，用加法指令实现乘 2',
              basis: '教材 2.6.7 浮点数运算',
            },
          ],
          answer: {
            value: '对于 f_max 函数，可以用加法指令来实现乘 2 功能。',
            status: '随卷参考答案',
            origin: '卷面第 2 页第五题红字参考答案（2 分）',
          },
          verification:
            '独立核查：整数移位无法只把 float 的阶码加 1（阶码与尾数是拼接的位域），而 tmp+tmp 由浮点加法器处理，结果恰为 2×tmp。',
          commonErrors: [
            '答「用 shll 左移一位」，忽略 float 的位模式不能这样移',
            '答「不行」，误以为只有乘法指令才能乘 2',
            '没说明整数移位与浮点乘 2 的区别',
          ],
          points: [
            { unitId: 'u-2-6-7', role: 'primary' },
            { unitId: 'u-3-3-3', role: 'secondary' },
          ],
        },
      ],
      summary:
        '第一问是「C 语句 → 指令」的定位题：先由初始化指令确定 tmp 在 -0x8(%ebp)，再找对该单元做左移的那条 shll。第二问考的是浮点与整数的差别：移位只对整数位模式成立，浮点乘 2 要交给浮点加法器。',
      pitfalls: [
        '把 sum 与 tmp 的偏移弄反',
        '把浮点乘 2 也写成左移',
      ],
      unitLinks: ['u-3-3-3', 'u-2-6-2', 'u-2-6-7'],
      source: {
        tag: 'exam',
        page: 2,
        note: '卷面第 2 页第五题，原题与红字参考答案均已对照页面图像核对。',
        verified: true,
      },
    },

    /* ---------------------------------------------------------------- */
    {
      questionId: 'pp-2015ji-Q6',
      originalNumber: '六',
      kind: 'short',
      score: 6,
      pdfPage: 2,
      shared: SHARED_HEAD + '本题依据 i_max 的序言与初始化指令画栈帧，完整 i_max 反汇编见下列代码块。',
      stem:
        '根据反汇编结果画出 i_max 函数（过程）的栈帧，要求分别用 EBP 和 ESP 标示出 i_max 函数的栈帧底部和顶部，并标出 sum、tmp 和 i 的位置。（6 分）',
      code: { lang: 'asm', lines: I_MAX_ASM_LINES },
      subQuestions: [
        {
          subId: 'pp-2015ji-Q6-1',
          originalNumber: '六（卷面未拆小问）',
          score: 6,
          prompt: '根据反汇编结果画出 i_max 函数（过程）的栈帧，要求分别用 EBP 和 ESP 标示出 i_max 函数的栈帧底部和顶部，并标出 sum、tmp 和 i 的位置。',
          analysis: [
            {
              title: '读过程序序言',
              method:
                '804844b push %ebp 保存调用者的 EBP；804844c mov %esp,%ebp 让 EBP 指向当前栈顶；804844e sub $0x10,%esp 为局部变量开出 16 字节。',
              result: '栈帧顶部（高地址端）由 EBP 标示，底部（低地址端）由 ESP 标示',
              basis: '教材 4.1.1 IA-32 的过程调用约定',
            },
            {
              title: '由初始化指令定位三个局部变量',
              method:
                '8048451 把立即数 1 存入 -0x4(%ebp)，对应 sum=1；8048458 把立即数 1 存入 -0x8(%ebp)，对应 tmp=1；804845f 把 0 存入 -0xc(%ebp)，对应 i=0。',
              result: 'sum 在 EBP-4，tmp 在 EBP-8，i 在 EBP-12，各占 4 字节',
              basis: '教材 4.1.5 非静态局部变量的存储分配、3.2.3 寻址方式',
            },
            {
              title: '确认帧内剩余空间',
              method: 'sub $0x10 共 16 字节，sum/tmp/i 占用 12 字节，剩下 4 字节在 -16 处未被使用；函数体内没有 push，ESP 一直停在 EBP-16。',
              result: 'ESP 指向栈帧最底一格',
            },
          ],
          answer: {
            value:
              '栈帧自高地址向低地址依次为：第 1 格保存「EBP 在 P 中的旧值」（卷面为黄色底纹），红色 EBP 箭头指向该格下沿；其下偏移 -4 处放 sum、偏移 -8 处放 tmp、偏移 -12 处放 i（-4 / -8 / -12 三个黑色数字分别标在这三格的下沿）；i 之下还有 1 格空白（行高略大，左侧未标偏移数字，对应偏移 -16）；红色 ESP 箭头指向表格底边；整列用大括号标注「i_max 的栈帧」。',
            status: '随卷参考答案',
            origin: '卷面第 2 页第六题红字配图（6 分）；本文件把配图转写为文字描述，未改动其结构。',
          },
          verification:
            '独立核查：sub $0x10,%esp 说明 EBP 以下共 16 字节；sum / tmp / i 分别由 -0x4(%ebp)、-0x8(%ebp)、-0xc(%ebp) 访问，各占 4 字节共 12 字节，剩余 4 字节（偏移 -16）未用，正好对应配图中 i 之下那 1 格空白，卷面配图与反汇编自洽。',
          commonErrors: [
            '把 sum（-4）与 tmp（-8）的位置写反',
            '把 EBP 当成栈帧底部、ESP 当成顶部（IA-32 栈向低地址增长，ESP 在低地址端）',
            '漏掉保存旧 EBP 的那一格',
            '把 i 写到 -0xc(%ebp) 以外的偏移',
          ],
          points: [
            { unitId: 'u-4-1-1', role: 'primary' },
            { unitId: 'u-4-1-5', role: 'secondary' },
            { unitId: 'u-3-2-3', role: 'secondary' },
          ],
        },
      ],
      summary:
        '画栈帧的固定步骤：先读序言（push %ebp / mov %esp,%ebp / sub $0xN,%esp）确定帧的大小与 EBP、ESP 的位置，再把每条初始化指令的位移（-0x4 / -0x8 / -0xc）对应回 C 变量，最后按高地址在上、低地址在下的顺序画出格子。',
      pitfalls: [
        '把 EBP 与 ESP 的上下位置弄反',
        '把三个局部变量的偏移写错或写反',
        '漏掉被保存的旧 EBP 那一格',
      ],
      unitLinks: ['u-4-1-1', 'u-4-1-5', 'u-3-2-3'],
      source: {
        tag: 'exam',
        page: 2,
        note: '卷面第 2 页第六题，原题与红字配图均已对照页面图像核对；配图共 5 格（旧 EBP、sum、tmp、i、1 格空白），与 sub $0x10,%esp 推算的 4 格局部数据区一致。',
        verified: true,
      },
    },

    /* ---------------------------------------------------------------- */
    {
      questionId: 'pp-2015ji-Q7',
      originalNumber: '七',
      kind: 'short',
      score: 8,
      pdfPage: 3,
      shared:
        SHARED_HEAD +
        '本题用到的地址：i_max 入口 0x0804844b、main 入口 0x08048485、main 中 80484ab: a1 b0 97 04 08 mov 0x80497b0,%eax 与 8048499: 68 b0 97 04 08 push $0x80497b0（指向全局变量 inval）。下列代码块是卷面第 1 页的 C 源程序，代码块行号为连续编号。',
      stem:
        '该进程的只读代码段和可读写数据段的起始地址各是什么？main.c 和 test.c 中各定义了哪几个符号？这些符号分别在哪个段中定义？库函数 scanf 和 printf 中格式符（如"%d"）在哪个段中定义？（8 分）',
      code: { lang: 'c', lines: C_SOURCE_LINES },
      subQuestions: [
        {
          subId: 'pp-2015ji-Q7-1',
          originalNumber: '七 · 第 1 问（卷面未单独编号）',
          score: 2,
          prompt: '该进程的只读代码段和可读写数据段的起始地址各是什么？',
          analysis: [
            {
              title: '从指令地址判断代码段',
              method:
                'i_max 的入口是 0x0804844b、main 的入口是 0x08048485，都落在 0x08048000 起始的那一段；卷面提示只读数据与代码段、可读写数据段都按 4KB 边界对齐。',
              basis: '卷面第 1~2 页反汇编与第 2 页提示语',
            },
            {
              title: '从数据地址判断数据段',
              method: 'main 中访问 inval 的地址是 0x080497b0，落在 0x08049000 起始的那一段。',
              result: '只读代码段起始地址 0x8048000，可读写数据段起始地址 0x8049000',
              basis: '教材 5.2.4 可执行文件的存储器映像',
            },
          ],
          answer: {
            value: '只读代码段和可读写数据段的起始地址分别是 0x8048000 和 0x8049000。',
            status: '随卷参考答案',
            origin: '卷面第 3 页第七题红字参考答案（2 分）',
          },
          verification:
            '独立核查：0x0804844b 与 0x08048485 落在 0x08048000~0x08048FFF 这一页内，0x080497b0 落在 0x08049000 起的下一页，两段按 4KB 对齐后起始地址分别是 0x8048000 与 0x8049000。',
          commonErrors: [
            '把 0x80497b0 直接当成数据段的起始地址',
            '忽略卷面「按 4KB 边界对齐」的提示',
            '把代码段起始地址写成入口地址 0x804844b',
          ],
          points: [
            { unitId: 'u-5-2-4', role: 'primary' },
            { unitId: 'u-5-2-3', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2015ji-Q7-2',
          originalNumber: '七 · 第 2 问（卷面未单独编号）',
          score: 3,
          prompt: 'main.c 和 test.c 中各定义了哪几个符号？',
          analysis: [
            {
              title: '逐个源文件找定义',
              method:
                'main.c 第 4 行 int inval; 是全局变量定义，第 6 行 void main() 是函数定义；第 3 行 extern ret_type i_max(unsigned int); 只是引用声明，不产生定义。',
              result: 'main.c 定义了 inval 与 main',
            },
            {
              title: 'test.c',
              method: 'test.c 第 2 行 ret_type i_max(unsigned inval) 是函数定义；sum、tmp、i 是函数内的局部变量，不进入符号表。',
              result: 'test.c 定义了 i_max',
              basis: '教材 5.3.1 符号和符号表',
            },
          ],
          answer: {
            value: 'main.c 中定义了一个全局变量 inval 和一个函数 main。（2 分）test.c 中定义了一个函数 i_max。（1 分）',
            status: '随卷参考答案',
            origin: '卷面第 3 页第七题红字参考答案（3 分）',
          },
          commonErrors: [
            '把 extern 声明的 i_max 也算成 main.c 的定义',
            '把局部变量 sum / tmp / i 算进符号',
            '漏掉 main.c 里的全局变量 inval',
          ],
          points: [
            { unitId: 'u-5-3-1', role: 'primary' },
            { unitId: 'u-5-2-2', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2015ji-Q7-3',
          originalNumber: '七 · 第 3 问（卷面未单独编号）',
          score: 2,
          dependsOn: 'pp-2015ji-Q7-2',
          prompt: '这些符号分别在哪个段中定义？',
          analysis: [
            {
              title: '函数进代码段',
              method: 'main 与 i_max 是函数，机器指令放在 .text 节，链接后位于只读代码段。',
              basis: '教材 5.2.1 ELF 目标文件格式',
            },
            {
              title: '全局变量进数据段',
              method: 'inval 是已定义的全局变量且未显式初始化，按 ELF 惯例落在 .bss 节，链接后位于可读写数据段。',
              result: 'main、i_max 在只读代码段；inval 在可读写数据段',
              basis: '教材 5.2.2 可重定位文件格式',
            },
          ],
          answer: {
            value: '函数 main 和 i_max 定义在只读代码段内；inval 定义在可读写数据段内。',
            status: '随卷参考答案',
            origin: '卷面第 3 页第七题红字参考答案（2 分）',
          },
          commonErrors: [
            '把全局变量也归到代码段',
            '认为 .bss 不属于可读写数据段',
            '把 extern 声明的符号当成定义',
          ],
          points: [
            { unitId: 'u-5-2-1', role: 'primary' },
            { unitId: 'u-5-2-4', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2015ji-Q7-4',
          originalNumber: '七 · 第 4 问（卷面未单独编号）',
          score: 1,
          prompt: '库函数 scanf 和 printf 中格式符（如"%d"）在哪个段中定义？',
          analysis: [
            {
              title: '格式符是字符串常量',
              method:
                '"%d" 是字符串常量，放在只读数据（.rodata）里，链接后与代码一起位于只读段内，卷面称之为「只读代码段」。',
              result: '格式符在只读代码段中定义',
              basis: '教材 5.2.1 ELF 目标文件格式',
            },
          ],
          answer: {
            value: '格式符（如"%d"）在只读代码段中定义。',
            status: '随卷参考答案',
            origin: '卷面第 3 页第七题红字参考答案（1 分）',
          },
          commonErrors: [
            '把格式符当成可读写数据',
            '答「在 scanf / printf 的函数代码里」',
            '认为字符串常量放在 .data',
          ],
          points: [
            { unitId: 'u-5-2-1', role: 'primary' },
            { unitId: 'u-5-2-3', role: 'secondary' },
          ],
        },
      ],
      summary:
        '四问围绕「地址 → 段 → 符号」这条线：先用反汇编里的指令地址与数据地址按 4KB 对齐推出两段的起始地址；再逐个源文件找定义（extern 只是引用）；最后按「函数进 .text、全局变量进 .bss/.data、字符串常量进只读数据」归段。',
      pitfalls: [
        '把 extern 声明当成定义',
        '把局部变量算进符号表',
        '忽略 4KB 对齐提示，直接拿入口地址当段起始地址',
      ],
      unitLinks: ['u-5-2-4', 'u-5-3-1', 'u-5-2-1'],
      source: {
        tag: 'exam',
        page: 3,
        note: '卷面第 3 页第七题，原题与红字参考答案均已对照页面图像核对。',
        verified: true,
      },
    },

    /* ---------------------------------------------------------------- */
    {
      questionId: 'pp-2015ji-Q8',
      originalNumber: '八',
      kind: 'fill',
      score: 6,
      pdfPage: 3,
      shared:
        SHARED_HEAD + '本题要判断 test.o 的符号表内容，下列代码块是卷面第 1 页的 C 源程序，代码块行号为连续编号。',
      stem:
        '填写下表中各标识符的情况，说明每个标识符是否出现在 test.o 的符号表（.symtab 节）中，如果是的话，进一步说明定义该符号的模块是 main.o 还是 test.o、该符号的类型是全局、外部还是本地符号、该符号出现在 test.o 中的哪个节（.text、.data 或.bss）。（6 分）',
      code: { lang: 'c', lines: C_SOURCE_LINES },
      table: {
        kind: 'table',
        caption: '卷面待填空白表（PDF 第 3 页）',
        head: ['标识符', '在 test.o 的符号表中？', '定义模块', '符号类型', '节'],
        rows: [
          ['i_max', '', '', '', ''],
          ['inval', '', '', '', ''],
          ['sum', '', '', '', ''],
        ],
        note: '卷面空白表四列留空；答案见本小问的「答案」。',
      },
      subQuestions: [
        {
          subId: 'pp-2015ji-Q8-1',
          originalNumber: '八（卷面未拆小问）',
          score: 6,
          prompt: '填写上表中各标识符的情况。',
          analysis: [
            {
              title: 'i_max',
              method:
                'test.c 定义了函数 i_max，编译成 test.o 后它会出现在 .symtab 中；定义模块是 test.o，函数在 .text 节，类型是全局符号。',
              result: '是 / test.o / 全局 / text',
              basis: '教材 5.3.1 符号和符号表',
            },
            {
              title: 'inval',
              method:
                'inval 是 main.c 中的全局变量，test.c 里根本没有引用它（i_max 的形参虽然也叫 inval，但形参是局部量，不进入 .symtab），所以 test.o 的符号表里没有 inval。',
              result: '否 / - / - / -',
            },
            {
              title: 'sum',
              method: 'sum 是 i_max 内的局部变量，存放在栈帧中，不产生符号表条目。',
              result: '否 / - / - / -',
              basis: '教材 4.1.5 非静态局部变量的存储分配',
            },
          ],
          answer: {
            value:
              'i_max：在 test.o 的符号表中「是」，定义模块 test.o，符号类型「全局」，节「text」；inval：否 / - / - / -；sum：否 / - / - / -。',
            status: '随卷参考答案',
            origin: '卷面第 3 页第八题「答：」之后的红字答案表（6 分）',
          },
          verification:
            '独立核查：test.c 只定义了函数 i_max（.text），形参 inval 与局部变量 sum、tmp、i 都不进入 .symtab；卷面答案表「节」列填的是「text」（无前导点），题干写的是「.text、.data 或.bss」，本文件按卷面原样保留。',
          commonErrors: [
            '把形参 inval 当成 test.o 的符号（形参是局部量，不进 .symtab）',
            '把 sum 填成「本地 / .data」',
            '把 i_max 的定义模块填成 main.o',
            '把符号类型填成「外部」',
          ],
          points: [
            { unitId: 'u-5-3-1', role: 'primary' },
            { unitId: 'u-5-2-2', role: 'secondary' },
          ],
        },
      ],
      summary:
        '填这类表的关键是分清「定义」与「引用」、以及「全局符号」与「局部变量」：只有被 test.c 定义（或被 test.c 引用的外部符号）才会出现在 test.o 的 .symtab 里，函数在 .text、已初始化全局量在 .data、未初始化全局量在 .bss，函数内的局部变量与形参不产生符号。',
      pitfalls: [
        '把形参当成符号',
        '把局部变量填进符号表',
        '把定义模块与引用模块弄反',
      ],
      unitLinks: ['u-5-3-1', 'u-5-2-2'],
      source: {
        tag: 'exam',
        page: 3,
        note: '卷面第 3 页第八题，空白表与红字答案表均已对照页面图像核对。',
        verified: true,
      },
    },

    /* ---------------------------------------------------------------- */
    {
      questionId: 'pp-2015ji-Q9',
      originalNumber: '九',
      kind: 'calc',
      score: 18,
      pdfPage: 3,
      shared:
        SHARED_HEAD +
        '本题所指的 mov 指令即 8048480: 8b 45 fc mov -0x4(%ebp),%eax，下列代码块给出它的上下文。',
      stem:
        '地址 0x8048480 处的 mov 指令中，源操作数采用什么寻址方式？若 R[ebp]=0xbfff f000，则源操作数的有效地址是多少？源操作数的访问过程需要经过哪些步骤？（要求从有效地址计算开始进行简要说明，包括何时判断及如何判断 TLB 缺失、缺页和 cache 缺失等，300 字左右）（18 分，若能结合题目中给出的具体例子清楚描述 IA-32/Linux 中的地址转换过程，则额外加 10 分）',
      code: {
        lang: 'asm',
        lines: [
          ' 804847b:    3b 45 f4             cmp    -0xc(%ebp),%eax',
          ' 804847e:    73 e8                jae    8048468 <i_max+0x1d>',
          ' 8048480:    8b 45 fc             mov    -0x4(%ebp),%eax',
          ' 8048483:    c9                   leave',
          ' 8048484:    c3                   ret',
        ],
      },
      subQuestions: [
        {
          subId: 'pp-2015ji-Q9-1',
          originalNumber: '九 · 第 1 问（卷面未单独编号）',
          score: 1,
          prompt: '地址 0x8048480 处的 mov 指令中，源操作数采用什么寻址方式？',
          analysis: [
            {
              title: '看操作数写法',
              method: '源操作数写作 -0x4(%ebp)，由基址寄存器 EBP 加上位移量 -4 构成。',
              result: '「基址+位移量」寻址方式',
              basis: '教材 3.2.3 寻址方式',
            },
          ],
          answer: {
            value: '采用“基址+位移量”寻址方式。',
            status: '随卷参考答案',
            origin: '卷面第 3 页第九题红字参考答案（1 分）',
          },
          commonErrors: [
            '答成「相对寻址」或「寄存器间接寻址」',
            '把位移量 -0x4 写成 4',
            '把目的操作数 %eax 的寻址方式当成了源操作数',
          ],
          points: [{ unitId: 'u-3-2-3', role: 'primary' }],
        },
        {
          subId: 'pp-2015ji-Q9-2',
          originalNumber: '九 · 第 2 问（卷面未单独编号）',
          score: 2,
          prompt: '若 R[ebp]=0xbfff f000，则源操作数的有效地址是多少？',
          analysis: [
            {
              title: '代入寻址公式',
              method: 'EA = R[ebp] + 位移量 = R[ebp] - 4。',
              substitution: 'EA = 0xbffff000 - 4',
              result: '0xbfffeffc',
              basis: '教材 3.2.3 寻址方式、2.1.2 进位计数制',
            },
          ],
          answer: {
            value: '有效地址 EA=R[ebp]-0x4 = 0xbfff f000-4 = 0xbfff effc（2 分）',
            status: '随卷参考答案',
            origin: '卷面第 3 页第九题红字参考答案（2 分）',
          },
          verification: '独立核查：0xbffff000 - 4 = 0xbfffeffc，写成 0xbfff effc 是同一数值的分组写法。',
          commonErrors: [
            '把减号当加号，算成 0xbffff004',
            '十六进制减法忘记借位',
            '把有效地址与物理地址混为一谈',
          ],
          points: [
            { unitId: 'u-3-2-3', role: 'primary' },
            { unitId: 'u-2-1-2', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2015ji-Q9-3',
          originalNumber: '九 · 第 3 问（卷面未单独编号）',
          score: 15,
          dependsOn: 'pp-2015ji-Q9-2',
          prompt:
            '源操作数的访问过程需要经过哪些步骤？（要求从有效地址计算开始进行简要说明，包括何时判断及如何判断 TLB 缺失、缺页和 cache 缺失等，300 字左右）',
          analysis: [
            {
              title: '得到虚拟地址',
              method: 'EA = R[ebp]-4 = 0xbfffeffc，这是虚拟地址（线性地址），要先经 MMU 转换成物理地址才能访存。',
              basis: '教材 7.2.3 页式虚拟存储地址转换',
            },
            {
              title: '查 TLB',
              method:
                '用虚拟页号（VA 的高 20 位）查快表：命中就得到物理页框号；TLB 中没有该页表项就是 TLB 缺失，需要访问内存中的页表。',
              basis: '教材 7.2.4 快表',
            },
            {
              title: '查页表并判断缺页',
              method:
                '按多级页表逐级查找；页表项有效位为 0 说明该页不在主存，产生缺页异常转内核调入页面，处理完重新执行该指令；有效位为 1 则得到页框号。',
              basis: '教材 7.2.3 页式虚拟存储地址转换、8.2.2 异常的分类',
            },
            {
              title: '拼出物理地址',
              method: '物理地址 = 页框号 || 页内偏移，页内偏移取 VA 的低 12 位（页大小 4KB），与虚拟地址相同。',
              basis: '教材 7.2.3 页式虚拟存储地址转换',
            },
            {
              title: '查 cache 并读出数据',
              method:
                '用物理地址查 cache：比对标记与有效位，命中直接读出数据；未命中（cache 缺失）则从主存把整块调入 cache（必要时按替换算法替换），再读出所需 4 字节送入 EAX。',
              basis: '教材 7.3.2 CPU 访存过程、6.4.1 cache 的基本工作原理',
            },
          ],
          answer: {
            value:
              '① 由 EA = R[ebp]-4 = 0xbfffeffc 得到虚拟地址；② 用虚拟页号查 TLB，命中即得物理页框号，未命中（TLB 缺失）则访问内存中的页表；③ 查页表时若页表项有效位为 0，说明该页不在主存，产生缺页异常转内核调页，调入后重新执行该指令，有效位为 1 则得到页框号；④ 物理地址 = 页框号 || 页内偏移（低 12 位，与虚拟地址相同）；⑤ 用物理地址查 cache，比对标记与有效位，命中直接读出，未命中（cache 缺失）则从主存调入整块，再把 -0x4(%ebp) 处的 4 字节送入 EAX。',
            status: '独立推导',
            origin:
              '卷面第 3 页该小问只印「操作数的访问过程（略）。（15 分）」，没有具体参考答案；本答案由本站依据教材 7.2.3（页式虚拟存储地址转换）、7.2.4（快表）与 7.3.2（CPU 访存过程）独立整理。',
          },
          scoring:
            '本站评分建议（与原卷分开）：有效地址与虚拟地址 2 分、TLB 查找与缺失判据 3 分、页表与缺页判据 4 分、物理地址拼接 3 分、cache 查找与缺失处理 3 分；结合本题数值写清 VPN / VPO 可按卷面另外加 10 分。',
          verification:
            '独立核查：VA = 0xbfffeffc，虚拟页号 0xbfffe，页内偏移 0xffc；页内偏移与物理地址低 12 位相同这一点，正是第十题第 3 问的结论。',
          commonErrors: [
            '把 TLB 缺失与缺页混为一谈（TLB 缺失只是去查页表，缺页才转内核）',
            '漏掉「缺页处理后重新执行该指令」',
            '把 cache 缺失说成转内核处理',
            '把顺序写反：先查 cache 再查 TLB',
          ],
          points: [
            { unitId: 'u-7-2-3', role: 'primary' },
            { unitId: 'u-7-2-4', role: 'secondary' },
            { unitId: 'u-7-3-2', role: 'secondary' },
          ],
        },
      ],
      summary:
        '前两问是寻址方式与有效地址的机械计算：看到 -0x4(%ebp) 就写「基址+位移量」，EA = R[ebp] + 位移。第三问是本卷分值最高的过程描述题，必须按「有效地址 → TLB → 页表 / 缺页 → 物理地址 → cache」的固定顺序写，并在每一步说明「什么时候判、靠什么位判」。',
      pitfalls: [
        '十六进制减法借位出错',
        '把 TLB 缺失与缺页混为一谈',
        '漏掉缺页后重新执行指令',
        '写成 300 字以内的流水账却漏掉 cache 环节',
      ],
      unitLinks: ['u-3-2-3', 'u-7-2-3', 'u-7-2-4', 'u-7-3-2'],
      source: {
        tag: 'exam',
        page: 3,
        note: '卷面第 3 页第九题，原题与红字参考答案均已对照页面图像核对；第 3 问参考答案只印「操作数的访问过程（略）」。',
        verified: true,
      },
    },

    /* ---------------------------------------------------------------- */
    {
      questionId: 'pp-2015ji-Q10',
      originalNumber: '十',
      kind: 'calc',
      score: 20,
      pdfPage: 3,
      shared:
        SHARED_HEAD +
        '本题用到 i_max 代码的地址范围 0x804844b~0x8048484，以及 main 中 0x80484b4 处的 call 指令；完整 i_max 反汇编见下列代码块。',
      stem:
        '已知页大小为 4KB，主存地址位数为 32 位。假设代码 Cache 的数据区大小为 32KB，采用 8 路组相联映射方式，主存块大小为 64B，采用 LRU 替换算法和回写（Write Back）策略，则主存地址如何划分？代码 Cache 的总容量是多少？虚拟地址页内偏移（VPO）与 Cache 组索引（CI）和 Cache 块内偏移（CO）之间有什么关系？函数 i_max 的代码将会映射到几个 Cache 组？各自映射到的 Cache 组号是什么？试分析执行 i_max 函数过程中可能发生几次缺失？（20 分）',
      code: { lang: 'asm', lines: I_MAX_ASM_LINES },
      subQuestions: [
        {
          subId: 'pp-2015ji-Q10-1',
          originalNumber: '十 · 第 1 问（卷面未单独编号）',
          score: 3,
          prompt: '主存地址如何划分？',
          analysis: [
            {
              title: '块内地址位数',
              method: '主存块 64B、按字节编址，块内地址占 $\\log_2 64 = 6$ 位。',
              basis: '教材 6.4.1 cache 的基本工作原理',
            },
            {
              title: '行数与组数',
              method: '数据区 32KB ÷ 64B = 512 行；8 路组相联，512 ÷ 8 = 64 组，组号占 $\\log_2 64 = 6$ 位。',
              basis: '教材 6.4.2 cache 的映射方式',
            },
            {
              title: '标记位数',
              method: '32 位主存地址减去组号与块内地址，剩下的是标记。',
              substitution: '32 - 6 - 6',
              result: '标记 20 位 | 组号 6 位 | 块内地址 6 位',
            },
          ],
          answer: {
            value:
              '32 位主存地址中，块内地址占 log₂64=6 位，代码 Cache 共有 32KB/64B=512 行，分成 512/8=64 组，因此组号（组索引）占 6 位，标记（Tag）字段占 32-6-6=20 位。',
            status: '随卷参考答案',
            origin: '卷面第 3 页第十题红字参考答案（3 分）',
          },
          verification: '独立核查：2^6=64 组、2^6=64B 块、2^20 标记位，三段合计正好 32 位。',
          commonErrors: [
            '把 512 行当成组数，忘了除以路数',
            '把块内地址位数算成 5 位',
            '把标记位数算成 32-6=26 位',
          ],
          points: [
            { unitId: 'u-6-4-2', role: 'primary' },
            { unitId: 'u-6-4-1', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2015ji-Q10-2',
          originalNumber: '十 · 第 2 问（卷面未单独编号）',
          score: 4,
          dependsOn: 'pp-2015ji-Q10-1',
          prompt: '代码 Cache 的总容量是多少？',
          analysis: [
            {
              title: '数每行的附加位',
              method:
                '每组 8 路，LRU 需要 $\\log_2 8 = 3$ 位；回写策略需要 1 位修改位（脏位）；另有 1 位有效位；标记 20 位。',
              basis: '教材 6.4.3 cache 的替换算法、6.4.4 cache 的写策略',
            },
            {
              title: '加上数据位',
              method: '每行数据 64B = 512 位。',
              result: '每行共 3+1+1+20+512 = 537 位',
            },
            {
              title: '乘行数',
              method: '共 512 行。',
              substitution: '512 × 537',
              result: '274944 位',
            },
          ],
          answer: {
            value:
              '因为每组 8 路，故每行中 LRU 位占 3 位，还有 1 位修改位、1 位有效位、20 位标记、64B 数据。总容量位数为 512×(3+1+1+20+64×8)=274 944。',
            status: '随卷参考答案',
            origin: '卷面第 3 页第十题红字参考答案（4 分）',
          },
          verification:
            '独立核查：3+1+1+20+64×8 = 537 位/行；512 行 × 537 = 274944 位 = 34368 字节，约 33.56KB。',
          commonErrors: [
            '忘记 LRU 位（8 路要 3 位）',
            '把 64B 写成 64 位',
            '只答 32KB，漏掉标记位与状态位',
          ],
          points: [
            { unitId: 'u-6-4-1', role: 'primary' },
            { unitId: 'u-6-4-3', role: 'secondary' },
            { unitId: 'u-6-4-4', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2015ji-Q10-3',
          originalNumber: '十 · 第 3 问（卷面未单独编号）',
          score: 2,
          dependsOn: 'pp-2015ji-Q10-1',
          prompt: '虚拟地址页内偏移（VPO）与 Cache 组索引（CI）和 Cache 块内偏移（CO）之间有什么关系？',
          analysis: [
            {
              title: '页内偏移位数',
              method: '页大小 4KB、按字节编址，页内偏移占 12 位；虚拟地址与物理地址的低 12 位完全相同。',
              basis: '教材 7.2.3 页式虚拟存储地址转换',
            },
            {
              title: '与 CI、CO 对上',
              method: 'cache 组索引 6 位加块内偏移 6 位正好 12 位，全部落在页内偏移里。',
              result: 'VPO 的高 6 位是 CI，低 6 位是 CO；页内偏移不变时，组号与块内偏移也不变',
              basis: '教材 6.4.2 cache 的映射方式',
            },
          ],
          answer: {
            value:
              '因为页大小为 4KB，按字节编址，所以页内偏移量占 12 位。即物理地址和虚拟地址的低 12 位完全相同，因此，虚拟地址的低 12 位中，高 6 位为 Cache 组号，低 6 位为块内地址。',
            status: '随卷参考答案',
            origin: '卷面第 3 页第十题红字参考答案（2 分）',
          },
          verification: '独立核查：CI(6) + CO(6) = 12 位，正好等于 VPO 的 12 位，索引与偏移都不需要标记位参与。',
          commonErrors: [
            '以为 cache 组号要用物理地址的高位',
            '把页内偏移说成 16 位',
            '忘记块内偏移是 6 位',
          ],
          points: [
            { unitId: 'u-6-4-2', role: 'primary' },
            { unitId: 'u-7-2-3', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2015ji-Q10-4',
          originalNumber: '十 · 第 4 问（卷面未单独编号）',
          score: 1,
          prompt: '函数 i_max 的代码将会映射到几个 Cache 组？',
          analysis: [
            {
              title: '按块边界切分地址范围',
              method:
                'i_max 占 0x804844b~0x8048484；按 64B 分块，0x804844b~0x804847f 落在块 0x8048440~0x804847f，0x8048480~0x8048484 落在块 0x8048480~0x80484bf。',
              result: '跨 2 个主存块，映射到 2 个 cache 组',
              basis: '教材 6.4.2 cache 的映射方式',
            },
          ],
          answer: {
            value: '映射到两个 Cache 组。',
            status: '随卷参考答案',
            origin: '卷面第 3 页第十题红字参考答案（1 分）',
          },
          commonErrors: [
            '以为一个函数只映射到一个组',
            '把地址范围误当成从 0x8048440 开始',
          ],
          points: [
            { unitId: 'u-6-4-2', role: 'primary' },
            { unitId: 'u-6-4-1', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2015ji-Q10-5',
          originalNumber: '十 · 第 5 问（卷面未单独编号）',
          score: 2,
          dependsOn: 'pp-2015ji-Q10-1',
          prompt: '各自映射到的 Cache 组号是什么？',
          analysis: [
            {
              title: '取地址低 12 位的高 6 位',
              method: '组索引是地址的第 6~11 位；0x804844b 的低 12 位是 0x44b = 0100 0100 1011B，其中高 6 位是 010001B。',
              result: '前者组号 0100 01，即 17',
            },
            {
              title: '第二个块',
              method: '0x8048480 的低 12 位是 0x480 = 0100 1000 0000B，其中高 6 位是 010010B。',
              result: '后者组号 0100 10，即 18',
            },
          ],
          answer: {
            value:
              'i_max 代码的虚拟地址中，804844b~804847f 映射到同一个 Cache 组，8048480~8048484 映射到同一组，前者对应组号为 0100 01，后者对应组号为 0100 10。',
            status: '随卷参考答案',
            origin: '卷面第 3 页第十题红字参考答案（2 分）',
          },
          verification:
            '独立核查：0x804844b & 0xFFF = 0x44b，组号 = (0x44b >> 6) & 0x3F = 0x11 = 17；0x8048480 & 0xFFF = 0x480，组号 = (0x480 >> 6) & 0x3F = 0x12 = 18，与第 6 问答案里的「组号 17 / 18」一致。',
          commonErrors: [
            '取错位：组号是低 12 位中的高 6 位，不是整个地址的高 6 位',
            '把两个组号写成 16 与 17',
            '把组号当成主存块号',
          ],
          points: [
            { unitId: 'u-6-4-2', role: 'primary' },
            { unitId: 'u-6-4-1', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2015ji-Q10-6',
          originalNumber: '十 · 第 6 问（卷面未单独编号）',
          score: 8,
          dependsOn: 'pp-2015ji-Q10-5',
          prompt: '试分析执行 i_max 函数过程中可能发生几次缺失？',
          analysis: [
            {
              title: '先看块与组的对应',
              method:
                '0x804844b~0x804847f 属第 17 组，0x8048480~0x8048484 属第 18 组；main 中 0x80484b4 处的 call 指令与 0x8048480~0x8048484 在同一个主存块（0x8048480~0x80484bf）内。',
              basis: '卷面第 1~2 页反汇编',
            },
            {
              title: '第 17 组是否已装入',
              method:
                '从 main 的 call 转到 i_max 后先执行 0x804844b 的 push %ebp，它属于第 17 组；若此前第 17 组没有该块，第一条指令就会缺失并把整块调入。',
              result: '可能缺失 1 次',
            },
            {
              title: '第 18 组会不会被冲掉',
              method:
                '8 路组相联下第 17 组与第 18 组互不干扰，第 18 组中已装入的 0x8048480~0x8048484 三条指令不会被访问第 17 组时替换掉，回到这几条指令时仍然命中。',
              result: '0 次或 1 次 cache 缺失',
              basis: '教材 6.4.2 cache 的映射方式、6.4.3 cache 的替换算法',
            },
          ],
          answer: {
            value:
              '执行 i_max 函数过程中可能会发生 0 次或 1 次 cache 缺失。（1 分）虚拟地址 804844b~804847f 范围内的指令中，可能第一条指令会缺失；若在执行 i_max 之前已经有同一个主存块的指令执行过，则不会发生缺失。因为 8048480~8048484 范围内的 3 条指令与 main 中的到 80484b4 处的 call 指令，都在同一个主存块中，对应的 cache 组号为 18，从 call 指令转到 i_max 执行后，i_max 中 804844b~804847f 范围内的指令对应的 cache 组号为 17，不会冲掉已经装入到 cache 第 18 组中的 8048480~8048484 范围内的 3 条指令，因而不会发生缺失。综上所述，执行 i_max 函数过程中可能会发生 0 次或 1 次 cache 缺失。（7 分）',
            status: '随卷参考答案',
            origin: '卷面第 3 页末行与第 4 页首段的红字参考答案（1 分 + 7 分）',
          },
          verification:
            '独立核查：0x8048480~0x80484bf 是一个 64B 块，main 的 0x80484b4 与 i_max 的 0x8048480~0x8048484 都在其中；第 17 组与第 18 组互不干扰，所以最多只在第一次访问第 17 组时缺失一次。',
          commonErrors: [
            '把缺失次数答成 2 次（把第 18 组也算一次）',
            '忽略「执行 i_max 之前第 17 组可能已有该块」这种可能',
            '以为 LRU 一定会冲掉第 18 组的内容',
          ],
          points: [
            { unitId: 'u-6-4-2', role: 'primary' },
            { unitId: 'u-6-4-3', role: 'secondary' },
            { unitId: 'u-6-4-1', role: 'secondary' },
          ],
        },
      ],
      summary:
        '整题按「先划分地址 → 再算容量 → 再看 VPO 与 CI/CO 的关系 → 最后落到具体地址」推进：位数划分只用块大小、行数与路数三个数；总容量要把 LRU 位、修改位、有效位、标记位和数据位一起算；组号一律取地址低 12 位中的高 6 位；缺失次数要同时考虑「第 17 组是否已装入」与「第 18 组会不会被冲掉」。',
      pitfalls: [
        '组数与行数混淆（忘记除以 8 路）',
        '总容量漏掉 LRU 位或修改位',
        '组号取位错误',
        '缺失次数只答一个确定值，漏掉「0 次」这种可能',
      ],
      unitLinks: ['u-6-4-1', 'u-6-4-2', 'u-6-4-3', 'u-6-4-4'],
      source: {
        tag: 'exam',
        page: 3,
        note: '卷面第 3 页第十题；第 6 问的红字参考答案跨第 3 页末行与第 4 页首段，已拼接核对。',
        verified: true,
      },
    },

    /* ---------------------------------------------------------------- */
    {
      questionId: 'pp-2015ji-Q11',
      originalNumber: '十一',
      kind: 'short',
      score: 6,
      pdfPage: 4,
      shared:
        SHARED_HEAD +
        '本题依据 i_max 的地址范围 0x804844b~0x8048484 与 main 中 0x80484b4 处的 call 指令；完整 i_max 反汇编见下列代码块。',
      stem: '根据反汇编结果回答以下问题并给出理由：在执行 i_max 函数的过程中，是否可能发生缺页异常？是否可能因为溢出而转内核进行相应处理？（6 分）',
      code: { lang: 'asm', lines: I_MAX_ASM_LINES },
      subQuestions: [
        {
          subId: 'pp-2015ji-Q11-1',
          originalNumber: '十一 · 第 1 问（卷面未单独编号）',
          score: 3,
          prompt: '在执行 i_max 函数的过程中，是否可能发生缺页异常？',
          analysis: [
            {
              title: '判断是否同页',
              method: '页大小 4KB，i_max 入口 0x804844b 与 main 中 call 指令地址 0x80484b4 的高 20 位相同，属同一页。',
              basis: '卷面第 1~2 页反汇编与第 2 页提示语（页大小 4KB）',
            },
            {
              title: '结合执行顺序',
              method: '转到 i_max 之前已经执行过 main，说明这一页已经被调入主存，执行 i_max 时页面仍在主存。',
              result: '不会发生缺页异常',
              basis: '教材 7.2.3 页式虚拟存储地址转换、8.2.2 异常的分类',
            },
          ],
          answer: {
            value: '不会发生缺页。（1 分）因为转到 i_max 执行之前，已经执行了 main 函数，它们在同一页，因而 i_max 的代码已经在主存。（2 分）',
            status: '随卷参考答案',
            origin: '卷面第 4 页第十一题红字参考答案（3 分）',
          },
          verification:
            '独立核查：0x804844b 与 0x80484b4 的页号都是 0x08048（地址右移 12 位），在同一 4KB 页内；main 已执行说明该页已在主存。',
          commonErrors: [
            '只答「不会」，不给理由',
            '把「同一页」误当成「同一个 cache 块」',
            '忽略「main 已经执行过」这个前提',
          ],
          points: [
            { unitId: 'u-7-2-3', role: 'primary' },
            { unitId: 'u-8-2-2', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2015ji-Q11-2',
          originalNumber: '十一 · 第 2 问（卷面未单独编号）',
          score: 3,
          prompt: '是否可能因为溢出而转内核进行相应处理？',
          analysis: [
            {
              title: '谁会因溢出触发异常',
              method: 'IA-32 中因溢出转内核处理的是 INTO 指令：执行 INTO 时若 OF=1 则触发溢出异常，转内核处理。',
              basis: '教材 8.2.2 异常的分类、2.6.4 整数加减运算',
            },
            {
              title: '看反汇编里有没有 INTO',
              method: 'i_max 的指令里只有 push / mov / sub / movl / jmp / shll / add / addl / cmp / jae / leave / ret，没有 INTO；add、sub 本身不会自动产生异常。',
              result: '不会因溢出转内核处理',
            },
          ],
          answer: {
            value:
              '不会因溢出转内核处理。（1 分）　执行 INTO 指令时，如果 OF=1，则触发异常，需转内核处理。而这里反汇编结果中没有 INTO 指令。（2 分）',
            status: '随卷参考答案',
            origin: '卷面第 4 页第十一题红字参考答案（3 分）',
          },
          commonErrors: [
            '以为 add / sub 溢出时会自动转入内核',
            '把溢出标志 OF 与进位标志 CF 混为一谈',
            '只答「不会」，不说明 INTO 指令',
          ],
          points: [
            { unitId: 'u-8-2-2', role: 'primary' },
            { unitId: 'u-2-6-4', role: 'secondary' },
          ],
        },
      ],
      summary:
        '两问都在考「什么情况下会转内核」：缺页看的是页面是否已在主存（用同页判断 + 执行顺序）；溢出看的是有没有 INTO 这类会主动检查 OF 的指令。答题时要先给结论，再给判据。',
      pitfalls: [
        '只写结论不写理由',
        '把「同一页」与「同一个 cache 块」弄混',
        '把溢出的自动异常与 INTO 指令混为一谈',
      ],
      unitLinks: ['u-7-2-3', 'u-8-2-2', 'u-2-6-4'],
      source: {
        tag: 'exam',
        page: 4,
        note: '卷面第 4 页第十一题，原题与红字参考答案均已对照页面图像核对。',
        verified: true,
      },
    },

    /* ---------------------------------------------------------------- */
    {
      questionId: 'pp-2015ji-Q12',
      originalNumber: '十二',
      kind: 'short',
      score: 12,
      pdfPage: 4,
      shared: SHARED_HEAD + '本题不依赖反汇编，只讨论 main.c 中 printf 语句的执行过程。',
      stem:
        'printf 语句用于实现从屏幕上显示一个字符串信息。计算机系统如何实现 printf 的功能？（要求从调用 printf 库函数开始简要说明，包括对应哪个系统调用、如何从用户态陷入内核态、内核的大致处理过程等。200 字左右）（12 分）',
      subQuestions: [
        {
          subId: 'pp-2015ji-Q12-1',
          originalNumber: '十二（卷面未拆小问）',
          score: 12,
          prompt:
            '计算机系统如何实现 printf 的功能？（要求从调用 printf 库函数开始简要说明，包括对应哪个系统调用、如何从用户态陷入内核态、内核的大致处理过程等。200 字左右）',
          analysis: [
            {
              title: '库函数层',
              method:
                '用户程序调用 printf，glibc 的 printf 解析格式串 "%d"，把 result 格式化成字符串并写入 stdout 的用户态缓冲区。',
              basis: '教材 9.2.4 C 标准 I/O 库函数',
            },
            {
              title: '对应哪个系统调用',
              method: '缓冲区刷新（写满或遇到换行等）时，printf 内部调用 write 系统调用，把字符串写到文件描述符 1（标准输出）。',
              result: '对应 write 系统调用',
              basis: '教材 9.2.3 系统级 I/O 函数',
            },
            {
              title: '如何陷入内核态',
              method: '执行系统调用指令从用户态陷入内核态，CPU 保存现场并切换到内核栈，按系统调用号进入内核的写处理例程。',
              basis: '教材 8.2.4 异常和中断的响应',
            },
            {
              title: '内核的大致处理过程',
              method:
                '内核经文件系统层找到描述符 1 对应的终端设备，调用设备驱动程序，驱动程序把数据写入显示设备的寄存器 / 缓冲区，输出完成后内核返回用户态。',
              result: '字符串显示在屏幕上，printf 返回',
              basis: '教材 9.3.2 设备驱动程序',
            },
          ],
          answer: {
            value:
              '① 用户程序调用 printf，库函数解析格式串 "%d"，把结果格式化成字符串并写入 stdout 的用户态缓冲区；② 缓冲区刷新时调用 write 系统调用，向文件描述符 1 写出；③ 执行系统调用指令从用户态陷入内核态，CPU 保存现场、切换到内核栈，按系统调用号进入内核的写处理例程；④ 内核经文件系统层找到描述符 1 对应的终端设备，调用设备驱动程序把数据写入显示设备；⑤ 输出完成后内核返回用户态，printf 返回。',
            status: '独立推导',
            origin:
              '卷面第 4 页该题只印「答：（略）。」，没有具体参考答案；本答案由本站依据教材 9.2.3（系统级 I/O 函数）、9.2.4（C 标准 I/O 库函数）与 9.3.2（设备驱动程序）独立整理。',
          },
          scoring:
            '本站评分建议（与原卷分开）：库函数格式化与缓冲 3 分、指出 write 系统调用 3 分、说明陷入内核态 3 分、内核经文件系统到设备驱动 3 分。',
          commonErrors: [
            '把 printf 说成直接操作显示器，漏掉 write 系统调用',
            '漏掉用户态缓冲这一步',
            '把「系统调用陷入」与「外部中断」混为一谈',
            '超出卷面要求的 200 字左右',
          ],
          points: [
            { unitId: 'u-9-2-3', role: 'primary' },
            { unitId: 'u-9-2-4', role: 'secondary' },
            { unitId: 'u-9-3-2', role: 'secondary' },
          ],
        },
      ],
      summary:
        '这是一道要求「分层说明」的题：从用户态的库函数（格式化和缓冲）出发，点名 write 系统调用，再说明陷入内核态的方式，最后写内核内部从文件系统到设备驱动的处理链。',
      pitfalls: [
        '漏掉 write 系统调用',
        '漏掉用户态缓冲',
        '把系统调用与中断混为一谈',
      ],
      unitLinks: ['u-9-2-3', 'u-9-2-4', 'u-9-3-2'],
      source: {
        tag: 'exam',
        page: 4,
        note: '卷面第 4 页第十二题；红字参考答案只印「（略）。」，其后至页脚横线之间为空白，已确认无内容。',
        verified: true,
      },
    },
  ],
  gaps: [
    '计分表（PDF 第 1 页）列有题号「十三」，但正文第 1~4 页未见「十三」题，题面缺失，无法核实该题是否存在或在扫描 / 拼版中丢失。',
    'PDF 第 1 页的 C 源程序与 objdump 反汇编共用材料未印题号，无法核实其归属题号；本文件按「共用材料」处理，各题在 shared 字段中说明。',
    'main 段反汇编的两处省略行（PDF 第 1 页 0x8048485 之后、PDF 第 2 页 0x80484b4 之后）以三组点号省略，被省略的指令内容缺失，无法核实。',
    '卷面反汇编中负位移前的减号印为长横线字形（形如 –0x4(%ebp)），PDF 文字层中文映射错乱，无法确认原始码位；本文件统一转写为 ASCII「-」。',
  ],
  source: {
    tag: 'exam',
    bookRef: '2015级试题答案.pdf',
    note: '原卷共 4 页；卷面印「2017 年 1 月 计算机系统基础 期终考试试卷（A 卷）」，参考答案以红字排在各题题干下方。全部 4 页已渲染为图像逐字核对。',
    verified: true,
  },
};

export default paper;
