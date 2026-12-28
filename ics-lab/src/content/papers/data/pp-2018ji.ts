/**
 * pp-2018ji · 计算机系统基础（A 卷）
 *
 * 题面与随卷参考答案逐字取自 `materials/notes/papers/pp-2018ji.md`（转写笔记），
 * 原卷为 `materials/papers/2018级试题答案.pdf`（4 页扫描件，无可用文字层）。
 * 已在本地渲染第 1 页核对卷头、共用题干、C 程序与反汇编。
 *
 * 记号约定：卷面参考答案一律为红色文字，选择题答案为括号内红色字母；
 * 本站把括号内的红色字母移入「答案」栏，题面括号留空。
 */
import type { Paper, Question, TableBlock } from '../../types';

/* ------------------------------------------------------------------ */
/* 共用材料（卷面第 1 页，第一~九大题共用）                            */
/* ------------------------------------------------------------------ */

const SHARED_STEM =
  '某生在 IA-32+Linux 平台上写了一个如右图所示的 C 语言程序 test.c。已知 IA-32 按字节编址，采用段页式存储管理方式，页大小为 4KB，主存地址位数为 32 位。假设代码 Cache 采用 4 路组相联映射，其数据区大小为 16KB，主存块大小为 64B。在 IA-32+Linux 平台上使用“objdump –d test”得到可执行目标文件 test 的反汇编部分结果如下。';

const C_PROGRAM: { lang: 'c'; lines: string[] } = {
  lang: 'c',
  lines: [
    '/* test.c */',
    '#include <stdio.h>',
    'double fun(int i)',
    '{    volatile double d[1]={ -19.5 };',
    '     volatile int a[2];',
    '     a[i]=-1020;',
    '     return d[0];',
    '}',
    'int main()',
    '{    int j;',
    '     for (j=0; j<5; j++)',
    '         printf("j=%d, d=%lf\\n", j, fun(j));',
    '}',
  ],
};

const DISASM_HEAD = ['行号', '指令地址', '机器代码', '汇编指令'];

const FUN_ROWS: string[][] = [
  ['—', '0804841d <fun>:', '', ''],
  ['1', '804841d', '55', 'push   %ebp'],
  ['2', '804841e', '89 e5', 'mov    %esp,%ebp'],
  ['3', '8048420', '83 ec 10', 'sub    $0x10,%esp'],
  ['4', '8048423', 'dd 05 30 85 04 08', 'fldl   0x8048530'],
  ['5', '8048429', 'dd 5d f0', 'fstpl  -0x10(%ebp)'],
  ['6', '804842c', '8b 45 08', 'mov    0x8(%ebp),%eax'],
  ['7', '804842f', 'c7 44 85 f8 -- -- -- --', 'movl   $0x--------, -0x8(%ebp,%eax,4)'],
  ['8', '8048437', 'dd 45 f0', 'fldl   -0x10(%ebp)'],
  ['9', '804843a', 'c9', 'leave'],
  ['10', '804843b', 'c3', 'ret'],
];

const ELLIPSIS_ROW = ['…', '……………………', '…………', '…………'];

const MAIN_ROWS_15_27: string[][] = [
  ELLIPSIS_ROW,
  ['15', '8048445', 'c7 44 24 1c 00 00 00 00', 'movl   $0x0, 0x1c(%esp)'],
  ['16', '804844d', 'eb 29', 'jmp    8048478 <main+0x3c>'],
  ['17', '804844f', '8b 44 24 1c', 'mov    0x1c(%esp),%eax'],
  ['18', '8048453', '89 04 24', 'mov    %eax,(%esp)'],
  ['19', '8048456', 'e8 -- -- -- --', 'call   804841d <fun>'],
  ['20', '804845b', 'dd 5c 24 08', 'fstpl  0x8(%esp)'],
  ['21', '804845f', '8b 44 24 1c', 'mov    0x1c(%esp),%eax'],
  ['22', '8048463', '89 44 24 04', 'mov    %eax, 0x4(%esp)'],
  ['23', '8048467', 'c7 04 24 20 85 04 08', 'movl   $0x8048520, (%esp)'],
  ['24', '804846e', 'e8 7d fe ff ff', 'call   80482f0 <printf@plt>'],
  ['25', '8048473', '83 44 24 1c 01', 'addl   $0x1, 0x1c(%esp)'],
  ['26', '8048478', '83 7c 24 1c 04', 'cmpl   $0x4, 0x1c(%esp)'],
  ['27', '804847d', '7e d0', 'jle    804844f <main+0x13>'],
  ELLIPSIS_ROW,
];

const MAIN_ROWS: string[][] = [['—', '0804843c <main>:', '', ''], ['11', '804843c', '55', 'push   %ebp'], ...MAIN_ROWS_15_27];

const DISASM_NOTE =
  '卷面在第 11 行之后与第 27 行之后各印一行「…」加虚线，表示中间行未列出；第 12~14 行在卷面上不存在（行号由 11 直接跳到 15）。第 7 行机器代码的后 4 个字节与立即数、第 19 行机器代码的后 4 个字节在卷面上印为「-- -- -- --」与「$0x--------」（卷面有意隐去，供考生作答）。';

const DISASM_FULL: TableBlock = {
  kind: 'table',
  caption: 'objdump –d test 的反汇编部分结果（卷面第 1 页，AT&T 语法；行号、地址、机器代码与汇编指令均为卷面原样）',
  head: DISASM_HEAD,
  rows: [...FUN_ROWS, ...MAIN_ROWS],
  note: DISASM_NOTE,
};

const DISASM_FUN: TableBlock = {
  kind: 'table',
  caption: '反汇编第 1~10 行（fun 函数，卷面第 1 页）',
  head: DISASM_HEAD,
  rows: FUN_ROWS,
  note: DISASM_NOTE,
};

const DISASM_MAIN: TableBlock = {
  kind: 'table',
  caption: '反汇编第 11~27 行（main 函数，卷面第 1 页）',
  head: DISASM_HEAD,
  rows: MAIN_ROWS,
  note: DISASM_NOTE,
};

/* ------------------------------------------------------------------ */
/* 第四大题：随卷参考答案的栈帧图（按转写笔记重绘）                    */
/* ------------------------------------------------------------------ */

const STACK_FIGURE_SVG = [
  '<rect x="150" y="40" width="180" height="360" fill="none" stroke="#475569" stroke-width="1.5"/>',
  '<line x1="150" y1="80" x2="330" y2="80" stroke="#475569"/>',
  '<line x1="150" y1="120" x2="330" y2="120" stroke="#475569"/>',
  '<line x1="150" y1="160" x2="330" y2="160" stroke="#475569"/>',
  '<line x1="150" y1="200" x2="330" y2="200" stroke="#475569"/>',
  '<line x1="150" y1="240" x2="330" y2="240" stroke="#475569"/>',
  '<line x1="150" y1="280" x2="330" y2="280" stroke="#475569"/>',
  '<line x1="150" y1="340" x2="330" y2="340" stroke="#475569" stroke-dasharray="6 4"/>',
  '<text x="240" y="65" text-anchor="middle" font-size="14" fill="#0f172a">..........</text>',
  '<text x="240" y="105" text-anchor="middle" font-size="14" fill="#0f172a">入口参数 i</text>',
  '<text x="240" y="145" text-anchor="middle" font-size="14" fill="#0f172a">返回地址</text>',
  '<text x="240" y="185" text-anchor="middle" font-size="14" fill="#0f172a">EBP 的旧值</text>',
  '<text x="240" y="225" text-anchor="middle" font-size="14" fill="#0f172a">a[1]</text>',
  '<text x="240" y="265" text-anchor="middle" font-size="14" fill="#0f172a">a[0]</text>',
  '<text x="240" y="345" text-anchor="middle" font-size="14" fill="#0f172a">d[0]</text>',
  '<text x="140" y="124" text-anchor="end" font-size="13" fill="#0f172a">+8</text>',
  '<text x="140" y="164" text-anchor="end" font-size="13" fill="#0f172a">+4</text>',
  '<text x="140" y="244" text-anchor="end" font-size="13" fill="#0f172a">-4</text>',
  '<text x="140" y="284" text-anchor="end" font-size="13" fill="#0f172a">-8</text>',
  '<text x="140" y="344" text-anchor="end" font-size="13" fill="#0f172a">-12</text>',
  '<text x="140" y="404" text-anchor="end" font-size="13" fill="#0f172a">-16</text>',
  '<line x1="60" y1="200" x2="146" y2="200" stroke="#dc2626" stroke-width="2"/>',
  '<path d="M148 200 l-10 -5 v10 z" fill="#dc2626"/>',
  '<text x="55" y="205" text-anchor="end" font-size="14" fill="#dc2626">EBP</text>',
  '<line x1="60" y1="400" x2="146" y2="400" stroke="#dc2626" stroke-width="2"/>',
  '<path d="M148 400 l-10 -5 v10 z" fill="#dc2626"/>',
  '<text x="55" y="405" text-anchor="end" font-size="14" fill="#dc2626">ESP</text>',
  '<path d="M340 40 C352 40 352 88 364 100 C352 112 352 160 340 160" fill="none" stroke="#dc2626" stroke-width="2"/>',
  '<path d="M340 160 C352 160 352 268 364 280 C352 292 352 400 340 400" fill="none" stroke="#dc2626" stroke-width="2"/>',
  '<text x="372" y="105" font-size="14" fill="#dc2626">main 的栈帧</text>',
  '<text x="372" y="285" font-size="14" fill="#dc2626">fun 的栈帧</text>',
].join('');

/* ------------------------------------------------------------------ */
/* 题目                                                                */
/* ------------------------------------------------------------------ */

const Q1: Question = {
  questionId: 'pp-2018ji-Q1',
  originalNumber: '一',
  kind: 'short',
  score: 2,
  pdfPage: 1,
  shared: `卷面第 1 页共用材料（第一~九大题共用）：${SHARED_STEM}`,
  stem: '第 4 行指令中地址 0x8048530 处存放的是何信息？该信息属于.text 节还是.rodata 节的内容？（2 分）',
  code: C_PROGRAM,
  table: DISASM_FULL,
  subQuestions: [
    {
      subId: 'pp-2018ji-Q1-1',
      originalNumber: '未编号',
      score: 1,
      prompt: '第 4 行指令中地址 0x8048530 处存放的是何信息？',
      analysis: [
        {
          title: '看第 4 行指令在做什么',
          method: '第 4 行是 fldl 0x8048530：fldl 把内存中的 64 位双精度浮点数压入浮点寄存器栈顶，操作数是内存地址而不是寄存器。',
          basis: 'IA-32 x87 指令 fldl（load long real）取 8 字节',
        },
        {
          title: '到 C 程序里找这个常量',
          method:
            'fun 里 volatile double d[1]={ -19.5 }; 用常量 -19.5 初始化 d[0]；第 5 行 fstpl -0x10(%ebp) 把这个常量写进栈帧，第 8 行 fldl -0x10(%ebp) 再取回来送作返回值。所以第 4 行取的就是 d[0] 的初值。',
          substitution: 'd[0] 的初值 = -19.5',
          result: '0x8048530 处存放的是 -19.5 的机器数（IEEE 754 双精度）',
        },
      ],
      answer: {
        value: '是-19.5 的机器数。',
        status: '随卷参考答案',
        origin: '2018级试题答案.pdf 第 1 页第一大题答案（红色文字）：「答：是-19.5 的机器数。（1 分）」',
      },
      verification:
        '独立核查：-19.5 = -1.00111₂×2⁴，符号位 1，阶码 1023+4 = 1027 = 0x403，尾数 00111000…，拼成 64 位为 0xC033800000000000；fldl 取 8 字节，与「双精度机器数」相符。',
      commonErrors: [
        '把 fldl 当成取 4 字节的 flds，答成单精度机器数',
        '答成「d[0] 的地址」——0x8048530 是存放常量的内存单元，d[0] 自己在栈帧里',
        '忽略 double 初值必须放在内存里（8 字节常量无法编码进指令）',
      ],
      points: [
        { unitId: 'u-2-3-3', role: 'primary' },
        { unitId: 'u-5-2-1', role: 'secondary' },
      ],
    },
    {
      subId: 'pp-2018ji-Q1-2',
      originalNumber: '未编号',
      score: 1,
      prompt: '该信息属于.text 节还是.rodata 节的内容？',
      analysis: [
        {
          title: '分清「指令地址」和「被引用地址」',
          method:
            '第 4 行指令本身在 0x8048423（.text 节）；它引用的操作数地址是 0x8048530，落在代码段之后的数据区里。',
          result: '被引用的是数据，不是指令',
        },
        {
          title: '按节的用途判断',
          method: '.text 存放机器指令；.rodata 存放只读数据（字符串常量、浮点常量等），程序运行期间不可改写。',
          result: '属于 .rodata 节的内容',
          basis: 'ELF 可执行文件中 .text / .rodata 的分工',
        },
      ],
      answer: {
        value: '属于.rodata 节的内容。',
        status: '随卷参考答案',
        origin: '2018级试题答案.pdf 第 1 页第一大题答案（红色文字）：「属于.rodata 节的内容。（1 分）」',
      },
      commonErrors: [
        '把被指令引用的数据地址当成指令地址，答成 .text',
        '答成 .data（可读写数据区）——常量是只读的',
        '以为「地址在 0x8048xxx 就是代码」',
      ],
      points: [
        { unitId: 'u-5-2-1', role: 'primary' },
        { unitId: 'u-5-2-3', role: 'secondary' },
      ],
    },
  ],
  summary:
    '看见 fldl + 内存地址 → 认出这是取一个 64 位浮点常量 → 常量只能放在只读数据区 → 答「-19.5 的机器数、属 .rodata」。最容易错在把被引用地址当成指令地址，以及把 fldl 当成 4 字节的 flds。',
  pitfalls: [
    '把 0x8048530 当成指令地址，顺手答 .text',
    '漏答第一问（卷面两问各 1 分）',
    '把双精度常量写成单精度的十六进制形式',
  ],
  unitLinks: ['u-2-3-3', 'u-5-2-1', 'u-5-2-3'],
  source: { tag: 'exam', bookRef: '卷面第一大题', note: '2018级试题答案.pdf 第 1 页；题面与随卷参考答案逐字取自转写笔记。' },
};

