/**
 * 往年卷数据：pp-2017ji
 *
 * 题面与随卷参考答案逐字转写自 `materials/notes/papers/pp-2017ji.md`，
 * 并已对照 `materials/papers/2017级试题答案.pdf` 的 4 页本地渲染图复核。
 * 该 PDF 为答案册：每题题干后以红色「答：」给出随卷参考答案。
 */

import type { Paper } from '../../types';

/** 编译说明（卷面 PDF 第 1 页，代码框下方） */
const BUILD =
  '假设在 IA-32/Linux 平台上用 GCC 编译驱动程序处理，main.c 和 sort.c 的可重定位目标文件名分别是 main.o 和 sort.o，生成的可执行文件名为 bubsort。使用“objdump –d sort”得到反汇编部分结果如下。';

/** 环境假设（卷面 PDF 第 2 页，反汇编之后、题号「一」之前） */
const ENV =
  '已知 IA-32 页大小为 4KB，主存地址位数为 32 位。假设代码 Cache 和数据 Cache 的数据区大小皆为 8KB，采用 2 路组相联映射、LRU 替换算法和直写（Write Through）策略，主存块大小为 64B，系统中没有其他用户进程在执行，请回答下列问题或完成下列任务。';

/** 共用题干（卷面 PDF 第 1 页） */
const STEM =
  '某生写了一个 C 语言程序，用于对一个数据索引文件按关键字进行排序。该程序有两个源文件：main.c 和 sort.c，它们的内容如下图所示（注：取消了写文件部分）。';

/** 反汇编（行内首列数字为原卷行号栏，0 基；原卷第 20～37 行以省略号代替，未印出） */
const DISASM_ALL: string[] = [
  '  0  08048530 <sort>:',
  '  1  8048530: 55                       push   %ebp',
  '  2  8048531: 89 e5                    mov    %esp,%ebp',
  '  3  8048533: 83 ec 10                 sub    $0x10,%esp',
  '  4  8048536: c7 45 f8 00 00 00 00     movl   $0x0,-0x8(%ebp)',
  '  5  804853d: c7 45 fc 00 00 00 00     movl   $0x0,-0x4(%ebp)',
  '  6  8048544: e9 93 00 00 00           jmp    80485dc <sort+0xac>',
  '  7  8048549: 8b 45 fc                 mov    -0x4(%ebp),%eax',
  '  8  804854c: 0f b6 14 c5 60 a0 04 08  movzbl 0x804a060(,%eax,8),%edx',
  '  9  8048554: 8b 45 fc                 mov    -0x4(%ebp),%eax',
  ' 10  8048557: 83 c0 01                 add    $0x1,%eax',
  ' 11  804855a: 0f b6 04 c5 60 a0 04 08  movzbl 0x804a060(,%eax,8),%eax',
  ' 12  8048562: 38 c2                    cmp    %al,%dl',
  ' 13  8048564: 76 72                    jbe    80485d8 <sort+0xa8>',
  ' 14  8048566: 8b 45 fc                 mov    -0x4(%ebp),%eax',
  ' 15  8048569: 0f b6 04 c5 60 a0 04 08  movzbl 0x804a060(,%eax,8),%eax',
  ' 16  8048571: 88 45 f0                 mov    %al,-0x10(%ebp)',
  ' 17  8048574: 8b 45 fc                 mov    -0x4(%ebp),%eax',
  ' 18  8048577: 8b 04 c5 64 a0 04 08     mov    0x804a064(,%eax,8),%eax',
  ' 19  804857e: 89 45 f4                 mov    %eax,-0xc(%ebp)',
  ' .........   ..................        ........................... .',
  ' 38  80485d1: c7 45 f8 01 00 00 00     movl   $0x1,-0x8(%ebp)',
  ' 39  80485d8: 83 45 fc 01              addl   $0x1,-0x4(%ebp)',
  ' 40  80485dc: a1 80 86 04 08           mov    0x8048680,%eax',
  ' 41  80485e1: 83 e8 01                 sub    $0x1,%eax',
  ' 42  80485e4: 3b 45 fc                 cmp    -0x4(%ebp),%eax',
  ' 43  80485e7: 0f 8f 5c ff ff ff        jg     8048549 <sort+0x19>',
  ' 44  80485ed: 83 7d f8 00              cmpl   $0x0,-0x8(%ebp)',
  ' 45  80485f1: 0f 85 3f ff ff ff        jne    8048536 <sort+0x6>',
  ' 46  80485f7: 90                       nop',
  ' 47  80485f8: c9                       leave',
  ' 48  80485f9: c3                       ret',
];

/** 按原卷行号取反汇编行：0~19 行在数组前 20 项，38~48 行在省略号行之后的 11 项 */
const L = (line: number): string => DISASM_ALL[line <= 19 ? line : line - 38 + 21];

const DISASM_14_19 = [L(14), L(15), L(16), L(17), L(18), L(19)];
const DISASM_42_44 = [L(42), L(43), L(44)];
const DISASM_40_43 = [L(40), L(41), L(42), L(43)];
const DISASM_FRAME = [L(1), L(2), L(3), L(4), L(5), L(16), L(19)];
const DISASM_INDEX = [L(8), L(11), L(15), L(18)];

const NOTE_LINES =
  '代码框左侧为本站显示行号，行内首列数字才是原卷反汇编的行号栏（0 基），本题引用行号一律以原卷行号为准。';