const Q2: Question = {
  questionId: 'pp-2018ji-Q2',
  originalNumber: '二',
  kind: 'short',
  score: 10,
  pdfPage: 2,
  shared: `卷面第 1 页共用材料（第一~九大题共用）：${SHARED_STEM} 第 7 行指令为 movl $0x--------, -0x8(%ebp,%eax,4)，机器代码 c7 44 85 f8 -- -- -- --。注意：本题题干写「test1.c」，而第 1 页共用材料写「test.c」，卷面内部命名不一致。`,
  stem: '第 7 行指令的源操作数和目的操作数各采用什么寻址方式？其中 EAX 寄存器中存放的是什么信息？目的操作数存在虚拟地址空间的哪个区域？第 7 行指令实现什么功能？对应 test1.c 中哪条语句？对应汇编指令中立即数是什么？机器指令中最后 4 个字节分别是什么（用十六进制表示）？（10 分）',
  code: C_PROGRAM,
  table: DISASM_FUN,
  subQuestions: [
    {
      subId: 'pp-2018ji-Q2-1',
      originalNumber: '未编号',
      score: 3,
      prompt: '第 7 行指令的源操作数和目的操作数各采用什么寻址方式？',
      analysis: [
        {
          title: '先分清源与目的',
          method: 'AT&T 语法源操作数在左、目的操作数在右：源是 $0x--------，目的是 -0x8(%ebp,%eax,4)。',
          basis: 'AT&T 汇编语法约定',
        },
        {
          title: '再判寻址方式',
          method:
            '带 $ 前缀的常量是立即寻址；-0x8(%ebp,%eax,4) 写成 disp(base,index,scale)，由基址 EBP、比例变址 EAX×4、位移量 -8 三部分组成。',
          result: '源操作数是立即寻址；目的操作数是「基址+比例变址+位移量」寻址',
          basis: 'IA-32 寻址方式 disp(base, index, scale)',
        },
      ],
      answer: {
        value: '源操作数是立即寻址。目的操作数是“基址+比例变址+位移量”寻址。',
        status: '随卷参考答案',
        origin: '2018级试题答案.pdf 第 2 页第二大题答案（红色文字）：「答：源操作数是立即寻址。（1 分）目的操作数是“基址+比例变址+位移量”寻址。（2 分）」',
      },
      commonErrors: [
        '把 -0x8(%ebp,%eax,4) 只答成「基址+位移量」，漏掉比例变址 EAX×4（卷面给 2 分，漏了就丢一半）',
        '把 AT&T 的源/目的顺序弄反',
        '漏掉位移量 -8',
      ],
      points: [
        { unitId: 'u-3-2-3', role: 'primary' },
        { unitId: 'u-3-3-1', role: 'secondary' },
      ],
    },
    {
      subId: 'pp-2018ji-Q2-2',
      originalNumber: '未编号',
      score: 1,
      prompt: '其中 EAX 寄存器中存放的是什么信息？',
      analysis: [
        {
          title: '看第 6 行怎么给 EAX 赋值',
          method: '第 6 行 mov 0x8(%ebp),%eax 从 EBP+8 处取 4 字节进 EAX；按 IA-32 调用约定，EBP+4 是返回地址，EBP+8 是第一个入口参数。',
          result: 'EAX 中是入口参数 i',
          basis: 'IA-32 过程调用约定：返回地址在 EBP+4，第 1 个参数在 EBP+8',
        },
      ],
      answer: {
        value: 'EAX 寄存器中的内容是入口参数 i。',
        status: '随卷参考答案',
        origin: '2018级试题答案.pdf 第 2 页第二大题答案（红色文字）：「EAX 寄存器中的内容是入口参数 i。（1 分）」',
      },
      commonErrors: [
        '答成「数组 a 的首地址」或「局部变量」，没看第 6 行是从 EBP+8 取参',
        '把 EBP+8 当成返回地址（返回地址在 EBP+4）',
      ],
      points: [
        { unitId: 'u-4-1-1', role: 'primary' },
        { unitId: 'u-3-2-2', role: 'secondary' },
      ],
    },
    {
      subId: 'pp-2018ji-Q2-3',
      originalNumber: '未编号',
      score: 1,
      prompt: '目的操作数存在虚拟地址空间的哪个区域？',
      analysis: [
        {
          title: '由基址寄存器判断所在区域',
          method: '目的操作数的基址是 EBP，EBP 指向当前过程的栈帧；a[2] 是 fun 的非静态局部变量，分配在 fun 自己的栈帧里。',
          result: '目的操作数存在虚拟地址空间的用户栈区',
          basis: '非静态局部变量在栈帧中分配；用户栈属于用户虚拟地址空间',
        },
      ],
      answer: {
        value: '目的操作数存在虚拟地址空间的用户栈区。',
        status: '随卷参考答案',
        origin: '2018级试题答案.pdf 第 2 页第二大题答案（红色文字）：「目的操作数存在虚拟地址空间的用户栈区。（1 分）」',
      },
      commonErrors: [
        '答成 .data / .bss（那是静态或全局变量）',
        '答成堆区（堆用于动态分配）',
        '答成内核栈（内核栈只在异常或系统调用时使用）',
      ],
      points: [
        { unitId: 'u-4-1-5', role: 'primary' },
        { unitId: 'u-7-1-2', role: 'secondary' },
      ],
    },
    {
      subId: 'pp-2018ji-Q2-4',
      originalNumber: '未编号',
      score: 1,
      prompt: '第 7 行指令实现什么功能？',
      analysis: [
        {
          title: '先读指令语义',
          method: 'movl 把一个 32 位立即数写到 EBP-8+EAX×4 指向的内存单元。',
          result: '把立即数写入一个 int 型内存单元',
        },
        {
          title: '再把地址换成数组元素',
          method: 'a 是 int[2]，元素 4 字节；a[0] 在 EBP-8、a[1] 在 EBP-4，所以 EBP-8+i×4 正是 &a[i]。',
          substitution: 'i=0 → EBP-8（a[0]）；i=1 → EBP-4（a[1]）',
          result: '实现将一个立即数存入 a[i] 的功能',
        },
      ],
      answer: {
        value: '实现将一个立即数存入 a[i]的功能。',
        status: '随卷参考答案',
        origin: '2018级试题答案.pdf 第 2 页第二大题答案（红色文字）：「实现将一个立即数存入 a[i]的功能。（1 分）」',
      },
      commonErrors: [
        '只说「把立即数存到内存」，没指出目标是数组元素 a[i]',
        '忽略比例因子 4 正好等于 int 的字节数',
      ],
      points: [
        { unitId: 'u-4-3-1', role: 'primary' },
        { unitId: 'u-3-3-1', role: 'secondary' },
      ],
    },
    {
      subId: 'pp-2018ji-Q2-5',
      originalNumber: '未编号',
      score: 1,
      prompt: '对应 test1.c 中哪条语句？',
      analysis: [
        {
          title: '对照 C 程序逐句匹配',
          method: 'fun 里对 a[i] 赋值的只有 a[i]=-1020; 一句；第 6 行的取参、第 8 行的取 d[0] 都不写 a。',
          result: '对应语句 a[i]=-1020;',
        },
      ],
      answer: {
        value: '对应语句“a[i]=-1020；”。',
        status: '随卷参考答案',
        origin: '2018级试题答案.pdf 第 2 页第二大题答案（红色文字）：「对应语句“a[i]=-1020；”（1 分）」',
      },
      commonErrors: [
        '把声明行 volatile int a[2]; 当成被实现的语句',
        '把 return d[0]; 当成被实现的语句（那对应第 8 行 fldl）',
      ],
      points: [
        { unitId: 'u-4-3-1', role: 'primary' },
        { unitId: 'u-4-1-5', role: 'secondary' },
      ],
    },
    {
      subId: 'pp-2018ji-Q2-6',
      originalNumber: '未编号',
      score: 2,
      prompt: '对应汇编指令中立即数是什么？',
      analysis: [
        {
          title: '求 -1020 的 32 位补码',
          method: '先写出 1020 的二进制，再按位取反加 1（或用 2^32 减 1020）。',
          substitution: '1020 = 0011 1111 1100B = 0x3FC；2^32 − 1020 = 0xFFFFFC04',
          result: '-1020 的 int 型机器数 = 0xFFFFFC04',
          basis: '带符号整数用补码表示',
        },
        {
          title: '写成 AT&T 立即数形式',
          method: 'AT&T 立即数带 $ 前缀，十六进制小写书写。',
          result: '立即数为 $0xfffffc04',
        },
      ],
      answer: {
        value: '-1020 的 int 型机器数为 0xFFFFFC04，故对应汇编指令中立即数为 $0xfffffc04。',
        status: '随卷参考答案',
        origin:
          '2018级试题答案.pdf 第 2 页第二大题答案（红色文字）：「-1020 的 int 型机器数为：-1020=-0011 1111 1100B，故对应机器数为 1··· 1100 0000 0100B=FF FF FC 04H，对应汇编指令中立即数为$0xfffffc04。（2 分）」',
      },
      verification:
        '独立核查：1020 = 0x3FC，0x100000000 − 0x3FC = 0xFFFFFC04；按 16 位看低 16 位是 0xFC04，与卷面「FF FF FC 04H」一致。',
      commonErrors: [
        '写成 +1020 的机器数 0x000003FC（忘了取负）',
        '把 16 位结果 0xFC04 直接当成 32 位立即数',
        '把「符号位 + 绝对值」当补码',
      ],
      points: [
        { unitId: 'u-2-1-4', role: 'primary' },
        { unitId: 'u-2-2-1', role: 'secondary' },
      ],
    },
    {
      subId: 'pp-2018ji-Q2-7',
      originalNumber: '未编号',
      score: 1,
      prompt: '机器指令中最后 4 个字节分别是什么（用十六进制表示）？',
      dependsOn: 'pp-2018ji-Q2-6',
      analysis: [
        {
          title: '认出机器代码的字段',
          method: 'c7 44 85 f8 是操作码、ModRM、SIB 与位移量，其后 4 个字节是 32 位立即数字段。',
          result: '后 4 个字节存的是立即数 0xFFFFFC04',
        },
        {
          title: '按小端拆字节',
          method: 'IA-32 机器指令中的立即数按小端（低字节在前）存放。',
          substitution: '0xFFFFFC04 → 04 FC FF FF',
          result: '后 4 个字节为 04 fc ff ff',
          basis: 'IA-32 采用小端字节序',
        },
      ],
      answer: {
        value: '机器指令中后 4 个字节为 04 fc ff ff。',
        status: '随卷参考答案',
        origin: '2018级试题答案.pdf 第 2 页第二大题答案（红色文字）：「机器指令中后 4 个字节为 04 fc ff ff。（1 分）」',
      },
      verification: '独立核查：0xFFFFFC04 按小端拆字节 = 04 FC FF FF，与卷面答案一致；与第 19 行 call 指令后 4 字节 c2 ff ff ff 的排法同属小端。',
      commonErrors: ['按大端写成 ff ff fc 04', '把位移量 f8 也算进「最后 4 个字节」'],
      points: [
        { unitId: 'u-2-5-2', role: 'primary' },
        { unitId: 'u-3-2-4', role: 'secondary' },
      ],
    },
  ],
  summary:
    '看见 movl 立即数 + -0x8(%ebp,%eax,4) → 先判寻址方式（立即 / 基址+比例变址+位移量）→ 由第 6 行 EBP+8 认出 EAX 是入口参数 i → 由基址 EBP 认出目的操作数在用户栈 → 由比例因子 4 认出 a[i] → 由 -1020 求补码得立即数 → 按小端写出机器代码。最容易错在漏掉比例变址、立即数忘取负、字节序写反。',
  pitfalls: [
    '目的操作数寻址方式漏写比例变址（本题该项占 2 分）',
    '立即数写成正数 1020 的机器数',
    '机器代码字节序写反',
    '卷面题干写 test1.c、共用材料写 test.c，答题时按同一份程序理解即可',
  ],
  unitLinks: ['u-3-2-3', 'u-4-1-1', 'u-4-1-5', 'u-4-3-1', 'u-2-1-4', 'u-2-5-2', 'u-3-3-1', 'u-3-2-4', 'u-7-1-2'],
  source: { tag: 'exam', bookRef: '卷面第二大题', note: '2018级试题答案.pdf 第 2 页；题面与随卷参考答案逐字取自转写笔记。' },
};

const Q3: Question = {
  questionId: 'pp-2018ji-Q3',
  originalNumber: '三',
  kind: 'short',
  score: 2,
  pdfPage: 2,
  shared: `卷面第 1 页共用材料（第一~九大题共用）：${SHARED_STEM} fun 函数的机器级代码为反汇编第 1~10 行。`,
  stem: '整数类型返回值存放在哪里？从 fun 函数机器级代码可看出，浮点类型返回值存放在哪里？（2 分）',
  table: DISASM_FUN,
  subQuestions: [
    {
      subId: 'pp-2018ji-Q3-1',
      originalNumber: '未编号',
      score: 1,
      prompt: '整数类型返回值存放在哪里？',
      analysis: [
        {
          title: '按调用约定回答',
          method: 'IA-32 过程调用约定规定，整数与指针类型的返回值通过累加寄存器返回，宽度不同时用同一组寄存器的不同部分。',
          result: '整数类型返回值存放在累加寄存器 EAX（或 AX 或 AH）',
          basis: 'IA-32 过程调用约定：整数返回值用 EAX（16 位用 AX、8 位用 AL/AH）',
        },
      ],
      answer: {
        value: '整数类型返回值存放在累加寄存器 EAX（或 AX 或 AH）。',
        status: '随卷参考答案',
        origin: '2018级试题答案.pdf 第 2 页第三大题答案（红色文字）：「答：整数类型返回值存放在累加寄存器 EAX（或 AX 或 AH）。（1 分）」',
      },
      commonErrors: [
        '答成「栈顶」或「返回地址处」',
        '把返回值与返回地址混为一谈（返回地址在 EBP+4）',
      ],
      points: [
        { unitId: 'u-4-1-1', role: 'primary' },
        { unitId: 'u-3-2-2', role: 'secondary' },
      ],
    },
    {
      subId: 'pp-2018ji-Q3-2',
      originalNumber: '未编号',
      score: 1,
      prompt: '从 fun 函数机器级代码可看出，浮点类型返回值存放在哪里？',
      analysis: [
        {
          title: '看 fun 的返回路径',
          method:
            '第 8 行 fldl -0x10(%ebp) 把 d[0] 压入浮点寄存器栈，之后第 9 行 leave、第 10 行 ret 直接返回，没有任何把结果写回 EAX 或内存的指令；main 里第 20 行 fstpl 0x8(%esp) 再把它从浮点栈顶存到内存。',
          result: '浮点类型返回值存放在浮点寄存器栈顶（即 ST0）',
          basis: 'x87 浮点返回值约定：返回值留在 ST0',
        },
      ],
      answer: {
        value: '浮点类型返回值存放在浮点寄存器栈顶（即 ST0）。',
        status: '随卷参考答案',
        origin: '2018级试题答案.pdf 第 2 页第三大题答案（红色文字）：「浮点类型返回值存放在浮点寄存器栈顶（即 ST0）。（1 分）」',
      },
      commonErrors: [
        '答成 EAX（那是整数返回值）',
        '答成 XMM0（那是 SSE 约定，本题用的是 x87 浮点栈）',
        '答成栈帧里的 d[0]（那是局部变量，不是返回值）',
      ],
      points: [
        { unitId: 'u-4-1-1', role: 'primary' },
        { unitId: 'u-3-2-2', role: 'secondary' },
      ],
    },
  ],
  summary:
    '看见 return d[0] 的机器级实现（fldl → leave → ret）→ 认出浮点返回值留在 ST0 → 整数返回值看 EAX。最容易错在把浮点返回值答成 EAX 或 XMM0。',
  pitfalls: ['浮点返回值答成 EAX', '把 x87 浮点栈与 SSE 寄存器混用'],
  unitLinks: ['u-4-1-1', 'u-3-2-2'],
  source: { tag: 'exam', bookRef: '卷面第三大题', note: '2018级试题答案.pdf 第 2 页；题面与随卷参考答案逐字取自转写笔记。' },
};

const Q4: Question = {
  questionId: 'pp-2018ji-Q4',
  originalNumber: '四',
  kind: 'short',
  score: 7,
  pdfPage: 2,
  shared: `卷面第 1 页共用材料（第一~九大题共用）：${SHARED_STEM} 画图依据是反汇编第 1~27 行。卷面本题整题带黄色高亮，高亮含义卷面未说明（未核实）。`,
  stem: '根据反汇编结果画出函数 main 和 fun 的栈帧，要求分别用 EBP 和 ESP 标示出 fun 的栈帧底部和顶部，并标出数组 d 和 a 中各元素的位置，以及 fun 函数的入口参数 i 和返回地址的位置。（7 分）',
  code: C_PROGRAM,
  table: DISASM_FULL,
  figure: {
    id: 'pp-2018ji-Q4-fig',
    caption:
      '随卷参考答案的栈帧图（按转写笔记重绘）：自上而下依次为省略号、入口参数 i、返回地址、EBP 的旧值、a[1]、a[0]、d[0]；左侧标 +8、+4、-4、-8、-12、-16；红色箭头为 EBP 与 ESP，红色花括号为 main 的栈帧与 fun 的栈帧。',
    svg: STACK_FIGURE_SVG,
    viewBox: '0 0 480 430',
    alt: 'main 与 fun 的栈帧示意图：长方形自上而下分为「..........」「入口参数 i」「返回地址」「EBP 的旧值」「a[1]」「a[0]」「d[0]」七格，左侧标出 +8、+4、-4、-8、-12、-16 六条横线，红色 EBP 箭头指向「EBP 的旧值」与「a[1]」之间的横线，红色 ESP 箭头指向底边，右侧两个红色花括号分别标出 main 的栈帧与 fun 的栈帧。',
    source: {
      tag: 'exam',
      bookRef: '卷面第四大题答案图',
      note: '图形内容取自 2018级试题答案.pdf 第 2 页第四大题随卷参考答案（红色标注的栈帧图，卷面无文字叙述），本站按转写笔记重绘。',
    },
  },
  subQuestions: [
    {
      subId: 'pp-2018ji-Q4-1',
      originalNumber: '未编号',
      score: 7,
      prompt:
        '根据反汇编结果画出函数 main 和 fun 的栈帧，要求分别用 EBP 和 ESP 标示出 fun 的栈帧底部和顶部，并标出数组 d 和 a 中各元素的位置，以及 fun 函数的入口参数 i 和返回地址的位置。',
      analysis: [
        {
          title: '定 EBP：栈帧底部',
          method: '第 1 行 push %ebp 保存调用者的 EBP，第 2 行 mov %esp,%ebp 让 EBP 指向刚压入的旧 EBP；此后 EBP 指向「EBP 的旧值」与局部变量之间的那条线。',
          result: 'EBP 指向保存的旧 EBP 的下边界',
        },
        {
          title: '定 ESP：栈帧顶部',
          method: '第 3 行 sub $0x10,%esp 把栈顶下移 16 字节，fun 的栈帧大小就是 16 字节。',
          substitution: 'ESP = EBP − 0x10 = EBP − 16',
          result: 'ESP 指向 EBP−16，帧内可用区间为 EBP−16 ~ EBP',
        },
        {
          title: '放 d[0]',
          method: '第 5 行 fstpl -0x10(%ebp) 把 8 字节的 d[0] 存到 EBP−16，double 占 8 字节。',
          result: 'd[0] 占 EBP−16 ~ EBP−8（中间 EBP−12 处是它的一半）',
        },
        {
          title: '放 a[0] 与 a[1]',
          method: '第 7 行 -0x8(%ebp,%eax,4)：i=0 时地址 EBP−8，i=1 时地址 EBP−4，元素宽度 4 字节。',
          substitution: 'a[1] 占 EBP−4 ~ EBP；a[0] 占 EBP−8 ~ EBP−4',
          result: '自上而下是 a[1]、a[0]、d[0]',
        },
        {
          title: '放入口参数与返回地址',
          method: '第 6 行 mov 0x8(%ebp),%eax 读 EBP+8，说明入口参数 i 在 EBP+8；返回地址在 EBP+4。',
          result: '返回地址占 EBP+4 ~ EBP+8，入口参数 i 在 EBP+8 之上',
          basis: 'IA-32 过程调用约定',
        },
        {
          title: '分出 main 的栈帧与 fun 的栈帧',
          method: '「EBP 的旧值」以下到 ESP 属于 fun 的栈帧；fun 的入口参数 i 与返回地址是 main 压栈产生的，属于 main 的栈帧。',
          result: 'main 的栈帧含省略号、入口参数 i、返回地址三格；fun 的栈帧含 EBP 的旧值、a[1]、a[0]、d[0] 四格',
        },
      ],
      answer: {
        value:
          '卷面答案为一幅栈帧图（无文字叙述）：纵向长方形自上而下依次为「..........」「入口参数 i」「返回地址」「EBP 的旧值」「a[1]」「a[0]」「d[0]」；左侧在「入口参数 i」与「返回地址」之间标 +8、「返回地址」与「EBP 的旧值」之间标 +4、「a[1]」与「a[0]」之间标 -4、「a[0]」与「d[0]」之间标 -8、d[0] 格内虚线处标 -12、底边标 -16；红色 EBP 箭头指向「EBP 的旧值」与「a[1]」之间的横线，红色 ESP 箭头指向底边；右侧两个红色花括号分别标出「main 的栈帧」（覆盖省略号、入口参数 i、返回地址）与「fun 的栈帧」（覆盖 EBP 的旧值、a[1]、a[0]、d[0]）。',
        status: '随卷参考答案',
        origin: '2018级试题答案.pdf 第 2 页第四大题答案（红色标注的栈帧图，卷面无文字叙述）；本站重绘见上图。',
      },
      verification:
        '独立核查：帧大小 0x10 = 16 字节正好容纳 d[0]（8 字节）+ a[2]（8 字节）；EBP−8+i×4 对 i=0、1 分别落在 a[0]、a[1]，与第 7 行一致；d[0] 起始地址 EBP−16 与第 5 行 fstpl −0x10(%ebp) 一致。',
      commonErrors: [
        '把 a[0]、a[1] 的上下顺序画反（高地址在上，a[1] 紧贴 EBP）',
        '把 d[0] 画成 4 字节（double 是 8 字节，占 EBP−16 ~ EBP−8）',
        '把入口参数 i 画在 EBP+4（那是返回地址）',
        '没画 main 的栈帧与 fun 的栈帧的分界',
        '把 ESP 标在 EBP 处（ESP 应指向帧顶 EBP−16）',
      ],
      points: [
        { unitId: 'u-4-1-1', role: 'primary' },
        { unitId: 'u-4-3-1', role: 'secondary' },
        { unitId: 'u-4-3-4', role: 'secondary' },
      ],
    },
  ],
  summary:
    '看见 push %ebp / mov %esp,%ebp / sub $0x10,%esp → 先定 EBP（帧底）与 ESP（帧顶）→ 再按 fstpl −0x10(%ebp) 与 −0x8(%ebp,%eax,4) 放 d[0]、a[0]、a[1] → 最后按 EBP+4、EBP+8 放返回地址与入口参数 → 用花括号分出 main 与 fun 两个栈帧。最容易错在数组元素上下顺序、double 的 8 字节宽度、参数与返回地址的位置。',
  pitfalls: [
    '栈帧里少画一格或把 16 字节画成 12 字节',
    'd[0] 画成 4 字节',
    '入口参数 i 与返回地址位置互换',
    '忘记标偏移量（卷面答案共标 +8、+4、-4、-8、-12、-16 六处）',
  ],
  unitLinks: ['u-4-1-1', 'u-4-3-1', 'u-4-3-4'],
  source: { tag: 'exam', bookRef: '卷面第四大题', note: '2018级试题答案.pdf 第 2 页；题面与随卷参考答案逐字取自转写笔记，答案图按转写描述重绘。' },
};