const paper: Paper = {
  paperId: 'pp-2017ji',
  title: '计算机系统基础　期终考试试卷',
  subtitle: '2017 级资料（按文件名）· 卷别留空 · 开卷 · 随卷附参考答案',
  guide: {
    title: '2017 级计算机系统基础逐题详解',
    file: './papers/pp-2017ji-guide.md',
    filename: '2017级计算机系统基础逐题详解.md',
    aliases: [
      '2017级逐题精讲', '2017级精讲', '2017精讲', '2017级逐题详解', '2017级详解', '2017详解',
      '2017级试题答案', 'bubsort', '冒泡排序', 'rec_idx', 'rec_num', 'sort 栈帧', 'fread 系统调用',
    ],
    // Preserve the four original deep links. Map all other subquestions to individual steps.
    anchors: Object.fromEntries([
      ['q1-1', 'q1-2'],
      ['q2-1', 'q2-2'],
      ['q3-1', 'q3-2', 'q3-3', 'q3-4', 'paging'],
      ['q4-1', 'q4-2'],
      ['q5-1', 'q5-2', 'q5-3'],
      ['q6-1'],
      ['q7-1', 'q7-2', 'q7-3', 'q7-4', 'q7-5'],
      ['q8-1', 'q8-2', 'q8-3', 'q8-4'],
      ['q9-1', 'q9-2', 'arrayblocks', 'q9-4', 'stackaddr', 'q9-6', 'hit'],
      ['q10-1', 'q10-2'],
    ].flatMap((parts, index) => {
      const id = 'pp-2017ji-Q' + (index + 1);
      return [[id, 'q' + (index + 1)], ...parts.map((anchor, i) => [id + '-' + (i + 1), anchor])];
    })),
    blockAnchors: {
      '### 1. 先分清哪个寄存器': 'q1-1',
      '### 3. 第 40 行读了什么': 'q1-2',
      '### 1. 从地址最低位开始分': 'q2-1',
      '### 2. 用一条 Cache 行': 'q2-2',
      '### 1. 比例变址加位移': 'q3-1',
      '### 2. “第一次执行第 18 行”': 'q3-2',
      '### 3. 为什么第一次取第 18 行': 'q3-3',
      '**再看块。**': 'q3-4',
      '### 1. 从相邻元素的地址差': 'q4-1',
      '### 2. 从 C 声明正向算': 'q4-2',
      '### 1. 先从地址求位移': 'q5-1',
      '### 2. 再从机器码验证': 'q5-2',
      '```text\n位移 = 目标地址': 'q5-3',
      '### 3. 画到每一个字节': 'q6-1',
      '### 1. 数组的首地址': 'q7-1',
      '### 3. 节和段各回答什么': 'q7-2',
      '### 4. 为什么数据段': 'q7-3',
      '### 2. 先判断谁定义': 'q7-4',
      '```text\n可重定位文件中的节': 'q7-5',
      '### 1. 修改前后的区别': 'q8-1',
      '按本题所给的代码生成方式': 'q8-2',
      '### 2. 第一个参数为什么': 'q8-3',
      '### 4. 两种局部数组': 'q8-4',
      '### 1. 第 40 行给了两个地址': 'q9-1',
      '```text\n数组长度  =': 'q9-2',
      '### 3. 都在第 26 组': 'q9-4',
      '### 5. 为什么访问局部变量': 'q9-6',
      '### 2. 调用 fread': 'q10-1',
      '### 3. 怎样从用户态': 'q10-2',
    },
    anchorLabels: {
      'q3-4': '取指时的 Cache 命中', paging: '地址转换与加分步骤',
      'q5-3': '计算跳转位移', 'q6-1': '栈帧图', 'q7-5': '符号与装载段',
      'q8-2': '指令条数的变化', 'q9-2': '数组长度与首尾地址',
      arrayblocks: '数组分块', stackaddr: '栈帧地址', hit: '命中率推演',
    },
    additionalOrigins: { ans10: 'pp-2017ji-Q10-2', source: 'pp-2017ji-Q1' },
  },
  sourceFile: '2017级试题答案.pdf',
  pages: 4,
  totalScore: null,
  dataStatus: 'partial',
  limitations: [
    '卷头未印总分：题号 / 分数表的「分数」行 13 格全部空白，卷面也没有印「总分」字样，故 totalScore 记为 null。各题题干所印分值之和为 100 分（4+7+25+4+7+6+10+10+17+10），仅作核对参考，不等于卷面印出的总分。',
    '卷头「学年 第__ 学期」「年级」「班级」以及卷别「（　卷）」均为空白下划线或空白括号，卷面未印可核对的学年 / 年级 / 卷别信息；文件名中的「2017级」在卷面上没有对应印刷信息。',
    '卷头另印有「教师 袁春风 苏丰 唐杰 汪亮 蒋炎岩」「系（专业）计算机科学与技术」「考试方式：开卷」，本卷未把这三项转写为字段。',
    '卷头题号表列到「十三」（13 格），但 4 页正文只出现「一」～「十」，「十一」「十二」「十三」在本 PDF 中不存在。',
    '反汇编第 20～37 行卷面以一排省略号代替，未印出；本卷各题引用的指令行（0～19、38～48）都已转写，不受影响。',
    '卷面未印考试时间。',
    '本件为答案册：每题题干后以红色「答：」给出随卷参考答案，卷面没有另附评分标准说明；第 6 大题的参考答案只有「答：（6 分）」与一张栈帧图，没有文字说明。',
  ],
  overview: {
    structure:
      '卷面正文没有印「大题」层级标题：PDF 第 1～2 页先给出共用材料（题干、main.c 与 sort.c 两个源程序代码框、编译说明、objdump –d sort 反汇编、环境假设），随后直接出现题号「一」～「十」，每题题干后以红色「答：」给出随卷参考答案。本卷按卷面题号把「一」～「十」逐题作为大题层级转写，共 10 道题、33 个小问，各题共用同一份材料；两个源程序代码框本身未转写（见 gaps）。',
    pointDistribution:
      '各题题干所印分值：一 4 分、二 7 分、三 25 分（若能结合题目中给出的具体例子清楚描述 IA-32/Linux 中的地址转换过程，则额外加 10 分）、四 4 分、五 7 分、六 6 分、七 10 分、八 10 分、九 17 分、十 10 分，合计 100 分。卷头「分数」行 13 格全空，卷面未印总分。',
    perQuestionOneLine: [
      {
        questionId: 'pp-2017ji-Q1',
        line: '反汇编第 7~13 行是 rec_idx[i].key 与 rec_idx[i+1].key 的无符号比较（对应 if 语句），第 40~41 行是 rec_num 减 1 且结果留在 EAX。',
      },
      {
        questionId: 'pp-2017ji-Q2',
        line: '32 位主存地址划分为标记 20 位 + 组号 6 位 + 块内地址 6 位；代码 Cache 总容量 68 352 位（按每组 1 位 LRU 计为 68 288 位）。',
      },
      {
        questionId: 'pp-2017ji-Q3',
        line: '第 18 行源操作数是比例变址加位移量，若第一对元素就需要交换，首次执行时 EA=0x804a064。取指不发生 TLB 缺失、缺页与 Cache 缺失，整条指令的执行过程要串起取指、译码、地址转换、访存四段。',
      },
      {
        questionId: 'pp-2017ji-Q4',
        line: '比例因子 8 说明 sizeof(INDEX)=8；编译器按指针 4 字节边界对齐，在 key 与 pdata 之间插入 3 个字节，1+3+4=8。',
      },
      {
        questionId: 'pp-2017ji-Q5',
        line: '43 行 jg 用相对寻址，偏移量按小端存放，真值为 -1010 0100B=-164。',
      },
      {
        questionId: 'pp-2017ji-Q6',
        line: 'sort 的栈帧自 EBP 向下 16 字节：保存的旧 EBP、i（-4）、swapped（-8）、temp.pdata（-12）、temp.key（-16，列标 0）。',
      },
      {
        questionId: 'pp-2017ji-Q7',
        line: 'rec_idx 在 0x804a060（main.o 的 .bss），rec_num 在 0x8048680（main.o 的 .rodata）；只读代码段起始 0x8048000，可读可写数据段起始可能是 0x8049000 或 0x804a000。',
      },
      {
        questionId: 'pp-2017ji-Q8',
        line: 'rec_idx 改成 main 的局部数组后必须按地址传参（sort 原型带指针形参），指令条数增加，sort 内用 0x8(%ebp) 取首地址并改成 (%ecx,%eax,8) 寻址；非静态局部数组在栈区，静态局部数组在可读可写数据段。',
      },
      {
        questionId: 'pp-2017ji-Q9',
        line: '0x8048680 所在主存块映射到数据 Cache 第 26 组，rec_idx 占 2048B、映射到第 1~33 组；2 路组相联下不会被替换；sort 栈帧为 0xbffa0038~0xbffa0028，按栈块已驻留、数组块初始未缓存计算，局部变量访问命中，数组命中率为 93.5%。',
      },
      {
        questionId: 'pp-2017ji-Q10',
        line: 'bubsort 会进入内核。文件流缓冲区不足时，fread 经 read 和 int 0x80 请求内核读文件。页缓存未命中且须读盘时，由驱动和中断服务程序完成设备 I/O。',
      },
    ],
    easyLosses: [
      '把 jbe / jg 的比较方向弄反：第 13 行 jbe 是无符号比较（key 不大于就跳过交换），第 43 行 jg 是带符号比较，两者不能混用。',
      '算 Cache 组号时忘了先扣掉块内地址的 6 位：0x8048680 的组号是 26 而不是 0x680。',
      'rec_idx 不从主存块边界开始（起始地址低 6 位不是 0），所以它占用 33 个主存块而不是 32 个。',
      '写清 LRU 位的计法。每行 1 位得 68 352 位，每组 1 位得 68 288 位，两种计法均有随卷答案支持。',
      '写 sort 栈帧范围时把 call 压入的返回地址算进去：进入 sort 第一条指令时 R[esp]=0xbffa003c，push %ebp 之后 EBP 才落在 0xbffa0038。',
      '简述题只写「访问内存」，漏掉 TLB 命中 / 缺失、页表项存在位、缺页转内核、Cache 缺失后装入并置有效位填标记这几步。',
    ],
    reviewRoute: [
      '先把共用材料读通：main.c / sort.c 的全局符号、反汇编 0~19 与 38~48 行、环境假设里的 Cache 参数。',
      '按第 4、6、9 大题练「从反汇编反推数据布局」：结构体对齐、栈帧各偏移、数组字节数。',
      '按第 2、9 大题练 Cache 地址划分：块内地址位数、行数、组数、标记位数，以及组号与替换判断。',
      '按第 3 大题串一遍完整访存链：取指 → TLB → 页表 / 缺页 → Cache → 数据写入寄存器。',
      '按第 5、8 大题练指令层细节：相对寻址的偏移量计算、大小端、按地址传参后寻址方式的变化。',
      '按第 7、10 大题收尾：符号定义在哪个节、属于可执行文件的哪个段，以及 fread 从库函数到 sys_read 的陷入路径。',
    ],
  },
  questions: [
    /* ---------------------------------------------------------------- */
    {
      questionId: 'pp-2017ji-Q1',
      originalNumber: '一',
      kind: 'short',
      score: 4,
      pdfPage: 2,
      shared: `${STEM}${BUILD} 下方代码框是反汇编原文。${NOTE_LINES} sort.c 中内层循环占两行：「for(i=0; i<rec_num-1; i++)」与「if (rec_idx[i].key > rec_idx[i+1].key) {…}」。${ENV}`,
      stem: '第 7~13 行指令实现什么功能？对应 sort.c 中哪条语句？第 40~41 行指令实现什么功能？（4 分）',
      code: { lang: 'asm', lines: DISASM_ALL },
      subQuestions: [
        {
          subId: 'pp-2017ji-Q1-1',
          originalNumber: '题内第 1 问（原卷未编号）',
          score: 3,
          prompt: '第 7~13 行指令实现什么功能？对应 sort.c 中哪条语句？',
          analysis: [
            {
              title: '取第一个 key',
              method: '第 7 行把 -0x4(%ebp) 送入 EAX，第 8 行用 movzbl 0x804a060(,%eax,8),%edx 按比例变址取一个字节并零扩展成 32 位。',
              substitution: '-0x4(%ebp) 是循环变量 i；0x804a060 是 rec_idx 的首地址，比例因子 8 是 sizeof(INDEX)。',
              result: '%edx = rec_idx[i].key（零扩展）。',
              basis: 'movzbl 是「取字节并零扩展」，对应 unsigned char 成员 key。',
            },
            {
              title: '取第二个 key',
              method: '第 9~10 行再取一次 i 并加 1，第 11 行用同一个比例变址取相邻元素的 key。',
              substitution: 'R[eax] = i + 1，地址 = 0x804a060 + (i+1)×8。',
              result: '%eax = rec_idx[i+1].key。',
              basis: '第 10 行的 add 把 EAX 加 1，紧接着第 11 行复用 EAX 作变址。',
            },
            {
              title: '比较并按条件跳转',
              method: '第 12 行 cmp %al,%dl 做两个 key 的比较，第 13 行 jbe 在「无符号小于等于」时跳到 80485d8（跳过交换）。',
              result: '整段实现「比较 rec_idx[i].key 与 rec_idx[i+1].key」，对应 sort.c 的 if 语句。',
              basis: 'jbe = CF=1 或 ZF=1 时跳转，是无符号比较；key 是 unsigned char，所以编译器用 jbe 而不是 jle。',
            },
          ],
          answer: {
            value:
              '第 7~13 行指令实现对 rec_idx[i].key 和 rec_idx[i+1].key 进行比较，对应的语句为“if (rec_idx[i].key > rec_idx[i+1].key) {...}”。（3 分）',
            status: '随卷参考答案',
            origin: '2017级试题答案.pdf 第 2 页「答：」（原卷分值 3 分）',
          },
          verification:
            '独立核查：第 8 行与第 11 行的比例因子都是 8，第 11 行比第 8 行多取一次「第 10 行加 1」后的变址，两次访问相差一个元素，与 if 语句的两个操作数一致。',
          commonErrors: [
            '把第 12 行 cmp 的两个操作数顺序看反，误以为比较的是 rec_idx[i+1].key 与 rec_idx[i].key 之外的别的量。',
            '忽略 movzbl 的零扩展，把它当成取 4 字节的 mov，误判 key 的宽度。',
            '把 jbe 当成带符号比较 jle，写成「key 小于则交换」。',
          ],
          points: [
            { unitId: 'u-4-2-1', role: 'primary' },
            { unitId: 'u-3-3-2', role: 'primary' },
            { unitId: 'u-3-2-3', role: 'secondary' },
            { unitId: 'u-4-3-1', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2017ji-Q1-2',
          originalNumber: '题内第 2 问（原卷未编号）',
          score: 1,
          prompt: '第 40~41 行指令实现什么功能？',
          analysis: [
            {
              title: '读出 rec_num',
              method: '第 40 行 mov 0x8048680,%eax 用直接寻址从绝对地址 0x8048680 取 32 位数到 EAX。',
              result: 'EAX = rec_num 的值（256）。',
              basis: 'sort.c 中 extern const int rec_num，链接后它落在固定地址，编译器用绝对地址直接访问。',
            },
            {
              title: '减 1',
              method: '第 41 行的 sub 指令把 EAX 减去立即数 1。',
              substitution: 'EAX ← EAX - 1 = rec_num - 1 = 255。',
              result: '实现 rec_num 减 1，结果留在 EAX 中，供第 42 行与 i 比较。',
              basis: '第 42 行 cmp -0x4(%ebp),%eax 正是用这个值与循环变量 i 比较，对应 for 循环条件 i < rec_num-1。',
            },
          ],
          answer: {
            value: '第 40~41 行指令实现 rec_num 减 1，结果在 EAX 中。（1 分）',
            status: '随卷参考答案',
            origin: '2017级试题答案.pdf 第 2 页「答：」（原卷分值 1 分）',
          },
          commonErrors: [
            '只答「取数」，漏掉第 41 行的减 1。',
            '把结果寄存器写成 EDX 或 ECX。',
            '误以为 0x8048680 是 rec_idx 的地址（rec_idx 在 0x804a060）。',
          ],
          points: [
            { unitId: 'u-3-3-2', role: 'primary' },
            { unitId: 'u-4-2-2', role: 'secondary' },
          ],
        },
      ],
      summary:
        '看见「给一段反汇编行号，问它对应源程序哪条语句」，就按「取操作数 → 运算 / 比较 → 条件跳转」三段拆行读：先认准 -0x4(%ebp) 是 i、0x804a060 是 rec_idx 首地址，再看 movzbl 说明取的是 1 字节成员，最后由 jbe / jg 判断比较方向。最容易错在把无符号比较 jbe 当成带符号比较，以及漏掉第 41 行的减 1。',
      pitfalls: [
        'movzbl 与 mov 的宽度差别决定 key 是 1 字节。',
        'jbe 是无符号比较，jg 是带符号比较，两者不能互换。',
        '第 40 行的 0x8048680 是 rec_num 的地址，不是 rec_idx 的地址。',
      ],
      unitLinks: ['u-4-2-1', 'u-3-3-2', 'u-3-2-3', 'u-4-3-1', 'u-4-2-2'],
      source: {
        tag: 'exam',
        note: '2017级试题答案.pdf 第 2 页，题干与红色「答：」逐字转写，并已对照本地渲染页图复核。',
        verified: true,
      },
    },
    /* ---------------------------------------------------------------- */
    {
      questionId: 'pp-2017ji-Q2',
      originalNumber: '二',
      kind: 'calc',
      score: 7,
      pdfPage: 2,
      shared: `${BUILD}${ENV}`,
      stem: '访问 Cache 时主存地址应如何划分？代码 Cache 的总容量为多少？（7 分）',
      subQuestions: [
        {
          subId: 'pp-2017ji-Q2-1',
          originalNumber: '题内第 1 问（原卷未编号）',
          score: 3,
          prompt: '访问 Cache 时主存地址应如何划分？',
          analysis: [
            {
              title: '块内地址位数',
              method: '主存块大小 64B，块内地址位数由块大小取对数得到。',
              substitution: '$\\log_2 64 = 6$ 位。',
              result: '块内地址占 6 位。',
              basis: '块内地址用来在 64B 的块内选字节。',
            },
            {
              title: '行数与组数',
              method: '代码 Cache 数据区 8KB，除以块大小得行数；2 路组相联，再除以 2 得组数。',
              substitution: '8KB/64B = 128 行；128/2 = 64 组，组号占 $\\log_2 64 = 6$ 位。',
              result: '组号（组索引）占 6 位。',
              basis: '组相联映射下，组数 = 行数 / 路数。',
            },
            {
              title: '标记位数',
              method: '32 位主存地址减去块内地址与组号位数，剩下的就是标记。',
              substitution: '32 - 6 - 6 = 20 位。',
              result: '标记（Tag）占 20 位。',
              basis: '主存地址 = 标记 + 组号 + 块内地址。',
            },
          ],
          answer: {
            value:
              '32 位主存地址中，块内地址占 $\\log_2 64=6$ 位，代码 Cache 共有 8KB/64B=128 行，分成 128/2=64 组，因此组号（组索引）占 6 位，标记（Tag）字段占 32-6-6=20 位。（3 分）',
            status: '随卷参考答案',
            origin: '2017级试题答案.pdf 第 2 页「答：」（原卷分值 3 分）',
          },
          verification: '独立核查：8KB = 8192B，8192/64 = 128 行；128/2 = 64 组；6 + 6 + 20 = 32，与 32 位主存地址吻合。',
          commonErrors: [
            '把组号位数按「行数 128」算成 7 位，忘了 2 路组相联要再除以 2。',
            '把块内地址位数写成 64 位或按 8KB 算。',
            '只写「标记 + 组号 + 块内地址」而不给具体位数。',
          ],
          points: [
            { unitId: 'u-6-4-2', role: 'primary' },
            { unitId: 'u-2-1-2', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2017ji-Q2-2',
          originalNumber: '题内第 2 问（原卷未编号）',
          score: 4,
          prompt: '代码 Cache 的总容量为多少？',
          dependsOn: 'pp-2017ji-Q2-1（标记 20 位、行数 128）',
          analysis: [
            {
              title: '列出每行要存的字段',
              method: '一行 Cache 除了 64B 数据，还要存有效位、标记和替换算法所需的状态位。',
              substitution: '有效位 1 位；标记 20 位（来自上一问）；数据 64B = 512 位；每组 2 路，LRU 只需 1 位。',
              result: '每行（按行计 LRU）= 1 + 1 + 20 + 512 = 534 位。',
              basis: '2 路组相联下，组内两行的先后顺序用 1 位即可表示。',
            },
            {
              title: '乘行数得总容量',
              method: '行数 128 乘每行位数；也可以把 LRU 位按组计。',
              substitution: '128×(1+1+20+64×8) = 128×534 = 68 352 位；按每组 1 位 LRU：64×1 + 128×(1+20+64×8) = 64 + 128×533 = 68 288 位。',
              result: '68 352 位（或 68 288 位）。',
              basis: '卷面同时给出两种计法，说明 LRU 位按行还是按组计都可以。',
            },
          ],
          answer: {
            value:
              '因为每组 2 路，故每行中 LRU 位占 1 位，还有 1 位有效位、20 位标记、64B 数据。代码 Cache 的总容量位数为 128×(1+1+20+64×8)=68 352。（4 分）（也可以每组一位 LRU 位，总容量为 64×1+128×(1+20+64×8)=68 288。）',
            status: '随卷参考答案',
            origin: '2017级试题答案.pdf 第 2 页「答：」（原卷分值 4 分）',
          },
          verification: '独立复算：64×8 = 512；128×(1+1+20+512) = 128×534 = 68 352；64 + 128×(1+20+512) = 64 + 128×533 = 64 + 68 224 = 68 288。',
          commonErrors: [
            '漏掉有效位或 LRU 位，只算标记 + 数据。',
            '把数据区 64B 直接当成 64 位，忘了换算成 64×8 位。',
            '只写一种计法，卷面给了两种，缺一种会被扣分。',
          ],
          points: [
            { unitId: 'u-6-4-1', role: 'primary' },
            { unitId: 'u-6-4-3', role: 'secondary' },
          ],
        },
      ],
      summary:
        '看见「Cache 数据区大小 + 路数 + 块大小」，就先算块内地址位数、行数、组数，再由 32 位地址倒推标记位数；算总容量时把「有效位 + 标记 + 数据 + LRU 位」逐项列出再乘行数。最容易错在组号位数（要先除以路数）和漏掉有效位 / LRU 位。',
      pitfalls: [
        '组号位数 = log2(行数/路数)，不是 log2(行数)。',
        '数据位要写成 64×8 而不是 64。',
        'LRU 位按行计与按组计结果不同，卷面两种都接受。',
      ],
      unitLinks: ['u-6-4-2', 'u-2-1-2', 'u-6-4-1', 'u-6-4-3'],
      source: {
        tag: 'exam',
        note: '2017级试题答案.pdf 第 2 页，题干与红色「答：」逐字转写，并已对照本地渲染页图复核。',
        verified: true,
      },
    },
    /* ---------------------------------------------------------------- */
    {
      questionId: 'pp-2017ji-Q3',
      originalNumber: '三',
      kind: 'short',
      score: 25,
      pdfPage: 2,
      shared: `${BUILD}${NOTE_LINES} 下方代码框摘出第 14~19 行，第 18 行即 8048577: 8b 04 c5 64 a0 04 08  mov 0x804a064(,%eax,8),%eax。${ENV}`,
      stem:
        '第 18 行指令的源操作数采用什么寻址方式？第一次执行该指令时，源操作数的有效地址为多少？读取该指令过程中是否发生 TLB 缺失和缺页？为什么？读取该指令过程中是否发生 Cache 缺失？为什么？用 300 字左右简述该指令的执行过程。（25 分，若能结合题目中给出的具体例子清楚描述 IA-32/Linux 中的地址转换过程，则额外加 10 分））',
      code: { lang: 'asm', lines: DISASM_14_19 },
      subQuestions: [
        {
          subId: 'pp-2017ji-Q3-1',
          originalNumber: '题内第 1 问（原卷未编号）',
          score: 1,
          prompt: '第 18 行指令的源操作数采用什么寻址方式？',
          analysis: [
            {
              title: '认操作数形式',
              method: '源操作数写作 0x804a064(,%eax,8)，对应「位移量(基址,变址,比例)」的一般形式。',
              substitution: '基址字段为空，变址为 %eax，比例为 8，位移量为 0x804a064。',
              result: '属于「比例变址加位移量」寻址。',
              basis: '基址缺省时只剩变址与比例，再加上常数位移量。',
            },
          ],
          answer: {
            value: '采用“比例变址加位移量”的寻址方式。（1 分）',
            status: '随卷参考答案',
            origin: '2017级试题答案.pdf 第 2 页「答：」（原卷分值 1 分）',
          },
          commonErrors: [
            '只答「变址寻址」，漏掉比例因子 8 与位移量。',
            '把基址与变址说反（这里基址为空、变址是 %eax）。',
            '把目的操作数 %eax 的寄存器寻址当成源操作数的寻址方式。',
          ],
          points: [{ unitId: 'u-3-2-3', role: 'primary' }],
        },
        {
          subId: 'pp-2017ji-Q3-2',
          originalNumber: '题内第 2 问（原卷未编号）',
          score: 2,
          prompt: '第一次执行该指令时，源操作数的有效地址为多少？',
          dependsOn: 'pp-2017ji-Q3-1（比例变址加位移量）',
          analysis: [
            {
              title: '确定首次交换时的下标',
              method: '第 17 行把 i 送入 EAX。第 13 行 jbe 会跳过交换，因此到达第 18 行时 i 取决于输入顺序。',
              substitution: '设第一次交换发生在 i=k，源地址就是 0x804a064 + 8k。随卷答案假定第一对就交换，故 k=0。',
              result: '在这个假设下 R[eax] = 0。',
              basis: '第 4~5 行是 do-while 外层循环体的初始化，swapped 与 i 分别落在 -0x8(%ebp) 与 -0x4(%ebp)。',
            },
            {
              title: '代入有效地址公式',
              method: '比例变址加位移量的有效地址 = 变址 × 比例 + 位移量。',
              substitution: 'EA = R[eax]×8 + 0x804a064 = 0×8 + 0x804a064。',
              result: 'EA = 0x804a064。',
              basis: '基址字段为空，只剩变址项与位移量。',
            },
          ],
          answer: {
            value: '第一次执行该指令时，R[eax]=0，因此，有效地址为 EA=R[eax]*8+0x804a064=0x804a064。（2 分）',
            status: '随卷参考答案',
            origin: '2017级试题答案.pdf 第 2 页「答：」（原卷分值 2 分）',
          },
          verification:
            '独立核查：0x804a064 = 0x804a060 + 4，正是 rec_idx[0] 中 pdata 成员（偏移 4）的地址，与「取第 0 个元素的指针成员」一致。',
          commonErrors: [
            '把第一次进入循环当成第一次执行交换。若数组已升序，第 18 行根本不会执行。',
            '把位移量写成 0x804a060（那是 key 成员的地址）。',
            '把比例因子漏掉，算成 R[eax] + 0x804a064。',
          ],
          points: [
            { unitId: 'u-3-2-3', role: 'primary' },
            { unitId: 'u-4-2-2', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2017ji-Q3-3',
          originalNumber: '题内第 3 问（原卷未编号）',
          score: 4,
          prompt: '读取该指令过程中是否发生 TLB 缺失和缺页？为什么？',
          analysis: [
            {
              title: '判断取指地址是否与已执行指令同页',
              method: '页大小 4KB，同一页由地址的高 20 位决定。',
              substitution: '取指地址 0x8048577 与前面已执行的 0x8048530、0x8048566 等指令高 20 位都是 0x8048。',
              result: '该指令与前面执行的指令在同一个页面。',
              basis: '4KB 页 = 低 12 位为页内偏移，高 20 位为虚页号。',
            },
            {
              title: '由「同页」推出不缺失',
              method: '前面取指时该页已经被装入主存、对应页表项已调入 TLB，且后面没有其他进程把它替换出去。',
              result: '取指令时既不发生 TLB 缺失，也不发生缺页。',
              basis: '环境假设「系统中没有其他用户进程在执行」，所以该页不会被换出。',
            },
          ],
          answer: {
            value:
              '取指令时不会发生 TLB 缺失，也不会发生缺页。因为该指令和其前面执行的指令在同一个页面，执行到该指令时，所在页已经被装入主存，对应页表已经被调入 TLB，并没有被替换出来。（4 分）',
            status: '随卷参考答案',
            origin: '2017级试题答案.pdf 第 2 页「答：」（原卷分值 4 分）',
          },
          commonErrors: [
            '把「取指令」与「取操作数」混为一谈：这一问问的是取指过程，不是读源操作数。',
            '只答「不会缺页」，漏掉 TLB 缺失的判断。',
            '没给出理由（同页、已装入主存、TLB 中未被替换）。',
          ],
          points: [
            { unitId: 'u-7-2-4', role: 'primary' },
            { unitId: 'u-7-2-3', role: 'primary' },
            { unitId: 'u-7-2-1', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2017ji-Q3-4',
          originalNumber: '题内第 4 问（原卷未编号）',
          score: 3,
          prompt: '读取该指令过程中是否发生 Cache 缺失？为什么？',
          analysis: [
            {
              title: '判断两条指令是否同块',
              method: '主存块 64B，把地址向下取整到 64B 边界看是否相同。',
              substitution: '第 18 行地址 0x8048577 与第 17 行地址 0x8048574 向下取整后都是 0x8048540。',
              result: '两条指令在同一个主存块中。',
              basis: '块内地址占 6 位，同块即高 26 位相同。',
            },
            {
              title: '由「同块」推出命中',
              method: '执行第 17 行取指时该主存块已被调入代码 Cache，第 18 行取指直接命中。',
              result: '第一次执行该指令时，取指令过程中不会发生 Cache 缺失。',
              basis: '代码 Cache 的数据区 8KB、块 64B，块已在 Cache 中就不需要再取。',
            },
          ],
          answer: {
            value:
              '第一次执行该指令时，取指令过程中不会发生 Cache 缺失。因为该指令和第 17 行指令在同一个主存块中，执行第 17 行指令时，主存块已被调入 Cache，所以不会发生缺失。（3 分）',
            status: '随卷参考答案',
            origin: '2017级试题答案.pdf 第 2 页「答：」（原卷分值 3 分）',
          },
          verification: '独立核查：0x8048577 & ~0x3F = 0x8048540，0x8048574 & ~0x3F = 0x8048540，两者同块。',
          commonErrors: [
            '把「同页」当成「同块」来论证，块大小是 64B 而不是 4KB。',
            '误以为第一次执行任何指令都会缺失，忽略前面的第 17 行已经把整块调入。',
            '把代码 Cache 与数据 Cache 混用（取指走代码 Cache）。',
          ],
          points: [
            { unitId: 'u-6-4-1', role: 'primary' },
            { unitId: 'u-6-4-2', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2017ji-Q3-5',
          originalNumber: '题内第 5 问（原卷未编号）',
          score: 15,
          prompt: '用 300 字左右简述该指令的执行过程。',
          analysis: [
            {
              title: '取指令',
              method: 'CPU 用指令地址 0x8048577 的高 20 位（0x8048）查 TLB 得到物理地址，再用物理地址查代码 Cache。',
              result: '取指阶段 Cache 命中，从 Cache 中取出指令。',
              basis: '取指同样要先做地址转换，再查 Cache。',
            },
            {
              title: '译码并计算有效地址',
              method: '对指令译码，按比例变址加位移量算出源操作数的有效地址。',
              substitution: 'EA = R[eax]×8 + 0x804a064。若第一对即交换，首次得到 0x804a064。',
              result: '得到有效地址 EA。',
              basis: '第 3 问第 1、2 小问已确定寻址方式与 EA。',
            },
            {
              title: '操作数地址转换',
              method: '用 EA 的高 20 位查 TLB：命中则取页框号与低 12 位串联成物理地址；缺失则按虚页号查主存页表，看页表项的存在位。',
              result: '存在位为 1 时同样拼出物理地址；存在位为 0 则缺页，转入内核处理。',
              basis: 'TLB 是页表的缓存；缺页必须由内核调页。',
            },
            {
              title: '访存并写回寄存器',
              method: '用物理地址查数据 Cache；命中直接取数，缺失则按主存地址取回整块装入 Cache、置有效位、填标记，再取出需要的 32 位数据。',
              result: '把 32 位数据存到 EAX 中。',
              basis: '主存块 64B，缺失时整块调入并更新有效位与标记。',
            },
          ],
          answer: {
            value:
              '根据指令地址 0x8048577 中的 0x8048 访问 TLB，得到指令所在的物理地址；CPU 根据物理地址访问 Cache 命中，从 Cache 中取指令；对指令进行译码；根据源操作的寻址方式计算有效地址，然后根据有效地址高 20 位访问 TLB，若 TLB 命中，则取出 TLB 中的页框号与低 12 位有效地址串联起来形成物理地址；若 TLB 缺失，则进入 TLB 缺失处理，根据虚页号到主存页表中找到对应的页表项，若其中的存在位（有效位）为 1，则取出页框号与低 12 位有效地址串联起来形成物理地址；否则发生缺页，需要转入内核进行处理。得到物理地址后，则根据物理地址到 Cache 中查询，若 Cache 命中，则取出 Cache 中的相应数据，否则，发生 Cache 缺失，CPU 需要根据主存地址，到主存中取出该主存地址所在的主存块，然后装入 Cache，将对应 Cache 行的有效位置 1，并填入标记字段，并将需要的 32 位数据取出，存到 EAX 中。（15 分）',
            status: '随卷参考答案',
            origin: '2017级试题答案.pdf 第 2 页「答：」（原卷分值 15 分；题干另注：若能结合题目中给出的具体例子清楚描述 IA-32/Linux 中的地址转换过程，则额外加 10 分）',
          },
          scoring: '建议按「取指 → 译码 → 计算 EA → 操作数地址转换（含 TLB 命中 / 缺失、页表存在位、缺页）→ 查 Cache（含缺失后装入、置有效位、填标记）→ 写 EAX」逐段给分，缺哪段扣哪段。',
          commonErrors: [
            '只写「取指、译码、执行」，漏掉两次地址转换（取指一次、读操作数一次）。',
            'TLB 缺失后直接写「缺页」，漏掉「先查页表看存在位」这一步。',
            'Cache 缺失后忘了置有效位、填标记字段。',
            '把物理地址与有效地址混用，没有说明低 12 位串联页框号。',
          ],
          points: [
            { unitId: 'u-7-3-2', role: 'primary' },
            { unitId: 'u-7-2-3', role: 'primary' },
            { unitId: 'u-7-2-4', role: 'secondary' },
            { unitId: 'u-6-4-1', role: 'secondary' },
          ],
        },
      ],
      summary:
        '看见「某行指令 + 是否 TLB 缺失 / 缺页 / Cache 缺失 + 简述执行过程」，先分清两个阶段：取指阶段看指令地址与前一条指令是否同页、同块；读操作数阶段用线性地址高 20 位查 TLB，未命中时查页表，得到物理地址后访问数据 Cache。最容易错在把取指与读操作数混成一次地址转换，以及漏掉 Cache 缺失后置有效位、填标记。',
      pitfalls: [
        '同页 ≠ 同块：页 4KB、块 64B，两个判断要分开做。',
        '第 18 行只在交换分支中执行。i = 0 时 EA 才是 0x804a064。',
        '缺页必须由内核处理，页表项存在位是分界点。',
      ],
      unitLinks: ['u-3-2-3', 'u-4-2-2', 'u-7-2-4', 'u-7-2-3', 'u-7-2-1', 'u-6-4-1', 'u-6-4-2', 'u-7-3-2'],
      source: {
        tag: 'exam',
        note: '2017级试题答案.pdf 第 2 页，题干（含末尾连续两个右括号）与红色「答：」逐字转写，并已对照本地渲染页图复核。',
        verified: true,
      },
    },
    /* ---------------------------------------------------------------- */
    {
      questionId: 'pp-2017ji-Q4',
      originalNumber: '四',
      kind: 'short',
      score: 4,
      pdfPage: 3,
      shared: `main.c 中定义「typedef struct index { unsigned char key; RECORD *pdata; } INDEX;」以及「INDEX rec_idx[256];」。${BUILD}${NOTE_LINES} 下方代码框摘出 4 条用比例变址访问 rec_idx 的指令（行内首列数字为原卷行号）。`,
      stem: '从反汇编代码中的哪条指令可看出 INDEX 的长度？sizeof(INDEX)为多少？编译器如何确定 INDEX 所占字节数？（4 分）',
      code: { lang: 'asm', lines: DISASM_INDEX },
      subQuestions: [
        {
          subId: 'pp-2017ji-Q4-1',
          originalNumber: '题内第 1 问（原卷未编号）',
          score: 2,
          prompt: '从反汇编代码中的哪条指令可看出 INDEX 的长度？sizeof(INDEX)为多少？',
          analysis: [
            {
              title: '找比例因子',
              method: '数组元素地址 = 首地址 + 下标 × 元素长度，所以比例变址里的比例因子就是 sizeof(元素类型)。',
              substitution: '第 8 行（地址 804854c）写作 0x804a060(,%eax,8)，比例因子为 8。',
              result: 'sizeof(INDEX) = 8。',
              basis: '第 11 行（804855a）、第 15 行（8048569）、第 18 行（8048577）用同样的比例因子 8 访问 rec_idx。',
            },
          ],
          answer: {
            value: '从 804854c（或 804855a 或 8048569 或 8048577）处的指令可以看出，sizeof(INDEX)=8。（2 分）',
            status: '随卷参考答案',
            origin: '2017级试题答案.pdf 第 3 页「答：」（原卷分值 2 分）',
          },
          commonErrors: [
            '把比例因子 8 当成「数组长度 256」或「key 的宽度」。',
            '只答 sizeof(INDEX)=8，不指出是哪条指令。',
            '误以为 sizeof(INDEX)=5（1+4），忽略对齐填充。',
          ],
          points: [
            { unitId: 'u-4-3-1', role: 'primary' },
            { unitId: 'u-4-3-2', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2017ji-Q4-2',
          originalNumber: '题内第 2 问（原卷未编号）',
          score: 2,
          prompt: '编译器如何确定 INDEX 所占字节数？',
          analysis: [
            {
              title: '逐成员算宽度',
              method: 'key 是 unsigned char，占 1 字节；pdata 是 RECORD *，在 IA-32 上指针占 4 字节。',
              result: '成员本身合计 1 + 4 = 5 字节。',
              basis: 'IA-32 的指针与 int 都是 4 字节。',
            },
            {
              title: '按对齐要求补填充',
              method: '指针类型要按 4 字节边界对齐，所以 key 之后要补到 4 的倍数才能放 pdata。',
              substitution: 'key 与 pdata 之间插入 3 个字节：1 + 3 + 4 = 8。',
              result: 'sizeof(INDEX) = 1 + 3 + 4 = 8。',
              basis: '结构体成员按其自身对齐要求定位，结构体总长取最大对齐要求的整数倍。',
            },
          ],
          answer: {
            value: '编译器根据指针类型按 4 字节边界对齐的原则，在 key 和 pdata 之间插入了 3 个字节的空间，因此 sizeof(INDEX)=1+3+4=8。（2 分）',
            status: '随卷参考答案',
            origin: '2017级试题答案.pdf 第 3 页「答：」（原卷分值 2 分）',
          },
          verification: '独立核查：与第 8 行的比例因子 8 一致，也与第 18 行访问 0x804a064（= 首地址 + 4，即 pdata）一致。',
          commonErrors: [
            '直接写 1+4=5，忘了对齐填充。',
            '把填充说成 3 字节放在结构体末尾（应放在 key 与 pdata 之间）。',
            '把对齐要求说成 8 字节边界（pdata 是 4 字节指针）。',
          ],
          points: [
            { unitId: 'u-4-3-4', role: 'primary' },
            { unitId: 'u-4-3-2', role: 'secondary' },
          ],
        },
      ],
      summary:
        '看见「结构体 + 数组 + 反汇编里的比例变址」，就把比例因子读成 sizeof(元素类型)，再回到结构体定义按对齐规则逐成员核算：key 1 字节、pdata 4 字节且要 4 字节对齐，中间补 3 字节。最容易错在漏掉填充直接写 1+4=5。',
      pitfalls: [
        '比例因子 8 = sizeof(INDEX)，不是数组长度。',
        '填充字节在 key 与 pdata 之间，不是结构体末尾。',
        'pdata 是 4 字节指针，按 4 字节边界对齐。',
      ],
      unitLinks: ['u-4-3-1', 'u-4-3-2', 'u-4-3-4'],
      source: {
        tag: 'exam',
        note: '2017级试题答案.pdf 第 3 页，题干与红色「答：」逐字转写，并已对照本地渲染页图复核。',
        verified: true,
      },
    },
    /* ---------------------------------------------------------------- */
    {
      questionId: 'pp-2017ji-Q5',
      originalNumber: '五',
      kind: 'calc',
      score: 7,
      pdfPage: 3,
      shared: `${BUILD}${NOTE_LINES} 下方代码框摘出第 42~44 行，其中第 43 行即 80485e7: 0f 8f 5c ff ff ff  jg 8048549 <sort+0x19>。${ENV}`,
      stem: '43 行的 jg 指令采用的是什么寻址方式？为什么？从这条指令可以看出 IA-32 采用的是小端还是大端方式？为什么？该指令中偏移量的真值为多少？（7 分）',
      code: { lang: 'asm', lines: DISASM_42_44 },
      subQuestions: [
        {
          subId: 'pp-2017ji-Q5-1',
          originalNumber: '题内第 1 问（原卷未编号）',
          score: 4,
          prompt: '43 行的 jg 指令采用的是什么寻址方式？为什么？',
          analysis: [
            {
              title: '写出相对寻址的两个已知量',
              method: '转移目标地址由反汇编给出，下条指令地址由指令长度推出。',
              substitution: '转移目标地址 = 0x8048549；第 43 行占 6 字节（0f 8f + 4 字节偏移），下条指令地址 PC = 0x80485ed。',
              result: '目标与 PC 相差 0x8048549 - 0x80485ed = -0xa4。',
              basis: '相对寻址公式：转移目标地址 = PC + 偏移量，PC 取下条指令地址。',
            },
            {
              title: '与机器码后 4 字节对照',
              method: '把 -0xa4 写成 32 位补码，再看指令末尾 4 个字节是否就是它。',
              substitution: '-0xa4 的 32 位补码是 0xffffff5c；指令末尾 4 字节为 5c ff ff ff，按小端读出正是 0xffffff5c。',
              result: '后 4 字节就是偏移量，说明该指令用相对寻址。',
              basis: '若偏移量写成 0xffffff5c 而目标恰为 PC + 偏移量，则符合相对寻址公式。',
            },
          ],
          answer: {
            value:
              'jg 指令采用相对寻址方式。（1 分）因为转移目标地址为 0x8048549，下条指令地址 PC 为 0x80485ed，0x804 8549-0x804 85ed=0x0804 8549+0xf7fb 7a13=0xff ff ff 5c，与指令中的后 4 个字节正好相反，因而可以看出，后 4 字节是偏移量，符合相对寻址公式“转移目标地址=PC+偏移量”。（3 分）',
            status: '随卷参考答案',
            origin: '2017级试题答案.pdf 第 3 页「答：」（原卷分值 1 分 + 3 分）',
          },
          verification: '独立核查：0x8048549 - 0x80485ed = -164 = -0xa4；32 位补码为 0xffffff5c，与机器码 5c ff ff ff 按小端读出的值一致。',
          commonErrors: [
            '把 PC 取成第 43 行自己的地址 0x80485e7，而不是下条指令地址 0x80485ed。',
            '只看指令助记符就写「直接寻址」，不验证后 4 字节是不是偏移量。',
            '把偏移量当成无符号数 0xffffff5c，忽略它是负数。',
          ],
          points: [
            { unitId: 'u-3-2-3', role: 'primary' },
            { unitId: 'u-3-3-4', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2017ji-Q5-2',
          originalNumber: '题内第 2 问（原卷未编号）',
          score: 2,
          prompt: '从这条指令可以看出 IA-32 采用的是小端还是大端方式？为什么？',
          analysis: [
            {
              title: '看偏移量各字节在指令中的排列',
              method: '指令末尾 4 个字节按地址递增依次是 5c、ff、ff、ff。',
              substitution: '偏移量 0xffffff5c 的最低有效字节（LSB）是 5c，它出现在最小的地址上。',
              result: 'LSB 在小地址上，说明 IA-32 采用小端方式。',
              basis: '小端把低有效字节放在低地址，大端相反。',
            },
          ],
          answer: {
            value: 'IA-32 采用小端方式。（1 分）因为指令中偏移量的 LSB 在小地址上。（1 分）',
            status: '随卷参考答案',
            origin: '2017级试题答案.pdf 第 3 页「答：」（原卷分值 1 分 + 1 分）',
          },
          commonErrors: [
            '只答「小端」，不给理由（LSB 在小地址）。',
            '把机器码里的 5c 当成最高有效字节，误判成大端。',
            '把「指令码本身」与「指令中的立即数 / 偏移量」的字节序混为一谈。',
          ],
          points: [
            { unitId: 'u-2-5-2', role: 'primary' },
            { unitId: 'u-3-2-4', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2017ji-Q5-3',
          originalNumber: '题内第 3 问（原卷未编号）',
          score: 1,
          prompt: '该指令中偏移量的真值为多少？',
          dependsOn: 'pp-2017ji-Q5-2（小端方式）',
          analysis: [
            {
              title: '拼出 32 位机器数',
              method: '按小端把指令末尾 4 字节拼成一个 32 位数。',
              substitution: '5c ff ff ff → 0xffffff5c。',
              result: '机器数为 0xffffff5c，最高位为 1，是负数。',
              basis: '小端：低地址字节是低有效字节。',
            },
            {
              title: '换算成真值',
              method: '最高位为 1 的补码数，其真值为负，绝对值由按位取反加 1 得到。',
              substitution: '0xffffff5c 的真值 = -(0x100000000 - 0xffffff5c) = -0xa4 = -164。',
              result: '偏移量真值为 -1010 0100B = -164。',
              basis: '0xa4 = 1010 0100B。',
            },
          ],
          answer: {
            value: '偏移量的真值为-1010 0100B=-164。（1 分）',
            status: '随卷参考答案',
            origin: '2017级试题答案.pdf 第 3 页「答：」（原卷分值 1 分）',
          },
          verification: '独立核查：0x80485ed + (-164) = 0x80485ed - 0xa4 = 0x8048549，正是反汇编给出的转移目标地址。',
          commonErrors: [
            '把 0xffffff5c 当无符号数答成 4294967132。',
            '取反加一时算错符号位，写成 -92 或 -1640。',
            '把二进制写成 -1010 0100B 之外的形式而没给出十进制值。',
          ],
          points: [
            { unitId: 'u-2-2-1', role: 'primary' },
            { unitId: 'u-2-1-2', role: 'secondary' },
          ],
        },
      ],
      summary:
        '看见「条件转移指令 + 机器码 + 目标地址」，就先确认 PC 取下条指令地址，再把目标与 PC 的差写成 32 位补码，与指令末尾 4 字节按小端读出的值比对；由此同时得到寻址方式、字节序和偏移量真值。最容易错在 PC 取成当前指令地址、以及把补码当无符号数。',
      pitfalls: [
        '相对寻址的 PC 是下条指令地址，不是当前指令地址。',
        '偏移量是带符号的 32 位补码，要先判符号再取真值。',
        '判断大小端要看偏移量（立即数字段）的字节排列，不是看操作码。',
      ],
      unitLinks: ['u-3-2-3', 'u-3-3-4', 'u-2-5-2', 'u-3-2-4', 'u-2-2-1', 'u-2-1-2'],
      source: {
        tag: 'exam',
        note: '2017级试题答案.pdf 第 3 页，题干与红色「答：」逐字转写（含卷面十六进制串中间的分组空格），并已对照本地渲染页图复核。',
        verified: true,
      },
    },
    /* ---------------------------------------------------------------- */
    {
      questionId: 'pp-2017ji-Q6',
      originalNumber: '六',
      kind: 'short',
      score: 6,
      pdfPage: 3,
      shared: `sort.c 中声明「int i, swapped; INDEX temp;」，其中 INDEX 为「struct index { unsigned char key; RECORD *pdata; }」。${BUILD}${NOTE_LINES} 下方代码框摘出与栈帧有关的第 1~5、16、19 行。`,
      stem:
        '根据反汇编结果画出 sort 函数（过程）的栈帧，要求分别用 EBP 和 ESP 标示出 sort 函数的栈帧底部和顶部，并标出 i、swapped 和 temp 中各个成员变量的位置。（6 分）',
      code: { lang: 'asm', lines: DISASM_FRAME },
      subQuestions: [
        {
          subId: 'pp-2017ji-Q6-1',
          originalNumber: '题内第 1 问（原卷未编号）',
          score: 6,
          prompt:
            '根据反汇编结果画出 sort 函数（过程）的栈帧，要求分别用 EBP 和 ESP 标示出 sort 函数的栈帧底部和顶部，并标出 i、swapped 和 temp 中各个成员变量的位置。',
          analysis: [
            {
              title: '读序言确定栈帧大小',
              method: '第 1 行 push %ebp 保存调用者的 EBP；第 2 行 mov %esp,%ebp 让 EBP 指向保存的旧 EBP；第 3 行 sub 立即数 0x10,%esp 一次分配 16 字节局部空间。',
              result: '栈帧自 EBP 向下共 16 字节，ESP 指向帧顶（低地址端）。',
              basis: 'IA-32 过程调用约定：先压旧 EBP，再把 ESP 赋给 EBP，再减 ESP 留局部变量。',
            },
            {
              title: '把偏移与变量对上号',
              method: '按「哪个偏移被反复读写、写入宽度是多少」逐个定位。',
              substitution:
                '-0x4(%ebp)：第 5 行置 0、第 39 行加 1、第 42 行参与比较 → i；-0x8(%ebp)：第 4 行置 0、第 44 行判断是否为 0 → swapped；-0x10(%ebp)：第 16 行用 mov %al 写入 1 字节 → temp.key；-0xc(%ebp)：第 19 行用 mov %eax 写入 4 字节 → temp.pdata。',
              result: 'i 在 EBP-4，swapped 在 EBP-8，temp.pdata 在 EBP-12，temp.key 在 EBP-16。',
              basis: 'temp 是 INDEX：key 在偏移 0、pdata 在偏移 4；若 temp 首地址是 EBP-16，则 key 在 EBP-16、pdata 在 EBP-12，正好吻合。',
            },
            {
              title: '画图并标注',
              method: '自高地址向低地址依次画 5 行：保存的旧 EBP、i、swapped、temp.pdata、temp.key 所在行；最低一行按 4 个字节格画，列标自左向右为 3、2、1、0。',
              result: 'EBP 箭头指向第 1 行与第 2 行之间的分界线，ESP 箭头指向框底，右侧大括号标注「sort 的栈帧」，左侧在第 2、3、4 行下沿分别标注 -4、-8、-12。',
              basis: '列标 3、2、1、0 表示该行内 4 个字节自左向右由高地址到低地址，temp.key（偏移 0）落在最右格。',
            },
          ],
          answer: {
            value:
              '答：（6 分）——卷面参考答案只有一张栈帧图，无文字说明。图中自上而下 5 行：第 1 行「EBP 在 P 中的旧值」；第 2 行「i」；第 3 行「swapped」；第 4 行「temp.pdata」；第 5 行被 3 条竖线分成 4 个字节格，最右一格写「temp.key」（另 3 格空白）。左侧红色「EBP」标注的黑色箭头指向第 1 行与第 2 行之间的分界线，左侧红色「ESP」标注的黑色箭头指向第 5 行下边界（框底）；左侧黑色偏移标注 -4、-8、-12 分别标在第 2、3、4 行的下沿（即第 2/3、3/4、4/5 行的分界线）；表格上方印有红色列标 3、2、1、0，自左向右与第 5 行的 4 个字节格对齐；右侧黑色大括号旁标注红色的「sort 的栈帧」。',
            status: '随卷参考答案',
            origin: '2017级试题答案.pdf 第 3 页「答：（6 分）」及其上方的红色标注栈帧图',
          },
          verification:
            '独立核查：temp 首地址 EBP-16 时，temp.key 在 EBP-16（对应第 16 行 -0x10(%ebp)），temp.pdata 在 EBP-12（对应第 19 行 -0xc(%ebp)），与图中 -12 一行写 temp.pdata、最低行写 temp.key 一致。',
          scoring: '建议按「旧 EBP 一行、i / swapped / temp.pdata / temp.key 四个位置、EBP 与 ESP 两个箭头」分项给分。',
          commonErrors: [
            '把 i 与 swapped 的偏移写反（i 是 -4，swapped 是 -8）。',
            '把 temp.key 画在 temp.pdata 之上，忽略结构体内 key 在偏移 0。',
            '忘了画保存的旧 EBP 那一行，或把 EBP 箭头画到框顶之外。',
            '把 temp.key 填在第 5 行的最左格（列标 3），它应在最右格（列标 0）。',
          ],
          points: [
            { unitId: 'u-4-1-1', role: 'primary' },
            { unitId: 'u-4-1-5', role: 'primary' },
            { unitId: 'u-4-3-2', role: 'secondary' },
          ],
        },
      ],
      summary:
        '看见「画过程栈帧」，就先读序言三行（push %ebp、mov %esp,%ebp、sub 立即数,%esp）定出帧底与帧顶，再按偏移被写入的宽度与位置给变量对号，最后把 temp 按结构体成员偏移拆开。最容易错在 i / swapped 互换，以及把 temp.key 画到 temp.pdata 上面。',
      pitfalls: [
        '帧底是 EBP、帧顶是 ESP，方向不要标反。',
        '偏移 -4、-8、-12 分别对应 i、swapped、temp.pdata。',
        'temp.key 在最低地址字节（列标 0），不是最高地址字节。',
      ],
      unitLinks: ['u-4-1-1', 'u-4-1-5', 'u-4-3-2'],
      source: {
        tag: 'exam',
        note: '2017级试题答案.pdf 第 3 页，题干与「答：（6 分）」逐字转写；栈帧图中各标注的几何位置与颜色按本地渲染页图核对（框内文字、表格边框、EBP / ESP 两个箭头、偏移标注 -4 / -8 / -12 与右侧大括号为黑色；「EBP」「ESP」两个文字标注、列标 3 / 2 / 1 / 0 与「sort 的栈帧」为红色）。',
        verified: true,
      },
    },
    /* ---------------------------------------------------------------- */
    {
      questionId: 'pp-2017ji-Q7',
      originalNumber: '七',
      kind: 'short',
      score: 10,
      pdfPage: 3,
      shared: `main.c 中的相关声明：「extern void sort();」「INDEX rec_idx[256];」「const int rec_num = 256;」「void main(int argc, char *argv[])」；sort.c 中的相关声明：「extern INDEX rec_idx[];」「extern const int rec_num;」「void sort() {…}」。${BUILD} 反汇编中第 8、11、15 行用绝对地址 0x804a060 访问 rec_idx，第 40 行用绝对地址 0x8048680 访问 rec_num。`,
      stem:
        '数组 rec_idx 和常量 rec_num 的起始虚拟地址分别是多少？数组名 rec_idx 和常量名 rec_num 分别在 main.o 中的哪个节（section）中定义？可执行文件 bubsort 只读代码段的起始地址是多少？可读可写数据段的起始地址可能是多少？main.c 和 sort.c 中各定义了哪几个符号？这些符号分别属于 bubsort 的哪个段？（10 分）',
      subQuestions: [
        {
          subId: 'pp-2017ji-Q7-1',
          originalNumber: '题内第 1 问（原卷未编号）',
          score: 2,
          prompt: '数组 rec_idx 和常量 rec_num 的起始虚拟地址分别是多少？',
          analysis: [
            {
              title: '从反汇编读绝对地址',
              method: '全局符号在 IA-32 下用绝对地址直接访问，指令操作数里的地址就是符号的地址。',
              substitution: '第 8、11、15 行访问 0x804a060（rec_idx）；第 40 行访问 0x8048680（rec_num）。',
              result: 'rec_idx 首地址 = 0x804a060；rec_num 地址 = 0x8048680。',
              basis: 'rec_idx 是数组，用首地址 + 下标 × 8 访问；rec_num 是标量，直接取该地址的内容。',
            },
          ],
          answer: {
            value: 'rec_idx 的首地址是 0x804a060；rec_num 的地址是 0x8048680。（2 分）',
            status: '随卷参考答案',
            origin: '2017级试题答案.pdf 第 3 页「答：」（原卷分值 2 分）',
          },
          commonErrors: [
            '把 0x804a064（rec_idx[0].pdata）当成 rec_idx 的首地址。',
            '把两个地址对调。',
            '把 0x8048530（sort 的首地址）当成 rec_num 的地址。',
          ],
          points: [
            { unitId: 'u-5-2-4', role: 'primary' },
            { unitId: 'u-5-3-1', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2017ji-Q7-2',
          originalNumber: '题内第 2 问（原卷未编号）',
          score: 2,
          prompt: '数组名 rec_idx 和常量名 rec_num 分别在 main.o 中的哪个节（section）中定义？',
          analysis: [
            {
              title: '按初值与读写属性分节',
              method: '按本卷写 .bss 和 .rodata。若用 -fcommon 编译，rec_idx 在 main.o 中可能记为 COMMON，链接后通常分配到 .bss。',
              substitution: 'rec_idx 声明为「INDEX rec_idx[256];」，没有初值；rec_num 声明为「const int rec_num = 256;」，有初值且只读。',
              result: 'rec_idx 在 main.o 的 .bss 节；rec_num 在 main.o 的 .rodata 节。',
              basis: '.bss 不占文件空间、运行时清零；.rodata 存只读常量。',
            },
          ],
          answer: {
            value: 'rec_idx 在 main.o 中.bss 节定义；rec_num 在 main.o 中.rodata 节定义。（2 分）',
            status: '随卷参考答案',
            origin: '2017级试题答案.pdf 第 3 页「答：」（原卷分值 2 分）',
          },
          commonErrors: [
            '把 rec_idx 说成 .data（它没有初值）。',
            '把 rec_num 说成 .data 或 .text。',
            '只答节名，不区分哪个符号在哪个节。',
          ],
          points: [
            { unitId: 'u-5-2-2', role: 'primary' },
            { unitId: 'u-5-2-1', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2017ji-Q7-3',
          originalNumber: '题内第 3 问（原卷未编号）',
          score: 2,
          prompt: '可执行文件 bubsort 只读代码段的起始地址是多少？可读可写数据段的起始地址可能是多少？',
          analysis: [
            {
              title: '按本卷布局判断段起点',
              method: '段起始地址必须不晚于段内最低的符号地址，且通常按页对齐。',
              substitution: 'sort 位于 0x8048530，本卷把它所在的 0x8048000 页作为只读段首页。rec_idx 在 0x804a060，中间的 0x8049000 页是否属于可写段尚不确定。',
              result: '只读代码段起始 0x8048000；可读可写数据段起始可能是 0x8049000 或 0x804a000。',
              basis: '清低 12 位只能得到页首。实际装载段的起点需要查 ELF 程序头中相应 LOAD 项的 p_vaddr。',
            },
          ],
          answer: {
            value: '只读代码段的起始地址是 0x8048000；可读可写数据段的起始地址可能是 0x8049000 或 0x804a000。（2 分）',
            status: '随卷参考答案',
            origin: '2017级试题答案.pdf 第 3 页「答：」（原卷分值 2 分）',
          },
          commonErrors: [
            '把只读代码段起始地址写成 0x8048530（那是 sort 的入口，不是段起点）。',
            '把数据段起始地址写成 0x804a060（那是 rec_idx 的地址）。',
            '漏写「可能」两种取值，只给一个。',
          ],
          points: [
            { unitId: 'u-5-2-4', role: 'primary' },
            { unitId: 'u-5-2-3', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2017ji-Q7-4',
          originalNumber: '题内第 4 问（原卷未编号）',
          score: 2,
          prompt: 'main.c 和 sort.c 中各定义了哪几个符号？',
          analysis: [
            {
              title: '区分「定义」与「引用」',
              method: '带存储分配的声明是定义，extern 声明只是引用。',
              substitution: 'main.c 中「INDEX rec_idx[256];」「const int rec_num = 256;」和函数 main 都是定义；sort.c 中的两行 extern 只是引用，只有函数 sort 是定义。',
              result: 'main.c 定义 rec_idx、rec_num、main；sort.c 定义 sort。',
              basis: 'extern 声明不分配存储，链接时由其他模块提供定义。',
            },
          ],
          answer: {
            value: 'main.c 中定义了符号 rec_idx、rec_num 和 main；sort.c 定义了符号 sort。（2 分）',
            status: '随卷参考答案',
            origin: '2017级试题答案.pdf 第 3 页「答：」（原卷分值 2 分）',
          },
          commonErrors: [
            '把 sort.c 中的 extern 声明也算成它定义的符号。',
            '漏掉 main 这个函数符号。',
            '把 main.c 与 sort.c 的符号列表对调。',
          ],
          points: [
            { unitId: 'u-5-3-1', role: 'primary' },
            { unitId: 'u-5-2-2', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2017ji-Q7-5',
          originalNumber: '题内第 5 问（原卷未编号）',
          score: 2,
          prompt: '这些符号分别属于 bubsort 的哪个段？',
          dependsOn: 'pp-2017ji-Q7-2（.bss / .rodata）',
          analysis: [
            {
              title: '按节的读写属性归段',
              method: '.text 与 .rodata 合并成只读代码段；.data 与 .bss 合并成可读可写数据段。',
              substitution: 'main、sort 是函数（在 .text），rec_num 在 .rodata，三者都只读；rec_idx 在 .bss，可读可写。',
              result: 'rec_num、main、sort 属于只读代码段；rec_idx 属于可读可写数据段。',
              basis: '可执行文件加载后，.text + .rodata 映射为只读段，.data + .bss 映射为可读写数据段。',
            },
          ],
          answer: {
            value: 'rec_num、main 和 sort 属于只读代码段；rec_idx 属于可读可写数据段。（2 分）',
            status: '随卷参考答案',
            origin: '2017级试题答案.pdf 第 3 页「答：」（原卷分值 2 分）',
          },
          commonErrors: [
            '把 rec_num 归到可读可写数据段，忽略它是 const。',
            '把 rec_idx 归到只读代码段。',
            '只答「代码段 / 数据段」，不逐个符号说明。',
          ],
          points: [
            { unitId: 'u-5-2-4', role: 'primary' },
            { unitId: 'u-5-3-1', role: 'secondary' },
          ],
        },
      ],
      summary:
        '看见「符号地址 / 所在节 / 属于哪个段」，就从反汇编里的绝对地址入手：地址给出符号位置，节由「有无初值、是否只读」决定，段由节的读写属性合并而来。最容易错在把无初值的 rec_idx 说成 .data，以及把 const 的 rec_num 归到可读写数据段。',
      pitfalls: [
        'rec_idx 无初值 → .bss；rec_num 有初值且 const → .rodata。',
        'extern 声明不是定义。',
        '只读代码段 = .text + .rodata，可读可写数据段 = .data + .bss。',
      ],
      unitLinks: ['u-5-2-4', 'u-5-3-1', 'u-5-2-2', 'u-5-2-1', 'u-5-2-3'],
      source: {
        tag: 'exam',
        note: '2017级试题答案.pdf 第 3 页，题干与红色「答：」逐字转写，并已对照本地渲染页图复核。',
        verified: true,
      },
    },
    /* ---------------------------------------------------------------- */
    {
      questionId: 'pp-2017ji-Q8',
      originalNumber: '八',
      kind: 'short',
      score: 10,
      pdfPage: 3,
      shared: `题干 main.c 的做法是：rec_idx 定义为全局数组「INDEX rec_idx[256];」，sort.c 用「extern INDEX rec_idx[];」直接引用，main 中直接调用「sort();」。${BUILD}${NOTE_LINES} 804854c 处的原指令为第 8 行 movzbl 0x804a060(,%eax,8),%edx。`,
      stem:
        '若数组 rec_idx 定义为 main 函数内部的局部变量，则应如何调用 sort 函数（写出 sort 函数原型声明即可）？与题干中 main.c 的做法相比，程序包含的指令条数会增加还是减少？为什么？在被调用过程 sort 中，如何获得数组 rec_idx 的首地址，相应地，804854c 处的指令如何变化（写出两条汇编指令即可）？在 rec_idx 被定义为非静态局部数组（即 INDEX rec_idx[256];）和静态局部数组（即 static INDEX rec_idx[256];）的情况下，rec_idx 分别存放在进程虚存空间中的何处？（10 分）',
      subQuestions: [
        {
          subId: 'pp-2017ji-Q8-1',
          originalNumber: '题内第 1 问（原卷未编号）',
          score: 2,
          prompt: '若数组 rec_idx 定义为 main 函数内部的局部变量，则应如何调用 sort 函数（写出 sort 函数原型声明即可）？',
          analysis: [
            {
              title: '局部数组只能靠参数传地址',
              method: '局部数组在 main 的栈帧里，sort 不能再用 extern 引用，必须由调用者把首地址作为实参传入。',
              substitution: '形参写成指针或数组形式：void sort(INDEX *rec_idx); 或 void sort(INDEX rec_idx[]);',
              result: 'sort 的原型必须带数组首地址参数；若 rec_num 也改成局部变量，还需一并传入。',
              basis: 'C 语言中数组作实参时传的是首地址，形参写成指针或数组等价。',
            },
          ],
          answer: {
            value:
              'void sort(INDEX *rec_idx);（或 void sort(INDEX rec_idx[])、void sort(INDEX *);）或 void sort(INDEX *rec_idx, int rec_num);（或 void sort(INDEX rec_idx[], int rec_num)、void sort(INDEX *, int);）（2 分）',
            status: '随卷参考答案',
            origin: '2017级试题答案.pdf 第 3 页「答：」（原卷分值 2 分）',
          },
          commonErrors: [
            '仍写 extern 声明，忘了局部数组无法被外部直接引用。',
            '把数组按值传递，写成 void sort(INDEX rec_idx[256]); 之类的值拷贝形式。',
            '漏掉「rec_num 也可能需要作为参数传入」这一备选写法。',
          ],
          points: [
            { unitId: 'u-4-1-3', role: 'primary' },
            { unitId: 'u-4-1-1', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2017ji-Q8-2',
          originalNumber: '题内第 2 问（原卷未编号）',
          score: 2,
          prompt: '与题干中 main.c 的做法相比，程序包含的指令条数会增加还是减少？为什么？',
          analysis: [
            {
              title: '比较两种做法的额外开销',
              method: '原来的全局数组做法里，sort 直接用绝对地址访问 rec_idx，不需要任何传参指令。',
              substitution: '改成局部数组后，main 要用指令把首地址（以及可能的 rec_num）压栈或送寄存器，sort 端也要用指令把参数取出来。',
              result: '程序包含的指令条数会增加。',
              basis: '参数传递本身需要指令，这是全局变量做法没有的开销。',
            },
          ],
          answer: {
            value: '程序包含的指令条数会增加。（1 分）因为 sort 函数的参数需要用指令来传递，而原来的做法无需用指令传递参数。（1 分）',
            status: '随卷参考答案',
            origin: '2017级试题答案.pdf 第 3 页「答：」（原卷分值 1 分 + 1 分）',
          },
          commonErrors: [
            '答「减少」，误以为局部变量访问更快。',
            '只答增减，不给理由。',
            '把「指令条数」与「执行时间」混为一谈。',
          ],
          points: [
            { unitId: 'u-4-1-1', role: 'primary' },
            { unitId: 'u-4-1-3', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2017ji-Q8-3',
          originalNumber: '题内第 3 问（原卷未编号）',
          score: 4,
          prompt: '在被调用过程 sort 中，如何获得数组 rec_idx 的首地址，相应地，804854c 处的指令如何变化（写出两条汇编指令即可）？',
          analysis: [
            {
              title: '按调用约定找第一个实参',
              method: 'IA-32 过程调用约定下，EBP 指向保存的旧 EBP，第一个实参在 8(%ebp)（EBP+4 是返回地址）。',
              substitution: '用 movl 0x8(%ebp), %ecx 把首地址取到 ECX。',
              result: 'ECX 中得到 rec_idx 的首地址。',
              basis: '栈帧布局：EBP 处是旧 EBP，EBP+4 是返回地址，EBP+8 起是实参。',
            },
            {
              title: '把绝对地址改成寄存器基址',
              method: '原来 0x804a060(,%eax,8) 的位移量就是数组首地址，现在首地址在 ECX 中，改成以 ECX 为基址。',
              substitution: 'movzbl 0x804a060(,%eax,8),%edx → movzbl (%ecx,%eax,8),%edx。',
              result: '804854c 处指令变为 movzbl (%ecx,%eax,8),%edx。',
              basis: '基址 + 变址 × 比例的形式与原指令等价，只是首地址来源从常数变成寄存器。',
            },
          ],
          answer: {
            value:
              '可用以下指令“movl 0x8(%ebp), %ecx”获得数组 rec_idx 的首地址，存 ECX 中。（2 分）804854c 处的指令应变成以下指令“movzbl (%ecx,%eax,8),%edx”。（2 分）',
            status: '随卷参考答案',
            origin: '2017级试题答案.pdf 第 3 页「答：」（原卷分值 2 分 + 2 分）',
          },
          commonErrors: [
            '把第一个实参的偏移写成 4(%ebp)（那是返回地址）。',
            '把 movzbl 改成 mov，忽略 key 是 1 字节成员。',
            '忘了把绝对地址 0x804a060 去掉，变成 0x804a060(%ecx,%eax,8)。',
          ],
          points: [
            { unitId: 'u-4-1-1', role: 'primary' },
            { unitId: 'u-3-2-3', role: 'primary' },
            { unitId: 'u-4-1-3', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2017ji-Q8-4',
          originalNumber: '题内第 4 问（原卷未编号）',
          score: 2,
          prompt:
            '在 rec_idx 被定义为非静态局部数组（即 INDEX rec_idx[256];）和静态局部数组（即 static INDEX rec_idx[256];）的情况下，rec_idx 分别存放在进程虚存空间中的何处？',
          analysis: [
            {
              title: '非静态局部数组',
              method: '非静态局部变量在过程被调用时分配在栈上，随栈帧生灭。',
              result: 'rec_idx 存放在栈区，在 main 过程的栈帧中。',
              basis: '局部变量的生存期与过程调用一致，存储在栈帧里。',
            },
            {
              title: '静态局部数组',
              method: 'static 局部变量虽然作用域在函数内，但生存期是整个程序运行期，编译时分配在静态存储区。',
              result: 'rec_idx 存放在可读可写数据段。',
              basis: '静态局部变量与全局变量一样放在 .data / .bss，只在名字作用域上受限。',
            },
          ],
          answer: {
            value: '非静态局部数组时，rec_idx 存放在栈区，在 main 过程的栈帧中；静态局部数组时，rec_idx 存放在可读可写数据段。（2 分）',
            status: '随卷参考答案',
            origin: '2017级试题答案.pdf 第 4 页首行（承接第 3 页第八题「答：」的续行；原卷分值 2 分）',
          },
          commonErrors: [
            '把静态局部数组也说成在栈上。',
            '把非静态局部数组说成在可读可写数据段。',
            '只答一个情形，漏掉另一种。',
          ],
          points: [
            { unitId: 'u-4-1-5', role: 'primary' },
            { unitId: 'u-4-1-2', role: 'primary' },
            { unitId: 'u-7-1-2', role: 'secondary' },
          ],
        },
      ],
      summary:
        '看见「把全局数组改成局部数组后 sort 怎么写」，就按「实参怎么传 → 被调用者怎么取 → 指令怎么变 → 变量放在哪」四步走：首地址作实参传入，被调用者从 8(%ebp) 取，原来的绝对地址寻址改成以寄存器为基址，存储位置由是否 static 决定。最容易错在把第一个实参写成 4(%ebp)，以及把静态局部数组说成在栈上。',
      pitfalls: [
        'EBP+4 是返回地址，第一个实参在 EBP+8。',
        '改写指令时要去掉绝对地址 0x804a060，并保留 movzbl。',
        'static 局部变量的存储位置与全局变量相同，在可读可写数据段。',
      ],
      unitLinks: ['u-4-1-3', 'u-4-1-1', 'u-3-2-3', 'u-4-1-5', 'u-4-1-2', 'u-7-1-2'],
      source: {
        tag: 'exam',
        note: '2017级试题答案.pdf 第 3 页（该题答案末段接第 4 页首行），题干与红色「答：」逐字转写，并已对照本地渲染页图复核。',
        verified: true,
      },
    },
    /* ---------------------------------------------------------------- */
    {
      questionId: 'pp-2017ji-Q9',
      originalNumber: '九',
      kind: 'calc',
      score: 17,
      pdfPage: 4,
      shared: `${BUILD}${NOTE_LINES} 下方代码框摘出第 40~43 行，第 40 行即 80485dc: a1 80 86 04 08  mov 0x8048680,%eax。${ENV} 数据 Cache 与代码 Cache 参数相同：数据区 8KB、2 路组相联、LRU、直写、主存块 64B。`,
      stem:
        '执行第 40 行指令时，源操作数所在主存块映射到数据 Cache 哪一组？rec_idx 数组共占多少字节？rec_idx 所在主存块被映射到数据 Cache 的哪些组中？第 40 行指令源操作数所在主存块会不会被 rec_idx 所在主存块替换出来？假定 rec_idx 数组各元素已经按升序排好序，且从 main 跳转到 sort 第一条指令后 R[esp]=0xbffa003c，则 sort 栈帧所在的虚拟地址范围是什么？执行 sort 函数过程中，对 sort 的局部变量的访问是否发生 Cache 缺失？为什么？执行 sort 函数过程中，rec_idx 数组的 Cache 访问命中率为多少？（17 分）',
      code: { lang: 'asm', lines: DISASM_40_43 },
      subQuestions: [
        {
          subId: 'pp-2017ji-Q9-1',
          originalNumber: '题内第 1 问（原卷未编号）',
          score: 2,
          prompt: '执行第 40 行指令时，源操作数所在主存块映射到数据 Cache 哪一组？',
          analysis: [
            {
              title: '取出源操作数地址',
              method: '第 40 行的源操作数是直接寻址 0x8048680，即 rec_num 所在地址。',
              result: '主存地址 = 0x8048680。',
              basis: '数据 Cache 的组号由主存地址的组索引位决定。',
            },
            {
              title: '按位取组号',
              method: '32 位地址中低 6 位是块内地址，紧接其上的 6 位是组号（数据 Cache 同样 128 行、64 组）。',
              substitution: '0x8048680 的低 12 位 = 0x680 = 0110 10 00 0000B；去掉低 6 位块内地址后剩下 011010B = 26。',
              result: '映射到数据 Cache 第 26 组。',
              basis: '组号 = 主存块地址对组数 64 取模，等价于取地址的第 6~11 位。',
            },
          ],
          answer: {
            value: '第 40 行指令的源操作数地址为 0x8048680，后 12 位地址为 0110 10 00 0000，因而映射到 Cache 第 26 组。（2 分）',
            status: '随卷参考答案',
            origin: '2017级试题答案.pdf 第 4 页「答：」（原卷分值 2 分）',
          },
          verification: '独立核查：0x680 >> 6 = 0x1A = 26；0x8048680 mod 64 = 0（块内偏移为 0）。',
          commonErrors: [
            '直接用低 12 位 0x680 当组号。',
            '按 4KB 页大小去切地址，忘了 Cache 的块是 64B。',
            '把组号位数写成 7 位（按 128 行算）。',
          ],
          points: [
            { unitId: 'u-6-4-2', role: 'primary' },
            { unitId: 'u-2-1-2', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2017ji-Q9-2',
          originalNumber: '题内第 2 问（原卷未编号）',
          score: 1,
          prompt: 'rec_idx 数组共占多少字节？',
          analysis: [
            {
              title: '元素个数 × 元素长度',
              method: '数组占用的字节数 = 元素个数 × sizeof(元素类型)。',
              substitution: '256 × 8 = 2048（sizeof(INDEX)=8 来自第 4 大题）。',
              result: 'rec_idx 共占 2048 字节。',
              basis: '反汇编中比例因子 8 即 sizeof(INDEX)。',
            },
          ],
          answer: {
            value: 'rec_idx 数组共有 256×8=2048 字节。（1 分）',
            status: '随卷参考答案',
            origin: '2017级试题答案.pdf 第 4 页「答：」（原卷分值 1 分）',
          },
          commonErrors: [
            '把元素长度写成 5（1+4），忘了对齐填充。',
            '把 256 当字节数。',
            '算成 256×4 = 1024（只算了指针成员）。',
          ],
          points: [
            { unitId: 'u-4-3-1', role: 'primary' },
            { unitId: 'u-4-3-2', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2017ji-Q9-3',
          originalNumber: '题内第 3 问（原卷未编号）',
          score: 2,
          prompt: 'rec_idx 所在主存块被映射到数据 Cache 的哪些组中？',
          dependsOn: 'pp-2017ji-Q9-2（2048 字节）',
          analysis: [
            {
              title: '看数组首地址是否块对齐',
              method: '若首地址的低 6 位（块内地址）不是 0，数组就会多跨一个主存块。',
              substitution: 'rec_idx 起始地址 0x804a060 的低 12 位 = 0x060 = 0000 01 10 0000B，低 6 位为 100000B，不为 0。',
              result: '数组从某个主存块的中间开始，占用的主存块数为 2048B/64B + 1。',
              basis: '首块只剩 64 - 32 = 32 字节可用，其余 2016 字节要再占 31.5 块。',
            },
            {
              title: '算出块数与组号',
              method: '块数 = 2048/64 + 1 = 33；首块组号由地址第 6~11 位决定。',
              substitution: '2048B/64B + 1 = 32 + 1 = 33 块；首块组号 = 0x060 >> 6 = 1。',
              result: '映射到 33 个不同的 Cache 组，组号为 1~33。',
              basis: '相邻主存块映射到相邻组，组号逐块加 1。',
            },
          ],
          answer: {
            value:
              'rec_idx 起始地址为 0x804a060，后 12 位地址为 0000 01 10 0000，因为后 6 位地址不是 0，所以 rec_idx 数组共映射到 2048B/64B+1=32+1=33 个不同的 Cache 组中，组号为 1~33。（2 分）',
            status: '随卷参考答案',
            origin: '2017级试题答案.pdf 第 4 页「答：」（原卷分值 2 分）',
          },
          verification: '独立核查：0x804a060 & 0x3F = 0x20 = 32，首块只剩 32 字节；2048 - 32 = 2016 = 31.5 块，共 1 + 32 = 33 块；组号 1 ~ 1+32 = 33。',
          commonErrors: [
            '直接算 2048/64 = 32 块，忘了数组不从块边界开始。',
            '把组号写成 0~32。',
            '把首地址的低 6 位误判为 0。',
          ],
          points: [
            { unitId: 'u-6-4-2', role: 'primary' },
            { unitId: 'u-6-4-1', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2017ji-Q9-4',
          originalNumber: '题内第 4 问（原卷未编号）',
          score: 2,
          prompt: '第 40 行指令源操作数所在主存块会不会被 rec_idx 所在主存块替换出来？',
          dependsOn: 'pp-2017ji-Q9-1、pp-2017ji-Q9-3（第 26 组在 1~33 之内）',
          analysis: [
            {
              title: '确认组冲突',
              method: '第 40 行源操作数所在块映射到第 26 组，而 rec_idx 占用的组是 1~33。',
              result: '第 26 组确实在 rec_idx 的映射范围内，存在争用同一组的可能。',
              basis: '第 9-1 与第 9-3 小问的组号结果。',
            },
            {
              title: '看路数是否够用',
              method: 'Cache 为 2 路组相联，每组能同时容纳 2 个主存块。',
              substitution: 'rec_idx 循环只会占用第 26 组中的一路，另一路可以放 0x8048680 所在的主存块。',
              result: '不会被替换出来。',
              basis: '2 路组相联下，同组两块可以共存，只有第三块进入才会触发替换。',
            },
          ],
          answer: {
            value: '虽然第 40 行指令的源操作所在主存块映射到在 1~33 之间的第 26 组，但是，因为 Cache 为 2-路组相联，所以，并不会被替换。（2 分）',
            status: '随卷参考答案',
            origin: '2017级试题答案.pdf 第 4 页「答：」（原卷分值 2 分）',
          },
          commonErrors: [
            '看到组号落在 1~33 之内就答「会被替换」，忘了每组有 2 路。',
            '把 LRU 说成一定会把较早的块换出。',
            '没说明「rec_idx 只占一路」。',
          ],
          points: [
            { unitId: 'u-6-4-3', role: 'primary' },
            { unitId: 'u-6-4-2', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2017ji-Q9-5',
          originalNumber: '题内第 5 问（原卷未编号）',
          score: 2,
          prompt:
            '假定 rec_idx 数组各元素已经按升序排好序，且从 main 跳转到 sort 第一条指令后 R[esp]=0xbffa003c，则 sort 栈帧所在的虚拟地址范围是什么？',
          analysis: [
            {
              title: '按序言逐行推 ESP / EBP',
              method: '进入 sort 第一条指令时 ESP 指向 call 压入的返回地址；第 1 行 push %ebp 再压 4 字节，第 2 行把 ESP 赋给 EBP，第 3 行把 ESP 再减 0x10。',
              substitution: 'R[esp] = 0xbffa003c → push %ebp 后 0xbffa0038 → R[ebp] = 0xbffa0038 → sub 0x10 后 R[esp] = 0xbffa0028。',
              result: '栈帧底部 R[ebp] = 0xbffa0038，顶部 R[esp] = 0xbffa0028。',
              basis: '栈向低地址增长：压栈与减 ESP 都使地址变小。',
            },
          ],
          answer: {
            value: 'sort 栈帧范围为底部 R[ebp]=0xbffa003c-4=0xbffa0038，顶部 R[esp]=0xbffa0038-0x10=0xbffa0028。（2 分）',
            status: '随卷参考答案',
            origin: '2017级试题答案.pdf 第 4 页「答：」（原卷分值 2 分）',
          },
          verification: '独立核查：0xbffa003c - 4 = 0xbffa0038；0xbffa0038 - 0x10 = 0xbffa0028；帧长 0x10 字节与第 3 行 sub 的立即数一致。',
          commonErrors: [
            '把 0xbffa003c 当作 EBP，忘了 push %ebp 还要再减 4。',
            '把顶部写成 0xbffa003c - 0x10，漏掉 push 的 4 字节。',
            '把底部与顶部写反（底部地址大、顶部地址小）。',
          ],
          points: [
            { unitId: 'u-4-1-1', role: 'primary' },
            { unitId: 'u-4-1-5', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2017ji-Q9-6',
          originalNumber: '题内第 6 问（原卷未编号）',
          score: 4,
          prompt: '执行 sort 函数过程中，对 sort 的局部变量的访问是否发生 Cache 缺失？为什么？',
          dependsOn: 'pp-2017ji-Q9-5（栈帧范围 0xbffa0028~0xbffa0038）',
          analysis: [
            {
              title: '找已经进 Cache 的那个主存块',
              method: 'main 中的 call 已将返回地址压栈。按随卷答案，0xbffa003c 所在块此时已驻留在数据 Cache 中。',
              substitution: '0xbffa003c 的低 12 位 = 0x03c = 0000 00 11 1100B，组号 = 0x03c >> 6 = 0 → 第 0 组。',
              result: '该主存块在数据 Cache 第 0 组中。',
              basis: '组号取地址第 6~11 位。',
            },
            {
              title: '判断局部变量是否同块',
              method: '把栈帧范围与 0xbffa003c 所在主存块的范围比较。',
              substitution: '0xbffa003c 所在块为 0xbffa0000~0xbffa003f，sort 的 16 B 局部区 0xbffa0028~0xbffa0037 全部落在其中。0xbffa0038 起保存旧 EBP。',
              result: '局部变量访问命中第 0 组，不发生 Cache 缺失。',
              basis: '同一主存块只需装入一次，块内任何地址都命中。',
            },
          ],
          answer: {
            value:
              '对 sort 的局部变量的访问不会发生 Cache 缺失。（1 分）因为在 main 函数中 call 指令需要将返回地址压栈，已经将地址 0xbffa003c（后 12 位地址为 0000 00 11 1100）所在的主存块装入 Cache 第 0 组，sort 所有局部变量都在其栈帧中，而其栈帧与地址 0xbffa003c 同在一个主存块中，因而对 sort 的局部变量进行访问时，对应数据已在 Cache 第 0 组。（3 分）',
            status: '随卷参考答案',
            origin: '2017级试题答案.pdf 第 4 页「答：」（原卷分值 1 分 + 3 分）',
          },
          verification: '独立核查：0xbffa003c & ~0x3F = 0xbffa0000，块范围 0xbffa0000~0xbffa003f，包含 0xbffa0028~0xbffa0038。',
          commonErrors: [
            '只答「不缺失」，不说明 call 压栈已经把该块装入 Cache。',
            '把组号算错（应为第 0 组）。',
            '以为栈帧跨了两个主存块。',
          ],
          points: [
            { unitId: 'u-6-4-1', role: 'primary' },
            { unitId: 'u-4-1-1', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2017ji-Q9-7',
          originalNumber: '题内第 7 问（原卷未编号）',
          score: 4,
          prompt: '执行 sort 函数过程中，rec_idx 数组的 Cache 访问命中率为多少？',
          dependsOn: 'pp-2017ji-Q9-3（rec_idx 占 33 个主存块）',
          analysis: [
            {
              title: '数访问次数',
              method: '数组已升序，if 条件不成立，不执行交换，循环体每轮只读两个 key。',
              substitution: '内层 for 循环 i 从 0 到 rec_num-2，共 255 轮，每轮访问 rec_idx[i].key 与 rec_idx[i+1].key，共 510 次访问。',
              result: '总访问次数 510。',
              basis: 'for(i=0; i<rec_num-1; i++)，rec_num = 256。',
            },
            {
              title: '数缺失次数',
              method: '按卷面解法，进入 sort 时数组块尚未缓存，且没有冲突替换。因此每个数组块只在第一次访问时缺失。',
              substitution: 'rec_idx 共占 33 个主存块 → 33 次缺失。',
              result: '缺失 33 次。',
              basis: '第 9-3 小问的结论。',
            },
            {
              title: '算命中率',
              method: '命中率 = (访问次数 - 缺失次数) / 访问次数。',
              substitution: '(510 - 33) / 510 = 477 / 510 ≈ 93.5%。',
              result: '命中率 93.5%。',
              basis: '477/510 = 0.93529…',
            },
          ],
          answer: {
            value:
              '因为 rec_idx 数组已经排好序，所以，if 语句的条件表达式不成立，因而无需执行交换操作，而只要执行关系表达式的计算。循环次数为 255，每次要访问两个数组中的数据，因此，总访问次数为 510，每个主存块总是第一次缺失，因而共缺失 33 次。综上，rec_idx 数组命中率为(510-33)/510=93.5%。（4 分）',
            status: '随卷参考答案',
            origin: '2017级试题答案.pdf 第 4 页「答：」（原卷分值 4 分）',
          },
          verification: '477/510 = 0.935294…，四舍五入为 93.5%。直写未规定写分配策略，实际命中率还会受 fread 留下的缓存状态影响。',
          commonErrors: [
            '把循环次数写成 256（应为 255）。',
            '把访问次数写成 255（每次比较要读两个 key）。',
            '把缺失次数写成 32，忘了数组不从块边界开始。',
            '忘了「数组已升序」这个前提，把交换操作的访问也算进去。',
          ],
          points: [
            { unitId: 'u-6-4-1', role: 'primary' },
            { unitId: 'u-4-2-2', role: 'secondary' },
          ],
        },
      ],
      summary:
        '看见「地址 + Cache 组号 + 命中率」，先按位切地址（低 6 位块内、其上 6 位组号），再判断数组是否块对齐（不对齐就多占一块），最后用「每块首次访问缺失」数出缺失次数，命中率 =（访问次数 - 缺失次数）/ 访问次数。最容易错在直接用低 12 位当组号、漏掉跨块多出的 1 块、以及把循环次数写成 256。',
      pitfalls: [
        '组号是地址的第 6~11 位，不是低 12 位。',
        'rec_idx 起始地址低 6 位为 32，占 33 个主存块。',
        '2 路组相联下同组两块可以共存，不必然发生替换。',
        '栈帧范围要从 call 压入返回地址之后的 ESP 往下算。',
      ],
      unitLinks: ['u-6-4-2', 'u-2-1-2', 'u-4-3-1', 'u-4-3-2', 'u-6-4-1', 'u-6-4-3', 'u-4-1-1', 'u-4-1-5', 'u-4-2-2'],
      source: {
        tag: 'exam',
        note: '2017级试题答案.pdf 第 4 页，题干与红色「答：」逐字转写（含卷面二进制串中间的分组空格），并已对照本地渲染页图复核。',
        verified: true,
      },
    },
    /* ---------------------------------------------------------------- */
    {
      questionId: 'pp-2017ji-Q10',
      originalNumber: '十',
      kind: 'short',
      score: 10,
      pdfPage: 4,
      shared: `main.c 中的相关语句：「FILE *fp = fopen(argv[1], "rb");」「fread(rec_idx, sizeof(INDEX), rec_num, fp);」「fclose(fp);」「sort();」。${BUILD}${ENV}`,
      stem:
        '在执行 bubsort 程序过程中，是否会陷入内核执行？计算机系统如何实现 fread 函数的功能（要求从调用 fread 库函数开始简要说明，包括对应哪个系统调用、如何从用户态陷入内核态、内核的大致处理过程等。200 字左右）？（10 分）',
      subQuestions: [
        {
          subId: 'pp-2017ji-Q10-1',
          originalNumber: '题内第 1 问（原卷未编号）',
          score: 1,
          prompt: '在执行 bubsort 程序过程中，是否会陷入内核执行？',
          analysis: [
            {
              title: '找需要内核的动作',
              method: '文件读写必须由内核完成，用户程序无法直接访问磁盘。',
              substitution: 'main 中调用了 fopen、fread、fclose，这些库函数最终都要通过系统调用请求内核服务。',
              result: '会陷入内核执行。',
              basis: 'I/O 操作必须经系统调用进入内核态。',
            },
          ],
          answer: {
            value: '在执行 bubsort 程序过程中，会陷入内核执行。（1 分）',
            status: '随卷参考答案',
            origin: '2017级试题答案.pdf 第 4 页「答：」（原卷分值 1 分）',
          },
          commonErrors: [
            '答「不会」，误以为纯计算程序不陷入内核。',
            '只答「会」，不说明是文件 I/O 引起的。',
            '把陷入内核与进程切换混为一谈。',
          ],
          points: [
            { unitId: 'u-8-2-4', role: 'primary' },
            { unitId: 'u-9-2-3', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2017ji-Q10-2',
          originalNumber: '题内第 2 问（原卷未编号）',
          score: 9,
          prompt:
            '计算机系统如何实现 fread 函数的功能（要求从调用 fread 库函数开始简要说明，包括对应哪个系统调用、如何从用户态陷入内核态、内核的大致处理过程等。200 字左右）？',
          analysis: [
            {
              title: '从库函数到系统调用封装函数',
              method: 'fread 是 C 标准库函数，它在用户态完成缓冲管理，真正读盘要调用系统调用封装函数 read()。',
              result: 'fread 最终调用系统调用封装函数 read()。',
              basis: '标准 I/O 库建立在系统级 I/O 函数之上。',
            },
            {
              title: '传参并陷入内核态',
              method: '封装函数由若干 mov 指令和一条 int 0x80 指令以及其他指令序列组成：int 之前的 mov 把 read 的参数送到相应寄存器，执行到 int 指令时从用户态陷入内核态。',
              result: '通过 int 0x80 进入内核，内核按系统调用号跳到 sys_read 服务例程。',
              basis: 'IA-32/Linux 用 int 0x80 作为系统调用入口，系统调用号决定服务例程。',
            },
            {
              title: '内核里的三层处理',
              method: 'sys_read 通过设备无关层和文件系统查找数据。需要读盘时，驱动发起传输，完成后由中断服务程序通知内核。',
              result: 'read 返回实际字节数。fread 读满 2048 B 时，返回 256 个完整元素。',
              basis: 'I/O 子系统分层：设备无关层 → 驱动程序 → 中断服务程序。',
            },
          ],
          answer: {
            value:
              'fread 库函数最终会调用系统调用封装函数 read()，该封装函数由若干 mov 指令和一条 int 0x80 指令以及其他指令序列组成。int 指令前面的若干 mov 指令用于将 read 系统调用的参数送到相应寄存器中，执行到 int 指令时，便从用户态陷入内核态，在内核中，通过系统调用号跳转到 sys_read 服务例程执行，sys_read 服务例程主要有三个部分组成：设备无关软件、设备驱动程序和中断服务程序。最终完成读取磁盘文件的操作。（9 分）',
            status: '随卷参考答案',
            origin: '2017级试题答案.pdf 第 4 页「答：」（原卷分值 9 分）',
          },
          scoring: '建议按「fread → read() 封装函数 → mov 传参 + int 0x80 陷入 → 系统调用号跳 sys_read → 设备无关软件 / 驱动程序 / 中断服务程序」逐段给分。',
          commonErrors: [
            '把 fread 说成直接读写磁盘，漏掉系统调用封装函数 read()。',
            '漏掉 int 0x80 这一陷入方式，或把系统调用号的作用写错。',
            '内核处理只写「读磁盘」，漏掉设备无关软件、设备驱动程序、中断服务程序三层。',
          ],
          points: [
            { unitId: 'u-9-2-4', role: 'primary' },
            { unitId: 'u-9-2-3', role: 'primary' },
            { unitId: 'u-8-2-4', role: 'secondary' },
            { unitId: 'u-9-3-1', role: 'secondary' },
          ],
        },
      ],
      summary:
        '看见「库函数如何实现」，就按「用户态库函数 → 系统调用封装函数 → 传参 + int 0x80 陷入内核 → 系统调用号定位服务例程 → 内核分层处理」这条链写。最容易错在漏掉 int 0x80 与系统调用号，以及把内核处理写成一句话而不分设备无关软件、驱动程序、中断服务程序三层。',
      pitfalls: [
        'fread 是库函数，真正陷入内核的是 read() 的封装函数。',
        '参数先由 mov 送进寄存器，再由 int 0x80 陷入。',
        'sys_read 内部要分三层，不能只写「读磁盘」。',
      ],
      unitLinks: ['u-8-2-4', 'u-9-2-3', 'u-9-2-4', 'u-9-3-1'],
      source: {
        tag: 'exam',
        note: '2017级试题答案.pdf 第 4 页，题干与红色「答：」逐字转写，并已对照本地渲染页图复核。',
        verified: true,
      },
    },
  ],
  gaps: [
    '反汇编第 20～37 行：卷面以一排省略号代替，未印出；本卷各题引用的指令行（0～19、38～48）均已转写。代码框中的省略号行按页图位置转写：页图该行共 3 组圆点，依次为 9、18、28 个（已按本地渲染页图逐点计数）；转写时第 3 组被 1 个空格拆成「27 个点 + 空格 + 1 个点」，与页图该组 28 个连续圆点的排版不完全一致，组内间距仍为近似。',
    '卷头题号表列有「十一」「十二」「十三」，但 4 页正文只出现「一」～「十」，这 3 道题的题面与答案在本 PDF 中不存在，内容未知。',
    '卷头「总分」「学年 / 学期」「年级」「班级」「卷别（A / B）」均为空白，卷面未印，无法核实；文件名中的「2017级」在卷面上没有对应印刷信息。',
    '第 6 大题参考答案只有「答：（6 分）」与一张栈帧图，卷面未附文字说明；栈帧图中 EBP / ESP 箭头、偏移标注 -4、-8、-12 与红色列标 3、2、1、0 的位置已按本地渲染页图逐项核对（EBP 箭头在第 1/2 行分界线，ESP 箭头在框底，-4 / -8 / -12 分别标在第 2 / 3 / 4 行下沿，列标印在表格上方并与第 5 行的 4 个字节格对齐）。',
    '卷面第 1 页并排印出的 main.c 与 sort.c 两个源程序代码框未转写：Question 只支持一个 code 块，本卷各题的 code 已用于反汇编。各题用到的声明与语句已分别在第 1、4、6、7、8、10 题的 shared 中逐字引用（main.c 中 RECORD 结构体内部卷面印为一串省略点）。',
    '第 1 大题参考答案中的「{...}」：页图上为大括号内 3 个半角句点（已按本地渲染页图逐点核实），卷面这 3 个点的字距比普通正文宽，转写时按普通半角句点排版。',
    '反汇编第 0 行地址卷面印为「08048530」（8 位十六进制，带前导 0），其余各行印 7 位，已按卷面原样转写，未做统一。',
  ],
  source: {
    tag: 'exam',
    note: '原卷 2017级试题答案.pdf（共 4 页，答案册）；题面与参考答案转写自本地渲染页图，未使用任何外部 OCR 或在线服务。',
    verified: true,
  },
};

export default paper;