const Q5: Question = {
  questionId: 'pp-2018ji-Q5',
  originalNumber: '五',
  kind: 'short',
  score: 16,
  pdfPage: 2,
  shared: `卷面第 1 页共用材料（第一~九大题共用）：${SHARED_STEM} 本题答案第一段在第 2 页，第二、三步续到第 3 页。卷面此处写「可执行文件 test1」，与第 1 页共用材料的「test」不一致。`,
  stem: '可执行文件 test1 的执行结果为：\nj=0, d=-19.500000\nj=1, d=-19.500000\nj=2, d=-19.500000\nSegmentation fault\n\n这种情况下出现的“段故障”，在 IA-32 中的中断类型号是多少？在 Linux 中的信号名是什么？\n\nIA-32+Linux 平台中的硬/软件是如何检测、响应和处理该段故障的？（要求从执行段故障指令开始进行说明，包括地址转换、保护错检测、异常响应及处理等过程，300 字左右。）（16 分）',
  code: C_PROGRAM,
  table: DISASM_FUN,
  subQuestions: [
    {
      subId: 'pp-2018ji-Q5-1',
      originalNumber: '未编号',
      score: 2,
      prompt: '这种情况下出现的“段故障”，在 IA-32 中的中断类型号是多少？在 Linux 中的信号名是什么？',
      analysis: [
        {
          title: '查异常向量表',
          method: 'IA-32 异常向量表中，13 号是 #GP（一般保护异常），教材把这类存储保护错称为段故障。',
          result: '中断类型号 13',
          basis: 'IA-32 异常向量表：13 号 = #GP',
        },
        {
          title: '查 Linux 的信号映射',
          method: 'Linux 对存储保护类异常统一向用户进程发送 SIGSEGV（段违例）信号。',
          result: '信号名 SIGSEGV',
        },
      ],
      answer: {
        value: '中断类型号是 13，信号名为 SIGSEGV。',
        status: '随卷参考答案',
        origin: '2018级试题答案.pdf 第 2 页第五大题答案（红色文字）：「答：中断类型号是 13，信号名为 SIGSEGV。（2 分）」',
      },
      verification:
        '独立核查：IA-32 异常向量 13 = #GP（General Protection），Linux 的 general_protection 处理程序发送 SIGSEGV，与卷面答案一致。若保护错在页级先被检出，硬件上报的是 14 号（#PF），Linux 同样发 SIGSEGV——卷面未区分这两种情形，此处按卷面答案记 13。',
      commonErrors: [
        '把段故障答成 14 号却不说判据（卷面按 13 号给分）',
        '把信号名写成 SIGBUS 或 SIGILL',
        '把中断类型号与系统调用号混淆',
      ],
      points: [
        { unitId: 'u-8-2-2', role: 'primary' },
        { unitId: 'u-8-2-4', role: 'secondary' },
        { unitId: 'u-7-4', role: 'secondary' },
      ],
    },
    {
      subId: 'pp-2018ji-Q5-2',
      originalNumber: '未编号',
      score: 14,
      prompt:
        'IA-32+Linux 平台中的硬/软件是如何检测、响应和处理该段故障的？（要求从执行段故障指令开始进行说明，包括地址转换、保护错检测、异常响应及处理等过程，300 字左右。）',
      analysis: [
        {
          title: '先定位故障是怎么来的（本站推导，卷面未给）',
          method:
            'a 只有 2 个元素，第 7 行按 EBP−8+i×4 写 a[i]：i=0、1 落在 a[0]、a[1]；i=2 写到 EBP+0（保存的 EBP），i=3 写到 EBP+4（返回地址）。',
          substitution: 'j=3 时返回地址被 0xFFFFFC04 覆盖，第 10 行 ret 之后取指落在非法地址',
          result: '段故障发生在 j=3 这次调用中，与输出只打印到 j=2 相符',
          basis: '由反汇编第 7 行与第 10 行推出；卷面答案未给故障原因，此步为本站推导',
        },
        {
          title: '第一步：检测',
          method:
            'IA-32 采用段页式虚拟地址管理：先查段描述符表把 48 位逻辑地址转成线性地址，再查页表把线性地址转成物理地址；MMU 转换时若发现访问了不该访问的页面或权限不符，就检出存储保护错。',
          substitution: '16 位段选择符 + 32 位偏移 → 线性地址 → 物理地址',
          result: '检测到存储保护错，产生 13 号中断（段故障）',
          basis: '段页式地址转换 + 存储保护机制',
        },
        {
          title: '第二步：响应',
          method:
            'CPU 用中断类型号 13 查 IDT 的第 13 个表项；把用户栈的栈顶信息、当前断点 CS:EIP 与机器状态 EFLAGS 保存到内核栈，把发生故障的线性地址存入 CR2，再把 IDT 表项中的段选择符与偏移地址分别装入 CS 与 EIP。',
          result: '转到段故障处理程序执行',
          basis: 'IA-32 异常响应：查 IDT + 现场压入内核栈 + CR2 记录故障线性地址',
        },
        {
          title: '第三步：处理',
          method:
            'Linux 用信号机制处理异常：general_protection 处理程序向用户进程发 SIGSEGV 信号后返回用户态；用户进程收到信号后转到 SIGSEGV 对应的信号处理程序。',
          result: '信号处理程序在屏幕上输出 segmentation fault 后终止程序',
        },
      ],
      answer: {
        value:
          '第一步检测到发生“段故障”。IA-32 采用段页式虚拟地址管理方式，因此，先通过查询段描述符表将 48 位逻辑地址转换为线性地址；然后，通过查询页表将线性地址转换为物理地址，在 MMU 进行地址转换时，若发现用户进程访问了不该访问的页面，或进行了与访问权限不相符的访问，则检测到存储保护错，从而产生 13 号中断（即段故障）。\n第二步响应“段故障”异常。CPU 根据中断类型号 13，找到 IDT 中的第 13 个表项，CPU 将用户栈的栈顶信息保存到内核栈中，并将当前的断点（CS:EIP）和机器状态（EFLAGS）保存到内核栈顶，发生故障的线性地址保存到 CR2 中，最后将 IDT 表项中的段选择符和偏移地址分别装入 CS 和 EIP，从而转到段故障处理程序执行。\n第三步处理“段故障”异常。Linux 中采用信号机制进行异常处理，在对应的异常处理程序 general_protection 中会发一个“SIGSEGV”信号给用户进程，然后返回到用户进程执行。用户进程接受到一个信号后，会转到“SIGSEGV”对应的信号处理程序去执行，该信号处理程序在屏幕上输出“segmentation fault”后，终止程序的执行。',
        status: '随卷参考答案',
        origin: '2018级试题答案.pdf 第 2~3 页第五大题答案（红色文字，第一步在第 2 页，第二、三步续第 3 页）',
      },
      commonErrors: [
        '只写「操作系统处理」，漏掉段页式地址转换与保护错检测',
        '漏掉把故障线性地址存入 CR2',
        '把「响应」与「处理」混成一步，没写 IDT 查表与内核栈保存现场',
        '把信号说成内核直接终止进程，漏掉「发信号 → 用户态信号处理程序」这一层',
        '没按「检测 → 响应 → 处理」三步组织，阅卷时找不到得分点',
      ],
      points: [
        { unitId: 'u-8-2-4', role: 'primary' },
        { unitId: 'u-7-2-3', role: 'primary' },
        { unitId: 'u-7-4', role: 'secondary' },
        { unitId: 'u-8-2-2', role: 'secondary' },
      ],
    },
  ],
  summary:
    '看见 Segmentation fault → 先答类型号 13 与信号 SIGSEGV → 再按「地址转换（段→线性→物理）→ 保护错检测 → 异常响应（IDT 第 13 项、内核栈保存现场、CR2 记故障地址、装入 CS:EIP）→ Linux 发 SIGSEGV 由信号处理程序打印并终止」四步展开。最容易错在漏掉 CR2、漏掉信号处理程序这一层、把响应和处理混成一步。',
  pitfalls: [
    '把段故障的类型号写成 14（卷面按 13 给分）',
    '漏写 CR2 保存故障线性地址',
    '漏写「general_protection 发信号 → 用户态信号处理程序输出 segmentation fault」',
    '字数严重不足（卷面要求 300 字左右）',
  ],
  unitLinks: ['u-8-2-2', 'u-8-2-4', 'u-7-2-3', 'u-7-4'],
  source: { tag: 'exam', bookRef: '卷面第五大题', note: '2018级试题答案.pdf 第 2~3 页；题面与随卷参考答案逐字取自转写笔记。' },
};

const Q6: Question = {
  questionId: 'pp-2018ji-Q6',
  originalNumber: '六',
  kind: 'short',
  score: 8,
  pdfPage: 3,
  shared: `卷面第 1 页共用材料（第一~九大题共用）：${SHARED_STEM} 本题依据是反汇编第 15~27 行。卷面本题整题带黄色高亮，高亮含义卷面未说明（未核实）。`,
  stem: '第 15~27 行指令（main 函数的部分机器级代码）中，哪些指令中有重定位字段（即其中包含的引用在链接生成可执行文件时进行了重定位）？各自引用的符号（或节名）是什么？各自采用的重定位方式是哪一种？（8 分）',
  table: DISASM_MAIN,
  subQuestions: [
    {
      subId: 'pp-2018ji-Q6-1',
      originalNumber: '未编号',
      score: 3,
      prompt: '第 15~27 行指令（main 函数的部分机器级代码）中，哪些指令中有重定位字段（即其中包含的引用在链接生成可执行文件时进行了重定位）？',
      analysis: [
        {
          title: '先立判据',
          method: '目标文件里凡是引用了本模块之外的符号或节地址、链接时必须填入最终地址的字段，就是重定位字段。',
          basis: '重定位信息记录在可重定位目标文件中，链接时由链接器改写',
        },
        {
          title: '逐行筛',
          method:
            '第 19 行 call 804841d <fun> 的目标是本模块另一个函数 fun；第 23 行 movl 指令里的 32 位立即数（卷面写 0x8048520）是 .rodata 中格式串的地址；第 24 行 call 80482f0 <printf@plt> 的目标是外部库函数 printf。其余各行要么是帧内偏移，要么是常量（循环初值 0、步长 1、上界 4），链接时不需要改写。',
          result: '第 19、23、24 行有重定位字段',
        },
      ],
      answer: {
        value: '第 19 行（call 指令）、23 行（movl 指令）、24 行（call 指令）中有重定位字段。',
        status: '随卷参考答案',
        origin: '2018级试题答案.pdf 第 3 页第六大题答案（红色文字）：「答：第 19 行（call 指令）、23 行（movl 指令）、24 行（call 指令）中有重定位字段。（3 分）」',
      },
      commonErrors: [
        '把第 15、25、26 行的立即数（循环初值、步长、上界）也算成重定位字段',
        '把第 20 行 fstpl 0x8(%esp) 的栈内偏移当成重定位',
        '漏掉第 23 行——格式串的地址同样要重定位',
      ],
      points: [
        { unitId: 'u-5-4-1', role: 'primary' },
        { unitId: 'u-5-3-1', role: 'secondary' },
      ],
    },
    {
      subId: 'pp-2018ji-Q6-2',
      originalNumber: '未编号',
      score: 3,
      prompt: '各自引用的符号（或节名）是什么？',
      dependsOn: 'pp-2018ji-Q6-1',
      analysis: [
        {
          title: '逐条对应引用对象',
          method: '第 19 行引用符号 fun；第 23 行引用的是 .rodata 节里的格式串；第 24 行引用符号 printf（机器代码里显示为 printf@plt，即 PLT 桩，符号仍是 printf）。',
          result: 'fun、.rodata、printf',
        },
      ],
      answer: {
        value: '各自引用的符号（或节名）为：fun、.rodata、printf。',
        status: '随卷参考答案',
        origin: '2018级试题答案.pdf 第 3 页第六大题答案（红色文字）：「各自引用的符号（或节名）为：fun、.rodata、printf。（3 分）」',
      },
      commonErrors: [
        '把第 23 行说成引用符号 printf（它引用的是 .rodata 里的格式串）',
        '把 printf@plt 当成另一个符号，漏写 printf',
        '把第 19 行说成引用 .text（引用的是符号 fun）',
      ],
      points: [
        { unitId: 'u-5-3-1', role: 'primary' },
        { unitId: 'u-5-3-2', role: 'secondary' },
      ],
    },
    {
      subId: 'pp-2018ji-Q6-3',
      originalNumber: '未编号',
      score: 2,
      prompt: '各自采用的重定位方式是哪一种？',
      dependsOn: 'pp-2018ji-Q6-1',
      analysis: [
        {
          title: '按机器代码的字段形式判断',
          method:
            'call 指令的机器代码是 e8 加 32 位相对位移，链接时填「目标地址 − 下一条指令地址」，属于 PC 相对地址方式；movl 指令里的 32 位立即数要直接填入格式串在可执行文件中的最终地址，属于绝对地址方式。',
          result: 'movl 用绝对地址方式；两条 call 都用 PC 相对地址方式',
          basis: 'ELF 重定位类型：R_386_32（绝对）与 R_386_PC32（PC 相对）',
        },
      ],
      answer: {
        value: 'movl 指令采用了绝对地址方式；两条 call 指令都采用了 PC 相对地址方式。',
        status: '随卷参考答案',
        origin: '2018级试题答案.pdf 第 3 页第六大题答案（红色文字）：「movl 指令采用了绝对地址方式；两条 call 指令都采用了 PC 相对地址方式。（2 分）」',
      },
      verification:
        '独立核查：第 24 行机器代码 e8 7d fe ff ff，位移 0xFFFFFE7D = −387；下一条指令地址 0x8048473，0x8048473 − 387 = 0x80482F0，正是 printf@plt 的地址，与 PC 相对方式一致。',
      commonErrors: [
        '把 call 说成绝对地址方式',
        '把 movl 的立即数说成 PC 相对（立即数填的是绝对地址）',
        '以为两条 call 的重定位方式不同',
      ],
      points: [
        { unitId: 'u-5-4-2', role: 'primary' },
        { unitId: 'u-5-4-1', role: 'secondary' },
      ],
    },
  ],
  summary:
    '看见 main 的机器代码 → 先按「是否引用外部符号或节地址」筛出第 19、23、24 行 → 再逐行说引用的是 fun、.rodata、printf → 最后按机器代码字段形式判重定位方式（e8 + rel32 是 PC 相对，立即数是绝对地址）。最容易错在漏掉第 23 行、把循环常量当成重定位字段、把 call 的方式说反。',
  pitfalls: [
    '漏掉第 23 行 movl 的重定位字段',
    '把第 15、25、26 行的常量当成重定位字段',
    '把 call 的重定位方式写成绝对地址',
  ],
  unitLinks: ['u-5-3-1', 'u-5-3-2', 'u-5-4-1', 'u-5-4-2'],
  source: { tag: 'exam', bookRef: '卷面第六大题', note: '2018级试题答案.pdf 第 3 页；题面与随卷参考答案逐字取自转写笔记。' },
};

const Q7: Question = {
  questionId: 'pp-2018ji-Q7',
  originalNumber: '七',
  kind: 'calc',
  score: 4,
  pdfPage: 3,
  shared: `卷面第 1 页共用材料（第一~九大题共用）：${SHARED_STEM} 第 19 行指令为 8048456: e8 -- -- -- --   call 804841d <fun>。`,
  stem: '第 19 行指令的机器代码中，后 4 个字节依次是什么（用十六进制表示）？（4 分）',
  table: DISASM_MAIN,
  subQuestions: [
    {
      subId: 'pp-2018ji-Q7-1',
      originalNumber: '未编号',
      score: 4,
      prompt: '第 19 行指令的机器代码中，后 4 个字节依次是什么（用十六进制表示）？',
      analysis: [
        {
          title: '先定 PC',
          method: 'call 采用 PC 相对寻址，PC 指「下一条指令」的地址。第 19 行从 0x8048456 开始，e8 + 4 字节位移共 5 字节。',
          substitution: 'PC = 0x8048456 + 5 = 0x804845b',
          result: 'PC = 0x804845b',
        },
        {
          title: '求位移量',
          method: '转移目标地址 = PC + 位移量，所以位移量 = 转移目标地址 − PC。',
          substitution: '0x804841d − 0x804845b = −0x3e = −62',
          result: '位移量 = 0xffffffc2',
          basis: 'call rel32 的 PC 相对寻址',
        },
        {
          title: '按小端写字节',
          method: '32 位位移按小端（低字节在前）存放。',
          substitution: '0xFFFFFFC2 → c2 ff ff ff',
          result: '后 4 个字节依次是 c2、ff、ff、ff',
          basis: 'IA-32 小端字节序',
        },
      ],
      answer: {
        value:
          'call 指令采用 PC 相对寻址方式，转移目标地址=PC+位移量，因此，位移量=转移目标地址-PC=0x804841d-0x804845b=0xffffffc2，4 个字节依次是 c2、ff、ff 和 ff。',
        status: '随卷参考答案',
        origin: '2018级试题答案.pdf 第 3 页第七大题答案（红色文字）：「答：call 指令采用 PC 相对寻址方式……4 个字节依次是 c2、ff、ff 和 ff。（4 分）」',
      },
      verification:
        '独立核查：0x804845b − 0x804841d = 0x3e = 62，故位移为 −62；−62 的 32 位补码 = 0x100000000 − 0x3e = 0xFFFFFFC2，小端拆字节得 c2 ff ff ff，与卷面答案一致。',
      commonErrors: [
        '把 PC 取成 call 指令自身的地址 0x8048456（应取下一条指令地址）',
        '位移符号弄反（目标地址低于 PC，位移为负）',
        '按大端写成 ff ff ff c2',
      ],
      points: [
        { unitId: 'u-3-3-4', role: 'primary' },
        { unitId: 'u-3-2-3', role: 'secondary' },
        { unitId: 'u-2-5-2', role: 'secondary' },
      ],
    },
  ],
  summary:
    '看见 e8 + 4 字节位移 → 认出 call 用 PC 相对寻址 → PC 取下一条指令地址（0x8048456+5）→ 位移 = 目标 − PC = −62 → 按小端写 c2 ff ff ff。最容易错在 PC 取成指令自身地址、位移符号弄反、字节序写反。',
  pitfalls: ['PC 用成 0x8048456', '位移写成 +62', '字节序写反'],
  unitLinks: ['u-3-3-4', 'u-3-2-3', 'u-2-5-2'],
  source: { tag: 'exam', bookRef: '卷面第七大题', note: '2018级试题答案.pdf 第 3 页；题面与随卷参考答案逐字取自转写笔记。' },
};

const Q8: Question = {
  questionId: 'pp-2018ji-Q8',
  originalNumber: '八',
  kind: 'calc',
  score: 24,
  pdfPage: 3,
  shared: `卷面第 1 页共用材料（第一~九大题共用）：${SHARED_STEM} 页大小 4KB、主存地址位数 32 位、代码 Cache 4 路组相联、数据区 16KB、主存块 64B 均出自第 1 页题干。本题答案末段续到第 4 页。卷面本题整题带黄色高亮，高亮含义卷面未说明（未核实）。`,
  stem: '访问代码 Cache 时主存地址如何划分？虚页号和页内地址各占几位？fun 函数所有代码是否在同一个页面中？为什么？fun 函数所有代码是否在同一个主存块中？为什么？fun 函数代码所在主存块对应的 Cache 的组号是什么？在 j=0 的情况下调用 fun(j)时，执行 fun 函数前，main 函数的逻辑控制流是什么？此时执行 fun 函数过程中是否会发生代码 Cache 缺失？为什么？在 j=1 的情况下调用 fun(j)时，执行 fun 函数过程中是否可能发生代码 Cache 缺失？为什么？（24 分）',
  code: C_PROGRAM,
  table: DISASM_FULL,
  subQuestions: [
    {
      subId: 'pp-2018ji-Q8-1',
      originalNumber: '未编号',
      score: 3,
      prompt: '访问代码 Cache 时主存地址如何划分？',
      analysis: [
        {
          title: '先算 Cache 组数',
          method: '数据区 16KB，块大小 64B，4 路组相联：先算总块数，再除以相联度。',
          substitution: '16KB / (64B × 4) = 64 组',
          result: '共 64 组，组索引占 6 位',
        },
        {
          title: '再划主存地址',
          method: '块内地址 = log2(64) = 6 位；组索引 = log2(64) = 6 位；剩余高位是标记。',
          substitution: '32 − 6 − 6 = 20',
          result: '块内地址 6 位、组索引 6 位、高 20 位是标记',
        },
      ],
      answer: {
        value: 'Cache 共有 16KB/(64B×4)=64 组。因此，32 位主存地址中，块内地址占 6 位，组索引占 6 位，高 20 位是标记。',
        status: '随卷参考答案',
        origin: '2018级试题答案.pdf 第 3 页第八大题答案（红色文字）：「答：Cache 共有 16KB/(64B×4)=64 组。因此，32 位主存地址中，块内地址占 6 位，组索引占 6 位，高 20 位是标记。（3 分）」',
      },
      verification: '独立核查：16KB = 16384B，16384/64 = 256 块，256/4 = 64 组；2^6 = 64；标记 32 − 12 = 20 位。',
      commonErrors: [
        '把 16KB 当成总容量直接除以 64B，忘了除以 4 路（会算成 256 组）',
        '把块内地址算成 4 位或 8 位',
        '把标记算成 12 位',
      ],
      points: [
        { unitId: 'u-6-4-2', role: 'primary' },
        { unitId: 'u-6-4-1', role: 'secondary' },
      ],
    },
    {
      subId: 'pp-2018ji-Q8-2',
      originalNumber: '未编号',
      score: 2,
      prompt: '虚页号和页内地址各占几位？',
      analysis: [
        {
          title: '按页大小切虚拟地址',
          method: '页大小 4KB = 2^12 字节，所以页内地址占 12 位；虚拟地址共 32 位。',
          substitution: '32 − 12 = 20',
          result: '页内地址 12 位，虚页号 20 位',
        },
      ],
      answer: {
        value: '虚页地址 32 位，页大小为 4KB，因此，页内地址占 12 位，虚页号占 32-12=20 位。',
        status: '随卷参考答案',
        origin: '2018级试题答案.pdf 第 3 页第八大题答案（红色文字）：「虚页地址 32 位，页大小为 4KB，因此，页内地址占 12 位，虚页号占 32-12=20 位。（2 分）」',
      },
      commonErrors: ['把页内地址算成 10 位（按 1KB 算）', '把虚页号与主存块号混为一谈'],
      points: [
        { unitId: 'u-7-2-3', role: 'primary' },
        { unitId: 'u-7-2-1', role: 'secondary' },
      ],
    },
    {
      subId: 'pp-2018ji-Q8-3',
      originalNumber: '未编号',
      score: 2,
      prompt: 'fun 函数所有代码是否在同一个页面中？为什么？',
      analysis: [
        {
          title: '取 fun 的地址范围',
          method: 'fun 的代码是反汇编第 1~10 行，虚拟地址从 0x804841d 到 0x804843b。',
          result: '地址范围 0x804841d~0x804843b',
        },
        {
          title: '比较高 20 位（虚页号）',
          method: '虚页号 = 虚拟地址右移 12 位；只要高 20 位相同就在同一页。',
          substitution: '0x804841d >> 12 = 0x80484；0x804843b >> 12 = 0x80484',
          result: '高 20 位相同，fun 所有代码在同一个页面中',
        },
      ],
      answer: {
        value: 'fun 函数所有代码在同一个页面中。（1 分）因为 fun 函数的虚拟地址范围为 0x804841d~0x804843b，其中高 20 位虚拟地址相同，因而在同一页中。（1 分）',
        status: '随卷参考答案',
        origin: '2018级试题答案.pdf 第 3 页第八大题答案（红色文字）',
      },
      verification: '独立核查：0x804841d 与 0x804843b 的低 12 位分别是 0x41d、0x43b，页号都是 0x80484，落在同一页内。',
      commonErrors: [
        '只比较「地址差小于 4KB」就下结论（跨页边界时仍可能分属两页）',
        '把 fun 的末地址写成 0x804843c（那是 main 的入口）',
      ],
      points: [
        { unitId: 'u-7-2-3', role: 'primary' },
        { unitId: 'u-7-1-2', role: 'secondary' },
      ],
    },
    {
      subId: 'pp-2018ji-Q8-4',
      originalNumber: '未编号',
      score: 4,
      prompt: 'fun 函数所有代码是否在同一个主存块中？为什么？',
      dependsOn: 'pp-2018ji-Q8-3',
      analysis: [
        {
          title: '同一页只保证同一页框',
          method: 'fun 的代码在同一页面，装入内存后落在同一个页框，转换后的物理地址高 20 位一定相同；但一页 4KB 里有 64 个主存块，还要看页内地址的高 6 位。',
          result: '主存块号由物理地址的高 26 位决定',
        },
        {
          title: '看页内地址的高 6 位',
          method: '页内地址 12 位中，高 6 位是 Cache 组号（也就是主存块在页内的编号），低 6 位是块内地址。',
          substitution: '0x41d = 0100 00 01 1101B；0x43b = 0100 00 11 1011B；两者高 6 位都是 010000',
          result: '主存块号相同，fun 所有代码在同一个主存块中',
        },
      ],
      answer: {
        value:
          'fun 函数所有代码在同一个主存块中。（1 分）因为 fun 函数所有代码在同一页面中，装入内存后在同一个页框中，转换后的物理地址的高 20 位也一定相同；虚拟地址中低 12 位为页内地址，其中，高 6 位为 Cache 组号，低 6 位为块内地址；低 12 位地址 0x41d=0100 00 01 1101B，0x43b=0100 00 11 1011B，这两个 12 位页内地址的高 6 位都是 010000，因此，它们的主存块号是相同的。（3 分）',
        status: '随卷参考答案',
        origin: '2018级试题答案.pdf 第 3 页第八大题答案（红色文字）',
      },
      verification:
        '独立核查：0x41d = 1053，0x43b = 1083；1053 >> 6 = 16，1083 >> 6 = 16；该主存块覆盖页内偏移 0x400~0x43f，fun 的 0x41d~0x43b 全部落在其中。',
      commonErrors: [
        '只说「在同一页所以在同一块」——必须再看页内地址的高 6 位',
        '把 0x41d 的二进制写错（0x41d = 0100 0001 1101B）',
        '把页内高 6 位与低 6 位的角色弄反',
      ],
      points: [
        { unitId: 'u-6-4-2', role: 'primary' },
        { unitId: 'u-7-2-3', role: 'secondary' },
      ],
    },
    {
      subId: 'pp-2018ji-Q8-5',
      originalNumber: '未编号',
      score: 1,
      prompt: 'fun 函数代码所在主存块对应的 Cache 的组号是什么？',
      dependsOn: 'pp-2018ji-Q8-4',
      analysis: [
        {
          title: '把页内高 6 位读成组号',
          method: '组号 = 页内地址的高 6 位。',
          substitution: '010000B = 16',
          result: '映射到第 16 组',
        },
      ],
      answer: {
        value: '映射到的 Cache 组号为 16。',
        status: '随卷参考答案',
        origin: '2018级试题答案.pdf 第 3 页第八大题答案（红色文字）：「映射到的 Cache 组号为 16。（1 分）」',
      },
      commonErrors: ['把组号与主存块号混淆', '误用页内地址的低 6 位（那是块内地址）'],
      points: [
        { unitId: 'u-6-4-2', role: 'primary' },
        { unitId: 'u-6-4-1', role: 'secondary' },
      ],
    },
    {
      subId: 'pp-2018ji-Q8-6',
      originalNumber: '未编号',
      score: 4,
      prompt: '在 j=0 的情况下调用 fun(j)时，执行 fun 函数前，main 函数的逻辑控制流是什么？',
      analysis: [
        {
          title: '从 main 入口走到 jmp',
          method: 'main 从 0x804843c 开始（第 11 行 push %ebp，第 12~14 行卷面省略），第 15 行初始化 j，第 16 行 jmp 8048478 直接跳到循环条件。',
          result: '先执行 0x804843c~0x804844e',
        },
        {
          title: '执行循环条件',
          method: '第 26 行 cmpl $0x4, 0x1c(%esp) 与第 27 行 jle 804844f 在 0x8048478~0x804847e。',
          result: '再执行 0x8048478~0x804847e',
        },
        {
          title: '进入循环体并调用 fun',
          method: 'j=0 ≤ 4，jle 成立，跳到 0x804844f；第 17、18 行把 j 送到栈顶参数区，第 19 行 call fun（0x8048456~0x804845a）。',
          result: '然后执行 0x804844f~0x804845a，跳到 fun 的起始地址 0x804841d',
        },
      ],
      answer: {
        value: '在 j=0 的情况下调用 fun(j)时，执行 fun 前，main 函数的逻辑控制流是 0x804843c~0x804844e、0x8048478~0x804847e、0x804844f~0x804845a，然后跳到 fun 的起始地址 0x804841d 执行。',
        status: '随卷参考答案',
        origin: '2018级试题答案.pdf 第 3 页第八大题答案（红色文字）',
      },
      missing:
        '反汇编第 12~14 行在卷面上以「…」加虚线省略，未印出内容；答案中的 0x804844e 是第 16 行 jmp 指令的末地址，第 12~14 行的具体指令与地址无法在卷面上核对。',
      verification:
        '独立核查：第 16 行 0x804844d 的 jmp 是 2 字节（eb 29），末地址 0x804844e；第 26 行 0x8048478 的 cmpl 是 4 字节、第 27 行 0x804847d 的 jle 是 2 字节，末地址 0x804847e；第 19 行 0x8048456 的 call 是 5 字节，末地址 0x804845a。',
      commonErrors: [
        '把地址顺序写反（应先 0x804843c~0x804844e，再 0x8048478~0x804847e，最后 0x804844f~0x804845a）',
        '漏掉第 16 行的 jmp（循环条件排在循环体之后）',
        '把 0x804845a 写成 0x804845b（那是 call 之后的下一条指令地址）',
      ],
      points: [
        { unitId: 'u-4-2-2', role: 'primary' },
        { unitId: 'u-3-3-4', role: 'secondary' },
      ],
    },
    {
      subId: 'pp-2018ji-Q8-7',
      originalNumber: '未编号',
      score: 4,
      prompt: '此时执行 fun 函数过程中是否会发生代码 Cache 缺失？为什么？',
      dependsOn: 'pp-2018ji-Q8-5',
      analysis: [
        {
          title: '看 main 第一条指令的组号',
          method: 'main 的第一条指令 0x804843c 的低 12 位是 0x43c = 0100 00 11 1100B，前 6 位是 010000，与 fun 代码所在主存块的组号相同。',
          result: '执行 0x804843c 时，fun 代码所在的主存块已被一起调入代码 Cache 的第 16 组',
        },
        {
          title: '看其余 main 代码映射到哪一组',
          method: '其余执行过的 main 代码地址低 12 位的高 6 位都是 010001，即映射到第 17 组；4 路组相联下第 17 组的替换不会挤掉第 16 组。',
          result: '第 16 组中的 fun 代码不会被替换出来',
        },
        {
          title: '得结论',
          method: 'fun 的代码块在执行 fun 之前已在 Cache 中，且未被替换。',
          result: '执行 fun 过程中不会发生代码 Cache 缺失',
        },
      ],
      answer: {
        value:
          '此时，执行 fun 过程中不会发生代码 Cache 缺失。（1 分）因为 0x804843c 的后 12 位为 0100 00 11 1100，前 6 位与 fun 代码所在主存块对应的 Cache 组号相同。因此，在执行 0x804843c 处的指令时，已经把 fun 代码一起调入代码 Cache 的第 16 组。这种情况下，执行过的 main 代码除了映射到第 16 组的代码外，其余代码的地址的低 12 位中的高 6 位都是 0100 01，也即都映射到第 17 组。因而不会把第 16 组中的 fun 代码替换出来。（3 分）',
        status: '随卷参考答案',
        origin: '2018级试题答案.pdf 第 3 页第八大题答案（红色文字）',
      },
      verification:
        '独立核查：0x804843c 的块号 = 0x43c >> 6 = 16，块范围 0x400~0x43f，fun 的 0x41d~0x43b 正好在其中；0x8048445 的低 12 位高 6 位是 010001 = 17。注意：卷面未印出的第 12~14 行位于 0x804843d~0x8048444，其中 0x804843d~0x804843f 仍属第 16 组、0x8048440~0x8048444 属第 17 组，卷面答案把它们笼统归入第 17 组；无论哪种归属，都不影响「fun 的代码块已在第 16 组且未被替换」这一结论。',
      commonErrors: [
        '把「同一组」误当成「同一主存块」——需要同一主存块才会被一次调入',
        '忽略 4 路组相联：第 17 组的替换不影响第 16 组',
        '把 0x804843c 的低 12 位算错（0x43c = 0100 0011 1100B）',
      ],
      points: [
        { unitId: 'u-6-4-2', role: 'primary' },
        { unitId: 'u-6-4-3', role: 'secondary' },
      ],
    },
    {
      subId: 'pp-2018ji-Q8-8',
      originalNumber: '未编号',
      score: 4,
      prompt: '在 j=1 的情况下调用 fun(j)时，执行 fun 函数过程中是否可能发生代码 Cache 缺失？为什么？',
      dependsOn: 'pp-2018ji-Q8-5',
      analysis: [
        {
          title: '注意两次调用之间多了 printf',
          method: 'j=0 那次循环里已经调用过 printf，printf 的代码量远大于一个 Cache 块，执行期间很可能把第 16 组里的 fun 代码替换出去。',
          result: 'fun 的代码可能已不在 Cache 中',
        },
        {
          title: '看调 fun 之前最后执行的那条指令',
          method: '调用 fun 之前最靠近 fun 代码的是第 17 行（0x804844f），其地址低 12 位的高 6 位是 010001 = 17，与 fun 代码不在同一个主存块。',
          substitution: '0x44f = 0100 01 00 1111B，高 6 位 = 010001 = 17 ≠ 16',
          result: 'fun 的代码不能随第 17 行一起被装入 Cache',
        },
        {
          title: '得结论',
          method: '既可能被换出、又不能被顺带装入。',
          result: '执行 fun 代码过程中可能发生代码 Cache 缺失',
        },
      ],
      answer: {
        value:
          '在 j=1 的情况下调用 fun(j)时，执行 fun 函数过程中可能发生代码 Cache 缺失。（1 分）因为在执行 fun 函数前，已经调用过 printf 函数，在此过程中，fun 函数的代码很可能从 Cache 中被替换出来,而调用 fun 之前,最靠近 fun 代码的第 17 行指令地址低 12 位中的高 6 位为 0100 01=17，与 fun 代码不在同一个主存块，fun 的代码不能被一起装入 Cache，因而执行 fun 代码过程中可能发生代码 Cache 缺失。（3 分）',
        status: '随卷参考答案',
        origin: '2018级试题答案.pdf 第 3~4 页第八大题答案（红色文字，第一句在第 3 页，其余接第 4 页）',
      },
      verification: '独立核查：0x804844f 的低 12 位 = 0x44f = 0100 0100 1111B，高 6 位 = 010001 = 17 ≠ 16；代码 Cache 只有 64 组 4 路，执行 printf 期间第 16 组的内容确实可能被替换。',
      commonErrors: [
        '答成「一定不会缺失」，忽略 printf 期间可能发生的替换',
        '以为 j=1 与 j=0 情形完全相同，忽略中间多执行了一次 printf',
        '把第 17 行（0x804844f）误当成 fun 的代码',
      ],
      points: [
        { unitId: 'u-6-4-3', role: 'primary' },
        { unitId: 'u-6-4-1', role: 'secondary' },
      ],
    },
  ],
  summary:
    '先算 Cache 组数与主存地址划分（64 组，块内 6 位、组索引 6 位、标记 20 位）→ 再算虚拟地址的页内 12 位与虚页号 20 位 → 用高 20 位判同页、用页内高 6 位判同块并读出组号 16 → 再顺着 main 的指令地址走一遍控制流 → 最后讨论 j=0（fun 代码块已在第 16 组，不会缺失）与 j=1（printf 可能把它换出，可能缺失）。最容易错在把「同一页」当「同一块」、把「同一组」当「同一块」、忽略 printf 带来的替换。',
  pitfalls: [
    '组数算错（忘了除以 4 路）',
    '只比较高 20 位就断言同块',
    '把 0x41d / 0x43b 的二进制写错',
    'j=1 的情况漏掉 printf 期间的替换',
  ],
  unitLinks: ['u-6-4-1', 'u-6-4-2', 'u-6-4-3', 'u-7-1-2', 'u-7-2-1', 'u-7-2-3', 'u-4-2-2', 'u-3-3-4'],
  source: { tag: 'exam', bookRef: '卷面第八大题', note: '2018级试题答案.pdf 第 3~4 页；题面与随卷参考答案逐字取自转写笔记。' },
};

const Q9: Question = {
  questionId: 'pp-2018ji-Q9',
  originalNumber: '九',
  kind: 'short',
  score: 7,
  pdfPage: 4,
  shared: `卷面第 1 页共用材料（第一~九大题共用）：${SHARED_STEM} 本题依据是第 24 行 call 80482f0 <printf@plt>。`,
  stem: '简述第 1 次执行 printf 函数的整个过程，并说明第 2 次以后执行 printf 函数的过程与第 1 次执行过程有什么不同。（150 字左右）（7 分）',
  table: DISASM_MAIN,
  subQuestions: [
    {
      subId: 'pp-2018ji-Q9-1',
      originalNumber: '未编号',
      score: 7,
      prompt: '简述第 1 次执行 printf 函数的整个过程，并说明第 2 次以后执行 printf 函数的过程与第 1 次执行过程有什么不同。（150 字左右）',
      analysis: [
        {
          title: '第 1 次：先做延迟绑定',
          method: '第 1 次执行 printf 需要先执行动态链接的延迟绑定代码，对 printf 进行重定位，把 printf 的首地址填进对应的 GOT 表项，然后才转到 printf 执行。',
          result: 'printf 的入口地址被填入 GOT',
          basis: '教材 5.5.4 位置无关代码。题设采用 PLT/GOT 经典延迟绑定路径。',
        },
        {
          title: '第 1 次：从用户态陷入内核',
          method: '按本卷的 IA-32 输出路径，刷新缓冲时由 write 封装中的 int 0x80 转入内核入口 system_call。一般情况下，缓冲的存在使 printf 和 write 的次数不必相等。',
          substitution: '系统调用号 4 → sys_write',
          result: '由 system_call 按系统调用号跳到 sys_write',
        },
        {
          title: '第 1 次：内核里的 I/O 分层',
          method: '在内核里依次经过设备无关层、设备驱动程序层，由驱动程序驱动 I/O 外设完成输出。',
          result: '输出经设备无关层 → 驱动程序层 → I/O 外设',
        },
        {
          title: '第 2 次以后：省掉重定位',
          method: 'GOT 表项已经填好，第 2 次以后执行 printf 无需再进行重定位，其余路径（write 系统调用、内核各层）不变。',
          result: '差别只在不再做延迟绑定重定位',
        },
      ],
      answer: {
        value:
          '第 1 次执行 printf 函数，需要执行动态链接延迟绑定代码，以对 printf 函数进行重定位，将 printf 函数的首地址填到对应的 GOT 表项中，然后转到 printf 函数执行。printf 函数最终要调用 write 系统调用封装函数，其中有一条 int 0x80 指令，执行该指令后就陷入内核执行系统调用处理程序 system_call，然后，根据系统调用号 4，跳转到 sys_write 执行，在内核经过设备无关层、设备驱动程序层，通过驱动 I/O 外设进行 I/O 处理。第 2 次以后执行 printf 函数无需进行重定位。',
        status: '随卷参考答案',
        origin: '2018级试题答案.pdf 第 4 页第九大题答案（红色文字，整段末尾标注（7 分））',
      },
      missing:
        '卷面把两问合成一条题干，随卷参考答案只有一段文字、只在末尾标注（7 分），未按两问分别标分；两问各自的分值未核实。',
      commonErrors: [
        '把延迟绑定说成「每次调用都要重定位」',
        '漏掉 int 0x80 陷入内核与系统调用号 4（sys_write）',
        '漏掉设备无关层与设备驱动程序层',
        '把第 2 次以后的差别说成「不需要系统调用」（仍然要 write，只是省掉重定位）',
        '把 PLT 桩当成 printf 本体',
      ],
      points: [
        { unitId: 'u-5-5-4', role: 'primary' },
        { unitId: 'u-8-3-3', role: 'primary' },
        { unitId: 'u-9-2-4', role: 'primary' },
        { unitId: 'u-9-2-3', role: 'primary' },
        { unitId: 'u-9-3-1', role: 'secondary' },
        { unitId: 'u-9-3-2', role: 'secondary' },
      ],
    },
  ],
  summary:
    '看见 call printf@plt → 第 1 次要走延迟绑定（把 printf 首地址填进 GOT）→ printf 内部经 write 封装函数的 int 0x80 陷入内核 → system_call 按系统调用号 4 调 sys_write → 内核里经设备无关层、设备驱动程序层驱动外设 → 第 2 次以后只省掉重定位这一步。最容易错在漏掉系统调用号 4、漏掉内核的两层软件、把差别说成「不再需要系统调用」。',
  pitfalls: [
    '漏掉延迟绑定这一步（这是两问差别所在）',
    '漏掉 int 0x80 与 system_call',
    '漏掉设备无关层与设备驱动程序层',
    '字数严重不足（卷面要求 150 字左右）',
  ],
  unitLinks: ['u-5-5-4', 'u-8-3-3', 'u-9-2-3', 'u-9-2-4', 'u-9-3-1', 'u-9-3-2'],
  source: { tag: 'exam', bookRef: '卷面第九大题', note: '2018级试题答案.pdf 第 4 页；题面与随卷参考答案逐字取自转写笔记。' },
};

const Q10: Question = {
  questionId: 'pp-2018ji-Q10',
  originalNumber: '十',
  kind: 'choice',
  score: 20,
  pdfPage: 4,
  stem: '选择题（每小题 2 分，共 20 分）',
  subQuestions: [
    {
      subId: 'pp-2018ji-Q10-1',
      originalNumber: '1',
      score: 2,
      prompt:
        '考虑以下 C 语言代码：\nint i=-129;\nunsigned short usi=i;\n执行上述程序段后，usi 的值是（  ）。\nA. $2^{15}-129$\nB. $2^{16}-129$\nC. $2^{31}-129$\nD. $2^{32}-129$',
      analysis: [
        {
          title: '先求 -129 的 32 位补码',
          method: 'i 是 int，先按 32 位补码表示。',
          substitution: '-129 的 32 位补码 = 0xFFFFFF7F',
          result: '0xFFFFFF7F',
        },
        {
          title: '再按目标类型截断',
          method: '赋给 unsigned short 时保留低 16 位并按无符号解释，相当于对 2^16 取模。',
          substitution: '低 16 位 0xFF7F = 65407 = 2^16 − 129',
          result: 'usi = 65407，选 B',
          basis: 'C 语言中带符号整数转换为无符号短整型按模 2^16 截断',
        },
      ],
      answer: {
        value: 'B（2^16−129，即 65407）',
        status: '随卷参考答案',
        origin: '2018级试题答案.pdf 第 4 页第十大题第 1 小题括号内红色字母 B',
      },
      verification: '独立核查：0x10000 − 129 = 65407 = 0xFF7F，与截断结果一致。',
      commonErrors: [
        '选 A（按 15 位算，误以为符号位占 1 位）',
        '选 C 或 D（按 32 位无符号算，忘了目标类型是 16 位）',
        '忘记截断，直接把 -129 当无符号数',
      ],
      points: [
        { unitId: 'u-2-2-2', role: 'primary' },
        { unitId: 'u-2-6-3', role: 'secondary' },
      ],
    },
    {
      subId: 'pp-2018ji-Q10-2',
      originalNumber: '2',
      score: 2,
      prompt: '-3.75 采用 IEEE 754 单精度浮点数格式表示的结果（十六进制形式）是（  ）。\nA. 4070 0000H\nB. 40F0 0000H\nC. C070 0000H\nD. C0F0 0000H',
      analysis: [
        {
          title: '规格化',
          method: '3.75 = 11.11B = 1.111B × 2^1；因为是负数，符号位为 1。',
          result: 'S=1，E=1，尾数 = 1110000…',
        },
        {
          title: '求阶码并拼位串',
          method: '单精度阶码偏置 127，E=1 时阶码 = 128 = 1000 0000B。',
          substitution: '1 10000000 11100000000000000000000B',
          result: 'C070 0000H，选 C',
        },
      ],
      answer: {
        value: 'C（C070 0000H）',
        status: '随卷参考答案',
        origin: '2018级试题答案.pdf 第 4 页第十大题第 2 小题括号内红色字母 C',
      },
      verification: '独立核查：0xC0700000 = 1 10000000 1110000…；阶码 128 − 127 = 1，1.111B × 2 = 11.11B = 3.75，符号位 1 → −3.75。',
      commonErrors: [
        '符号位漏掉（会选 A 或 B）',
        '尾数多写一位变成 1.1111（会选 B 或 D）',
        '阶码偏置用成 128 而不是 127',
      ],
      points: [
        { unitId: 'u-2-3-3', role: 'primary' },
        { unitId: 'u-2-3-2', role: 'secondary' },
      ],
    },
    {
      subId: 'pp-2018ji-Q10-3',
      originalNumber: '3',
      score: 2,
      prompt:
        '假设 R[ax]= DFF0H，R[bx]=6EF5H，执行指令“subw %bx, %ax”后，各标志为（  ）。\nA. OF=1，SF=0，CF=0\nB. OF=0，SF=1，CF=0\nC. OF=1，SF=0，CF=1\nD. OF=0，SF=1，CF=1',
      analysis: [
        {
          title: '先算结果',
          method: 'subw %bx, %ax 是 AX ← AX − BX，按 16 位运算。',
          substitution: '0xDFF0 − 0x6EF5 = 0x70FB',
          result: '结果 0x70FB，最高位为 0 → SF=0',
        },
        {
          title: '再判溢出与借位',
          method: '按带符号看：0xDFF0 = −8208，0x6EF5 = 28405，相减得 −36613，超出 16 位带符号范围 → OF=1；按无符号看 0xDFF0 > 0x6EF5，没有借位 → CF=0。',
          result: 'OF=1，SF=0，CF=0，选 A',
        },
      ],
      answer: {
        value: 'A（OF=1，SF=0，CF=0）',
        status: '随卷参考答案',
        origin: '2018级试题答案.pdf 第 4 页第十大题第 3 小题括号内红色字母 A',
      },
      verification:
        '独立核查：−8208 − 28405 = −36613 < −32768 → OF=1；结果 0x70FB = 28923 > 0 → SF=0；0xDFF0 = 57328 ≥ 0x6EF5 = 28405 → 无借位 CF=0。',
      commonErrors: [
        '把 CF 与 OF 混为一谈（CF 看无符号借位，OF 看带符号溢出）',
        '把减法方向弄反（AT&T 写法是 AX − BX）',
        '把 SF 判成 1（结果最高位是 0）',
      ],
      points: [
        { unitId: 'u-3-3-2', role: 'primary' },
        { unitId: 'u-2-6-4', role: 'secondary' },
      ],
    },
    {
      subId: 'pp-2018ji-Q10-4',
      originalNumber: '4',
      score: 2,
      prompt:
        '假设 R[eax]=0000 01F3H，R[ebx]=EF89 0010H，执行指令“mulw %bx”后，寄存器内容变化为（  ）。\nA. R[eax]=0000 1F30H，R[dx]=0000H\nB. R[eax]=0000 0000H，R[dx]=1F30H\nC. R[eax]=0000 1F30H，R[bx]=0000H\nD. R[eax]=0000 1F30H，其余不变',
      analysis: [
        {
          title: '取操作数',
          method: 'mulw 是 16 位无符号乘法，被乘数隐含在 AX，第二个操作数是 BX（ebx 的低 16 位），结果放 DX:AX。',
          substitution: 'AX = 0x01F3 = 499；BX = 0x0010 = 16',
          result: '499 × 16 = 7984 = 0x1F30',
        },
        {
          title: '写回寄存器',
          method: '32 位乘积 0x00001F30 的高 16 位进 DX、低 16 位进 AX；mulw 不改 BX。',
          result: 'R[eax] = 0000 1F30H，R[dx] = 0000H，选 A',
        },
      ],
      answer: {
        value: 'A（R[eax]=0000 1F30H，R[dx]=0000H）',
        status: '随卷参考答案',
        origin: '2018级试题答案.pdf 第 4 页第十大题第 4 小题括号内红色字母 A',
      },
      verification: '独立核查：499 × 16 = 7984 = 0x1F30；高 16 位为 0，故 DX = 0000H；mulw 只写 DX 与 AX，不写 BX，故 C、D 错；B 把高低位放反。',
      commonErrors: [
        '把 BX 取成 0xEF89（应取 ebx 的低 16 位 0x0010）',
        '以为结果写回 BX',
        '把 32 位乘法的结果位置套到 16 位乘法上',
      ],
      points: [
        { unitId: 'u-3-3-2', role: 'primary' },
        { unitId: 'u-2-6-5', role: 'secondary' },
      ],
    },
    {
      subId: 'pp-2018ji-Q10-5',
      originalNumber: '5',
      score: 2,
      prompt:
        '指令序列如下（左边为指令地址，中间为机器代码，右边为汇编指令）：\n804857c   39 c2      cmpl   %eax, %edx\n804857e   7e f8      jbe    xxxxxxxx\n若执行到上述 cmpl 指令时，R[edx]=80，R[eax]=68，则 jbe 指令执行后将会执行（  ）处指令。\nA. 8048572\nB. 8048576\nC. 8048578\nD. 8048580',
      analysis: [
        {
          title: '先算 cmpl 置的标志',
          method: 'cmpl %eax, %edx 用 EDX 减 EAX 并只设置标志。',
          substitution: '80 − 68 = 12 ≠ 0，且 80 > 68 无借位',
          result: 'ZF=0，CF=0',
        },
        {
          title: '再判 jbe 是否跳转',
          method: 'jbe 是无符号「小于等于」跳转，条件是 CF=1 或 ZF=1；两个条件都不成立，不跳转，顺序执行 jbe 的下一条指令。',
          substitution: 'jbe 在 0x804857e，占 2 字节，下一条指令地址 = 0x8048580',
          result: '执行 0x8048580 处指令，选 D',
        },
      ],
      answer: {
        value: 'D（8048580）',
        status: '随卷参考答案',
        origin: '2018级试题答案.pdf 第 4 页第十大题第 5 小题括号内红色字母 D',
      },
      verification:
        '独立核查：jbe 机器代码 7e f8，rel8 = 0xf8 = −8，若跳转目标 = 0x8048580 − 8 = 0x8048578（选项 C）；本题不跳转，所以顺序执行 0x8048580。',
      commonErrors: [
        '把 jbe 当成有符号比较 jle',
        '忘记 cmpl 是用 EDX 减 EAX（AT&T 源操作数在左）',
        '把「不跳转时的下一条地址」错算成 0x8048578',
      ],
      points: [
        { unitId: 'u-3-3-4', role: 'primary' },
        { unitId: 'u-3-3-2', role: 'secondary' },
      ],
    },
    {
      subId: 'pp-2018ji-Q10-6',
      originalNumber: '6',
      score: 2,
      prompt:
        '假定静态 int 型二维数组 b 和指针数组 pb 的声明如下：\nstatic int b[4][4]={ {2, 9, -1, 5}, {3, 1, -6, 2 }, {0, 23, 0, 10},{0, 20, 3, 12}};\nstatic int *pb[4]={b[0], b[1], b[2], b[3]};\n若 b 的首地址为 0x8049820，则&pb[0]和 pb[2]分别是（  ）。\nA. 0x8049860、0x8049840\nB. 0x8049884、0x8049840\nC. 0x8049860、0x8049868\nD. 0x8049884、0x8049868',
      analysis: [
        {
          title: '先算 b 占多大',
          method: 'b 是 int[4][4]，共 16 个 int，每个 4 字节。',
          substitution: '16 × 4 = 64 字节；0x8049820 + 64 = 0x8049860',
          result: '&pb[0] = 0x8049860（pb 紧跟在 b 之后）',
        },
        {
          title: '再算 pb[2] 里存的值',
          method: 'pb[2] 是指针数组第 3 个元素存的值，即 b[2] 的首地址；每行 4 个 int = 16 字节。',
          substitution: '0x8049820 + 2 × 16 = 0x8049840',
          result: 'pb[2] = 0x8049840',
        },
        {
          title: '分清 pb[2] 与 &pb[2]',
          method: '&pb[2] 是 pb 数组第 3 个元素自己的地址 = 0x8049868；题目问的是 pb[2] 的值。',
          result: '选 A',
        },
      ],
      answer: {
        value: 'A（0x8049860、0x8049840）',
        status: '随卷参考答案',
        origin: '2018级试题答案.pdf 第 4 页第十大题第 6 小题括号内红色字母 A',
      },
      verification:
        '独立核查：b 占 0x8049820~0x804985f；pb[4] 每个元素 4 字节，&pb[0] = 0x8049860、&pb[1] = 0x8049864、&pb[2] = 0x8049868；pb[2] 存的值是 b[2] = 0x8049820 + 32 = 0x8049840。注意：&pb[0] = 0x8049860 依赖「pb 紧接在 b 之后分配」这一卷面隐含前提。',
      commonErrors: [
        '把 pb[2] 当成 &pb[2]（0x8049868）',
        '把 b[2] 的偏移算成 2×4（按元素）而不是 2×16（按行）',
        '把 &pb[0] 算成 0x8049884（与 b 的 64 字节不符）',
      ],
      points: [
        { unitId: 'u-4-3-1', role: 'primary' },
        { unitId: 'u-2-5-2', role: 'secondary' },
      ],
    },
    {
      subId: 'pp-2018ji-Q10-7',
      originalNumber: '7',
      score: 2,
      prompt:
        '假定一个磁盘的转速为 7200RPM，磁盘的平均寻道时间为 8ms，内部数据传输率为 4MB/s，不考虑排队等待时间，则读一个 512B 扇区的平均时间大约为（  ）。\nA. 12.16ms\nB. 12.29ms\nC. 16.32ms\nD. 16.46ms',
      analysis: [
        {
          title: '算平均旋转延迟',
          method: '7200RPM = 每秒 120 转，转一圈 1/120 s ≈ 8.33ms，平均旋转延迟取半圈。',
          substitution: '0.5 × 60/7200 s = 4.167ms',
          result: '平均旋转延迟 ≈ 4.17ms',
        },
        {
          title: '算传输时间',
          method: '传输时间 = 数据量 ÷ 内部数据传输率。',
          substitution: '512B ÷ 4MB/s ≈ 0.128ms',
          result: '≈ 0.13ms',
        },
        {
          title: '三项相加',
          method: '平均访问时间 = 平均寻道时间 + 平均旋转延迟 + 传输时间。',
          substitution:
            '按 1MB = 10^6 B：8 + 4.167 + 0.128 = 12.295ms；按 1MB = 2^20 B：8 + 4.1667 + 0.1221 = 12.2888ms',
          result: '合计约 12.29~12.30ms，四个选项中只有 B（12.29ms）与计算值相符，选 B',
        },
      ],
      answer: {
        value: 'B（12.29ms）',
        status: '随卷参考答案',
        origin: '2018级试题答案.pdf 第 4 页第十大题第 7 小题括号内红色字母 B',
      },
      verification: '独立核查：8 + 4.167 + 0.128 = 12.295 ≈ 12.29ms；若按 4MB = 4×2^20 B 计，传输时间 0.122ms，合计 12.289ms，同样落在 B。',
      commonErrors: [
        '把旋转延迟算成一整圈（约 8.33ms），会落到 C 或 D',
        '漏掉传输时间',
        '把 7200RPM 当成每秒 7200 转',
      ],
      points: [
        { unitId: 'u-6-3-2', role: 'primary' },
        { unitId: 'u-6-3-1', role: 'secondary' },
      ],
    },
    {
      subId: 'pp-2018ji-Q10-8',
      originalNumber: '8',
      score: 2,
      prompt: '以下选项中，不属于“故障”类的异常是（  ）。\nA. 非法指令操作码\nB. 整数除 0\nC. 断点设置\nD. 缺页',
      analysis: [
        {
          title: '先回忆异常分类',
          method: 'IA-32 把异常分为故障（fault）、陷阱（trap）、中止（abort）；故障处理完后重新执行出错的那条指令。',
          result: '非法指令操作码、整数除 0、缺页都是故障',
        },
        {
          title: '找出不属于故障的一项',
          method: '断点设置（INT3）属于陷阱：返回地址指向下一条指令，不重新执行断点指令。',
          result: '选 C',
        },
      ],
      answer: {
        value: 'C（断点设置）',
        status: '随卷参考答案',
        origin: '2018级试题答案.pdf 第 4 页第十大题第 8 小题括号内红色字母 C',
      },
      commonErrors: [
        '把缺页当成陷阱（缺页是典型故障，处理后重新执行同一条指令）',
        '把断点设置当成故障',
        '把「非法指令操作码」与「非法操作数」混为一谈',
      ],
      points: [
        { unitId: 'u-8-2-2', role: 'primary' },
        { unitId: 'u-8-2-1', role: 'secondary' },
      ],
    },
    {
      subId: 'pp-2018ji-Q10-9',
      originalNumber: '9',
      score: 2,
      prompt: '以下事件中，不会引起从用户态陷入内核态的是（  ）。\nA. 发生缺页\nB. DMA 传送完成\nC. 发生 cache 缺失\nD. 按“Ctrl+C”键',
      analysis: [
        {
          title: '逐项判是否需要操作系统介入',
          method: '缺页是故障（要操作系统调页）；DMA 传送完成是硬件中断；按 Ctrl+C 由键盘中断触发，再由内核向进程发信号——三者都会陷入内核。',
          result: 'A、B、D 都会陷入内核',
        },
        {
          title: '找出例外',
          method: 'cache 缺失完全由硬件（Cache 控制器）在 Cache 与主存之间完成传送，CPU 不需要操作系统介入。',
          result: '选 C',
        },
      ],
      answer: {
        value: 'C（发生 cache 缺失）',
        status: '随卷参考答案',
        origin: '2018级试题答案.pdf 第 4 页第十大题第 9 小题括号内红色字母 C',
      },
      commonErrors: [
        '以为 cache 缺失也要操作系统调块（Cache 与主存之间的传送由硬件完成）',
        '把 DMA 传送完成当成不陷入（它是中断）',
        '把 Ctrl+C 当成纯用户态事件',
      ],
      points: [
        { unitId: 'u-8-2-1', role: 'primary' },
        { unitId: 'u-6-4-1', role: 'secondary' },
      ],
    },
    {
      subId: 'pp-2018ji-Q10-10',
      originalNumber: '10',
      score: 2,
      prompt: '以下程序中，不在内核态运行的是（  ）。\nA. 命令行解释程序\nB. 设备驱动程序\nC. 系统调用服务例程\nD. 中断服务程序',
      analysis: [
        {
          title: '先分清内核态与用户态的代码',
          method: '设备驱动程序、系统调用服务例程、中断服务程序都是操作系统内核的组成部分，在内核态运行。',
          result: 'B、C、D 在内核态',
        },
        {
          title: '找出例外',
          method: '命令行解释程序（shell）是普通用户程序，运行在用户态，通过系统调用请求内核服务。',
          result: '选 A',
        },
      ],
      answer: {
        value: 'A（命令行解释程序）',
        status: '随卷参考答案',
        origin: '2018级试题答案.pdf 第 4 页第十大题第 10 小题括号内红色字母 A',
      },
      commonErrors: [
        '以为 shell 是内核的一部分',
        '把系统调用服务例程当成用户态库函数',
        '把中断服务程序当成用户态',
      ],
      points: [
        { unitId: 'u-9-1', role: 'primary' },
        { unitId: 'u-9-3-2', role: 'secondary' },
      ],
    },
  ],
  summary:
    '十道选择题各 2 分，覆盖数据表示（第 1、2 题）、算术指令与标志位（第 3、4 题）、条件跳转与数组寻址（第 5、6 题）、磁盘性能（第 7 题）、异常分类与内核态（第 8~10 题）。做题时先看清操作数宽度与 AT&T 的源/目的顺序，再动笔算。',
  pitfalls: [
    '第 3、4 题看清 subw / mulw 是 16 位运算',
    '第 5 题别把 jbe 当成 jle',
    '第 6 题分清 pb[2] 与 &pb[2]',
    '第 7 题旋转延迟要取半圈',
  ],
  unitLinks: ['u-2-2-2', 'u-2-3-3', 'u-3-3-2', 'u-3-3-4', 'u-4-3-1', 'u-6-3-2', 'u-8-2-1', 'u-8-2-2', 'u-9-1'],
  source: {
    tag: 'exam',
    bookRef: '卷面第十大题',
    note: '2018级试题答案.pdf 第 4 页；题面与随卷参考答案逐字取自转写笔记，卷面括号内的红色答案字母已移入各小问的「答案」栏。',
  },
};

/* ------------------------------------------------------------------ */
/* 试卷                                                                */
/* ------------------------------------------------------------------ */

const paper: Paper = {
  paperId: 'pp-2018ji',
  title: '计算机系统基础（A 卷）',
  subtitle: '2019—2020 学年第 1 学期 · 年级 2018 · 计算机科学与技术 · 开卷',
  guide: {
    title: '2018 级计算机系统基础 A 卷逐题精讲',
    file: './papers/pp-2018ji-guide.md',
    filename: '2018级计算机系统基础A卷逐题精讲.md',
    aliases: ['2018级A卷', '2018级逐题精讲', '2018精讲', '2018级精讲'],
    anchors: {
      ...Object.fromEntries([Q1,Q2,Q3,Q4,Q5,Q6,Q7,Q8,Q9].map((q,i)=>[q.questionId,'q'+(i+1)])),
      [Q10.questionId]: 'choices',
      ...Object.fromEntries(Q10.subQuestions.map(sub=>[sub.subId,'m'+sub.originalNumber])),
    },
  },
  sourceFile: '2018级试题答案.pdf',
  pages: 4,
  totalScore: null,
  dataStatus: 'partial',
  limitations: [
    '卷面未印总分，也未印考试时间；卷头「分数」表为空白。本文件 totalScore 写 null。卷面各题标注分值相加为 100 分（2+10+2+7+16+8+4+24+7+20）。',
    '第一~九大题的设问在卷面上没有单独编号，题干上也没有逐问标分；本文件的小问拆分依据是随卷参考答案各行括注的分值（如「（1 分）」「（2 分）」），拆分方式未必与命题意图一致。',
    '卷面第四、六、八大题与选择题第 2、3、5、6、7 小题带黄色高亮，卷面没有任何说明文字，高亮含义未核实。',
    '卷面内部命名不一致：第 1 页共用材料写 test.c 与 test，第 2 页第二大题写 test1.c、第五大题写可执行文件 test1，卷面未作说明。',
    '反汇编第 12~14 行在卷面上以「…」加虚线省略，未印出内容；第 7 行的立即数与后 4 个字节、第 19 行的后 4 个字节是卷面有意隐去（供考生作答），不是扫描不清。',
    '第五大题开头的「可执行文件 test1 的执行结果为：…」四行输出以黑色文字排在题干位置，未见「答：」标记，是否属于答案区未核实；本文件按题干处理。',
    '第九大题可沿 5.5.4 的 PLT/GOT、8.3.3 的系统调用和 9.3 的设备软件层依次复习。',
    '卷面 4 页均未印页码，pdfPage 按 PDF 页序填写。',
  ],
  overview: {
    structure:
      '全卷十大题，共 37 个小问。第一~九大题共用第 1 页的一段题干、一段 C 程序和一段 objdump 反汇编（test.c / test）；第十大题是 10 道选择题（每题 2 分）。题型分布：简答 6 道（一、二、三、五、六）、作图 1 道（四）、计算 2 道（七、八）、简述 1 道（九）、选择 1 大题（十）。',
    pointDistribution:
      '卷面各题标注分值：一 2 分、二 10 分、三 2 分、四 7 分、五 16 分、六 8 分、七 4 分、八 24 分、九 7 分、十 20 分，相加 100 分（卷面本身未印总分）。按内容归类：链接与重定位（一、六、七）、指令与机器级表示（二、三、四，以及选择题第 3~6 题）、异常与存储保护（五，以及选择题第 8~9 题）、Cache 与虚拟存储地址划分（八）、I/O 与系统调用（九，以及选择题第 10 题）、数据表示（选择题第 1~2 题）、磁盘性能（选择题第 7 题）。',
    perQuestionOneLine: [
      { questionId: 'pp-2018ji-Q1', line: '0x8048530 处是 -19.5 的双精度机器数，属 .rodata 节。' },
      { questionId: 'pp-2018ji-Q2', line: '第 7 行是立即寻址写「基址+比例变址+位移量」目的操作数（用户栈中的 a[i]），立即数 0xfffffc04，机器代码后 4 字节 04 fc ff ff。' },
      { questionId: 'pp-2018ji-Q3', line: '整数返回值在 EAX（AX/AH），浮点返回值在浮点寄存器栈顶 ST0。' },
      { questionId: 'pp-2018ji-Q4', line: 'fun 的栈帧 16 字节：EBP 指向保存的旧 EBP 之下，ESP 指向 EBP−16，a[1]、a[0]、d[0] 自上而下排列。' },
      { questionId: 'pp-2018ji-Q5', line: '段故障的中断类型号 13、信号 SIGSEGV；按「地址转换 → 保护错检测 → 异常响应（IDT、内核栈、CR2）→ Linux 发信号处理」三步说明。' },
      { questionId: 'pp-2018ji-Q6', line: '第 19、23、24 行有重定位字段，分别引用 fun、.rodata、printf；movl 用绝对地址方式，两条 call 用 PC 相对地址方式。' },
      { questionId: 'pp-2018ji-Q7', line: 'call 的 PC 是 0x804845b，位移量 0xffffffc2，后 4 个字节 c2 ff ff ff。' },
      { questionId: 'pp-2018ji-Q8', line: 'Cache 64 组（块内 6 位、组索引 6 位、标记 20 位），虚页号 20 位；fun 代码同页同块、映射到第 16 组；j=0 不会缺失，j=1 可能缺失。' },
      { questionId: 'pp-2018ji-Q9', line: '第 1 次 printf 要先做延迟绑定重定位，再经 write 的 int 0x80 陷入内核，由设备无关层与驱动程序层完成输出；第 2 次以后不再重定位。' },
      { questionId: 'pp-2018ji-Q10', line: '十道选择题答案依次为 B、C、A、A、D、A、B、C、C、A。' },
    ],
    easyLosses: [
      '第二、七大题都要把「下一条指令地址」当 PC 来算相对位移，直接用指令自身地址会整题错。',
      '第二大题的目的操作数寻址方式漏写比例变址 EAX×4（该项占 2 分）。',
      '第六大题最容易漏掉第 23 行 movl 的重定位字段。',
      '第八大题把「同一页」当成「同一主存块」，漏看页内地址的高 6 位。',
      '第五大题要按「检测 → 响应 → 处理」三步写，漏掉 CR2 或漏掉信号处理程序这一层最易失分。',
      '选择题第 3、4 题要看清操作数宽度（subw / mulw 是 16 位）与 AT&T 的源/目的顺序。',
    ],
    reviewRoute: [
      '先把第 1 页的 C 程序与反汇编读通：能说出 fun 的栈帧布局、每条指令的寻址方式与作用。',
      '再按「机器级表示 → 链接 → 异常 → Cache」的顺序过第二、三、四、六、七大题。',
      '第五大题单独按「地址转换 → 保护错检测 → 异常响应（IDT / 内核栈 / CR2）→ Linux 信号处理」四步默写一遍。',
      '第八大题先算 Cache 组数与地址划分，再算 fun 代码的页号、块号与组号，最后讨论 j=0 与 j=1 两次调用。',
      '第九大题结合 I/O 层次（用户层 → 设备无关层 → 驱动程序层 → 中断处理程序）复述 printf 的执行路径。',
      '最后用第十大题 10 道选择题查漏：数据表示、标志位、条件跳转、数组地址、磁盘时间、异常分类与内核态。',
    ],
  },
  questions: [Q1, Q2, Q3, Q4, Q5, Q6, Q7, Q8, Q9, Q10],
  gaps: [
    'pp-2018ji-Q8-6：反汇编第 12~14 行在卷面上以「…」加虚线省略，未印出内容；随卷答案给出的 0x804844e 是第 16 行 jmp 指令的末地址，第 12~14 行的具体指令与地址无法在卷面上核对。',
    'pp-2018ji-Q9-1：卷面把两问合成一条题干，随卷参考答案只有一段文字、只在末尾标注（7 分），两问各自的分值未核实。',
  ],
  source: {
    tag: 'exam',
    bookRef: '2018级试题答案.pdf',
    note: '原卷为 4 页扫描件（无文字层）。题面与随卷参考答案逐字取自本卷转写笔记，并已在本地渲染全部 4 页逐页核对卷头、共用题干、C 程序、反汇编、各大题题干与随卷红色答案、第十大题选项与答案字母。',
  },
};

export default paper;
