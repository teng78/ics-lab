/**
 * 2021 年期末试卷（卷面标题「考试科目名称　计算机系统基础　（A 卷）」）。
 *
 * 题面来源：原卷 ICS-2021期末.pdf（4 页），逐页转写笔记 materials/notes/papers/pp-2021.md，
 * 并对 PDF 第 1、2、3、4 页做过本地单页渲染复核。
 * 本卷 4 页卷面均未印任何参考答案，全部小问 answer.status 记为「独立推导」。
 */

import type { Paper } from '../../types';

/** m1.c 源程序（PDF 第 2 页左栏，逐行转写） */
const M1_C: string[] = [
  'struct Record {',
  '   char key;',
  '   union {',
  '      char b[8];',
  '      short w[4];',
  '   } data;',
  '   struct Record *next;',
  '};',
  '',
  'struct Record ST[256] = {',
  '   {0x12, {0xfe, 0xdc, 0xba, 0x98,',
  '0x76, 0x54, 0x32, 0x10}, &ST[1]},',
  '   {0xcd, {0x00, 0x00, 0x00, 0x64,',
  '0x22, 0xac, 0xc2, 0x41}, &ST[2]},',
  '   /* 其他初始值，各结构 key 值不同 */',
  '   /* 下方数组最后一个结构的初始值 */',
  '   {0xab, {0x01, 0x23, 0x45, 0x67,',
  '0x89, 0xab, 0xcd, 0xef}, 0 },',
  '};',
  '',
  'struct Record *st_head = ST;',
  '',
  'char getbyte( int key, int idx )',
  '{',
  '   struct Record *p, *pp;',
  '   char b = 0xff;',
  '',
  '   p = st_head; pp = 0;',
  '   while (p) {',
  '      if (p->key == key ) {',
  '         b = p->data.b[idx];',
  '         if (p != st_head ) {',
  '            pp->next = p->next;',
  '            p->next = st_head;',
  '            st_head = p;',
  '         }',
  '         break;',
  '      }',
  '      pp = p; p = p->next;',
  '   }',
  '',
  '   return b;',
  '}',
];

/** m2.c 源程序（PDF 第 2 页左栏下半，逐行转写） */
const M2_C: string[] = [
  '#include <stdio.h>',
  '',
  'char getbyte( int, int );',
  '',
  'void main()',
  '{',
  '   char c = getbyte( 0xab, 0x2 );',
  '',
  '   printf( "%d", c );',
  '}',
];

/** m1.o 反汇编（PDF 第 2 页右栏，AT&T 语法，左列为偏移量） */
const M1_O: string[] = [
  '00000000 <getbyte>:',
  '0:   55                    push   %ebp',
  '1:   89 e5                 mov    %esp,%ebp',
  '3:   83 ec 10              sub    $0x10,%esp',
  '6:   c6 45 f7 ff           movb   $0xff,-0x9(%ebp)',
  'a:   a1 00 00 00 00        mov    0x0,%eax',
  'f:   89 45 fc              mov    %eax,-0x4(%ebp)',
  '12:  c7 45 f8 00 00 00 00  movl   $0x0,-0x8(%ebp)',
  '19:  eb 5a                 jmp    75 <getbyte+0x75>',
  '1b:  8b 45 fc              mov    -0x4(%ebp),%eax',
  '1e:  0f b6 00              movzbl (%eax),%eax',
  '21:  0f be c0              movsbl %al,%eax',
  '24:  39 45 08              cmp    %eax,0x8(%ebp)',
  '27:  75 3d                 jnc    66 <getbyte+0x66>',
  '29:  8b 55 fc              mov    -0x4(%ebp),%edx',
  '2c:  8b 45 0c              mov    0xc(%ebp),%eax',
  '2f:  01 d0                 add    %edx,%eax',
  '31:  83 c0 02              add    $0x2,%eax',
  '34:  0f b6 00              movzbl (%eax),%eax',
  '37:  89 45 f7              mov    %al,-0x9(%ebp)',
  '3a:  a1 00 00 00 00        mov    0x0,%eax',
  '3f:  39 45 fc              cmp    %eax,-0x4(%ebp)',
  '42:  74 39                 je     7d <getbyte+0x7d>',
  '44:  8b 45 fc              mov    -0x4(%ebp),%eax',
  '47:  8b 50 0c              mov    0xc(%eax),%edx',
  '4a:  8b 45 f8              mov    -0x8(%ebp),%eax',
  '4d:  89 50 0c              mov    %edx,0xc(%eax)',
  '50:  8b 15 00 00 00 00     mov    0x0,%edx',
  '56:  8b 45 fc              mov    -0x4(%ebp),%eax',
  '59:  89 50 0c              mov    %edx,0xc(%eax)',
  '5c:  8b 45 fc              mov    -0x4(%ebp),%eax',
  '5f:  a3 00 00 00 00        mov    %eax,0x0',
  '64:  eb 17                 jmp    7d <getbyte+0x7d>',
  '66:  8b 45 fc              mov    -0x4(%ebp),%eax',
  '69:  89 45 f8              mov    %eax,-0x8(%ebp)',
  '6c:  8b 45 fc              mov    -0x4(%ebp),%eax',
  '6f:  8b 40 0c              mov    0xc(%eax),%eax',
  '72:  89 45 fc              mov    %eax,-0x4(%ebp)',
  '75:  83 7d fc 00           cmpl   $0x0,-0x4(%ebp)',
  '79:  75 ??                 jne    ------------',
  '7b:  eb 01                 jmp    7e <getbyte+0x7e>',
  '7d:  90                    nop',
  '7e:  0f b6 45 f7           movzbl -0x9(%ebp),%eax',
  '82:  c9                    leave',
  '83:  c3                    ret',
];

/** m2.o 反汇编（PDF 第 2 页右栏下半；33: 行之后被扫描边界截断） */
const M2_O: string[] = [
  '00000000 <main>:',
  '......',
  'a:   55                    push   %ebp',
  'b:   89 e5                 mov    %esp,%ebp',
  'd:   51                    push   %ecx',
  'e:   83 ec 14              sub    $0x14,%esp',
  '11:  83 ec 08              sub    $0x8,%esp',
  '14:  6a 02                 push   $0x2',
  '16:  68 ab 00 00 00        push   $0xab',
  '1b:  e8 fc ff ff ff        call   1c <main+0x1c>',
  '20:  83 c4 10              add    $0x10,%esp',
  '23:  88 45 f7              mov    %al,-0x9(%ebp)',
  '26:  0f be 45 f7           movsbl -0x9(%ebp),%eax',
  '2a:  83 ec 08              sub    $0x8,%esp',
  '2d:  50                    push   %eax',
  '2e:  68 00 00 00 00        push   $0x0',
  '33:  e8 fc ff ff ff        call   34 <main+0x34>',
];

const SHARED_STEM =
  '共用题干（PDF 第 1 页卷头之后、「一、」之前）：一个 C 语言程序的源文件 m1.c 和 m2.c 的内容以及在 IA-32/Linux 平台上使用 GCC 编译源文件并对生成的可重定位文件进行反汇编的结果如图所示。请根据图示代码回答第一至第七。' +
  '（卷面称「如图所示」，该图实际位于 PDF 第 2 页；本题所需的代码与反汇编见下方代码块。）';

const paper: Paper = {
  paperId: 'pp-2021',
  title: '计算机系统基础（A 卷）',
  subtitle: '2021 年 12 月　计算机系统基础　期末考试试卷 · 2021—2022 学年第 1 学期 · 开卷',
  guide: {
    title: '2021 年计算机系统基础期末 A 卷逐题详解',
    file: './papers/pp-2021-guide.md',
    filename: '2021年计算机系统基础期末A卷逐题详解.md',
    aliases: [
      '2021期末答案', '2021年期末答案', '2021答案', '2021年期末A卷', '2021期末A卷',
      '2021年12月', '2021详解', '2021逐题精讲', '2021精讲', '2021期末详解',
      'getbyte 栈帧', 'st_head', 'struct Record', 'getbyte 重定位', '2021 TLB 与 Cache',
    ],
    anchors: Object.fromEntries([
      ['a1'],
      ['q2-1', 'q2-2', 'q2-3', 'q2-4'],
      ['q3-1', 'q3-2', 'q3-3', 'q3-4'],
      ['q4-1', 'q4-2'],
      ['a5'],
      ['q6-1', 'crosspage', 'cachebits', 'lru', 'translation'],
      ['a7'],
      ['q8-1', 'q8-2', 'q8-3', 'q8-4', 'q8-5'],
    ].flatMap((parts, index) => {
      const id = 'pp-2021-Q' + (index + 1);
      return [[id, 'q' + (index + 1)], ...parts.map((anchor, i) => [id + '-' + (i + 1), anchor])];
    })),
    blockAnchors: {
      '### [一　main 调用 getbyte': 'a1',
      '### [五　两个目标模块': 'a5',
      '### （1）怎样从一条指令': 'q2-1',
      '### （2）为什么一个 Record': 'q2-2',
      '### （3）怎样从同一组字节': 'q2-3',
      '### （4）怎样把 8 个字节': 'q2-4',
      '### （1）cmp': 'q3-1',
      '### （2）movzbl': 'q3-2',
      '### （3）怎样补出 jne': 'q3-3',
      '### （4）哪六条指令': 'q3-4',
      '### （1）先找存储空间': 'q4-1',
      '### （2）为何最后一个结点': 'q4-2',
      '### （1）虚页号': 'q6-1',
      '### （1）负 int': 'q8-1',
      '### （2）mulw': 'q8-2',
      '### （3）jle': 'q8-3',
      '### （4）&pb[2]': 'q8-4',
      '### （5）哪一种异常': 'q8-5',
    },
    anchorLabels: {
      a1: '完整栈帧图', a5: '重定位表', a7: '第七题简答',
      crosspage: '跨页与缺页', cachebits: 'Cache 组号', lru: '参数访问与 LRU', translation: '地址转换全过程',
    },
    additionalOrigins: { source: 'pp-2021-Q1', asm: 'pp-2021-Q3' },
  },
  sourceFile: 'ICS-2021期末.pdf',
  pages: 4,
  totalScore: null,
  dataStatus: 'partial',
  limitations: [
    '本卷 4 页卷面均未印任何参考答案或答案册，全部小问的 answer.status 一律记为「独立推导」，origin 写明推导依据；卷面多处黄色高亮（含选择题每题恰有一个选项）含义卷面无任何说明，未作为随卷答案使用。',
    '卷面未印总分（卷头「分数」表为空白表），totalScore 记为 null；各题标注分值相加为 100（10+15+18+11+7+20+9+10），但这只是分值相加，不是卷面印出的总分。',
    '卷面未印考试时间与适用年级（卷头「年级」栏为空白横线）；系（专业）、班级、学号、姓名、成绩均为空白横线，未填写。',
    '卷面页码：仅 PDF 第 4 页上半幅页脚印有「第 3 页」，PDF 第 1、2、3 页与第 4 页下半幅均未见页码；PDF 第 1、2、4 页各由两幅互相重叠的扫描图构成，原卷页序与 PDF 页序的对应关系未核实。',
    '共用题干末句「请根据图示代码回答第一至第七。」句末是否另有「题」字未核实。',
    '卷头教师名单第一位（疑为「束木」）与第五位（疑为「江亮」）姓名笔画不清，未核实。',
    'PDF 第 2 页 m1.o 反汇编偏移 27: 行助记符卷面印作「jnc」，而机器代码 75 3d 对应 jne；受黄色高亮影响，该助记符是否为「jne」未核实。本卷涉及该行的推导一律按机器代码与控制流进行。',
    'PDF 第 2 页 m2.o 反汇编在 33: 行之后被扫描边界截断，其后是否还有指令未核实。',
    'PDF 第 1 页题干称「如图所示」，但代码与反汇编图不在第 1 页，实际位于 PDF 第 2 页。',
    '第五大题答题表卷面印有 8 个空白数据行；按反汇编独立推导得到 7 条 .text 重定位项（m1.o 4 条、m2.o 3 条）。卷面黄色高亮只标出 6 处占位字段（未标 2e: 处的 push 立即数 0x0），高亮是否即答案未核实。',
    '转写笔记曾把 m1.c 最后一个结构初始化行末尾是否另有逗号列为未核实；本次以 400 dpi 重新渲染 PDF 第 2 页复核，该行末尾印有逗号，本文件按有逗号转写。',
  ],
  overview: {
    structure:
      '卷面共 4 页（按 PDF 页序），八道大题共 23 个小问：一 作图 1 小问 10 分；二 简答/计算 4 小问 15 分；三 简答/计算 4 小问 18 分；四 简答 2 小问 11 分；五 填表 1 小问 7 分；六 分析计算 5 小问 20 分；七 简述 1 小问 9 分；八 选择题 5 小问 10 分。第一至第七题共用 PDF 第 2 页的 m1.c / m2.c 源程序与 m1.o / m2.o 反汇编结果；第八题自成一体。',
    pointDistribution:
      '各题标注分值：一 10、二 15、三 18、四 11、五 7、六 20、七 9、八 10，相加为 100 分（卷面未印总分）。按章看：第 2 章（数据表示与浮点）落在二、八；第 3 章（指令系统）落在三、八；第 4 章（机器级表示）落在一、二、三、四、八；第 5 章（链接）落在四、五；第 6 章（cache）落在六；第 7 章（虚拟存储）落在六；第 8 章（异常）落在六、八；第 9 章（I/O）落在七。',
    perQuestionOneLine: [
      {
        questionId: 'pp-2021-Q1',
        line: '由 m2.o 的 push/sub/call 序列与 m1.o 的序言推出两个栈帧，getbyte 的 EBP 比 main 的 EBP 低 48 字节，key 在 EBP+8、idx 在 EBP+0xc。',
      },
      {
        questionId: 'pp-2021-Q2',
        line: '小端由 m2.o 的 push 立即数 0xab 的机器代码 68 ab 00 00 00 看出；sizeof(Record)=16；w[1]+w[2]=0xFFFFED30；(int)d=0x255844C8。',
      },
      {
        questionId: 'pp-2021-Q3',
        line: 'cmp 是「内存 − %eax」，差为 0x000000E0，故 SF=CF=OF=0；movzbl (%eax),%eax 是寄存器间接寻址；0x79 处 rel8 为 0xA0；b=p->data.b[idx] 由 6 条指令实现。',
      },
      {
        questionId: 'pp-2021-Q4',
        line: 'st_head 的初值在 .data，栈上 b 的初值 0xff 来自 .text 的 movb 指令。结构成员 key 符号扩展后无法与实参 171 相等，printf 输出 -1。',
      },
      {
        questionId: 'pp-2021-Q5',
        line: '.text 重定位共 7 条：m1.o 偏移 0xb/0x3b/0x52/0x60 全部引用 st_head、类型 R_386_32；m2.o 偏移 0x1c→getbyte、0x2f→.rodata、0x34→printf。',
      },
      {
        questionId: 'pp-2021-Q6',
        line: 'VPN 占高 20 位，低 4 位选 TLB 组。ST[252] 跨入新页，是否缺页取决于该页是否驻留。首末元素分别映射到 Cache 第 1、0 组，参数访问共缺失 0 次。',
      },
      {
        questionId: 'pp-2021-Q7',
        line: 'printf 走 C 标准 I/O 库，最终由 write 系统调用经 int 0x80 陷入内核，转设备无关 I/O 层与终端驱动程序完成输出。',
      },
      {
        questionId: 'pp-2021-Q8',
        line: '五道选择题独立推导依次为 C、B、A、C、D。',
      },
    ],
    easyLosses: [
      '把 AT&T 的 cmp 源/目的顺序弄反：cmp %eax,-0x4(%ebp) 是「内存 − %eax」，不是「%eax − 内存」，标志位会整组算反。',
      '把内存中「依次为 0x20、0xd1、0x04、0x08」按大端读成 0x20d10408；IA-32 是小端，应读成 0x0804d120。',
      'union data 的对齐要求是 2（因为有 short w[4]），不是 4；漏掉 key 之后的 1 字节填充与 data 之后的 2 字节填充，就会把 sizeof(Record) 算成 12。',
      'w[1]+w[2] 先做整数提升再相加，两项都是带符号 short，不能按无符号相加。',
      '把 b 的 8 个字节按大端拼成 double；小端下应把 b[7] 当最高字节，得到 0x41C2AC2264000000。',
      '算 Cache 组号时用虚拟地址的页号位；本题组索引落在页内偏移（位 9~6），虚拟地址与物理地址这部分相同，可以直接用虚拟地址算。',
      '把 TLB 缺失当成缺页。TLB 未命中时先查页表，合法页面尚未驻留才需要调页。',
      '第六题第（4）问从 0x19 才开始统计，此前写栈已经保证参数所在的整块驻留。还要沿实际分支判断有没有读 idx。',
      'Q5 漏掉 m2.o 偏移 0x2e 处 push 立即数 0x0 对格式串的绝对地址引用。',
    ],
    reviewRoute: [
      '先过第 2 章：定点数补码加减（2.6.4）、C 语言整数转换（2.2.2）、IEEE 754（2.3.3）与存储排列顺序（2.5.2），第二、八两题直接靠这几节。',
      '再过第 3 章：寻址方式（3.2.3）、机器指令格式（3.2.4）、传送/算术/控制流指令（3.3.1、3.3.2、3.3.4），第三、八两题全靠这里。',
      '接着过第 4 章：IA-32 过程调用约定（4.1.1）、非静态局部变量存储分配（4.1.5）、结构体/联合体/对齐（4.3.2、4.3.3、4.3.4）、数组访问（4.3.1）、循环的机器级表示（4.2.2）。',
      '然后过第 5 章：可执行文件格式与存储器映像（5.2.3、5.2.4）、可重定位文件格式（5.2.2）、符号表（5.3.1）、重定位信息与过程（5.4.1、5.4.2）。',
      '最后过第 6、7、8、9 章：cache 映射方式与写策略（6.4.2、6.4.4）、快表与页式地址转换（7.2.3、7.2.4）、CPU 访存过程（7.3.2）、异常分类与响应（8.2.2、8.2.4）、系统级 I/O 与 C 标准 I/O（9.2.3、9.2.4）、设备驱动程序（9.3.2）。',
    ],
  },
  questions: [
    /* ============================== 第一大题 ============================== */
    {
      questionId: 'pp-2021-Q1',
      originalNumber: '一',
      kind: 'short',
      score: 10,
      pdfPage: 1,
      shared: SHARED_STEM,
      stem: '根据 C 源程序文件及其可重定位目标文件的反汇编结果，画出 main 函数调用 getbyte 函数时包含两个函数的栈帧的栈结构内容，并在其中标出每一成员的起始地址（相对于相应函数主体执行时的 EBP 值）及其对应的 C 变量名或表达式。（10 分）',
      code: { lang: 'asm', lines: [...M1_O, '', ...M2_O] },
      subQuestions: [
        {
          subId: 'pp-2021-Q1-1',
          originalNumber: '未编号',
          score: 10,
          prompt:
            '根据 C 源程序文件及其可重定位目标文件的反汇编结果，画出 main 函数调用 getbyte 函数时包含两个函数的栈帧的栈结构内容，并在其中标出每一成员的起始地址（相对于相应函数主体执行时的 EBP 值）及其对应的 C 变量名或表达式。',
          analysis: [
            {
              title: '读 main 的序言，定出 main 栈帧的边界',
              method:
                'm2.o 中 main 自偏移 0xa 起：push %ebp、mov %esp,%ebp 建立帧指针；随后 push %ecx、sub（立即数 0x14）、sub（立即数 0x8）连续压低栈顶，再先后 push 立即数 0x2、立即数 0xab，最后 call 压入返回地址。',
              substitution:
                '设 main 的帧指针为 EBP_m。push %ecx 后 ESP = EBP_m-4；sub 0x14 后 ESP = EBP_m-24；sub 0x8 后 ESP = EBP_m-32；push 0x2 后 ESP = EBP_m-36；push 0xab 后 ESP = EBP_m-40；call 后 ESP = EBP_m-44。',
              result:
                'main 栈帧从 EBP_m+4（main 自己的返回地址）一直用到 EBP_m-44；偏移 0x23 的 mov %al,-0x9(%ebp) 说明局部变量 c 落在 EBP_m-9。',
              basis: '按教材 4.1.1 IA-32 过程调用约定：push 先减 ESP 再存数，栈向低地址方向增长。',
            },
            {
              title: '读 getbyte 的序言，定出 getbyte 栈帧的边界与局部变量位置',
              method:
                'm1.o 中 getbyte 偏移 0x0 的 push %ebp、0x1 的 mov %esp,%ebp 建立帧指针，0x3 的 sub（立即数 0x10）把栈顶再压低 16 字节；0x6 的 movb 把 0xff 存到 -0x9(%ebp)，0xf 的 mov 把 st_head 存到 -0x4(%ebp)，0x12 的 movl 把 0 存到 -0x8(%ebp)。',
              substitution:
                'call 压入返回地址后 ESP = EBP_m-44，getbyte 序言的 push %ebp 再压低 4 字节并由 mov %esp,%ebp 建立帧指针，故 EBP_g = EBP_m-48。于是 EBP_g+0 = EBP_m-48（保存的 main 的 EBP）、EBP_g+4 = EBP_m-44（call 压入的返回地址）、EBP_g+8 = EBP_m-40（实参 key）、EBP_g+0xc = EBP_m-36（实参 idx）。',
              result:
                'getbyte 栈帧：EBP_g+0 保存的 main 的 EBP、EBP_g+4 返回地址、EBP_g+8 形参 key、EBP_g+0xc 形参 idx、EBP_g-4 局部变量 p、EBP_g-8 局部变量 pp、EBP_g-9 局部变量 b；EBP_g-0x10 是 sub 之后的栈顶，EBP_g-0x10 至 EBP_g-0xa 为未用填充。',
              basis: '三条存数指令的位移操作数 -0x9、-0x4、-0x8 直接给出 b、p、pp 相对 EBP 的位置（教材 4.1.5 非静态局部变量的存储分配）。',
            },
            {
              title: '把 main 压入的实参与 getbyte 的形参对上号',
              method:
                'm2.o 偏移 0x14 先 push 立即数 0x2（后压的地址更低），偏移 0x16 再 push 立即数 0xab，call 之后 getbyte 的 EBP_g+8 指向后压的那个数。',
              substitution: 'EBP_g+8 = EBP_m-40 存 0xab（key），EBP_g+0xc = EBP_m-36 存 2（idx）。',
              result: '实参 key = 0xab、idx = 2，与 m2.c 中 getbyte( 0xab, 0x2 ) 一致。',
              basis: 'IA-32 cdecl 约定：实参自右向左压栈，最右实参位于最低地址（教材 4.1.1）。',
            },
          ],
          answer: {
            value:
              'main 栈帧（设 main 的 EBP 为 EBP_m）：EBP_m+4 = main 的返回地址；EBP_m+0 = 保存的旧 EBP；EBP_m-4 = push %ecx 保存的 %ecx；EBP_m-5 至 EBP_m-24 = sub（立即数 0x14）留出的 20 字节，其中 EBP_m-9 = 局部变量 c（char）；EBP_m-32 至 EBP_m-25 = sub（立即数 0x8）留出的 8 字节（栈对齐用）；EBP_m-36 = 实参 idx = 2；EBP_m-40 = 实参 key = 0xab；EBP_m-44 = call 压入的返回地址（main 中偏移 0x20 处指令）。getbyte 栈帧（EBP_g = EBP_m-48）：EBP_g+0 = 保存的 main 的 EBP；EBP_g+4 = 返回地址（main+0x20）；EBP_g+8 = 形参 key = 0xab；EBP_g+0xc = 形参 idx = 2；EBP_g-4 = 局部变量 p（struct Record *）；EBP_g-8 = 局部变量 pp（struct Record *）；EBP_g-9 = 局部变量 b（char）；EBP_g-0x10 = 栈顶，EBP_g-0x10 至 EBP_g-0xa 为未用填充。',
            status: '独立推导',
            origin: '按 m2.o 与 m1.o 反汇编的 push/sub/call 序列逐条手推栈指针变化，并按教材 4.1.1 IA-32 过程调用约定与 4.1.5 非静态局部变量存储分配核对。',
          },
          verification:
            '反查：EBP_g+4 处应是返回地址，m2.o 中 call 指令位于偏移 0x1b、下一条指令在 0x20，故返回地址是 main+0x20，与 EBP_m-44 一致；EBP_g+0xc 处是 idx，m1.o 偏移 0x2c 的 mov 0xc(%ebp),%eax 正是取 idx，偏移 0x24 的 cmp %eax,0x8(%ebp) 正是取 key，两处位移与推导吻合。',
          scoring:
            '两个栈帧的帧指针关系（EBP_g = EBP_m-48）、四个形参/实参位置、三个局部变量位置、以及 c 落在 EBP_m-9，各占一部分；漏标未用填充或漏标保存的 %ecx 属于细节失分。',
          commonErrors: [
            '把 main 里 sub（立即数 0x14）与 sub（立即数 0x8）算成一次 0x1c，导致 c 的位置与实参位置整体错位。',
            '认为 push %ecx 是给局部变量用的，其实它只是保存寄存器，落在 EBP_m-4。',
            '把 key 与 idx 的位置对调：后压的 0xab 在更低地址，对应 EBP_g+8（key）。',
            '把 b 写成 4 字节变量；它只占 EBP_g-9 一个字节，EBP_g-8 至 EBP_g-5 是 pp。',
          ],
          points: [
            { unitId: 'u-4-1-1', role: 'primary' },
            { unitId: 'u-4-1-5', role: 'secondary' },
            { unitId: 'u-3-3-1', role: 'secondary' },
          ],
        },
      ],
      summary:
        '看见「反汇编 + 画栈帧」就按 push/sub/call 顺序逐条推 ESP：先在 main 里把两个 sub 和两次 push 实参、一次 call 的净效果算出来，再算上 getbyte 序言的 push %ebp，定出 EBP_g = EBP_m-48；再在 getbyte 里用三条存数指令的位移（-0x9、-0x4、-0x8）反查局部变量 b、p、pp 的位置。最容易错的是把两次 sub 合并、漏掉 getbyte 自己的 push %ebp、以及把 key 与 idx 的相对位置搞反。',
      pitfalls: [
        'main 的栈帧里还有 push %ecx 占掉的 4 字节与两次 sub 留出的 28 字节，漏掉会把 c 的位置算错。',
        'getbyte 的 EBP 是 main 的 EBP 减 48（call 压入返回地址 4 字节 + getbyte 的 push %ebp 4 字节），不是减 44。',
        '局部变量 b 只有 1 字节，与 pp 相邻但不能把 pp 写成从 -0x9 开始。',
      ],
      unitLinks: ['u-4-1-1', 'u-4-1-5', 'u-3-3-1'],
      source: { tag: 'exam', note: '原卷 ICS-2021期末.pdf 第 1 页（题干）与第 2 页（共用代码与反汇编）' },
    },

    /* ============================== 第二大题 ============================== */
    {
      questionId: 'pp-2021-Q2',
      originalNumber: '二',
      kind: 'short',
      score: 15,
      pdfPage: 1,
      shared: SHARED_STEM,
      stem: '回答下列问题：',
      code: { lang: 'c', lines: M1_C },
      table: {
        kind: 'table',
        caption: '可重定位目标文件 m2.o 反汇编结果（PDF 第 2 页右栏下半；33: 行之后被扫描边界截断）',
        head: ['偏移量', '机器代码', '汇编指令'],
        rows: [
          ['a:', '55', 'push %ebp'],
          ['b:', '89 e5', 'mov %esp,%ebp'],
          ['d:', '51', 'push %ecx'],
          ['e:', '83 ec 14', 'sub $0x14,%esp'],
          ['11:', '83 ec 08', 'sub $0x8,%esp'],
          ['14:', '6a 02', 'push $0x2'],
          ['16:', '68 ab 00 00 00', 'push $0xab'],
          ['1b:', 'e8 fc ff ff ff', 'call 1c <main+0x1c>'],
          ['20:', '83 c4 10', 'add $0x10,%esp'],
          ['23:', '88 45 f7', 'mov %al,-0x9(%ebp)'],
          ['26:', '0f be 45 f7', 'movsbl -0x9(%ebp),%eax'],
          ['2a:', '83 ec 08', 'sub $0x8,%esp'],
          ['2d:', '50', 'push %eax'],
          ['2e:', '68 00 00 00 00', 'push $0x0'],
          ['33:', 'e8 fc ff ff ff', 'call 34 <main+0x34>'],
        ],
        note: '卷面在「00000000 <main>:」下一行印作「......」；卷面未印该表，此处按转写笔记整理成表以便对照。',
      },
      subQuestions: [
        {
          subId: 'pp-2021-Q2-1',
          originalNumber: '(1)',
          score: 3,
          prompt: 'IA-32 采用的是小端还是大端方式？从 m2.o 文件中哪条指令能看出？为什么？（3 分）',
          analysis: [
            {
              title: '找一条带多字节立即数或地址的指令',
              method:
                'm2.o 偏移 0x16 处是 push 立即数 0xab，机器代码为 68 ab 00 00 00；立即数 0x000000ab 占 4 字节，机器代码里低序字节 ab 排在最前。',
              substitution: '按地址从低到高读这 4 个字节：ab、00、00、00；数值 0x000000ab 的最低有效字节正是 ab。',
              result: '最低有效字节存放在最低地址，即小端方式。',
              basis: '按教材 2.5.2 数据的存储和排列顺序：小端把最低有效字节放在最低地址。',
            },
            {
              title: '用另一条指令交叉印证',
              method:
                'm2.o 偏移 0x1b 处 call 的 rel32 字段机器代码为 fc ff ff ff，表示 -4；-4 的 32 位补码是 0xfffffffc，最低有效字节 fc 同样排在最前。',
              result: '两条指令的字节排列一致，可排除「大端」读法。',
              basis: '教材 2.5.2；同一结论也可由偏移 0x2e 处 push 立即数 0x0 的机器代码 68 00 00 00 00 佐证。',
            },
          ],
          answer: {
            value:
              'IA-32 采用小端方式。依据是 m2.o 偏移量 0x16 处的 push 立即数 0xab 指令，其机器代码为 68 ab 00 00 00：立即数 0x000000ab 的最低有效字节 ab 存放在最低地址，其余 3 个高序字节 00 依次放在更高地址，这正是小端的排列规则。（偏移 0x1b 处 call 的 rel32 字段 fc ff ff ff 表示 -4，最低有效字节 fc 在最前，可作交叉印证。）',
            status: '独立推导',
            origin: '按教材 2.5.2 数据的存储和排列顺序判定字节排列，并逐字节核对 m2.o 反汇编的机器代码列。',
          },
          verification:
            '反查：若按大端读 68 ab 00 00 00，立即数会变成 0xab000000，与反汇编标注的 push 立即数 0xab 矛盾，故只能是小端。',
          commonErrors: [
            '把「机器代码里 ab 在前」误读成大端；小端正是低序字节在前。',
            '只答「小端」不指出具体指令与机器代码，丢掉「哪条指令、为什么」两问的分数。',
          ],
          points: [
            { unitId: 'u-2-5-2', role: 'primary' },
            { unitId: 'u-3-3-1', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2021-Q2-2',
          originalNumber: '(2)',
          score: 5,
          prompt:
            '结构 Record 在内存中占多少字节的存储空间？画出该结构中各成员在内存中的布局（标出各成员的存储位置相对于结构起始存储位置的偏移量），并解释编译器如何确定结构 Record 及其中成员所占的字节数。（5 分）',
          analysis: [
            {
              title: '先定各成员自身的大小与对齐要求',
              method:
                'key 是 char，占 1 字节，对齐要求 1；data 是联合体，成员 char b[8] 占 8 字节、对齐 1，成员 short w[4] 占 8 字节、对齐 2，联合体取最大者，故 data 占 8 字节、对齐要求 2；next 是 struct Record *，占 4 字节，对齐要求 4。',
              substitution: 'sizeof(key)=1，sizeof(data)=max(8,8)=8，sizeof(next)=4；alignof(data)=2，alignof(next)=4。',
              result: '结构 Record 的对齐要求取各成员对齐要求的最大值 4。',
              basis: '按教材 4.3.3 联合体数据的分配和访问与 4.3.4 数据的对齐：联合体大小取最大成员、大小须为其对齐要求的整数倍；结构体对齐要求取成员对齐要求的最大值。',
            },
            {
              title: '按对齐规则排布成员并补填充',
              method:
                'key 放在偏移 0，占 1 字节；data 要求 2 字节对齐，偏移 1 不满足，故补 1 字节填充，data 放在偏移 2 至 9；next 要求 4 字节对齐，偏移 10 不满足，故补 2 字节填充，next 放在偏移 12 至 15。结构总长 16 字节，是对齐要求 4 的整数倍，无需尾部填充。',
              substitution: '偏移 0：key；偏移 1：填充 1 字节；偏移 2~9：data；偏移 10~11：填充 2 字节；偏移 12~15：next；合计 16 字节。',
              result: 'sizeof(struct Record) = 16。',
              basis: '教材 4.3.4 数据的对齐：每个成员起始地址必须是其对齐要求的整数倍，结构总长须是结构对齐要求的整数倍。',
            },
            {
              title: '用反汇编里的位移交叉核对',
              method:
                'm1.o 偏移 0x1e 的 movzbl (%eax),%eax 读的是偏移 0 的一个字节（key）；偏移 0x31 的 add（立即数 0x2）给地址加 2，正是 data 的起始偏移；偏移 0x47 的 mov 0xc(%eax),%edx 用位移 0xc 读 next。',
              result: '三个位移 0、2、0xc 与上面推出的布局完全一致，确认 sizeof(struct Record)=16。',
              basis: '按 m1.o 反汇编偏移 0x1e、0x31、0x47 三条指令的位移操作数核对（教材 4.3.2 结构体数据的分配和访问）。',
            },
          ],
          answer: {
            value:
              'sizeof(struct Record) = 16 字节。布局（相对结构起始地址的偏移）：偏移 0 占 1 字节为成员 key；偏移 1 占 1 字节为对齐填充；偏移 2 至 9 共 8 字节为成员 data（联合体）；偏移 10 至 11 共 2 字节为对齐填充；偏移 12 至 15 共 4 字节为成员 next。编译器确定字节数的过程：先按各成员类型定出大小与对齐要求——char key 为 1 字节/对齐 1；联合体 data 取成员 char b[8] 与 short w[4] 中较大者，为 8 字节，对齐要求取成员中最大者即 2；指针 next 为 4 字节/对齐 4。结构体的对齐要求取各成员对齐要求的最大值 4，于是每个成员起始地址须是其自身对齐要求的整数倍：key 之后要补 1 字节才能让 data 对齐到偏移 2，data 之后要补 2 字节才能让 next 对齐到偏移 12；最后结构总长须是 4 的整数倍，16 已满足，无需尾部填充。',
            status: '独立推导',
            origin: '按教材 4.3.3 联合体分配、4.3.4 数据对齐规则手算，并用 m1.o 反汇编偏移 0x1e/0x31/0x47 的位移 0、2、0xc 交叉验证。',
          },
          verification:
            '反查：m1.o 偏移 0x2f 的 add %edx,%eax 先算 p+idx，再由 0x31 的 add（立即数 0x2）加 2，恰好落在 data 的起始偏移；偏移 0x47 的 0xc(%eax) 读 next。三处位移与布局一致，说明 data 偏移 2、next 偏移 12、总长 16 无误。',
          scoring: '字节数 16、布局图（含两处填充）、对齐规则解释三部分；只答 16 而不解释对齐规则会丢大半分数。',
          commonErrors: [
            '把 data 的对齐要求当成 4（因为结构里有指针），于是把 data 放到偏移 4、next 放到偏移 12，总长仍算 16 但布局错。',
            '漏掉 key 之后的那 1 字节填充，得出 data 偏移 1、总长 15。',
            '把联合体 data 的大小算成 8+8=16；联合体只取最大成员，为 8 字节。',
            '忘记结构总长必须是结构对齐要求的整数倍。',
          ],
          points: [
            { unitId: 'u-4-3-2', role: 'primary' },
            { unitId: 'u-4-3-4', role: 'primary' },
            { unitId: 'u-4-3-3', role: 'secondary' },
            { unitId: 'u-2-5-1', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2021-Q2-3',
          originalNumber: '(3)',
          score: 3,
          prompt:
            '基于变量 st_head 和 ST 的初始值，如对 C 表达式"st_head->data.w[1] + st_head->data.w[2]"进行求值，则其结果值采用补码表示为 32 位十六进制有符号整数是什么（需给出计算过程）？（3 分）',
          analysis: [
            {
              title: '由 st_head 定位到 ST[0]，取出 data 的 8 个字节',
              method:
                'st_head = ST，即指向 ST[0]；ST[0] 的 data 成员按 b[0..7] 依次为 0xfe、0xdc、0xba、0x98、0x76、0x54、0x32、0x10。',
              result: 'w[1] 取 b[2]、b[3] 两个字节，w[2] 取 b[4]、b[5] 两个字节。',
              basis: '按教材 4.3.3 联合体数据的分配和访问：同一段存储可按不同成员类型解释，w[k] 与 b[2k]、b[2k+1] 重叠。',
            },
            {
              title: '按小端把字节拼成 short',
              method: 'IA-32 是小端，short 的低字节在低地址：w[1] = 0x98ba，w[2] = 0x5476。',
              substitution: 'w[1] = b[2] | (b[3] << 8) = 0xba | 0x9800 = 0x98ba；w[2] = b[4] | (b[5] << 8) = 0x76 | 0x5400 = 0x5476。',
              result: 'w[1] = 0x98ba，w[2] = 0x5476。',
              basis: '教材 2.5.2 数据的存储和排列顺序。',
            },
            {
              title: '整数提升后相加，再写成 32 位补码',
              method:
                '两个 short 在 IA-32 上先做整数提升变成 int，再相加；0x98ba 最高位为 1，是负数 0x98ba-0x10000 = -26438；0x5476 = 21622。',
              substitution: '-26438 + 21622 = -4816；-4816 的 32 位补码 = 0x100000000 - 4816 = 0xFFFFED30。',
              result: '结果为 -4816，32 位十六进制补码 0xFFFFED30。',
              basis: '教材 2.2.2 C 语言中的整数及其相互转换（short 参与运算前提升为 int）与 2.6.4 整数加减运算。',
            },
          ],
          answer: {
            value:
              '结果为 0xFFFFED30（十进制 -4816）。计算过程：st_head = ST 指向 ST[0]，ST[0].data 的 8 个字节依次为 0xfe、0xdc、0xba、0x98、0x76、0x54、0x32、0x10；按小端拼 short 得 w[1] = 0x98ba、w[2] = 0x5476；两个 short 先提升为 int，0x98ba 作为带符号数是 -26438，0x5476 是 21622，相加得 -4816；写成 32 位补码即 0xFFFFED30。',
            status: '独立推导',
            origin: '按教材 2.5.2 小端排列、2.2.2 整数提升、2.6.4 整数加减手算，字节序列取自 m1.c 中 ST[0] 的初始值。',
          },
          verification:
            '反查：0xFFFFED30 的低 16 位是 0xED30 = 60720，65536 - 60720 = 4816，故该数为 -4816；另算 0x98ba + 0x5476 = 0xED30（无符号加法不产生进位），说明两数之和的 16 位模式为 0xED30，符号扩展到 32 位即 0xFFFFED30，两种算法一致。',
          commonErrors: [
            '按大端拼 short，得到 w[1] = 0xba98、w[2] = 0x7654，答案整体错。',
            '把两个 short 当无符号数直接相加后补零扩展，得到 0x0000ED30。',
            '把 w[1] 当作 b[1]（单字节），漏掉 short 占两个字节这一点。',
            '把结果写成 16 位补码 0xED30，忘记题目要 32 位。',
          ],
          points: [
            { unitId: 'u-2-6-4', role: 'primary' },
            { unitId: 'u-2-2-2', role: 'secondary' },
            { unitId: 'u-4-3-3', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2021-Q2-4',
          originalNumber: '(4)',
          score: 4,
          prompt:
            '结构数组 ST 中，针对成员 key 的初始值等于 0xcd 的结构，假设将其字节数组 b 的初始字节序列值作为一个双精度浮点数 d 的采用 IEEE-754 标准在 IA-32/Linux 平台上的编码表示结果，则 C 表达式"(int) d" 的值的十六进制补码表示是什么？需给出计算步骤说明。（4 分）',
          analysis: [
            {
              title: '找到 key 为 0xcd 的结构并取出它的 8 个字节',
              method:
                'ST 的第二个初始化项 key 为 0xcd，其 data.b 依次为 0x00、0x00、0x00、0x64、0x22、0xac、0xc2、0x41。',
              result: '这 8 个字节按地址从低到高排列，就是 d 在内存中的编码。',
              basis: '按 m1.c 中 ST[1] 的初始值（教材 4.3.1 数组的分配和访问）。',
            },
            {
              title: '按小端拼出 d 的 64 位编码',
              method: '小端下 b[0] 是最低有效字节、b[7] 是最高有效字节，故 64 位编码为 0x41C2AC2264000000。',
              substitution: 'b[7..0] = 41 c2 ac 22 64 00 00 00 → 0x41C2AC2264000000。',
              result: '符号位 0，阶码字段 0x41C = 1052，尾数字段 0x2AC2264000000。',
              basis: '教材 2.5.2 小端排列与 2.3.3 IEEE 754 浮点数标准。',
            },
            {
              title: '解出 d 的十进制值',
              method:
                'double 的值为 (1 + 尾数字段 / 2^52) × 2^(阶码 − 1023)；阶码 1052 − 1023 = 29；尾数字段 0x2AC2264000000 末尾有 6 个十六进制 0，即 0x2AC2264 × 2^24，故 0x2AC2264000000 / 2^52 = 0x2AC2264 / 2^28 = 44835428 / 268435456。',
              substitution:
                'd = 2^29 × (1 + 44835428 / 268435456) = 536870912 + 2^29 × 44835428 / 2^28 = 536870912 + 2 × 44835428 = 536870912 + 89670856 = 626541768。',
              result: 'd = 626541768，本身就是整数，没有小数部分。',
              basis: '教材 2.3.3 IEEE 754 浮点数标准的解码公式。',
            },
            {
              title: '把 double 截断成 int 并写成十六进制',
              method:
                'C 语言中 double 转 int 向零截断；626541768 已是整数，且小于 2^31 − 1 = 2147483647，不会溢出，直接转十六进制。',
              substitution:
                '626541768 = 2×16^7 + 5×16^6 + 5×16^5 + 8×16^4 + 4×16^3 + 4×16^2 + 12×16 + 8 = 0x255844C8。',
              result: '(int) d = 626541768，十六进制补码 0x255844C8（正数，补码与原码相同）。',
              basis: '教材 2.3.4 C 语言中的浮点数类型（浮点数转整数向零截断）。',
            },
          ],
          answer: {
            value:
              '(int) d = 0x255844C8（十进制 626541768）。计算步骤：key 为 0xcd 的结构是 ST[1]，其 b 的 8 个字节依次为 0x00、0x00、0x00、0x64、0x22、0xac、0xc2、0x41；按小端拼成 64 位编码 0x41C2AC2264000000；符号位 0，阶码字段 0x41C = 1052，真实阶码 1052 − 1023 = 29，尾数字段 0x2AC2264000000 = 0x2AC2264 × 2^24，故 d = 2^29 × (1 + 0x2AC2264000000 / 2^52) = 536870912 + 2 × 44835428 = 626541768，恰为整数；(int) d = 626541768，十六进制为 0x255844C8。',
            status: '独立推导',
            origin: '按教材 2.3.3 IEEE 754 解码公式手算，2.5.2 小端排列取字节序，2.3.4 浮点数转整数规则取整。',
          },
          verification:
            '反查：0x255844C8 展开为 2×268435456 + 5×16777216 + 5×1048576 + 8×65536 + 4×4096 + 4×256 + 12×16 + 8 = 626541768，与 d 一致；另算 2^29 × 44835428 / 2^28 = 2 × 44835428 = 89670856，加上 536870912 得 626541768，余数 0，说明 d 本身是整数，截断不丢小数。',
          commonErrors: [
            '把 8 个字节按大端拼成 0x00006422ACC24100，得到一个极小的数。',
            '忘记 double 的阶码偏置是 1023，把真实阶码算成 1052。',
            '尾数字段移位错位：把 0x2AC2264000000 / 2^52 写成 0x2AC2264 / 2^32（少除 16），得到 542475340.5。',
            '把真实阶码 29 算成 28，得到 313270884。',
          ],
          points: [
            { unitId: 'u-2-3-3', role: 'primary' },
            { unitId: 'u-2-3-4', role: 'secondary' },
            { unitId: 'u-2-5-2', role: 'secondary' },
          ],
        },
      ],
      summary:
        '看见「联合体 + short 数组」先按小端把字节拼成 short，再做整数提升；看见「字节序列当作 double」先按小端拼出 64 位编码，再按 IEEE 754 解码；看见「结构占多少字节」先列各成员大小与对齐要求，再按对齐规则补填充。最容易错的是把联合体的对齐要求当成 4，以及把字节序弄反。',
      pitfalls: [
        'ST[0] 与 ST[1] 的初始值不要串：w[1]/w[2] 用的是 ST[0]（key=0x12），double 用的是 ST[1]（key=0xcd）。',
        '两处都依赖小端，别把机器代码的字节排列读反。',
        '对齐填充共 3 字节（1 + 2），漏掉就会把 next 的偏移算错。',
      ],
      unitLinks: [
        'u-2-5-2',
        'u-3-3-1',
        'u-4-3-2',
        'u-4-3-4',
        'u-4-3-3',
        'u-2-5-1',
        'u-2-6-4',
        'u-2-2-2',
        'u-2-3-3',
        'u-2-3-4',
      ],
      source: { tag: 'exam', note: '原卷 ICS-2021期末.pdf 第 1 页（题干）与第 2 页（共用代码与反汇编）' },
    },

    /* ============================== 第三大题 ============================== */
    {
      questionId: 'pp-2021-Q3',
      originalNumber: '三',
      kind: 'short',
      score: 18,
      pdfPage: 1,
      shared: SHARED_STEM,
      stem: '回答下列问题：',
      code: { lang: 'asm', lines: M1_O },
      subQuestions: [
        {
          subId: 'pp-2021-Q3-1',
          originalNumber: '(1)',
          score: 4,
          prompt:
            '假设执行模块 m1.o 中偏移量为 0x3f 处的 cmp 指令时，寄存器 %eax 中的值是 0x804d040、栈地址 -0x4(%ebp) 起始的四个字节存储单元的内容依次是 0x20、0xd1、0x04、0x08，则 cmp 指令执行后，标志位 SF、CF 和 OF 的值分别是什么（需给出计算过程）？（4 分）',
          analysis: [
            {
              title: '先把内存操作数按小端读成一个 32 位数',
              method:
                '偏移 0x3f 处的指令是 cmp %eax,-0x4(%ebp)，目的操作数是内存。题给 -0x4(%ebp) 起始的 4 个字节按地址从低到高依次为 0x20、0xd1、0x04、0x08；IA-32 小端，最低地址存最低有效字节。',
              substitution: '内存操作数 = 0x20 | (0xd1 << 8) | (0x04 << 16) | (0x08 << 24) = 0x0804d120。',
              result: '目的操作数 = 0x0804d120，源操作数 %eax = 0x0804d040。',
              basis: '教材 2.5.2 数据的存储和排列顺序。',
            },
            {
              title: '按 AT&T 的操作数顺序定出「谁减谁」',
              method:
                'AT&T 语法 cmp src,dst 计算的是 dst − src，机器代码 39 45 fc 中 ModRM 的 r/m 字段是目的操作数，因此被减数是内存、减数是 %eax。',
              substitution: '0x0804d120 − 0x0804d040 = 0x000000E0。',
              result: '差为 0x000000E0（十进制 224），最高位为 0、无借位、带符号数相减未溢出。',
              basis: '教材 3.3.2 定点算术运算指令（cmp 只改标志位、不写结果，标志按 dst − src 置位）。',
            },
            {
              title: '逐个判定标志位',
              method:
                'SF 取结果的最高位；CF 在减法中表示是否有借位（无符号被减数小于减数时置 1）；OF 表示带符号运算是否溢出（两同号数相减得异号结果时置 1）。',
              substitution: '0x000000E0 最高位为 0 → SF = 0；0x0804d120 ≥ 0x0804d040，无借位 → CF = 0；两数同为正且结果仍为正 → OF = 0。',
              result: 'SF = 0，CF = 0，OF = 0。',
              basis: '教材 3.3.2 定点算术运算指令中条件码的定义。',
            },
          ],
          answer: {
            value:
              'SF = 0，CF = 0，OF = 0。计算过程：偏移 0x3f 处的 cmp %eax,-0x4(%ebp) 在 AT&T 语法下计算「内存操作数 − %eax」。内存 4 个字节 0x20、0xd1、0x04、0x08 按小端读成 0x0804d120，%eax = 0x0804d040，相减得 0x000000E0。结果最高位为 0，故 SF = 0；被减数不小于减数，无借位，故 CF = 0；两个操作数与结果同为正号，带符号运算未溢出，故 OF = 0。',
            status: '独立推导',
            origin: '按教材 2.5.2 小端排列读出内存操作数，按教材 3.3.2 定点算术运算指令中 cmp 的操作数顺序与条件码定义手算。',
          },
          verification:
            '反查：若把操作数顺序弄反算成 0x0804d040 − 0x0804d120 = 0xFFFFFF20，则 SF = 1、CF = 1、OF = 0，与上面结论正好相反；机器代码 39 45 fc 中 ModRM = 0x45，mod=01、reg=000（%eax）、rm=101（%ebp+disp8），r/m 才是目的操作数，故「内存 − %eax」无误。',
          commonErrors: [
            '把 AT&T 的 cmp 顺序当成「%eax − 内存」，得出 SF = 1、CF = 1。',
            '把内存字节按大端读成 0x20d10408，差值与标志位全错。',
            '把 CF 当成「有进位」，其实减法里 CF 表示借位。',
            '误以为 OF 在减法里总是 0；只有同号相减得异号结果时才置 1。',
          ],
          points: [
            { unitId: 'u-3-3-2', role: 'primary' },
            { unitId: 'u-2-6-4', role: 'secondary' },
            { unitId: 'u-2-5-2', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2021-Q3-2',
          originalNumber: '(2)',
          score: 4,
          prompt:
            '模块 m1.o 中偏移量 0x1e 处的 movzbl 指令的源操作数采用了什么寻址方式？该指令的功能是什么？对应程序中哪个 C 表达式（或其一部分）的实现？（4 分）',
          analysis: [
            {
              title: '拆机器代码，认操作数形式',
              method:
                '偏移 0x1e 的机器代码是 0f b6 00：0f b6 是 movzbl 的操作码，ModRM 字节 0x00 的 mod = 00、reg = 000、rm = 000，表示用 %eax 的内容作地址、寄存器字段为 %eax、无位移。',
              substitution: '源操作数写作 (%eax)，即「以 %eax 的值为地址」；目的操作数是 %eax。',
              result: '源操作数采用寄存器间接寻址方式。',
              basis: '教材 3.2.3 寻址方式：操作数在内存、地址由寄存器给出、无位移与变比时即寄存器间接寻址。',
            },
            {
              title: '说明指令功能',
              method:
                'movzbl 是「move zero-extend byte to long」：从 (%eax) 指定的内存地址读出 1 个字节，高 24 位补 0，写入 32 位目的寄存器。',
              result: '功能为：把 %eax 所指内存处的 1 字节按无符号扩展成 32 位后送入 %eax。',
              basis: '教材 3.3.1 传送指令中的零扩展传送。',
            },
            {
              title: '对应到 C 表达式',
              method:
                '上一条偏移 0x1b 的 mov -0x4(%ebp),%eax 把局部变量 p 装入 %eax，故 (%eax) 就是 p 指向的结构首地址，偏移 0 处正是成员 key；紧接着偏移 0x21 的 movsbl %al,%eax 再做符号扩展，得到 (int)(p->key) 供偏移 0x24 的 cmp 与形参 key 比较。',
              result: '该指令实现 C 表达式 p->key 中「按 1 字节从内存取出 key」这一部分（与下一条 movsbl 合起来实现 if (p->key == key) 里的 p->key）。',
              basis: '按 m1.c 的 if (p->key == key) 与教材 4.3.2 结构体数据的分配和访问（key 位于结构偏移 0）。',
            },
          ],
          answer: {
            value:
              '源操作数 (%eax) 采用寄存器间接寻址方式（以 %eax 的内容为内存地址，无位移、无变比）。该指令的功能是：从 %eax 所指内存地址读出 1 个字节，高 24 位补 0，零扩展成 32 位后送入 %eax。它实现的是 C 表达式 p->key 中「取出 key 这一个字节」的部分：上一条 mov -0x4(%ebp),%eax 已把 p 装入 %eax，key 位于结构偏移 0，故 (%eax) 正是 p->key；紧接着的 movsbl %al,%eax 再做符号扩展，与偏移 0x24 的 cmp %eax,0x8(%ebp) 合起来实现 if (p->key == key)。',
            status: '独立推导',
            origin: '按机器代码 0f b6 00 的 ModRM 字段判定寻址方式（教材 3.2.3），按教材 3.3.1 说明 movzbl 功能，并按 m1.c 与 m1.o 的对应关系定位 C 表达式。',
          },
          commonErrors: [
            '把 (%eax) 说成「立即寻址」或「直接寻址」；寄存器间接寻址的地址完全由寄存器给出。',
            '把 movzbl 说成符号扩展；零扩展是 movzbl，符号扩展是 movsbl。',
            '把该指令对应成 p->data.b[idx]；那是偏移 0x34 处的 movzbl，此处是 p->key。',
            '只答寻址方式与功能，漏掉「对应哪个 C 表达式」这一问。',
          ],
          points: [
            { unitId: 'u-3-2-3', role: 'primary' },
            { unitId: 'u-3-3-1', role: 'secondary' },
            { unitId: 'u-4-3-2', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2021-Q3-3',
          originalNumber: '(3)',
          score: 4,
          prompt:
            '针对 getbyte 函数的机器指令，位于 m1.o 中偏移量 0x79 处的 ine 指令中标记为"??"的 1 字节整数操作数的十六进制补码表示是什么？解释得出该结果的依据。（4 分）',
          missing:
            '题面助记符卷面印作「ine」，其首字符是否为「j」未核实；PDF 第 2 页 m1.o 反汇编偏移 0x79 行印作「jne」，机器代码为「75 ??」。本文件按 jne（短跳转，rel8）作答。',
          analysis: [
            {
              title: '认出这是一条 2 字节的短跳转',
              method:
                '偏移 0x79 处的机器代码为 75 ??：操作码 0x75 是 jne（ZF = 0 时跳转）的短跳转编码，后面跟 1 个字节的 rel8 位移，因此该指令共 2 字节，下一条指令位于偏移 0x7b。',
              substitution: 'rel8 的基准地址（下一条指令地址）= 0x79 + 2 = 0x7b。',
              result: '待求的 ?? 是从 0x7b 起算的 8 位带符号位移。',
              basis: '教材 3.3.4 程序执行流控制指令：短跳转用 8 位相对位移，目标地址 = 下一条指令地址 + 符号扩展后的位移。',
            },
            {
              title: '由控制流确定跳转目标',
              method:
                '偏移 0x75 的 cmpl（立即数 0x0）测试局部变量 p 是否为 0；p 非 0 时应回到循环体开头继续处理，而循环体的第一条指令位于偏移 0x1b（mov -0x4(%ebp),%eax），偏移 0x19 的 jmp 正是跳到 0x75 做条件测试。',
              substitution: '目标地址 = 0x1b；位移 = 0x1b − 0x7b = −0x60。',
              result: '位移为 −96（十进制）。',
              basis: '按 m1.c 的 while (p) { … } 结构与 m1.o 偏移 0x19 的 jmp 75、0x75 的 cmpl 推得循环体入口在 0x1b。',
            },
            {
              title: '把 −0x60 写成 8 位补码',
              method: '8 位补码 = 2^8 − 96 = 256 − 96 = 160 = 0xA0。',
              substitution: '0x7b + 0xA0（按 8 位带符号解释为 −96）= 0x1b。',
              result: '?? = 0xA0。',
              basis: '教材 2.2.1 无符号整数和带符号整数的补码表示。',
            },
          ],
          answer: {
            value:
              '?? = 0xA0（8 位补码，对应十进制 −96）。依据：该指令机器代码为 75 ??，是一条 2 字节的 jne 短跳转，下一条指令地址为 0x7b；偏移 0x75 的 cmpl（立即数 0x0）测试 p 是否为 0，p 非 0 时要回到循环体入口 0x1b（偏移 0x19 的 jmp 75 正是把控制流先送到条件测试处），故位移 = 0x1b − 0x7b = −0x60，写成 8 位补码即 0xA0。',
            status: '独立推导',
            origin: '按教材 3.3.4 短跳转 rel8 的目标地址计算公式手算，位移再按教材 2.2.1 写成 8 位补码；循环体入口由 m1.c 的 while 结构与 m1.o 偏移 0x19/0x75 的控制流推出。',
          },
          verification: '反查：0x7b + 0xA0（8 位带符号解释为 −96）= 0x1b，正是偏移 0x1b 的 mov -0x4(%ebp),%eax；若把 ?? 写成 0x60，则目标变成 0xdb，超出函数范围，显然不对。',
          commonErrors: [
            '把基准地址取成指令本身 0x79 而不是下一条指令 0x7b，位移算成 0x1b − 0x79 = −0x5e = 0xA2。',
            '把目标地址取成条件测试处 0x75，得到 −6 = 0xFA，那会让循环永远不进入循环体。',
            '把 8 位补码写成 0x60（漏掉符号）。',
            '把 rel8 当成 4 字节 rel32，误以为要填 4 个字节。',
          ],
          points: [
            { unitId: 'u-3-3-4', role: 'primary' },
            { unitId: 'u-3-2-4', role: 'secondary' },
            { unitId: 'u-2-2-1', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2021-Q3-4',
          originalNumber: '(4)',
          score: 6,
          prompt:
            'm1.c 中 getbyte 函数中 C 语句"b = p->data.b[idx]"是由图中所示哪几条机器指令实现的？逐一解释每条机器指令的功能作用。（6 分）',
          analysis: [
            {
              title: '在反汇编里定位这组指令',
              method:
                'm1.o 中 getbyte 的循环体在偏移 0x29 至 0x37：先取 p、再取 idx、相加、再加常数 2 跳过 key 与填充，最后零扩展取字节并写回 b。',
              result: '共 6 条指令：0x29、0x2c、0x2f、0x31、0x34、0x37。',
              basis: '按 m1.c 中 b = p->data.b[idx] 的求值顺序与 m1.o 的偏移顺序对照。',
            },
            {
              title: '逐条解释地址计算部分',
              method:
                '0x29 的 mov -0x4(%ebp),%edx 把局部变量 p 装入 %edx；0x2c 的 mov 0xc(%ebp),%eax 把形参 idx 装入 %eax；0x2f 的 add %edx,%eax 让 %eax = p + idx；0x31 的 add（立即数 0x2）给 %eax 再加 2。',
              substitution: '%eax = p + idx + 2。',
              result: '加上 2 是因为 p->key 占偏移 0、其后有 1 字节对齐填充，data 成员从偏移 2 开始。',
              basis: '教材 4.3.2 结构体数据的分配和访问（成员偏移）与 3.2.3 寻址方式。',
            },
            {
              title: '解释取数与赋值部分',
              method:
                '0x34 的 movzbl (%eax),%eax 从 %eax 所指地址取 1 字节并零扩展到 32 位，这就是 p->data.b[idx]；0x37 的 mov %al,-0x9(%ebp) 把低字节写回局部变量 b。',
              result: '两条合起来完成赋值 b = p->data.b[idx]。',
              basis: '教材 3.3.1 传送指令（零扩展取字节）与 4.3.1 数组的分配和访问（b[idx] 的地址 = 首地址 + idx）。',
            },
          ],
          answer: {
            value:
              '由 6 条机器指令实现：① 偏移 0x29 的 mov -0x4(%ebp),%edx，把局部变量 p（struct Record *）从栈帧读入 %edx；② 偏移 0x2c 的 mov 0xc(%ebp),%eax，把形参 idx 从栈帧读入 %eax；③ 偏移 0x2f 的 add %edx,%eax，计算 %eax = p + idx，即得到 &p->data.b[0] 相对结构首地址的偏移 idx；④ 偏移 0x31 的 add（立即数 0x2），把 %eax 再加 2，跳过占偏移 0 的成员 key 与偏移 1 的 1 字节对齐填充，使 %eax 指向 p->data.b[idx] 的实际地址；⑤ 偏移 0x34 的 movzbl (%eax),%eax，从该地址取 1 字节并零扩展到 32 位，得到 p->data.b[idx] 的值；⑥ 偏移 0x37 的 mov %al,-0x9(%ebp)，把结果的低字节写回局部变量 b，完成赋值。',
            status: '独立推导',
            origin: '按 m1.o 反汇编偏移 0x29 至 0x37 的指令序列与 m1.c 源语句逐条对照，并按教材 4.3.2 结构体成员偏移、4.3.1 数组元素地址、3.3.1 传送指令解释各条功能。',
          },
          verification:
            '反查：add（立即数 0x2）中的 2 与第二题推出的 data 成员偏移 2 一致；若 data 的对齐要求被误当成 4，这里就该是 add 4，与卷面不符。',
          scoring: '答对指令条数与范围（6 条、偏移 0x29 至 0x37）占一部分，逐条解释功能占主要部分；漏掉 add（立即数 0x2）一条最常见。',
          commonErrors: [
            '漏掉偏移 0x31 的 add（立即数 0x2），只列 5 条。',
            '把 0x2f 与 0x31 两条 add 的作用说反。',
            '把 0x34 的 movzbl 说成符号扩展；这里是零扩展，符号扩展在偏移 0x21 的 movsbl。',
            '把 offset 2 解释成「key 占 2 字节」，其实 key 只占 1 字节，另 1 字节是对齐填充。',
          ],
          points: [
            { unitId: 'u-4-3-1', role: 'primary' },
            { unitId: 'u-4-3-2', role: 'primary' },
            { unitId: 'u-3-2-3', role: 'secondary' },
          ],
        },
      ],
      summary:
        '看见 cmp 先按 AT&T 的「dst − src」定被减数与减数，再按小端读内存操作数，最后逐个判定 SF/CF/OF；看见 movzbl 先拆 ModRM 认寻址方式，再看上下文定它对应哪个 C 表达式；看见「??」这类被隐去的 rel8，先由控制流定目标地址，再用「下一条指令地址」作基准算位移。最容易错的是 cmp 的操作数顺序、rel8 的基准地址、以及 add 2 的来历。',
      pitfalls: [
        'cmp 的被减数是内存操作数，不是 %eax。',
        'rel8 的基准是下一条指令地址 0x7b，不是指令本身的 0x79。',
        'p->data.b[idx] 需要 6 条指令，其中 add（立即数 0x2）来自 data 的偏移 2。',
        '0x79 处助记符卷面印作「ine」，是否为 jne 未核实；本文件按机器代码 75 ?? 作 jne 处理。',
      ],
      unitLinks: [
        'u-3-3-2',
        'u-2-6-4',
        'u-2-5-2',
        'u-3-2-3',
        'u-3-3-1',
        'u-4-3-2',
        'u-3-3-4',
        'u-3-2-4',
        'u-2-2-1',
        'u-4-3-1',
      ],
      source: { tag: 'exam', note: '原卷 ICS-2021期末.pdf 第 1 页（题干）与第 2 页（共用代码与反汇编）' },
    },

    /* ============================== 第四大题 ============================== */
    {
      questionId: 'pp-2021-Q4',
      originalNumber: '四',
      kind: 'short',
      score: 11,
      pdfPage: 1,
      shared: SHARED_STEM,
      stem: '回答下列问题：',
      code: { lang: 'c', lines: [...M1_C, '', ...M2_C] },
      subQuestions: [
        {
          subId: 'pp-2021-Q4-1',
          originalNumber: '(1)',
          score: 6,
          prompt:
            '变量 st_head 和 getbyte 函数中变量 b 的运行时存储空间分别位于程序运行内存映像中的哪个段中？这两个变量的初始值分别保存于可执行程序文件的哪个节中？分别在程序装载与运行过程中的什么时间点完成初始化？（6 分）',
          analysis: [
            {
              title: '判 st_head 的类别与运行时位置',
              method:
                'st_head 在 m1.c 中定义于所有函数之外并带初值 ST，是已初始化的全局变量（静态生存期）。这类变量在进程地址空间中位于数据段（.data）。',
              result: 'st_head 的运行时存储空间位于数据段。',
              basis: '教材 4.1.2 变量的作用域和生存期（全局变量具有静态生存期）与 5.2.4 可执行文件的存储器映像（数据段承载已初始化数据）。',
            },
            {
              title: '判 st_head 初值保存在哪个节、何时初始化',
              method:
                'st_head 可修改，初值为 &ST[0]，按本卷布局存放在 .data 节。装载时系统建立数据段映射并完成必要的重定位，实际页面可以按需调入。',
              result: '进入 main 前，st_head 已指向 ST 的首元素。',
              basis: '教材 5.2.3 可执行文件格式（.data 节保存已初始化数据）与 5.7.1 可执行文件的加载。',
            },
            {
              title: '判 b 的类别与运行时位置',
              method:
                'b 是 getbyte 的非静态局部变量，带初值 0xff，生存期随函数调用开始与结束；在 IA-32 上它落在 getbyte 的栈帧里（m1.o 偏移 0x6 的 movb 把 0xff 写到 -0x9(%ebp)）。',
              result: 'b 的运行时存储空间位于用户栈段（getbyte 的栈帧内）。',
              basis: '教材 4.1.5 非静态局部变量的存储分配（局部变量在栈帧中分配）与 5.2.4 可执行文件的存储器映像。',
            },
            {
              title: '判 b 的初值保存在哪个节、何时初始化',
              method:
                '运行时的栈帧由函数调用建立。找初值的来源要看第一次写入 b 的指令，其机器码 c6 45 f7 ff 位于 .text 节，最后一个字节 ff 就是立即数。',
              substitution: 'm1.o 偏移 0x6 的 movb（立即数 0xff）写入 -0x9(%ebp)。',
              result: '初值字节 0xff 在 .text 节。每次调用 getbyte，执行到偏移 0x6 的 movb 时才将该字节写入本次栈帧。',
              basis: '按 m1.o 反汇编偏移 0x6 的立即数与教材 4.1.5；可执行文件中不保存栈帧内容（教材 5.2.3）。',
            },
          ],
          answer: {
            value:
              'st_head 位于可读写数据段，初值 &ST[0] 保存在 .data 节，装载并完成必要的重定位后，在进入 main 前已有效。b 位于用户栈的 getbyte 栈帧中，初值 0xff 编码在 .text 节的 movb 指令内。每次调用 getbyte 执行到偏移 0x6 时，指令将 0xff 写入 -0x9(%ebp)，完成本次初始化。',
            status: '独立推导',
            origin: '按教材 4.1.2 变量生存期、4.1.5 非静态局部变量存储分配、5.2.3 可执行文件格式、5.2.4 存储器映像与 5.7.1 加载过程推导，并用 m1.o 偏移 0x6 的 movb 指令核对 b 的写入位置。',
          },
          verification:
            '核对机器码 c6 45 f7 ff，f7 是栈帧位移 −9，ff 是写入该地址的初值。前者指明 b 存放在哪里，后者给出写入的内容。',
          commonErrors: [
            '把初值字节所在的 .text 节与局部变量 b 实际占用的栈空间混为一谈。',
            '把 st_head 说成在 .bss 段；.bss 只放未初始化或初值为 0 的数据，st_head 初值是 ST（一个非零地址），必须在 .data。',
            '把 b 的初始化时间说成「程序装载时」；它是每次调用 getbyte 时由指令完成的。',
            '把 st_head 的初始化说成「运行时由 main 完成」；它由加载器在装载阶段完成。',
          ],
          points: [
            { unitId: 'u-5-2-4', role: 'primary' },
            { unitId: 'u-5-2-3', role: 'primary' },
            { unitId: 'u-4-1-2', role: 'secondary' },
            { unitId: 'u-5-7-1', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2021-Q4-2',
          originalNumber: '(2)',
          score: 5,
          prompt: '程序链接后运行时 printf 函数的输出是什么？请给出具体解释。（5 分）',
          analysis: [
            {
              title: '读出 main 传给 getbyte 的实参',
              method:
                'm2.c 中 main 调用 getbyte( 0xab, 0x2 )，即 key = 0xab、idx = 2；m2.o 偏移 0x14、0x16 两条 push 与卷面一致。',
              result: 'key = 171，idx = 2。',
              basis: '按 m2.c 源程序与 m2.o 反汇编核对（教材 4.1.1 参数传递）。',
            },
            {
              title: '把两个 key 都扩成 32 位再比较',
              method:
                '偏移 0x1e 的 movzbl 先取出 p->key 的字节，0x21 的 movsbl 又从 AL 做符号扩展。即使读到 ST[255] 中的 0xab，比较时 EAX 也已经是 0xffffffab，即 −85。实参则是 push 压入的 0x000000ab，即 171。',
              result: '0x24 的 cmp 计算 171 − (−85) = 256，ZF = 0。任何有符号 8 位数都在 −128 到 127 之间，整条链上没有与 171 相等的 key。',
              basis: 'm1.o 偏移 0x1e、0x21、0x24 的指令和教材 2.2.2 的整数转换规则。',
            },
            {
              title: '沿查找失败的分支跟踪 b',
              method:
                '0x27 的机器码 75 3d 表示 jne，比较不等就跳到 0x66，跳过对 b 的赋值和链表调整。沿 next 遍历到 p 为空后，0x79 不跳转，0x7b 直接跳至 0x7e。',
              substitution: '偏移 0x06 将 b 初始化为 0xff。循环中偏移 0x37 的写入从未执行。',
              result: 'getbyte 返回时 AL 仍为 0xff。',
              basis: '按 m1.o 的分支目标和教材 4.2.2 循环语句的机器级表示核对。',
            },
            {
              title: '把 char 传给 printf 并判定输出',
              method:
                'main 在偏移 0x23 把 AL 存入 char c，再在 0x26 用 movsbl 将 c 符号扩展成 int，作为 %d 的参数。',
              substitution: '0xff → 0xffffffff，按 32 位补码解释为 −1。',
              result: 'printf 输出 -1，无换行。',
              basis: '教材 2.2.2 C 语言中的整数及其相互转换（char 参与可变参数传递时提升为 int）。',
            },
          ],
          answer: {
            value:
              '输出 -1，无换行。实参 key 为 171，p->key 在比较前经 movsbl 符号扩展，最大值只有 127。ST[255] 的字节 0xab 扩展后是 −85，也无法匹配。循环从未执行 b = p->data.b[idx]，所以 b 保持初值 0xff。main 将这个字节符号扩展成 0xffffffff，printf 按 %d 输出 -1。',
            status: '独立推导',
            origin: '按 m1.c / m2.c 源程序与 m1.o / m2.o 反汇编逐条跟踪执行，并按教材 4.2.2 循环的机器级表示、4.3.1 数组访问、2.2.2 整数提升手推。',
          },
          verification:
            '只需看两处符号扩展即可复核。getbyte+0x21 决定没有结点匹配 171，main+0x26 决定返回的字节 0xff 作为 int 传入时等于 −1。',
          commonErrors: [
            '看到 ST[255] 的 key 字节为 0xab 就判定匹配，漏看 0x21 的 movsbl。',
            '直接取 data.b[2] 中的 0x45。只有比较相等才会执行这条读取路径。',
            '把返回时 EAX 中的 0x000000ff 直接当成 printf 的参数，跳过 main 先取 AL 再符号扩展的步骤。',
            '按卷面模糊的助记符推断分支。偏移 0x27 的机器码 75 3d 对应 jne。',
          ],
          points: [
            { unitId: 'u-4-2-2', role: 'primary' },
            { unitId: 'u-2-2-2', role: 'primary' },
            { unitId: 'u-4-3-1', role: 'secondary' },
            { unitId: 'u-3-3-1', role: 'secondary' },
          ],
        },
      ],
      summary:
        '找初值时要分别看文件和运行时内存。st_head 的指针初值在 .data，局部变量 b 的初值字节在 .text，执行 movb 时才写入栈中。判断输出时，先看比较前的符号扩展，再跟踪返回值如何传给 printf。整条链都不匹配，最终输出 -1。',
      pitfalls: [
        'st_head 是已初始化全局变量，落在 .data 而不是 .bss。',
        'b 的初值 0xff 在 .text 的 movb 立即数字段中，每次调用都要重新写入栈帧。',
        'ST[255] 的 key 字节 0xab 经符号扩展后为 −85，与实参 171 不等。',
        '本题把 c 符号扩展为 int 后再传给 %d，字节 0xff 对应 −1。',
      ],
      unitLinks: ['u-5-2-4', 'u-5-2-3', 'u-4-1-2', 'u-5-7-1', 'u-4-2-2', 'u-2-2-2', 'u-4-3-1', 'u-3-3-1'],
      source: { tag: 'exam', note: '原卷 ICS-2021期末.pdf 第 1 页（题干）与第 2 页（共用代码与反汇编）' },
    },

    /* ============================== 第五大题 ============================== */
    {
      questionId: 'pp-2021-Q5',
      originalNumber: '五',
      kind: 'short',
      score: 7,
      pdfPage: 3,
      shared: SHARED_STEM,
      stem: '对照两个 C 源程序模块及其可重定位目标模块的反汇编结果，列出两个可重定位目标模块的.text 节中需要重定位的所有引用的偏移量、目标符号和重定位类型。（7 分）',
      code: { lang: 'asm', lines: [...M1_O, '', ...M2_O] },
      table: {
        kind: 'table',
        caption: '卷面答题表（表头 4 列 + 8 个空白数据行，各行卷面均未填写）',
        head: ['可重定位目标模块', '引用偏移量', '目标符号名', '重定位类型'],
        rows: [
          ['（空白）', '（空白）', '（空白）', '（空白）'],
          ['（空白）', '（空白）', '（空白）', '（空白）'],
          ['（空白）', '（空白）', '（空白）', '（空白）'],
          ['（空白）', '（空白）', '（空白）', '（空白）'],
          ['（空白）', '（空白）', '（空白）', '（空白）'],
          ['（空白）', '（空白）', '（空白）', '（空白）'],
          ['（空白）', '（空白）', '（空白）', '（空白）'],
          ['（空白）', '（空白）', '（空白）', '（空白）'],
        ],
        note: '卷面该表除表头外全部空白；本文件按原样转写，答案见本小问的推导与答案栏。',
      },
      subQuestions: [
        {
          subId: 'pp-2021-Q5-1',
          originalNumber: '未编号',
          score: 7,
          prompt:
            '对照两个 C 源程序模块及其可重定位目标模块的反汇编结果，列出两个可重定位目标模块的.text 节中需要重定位的所有引用的偏移量、目标符号和重定位类型。',
          analysis: [
            {
              title: '在 m1.o 的 .text 里找出所有「占位 00 00 00 00」的绝对地址字段',
              method:
                'm1.o 中 getbyte 共有 4 处引用全局变量 st_head：偏移 0xa 的 mov 0x0,%eax（机器代码 a1 00 00 00 00）、偏移 0x3a 的 mov 0x0,%eax、偏移 0x50 的 mov 0x0,%edx（机器代码 8b 15 00 00 00 00）、偏移 0x5f 的 mov %eax,0x0（机器代码 a3 00 00 00 00）。这些 4 字节字段在汇编时地址未知，填 0 占位。',
              substitution:
                '被重定位的字段地址 = 指令起始偏移 + 操作码长度：0xa + 1 = 0xb；0x3a + 1 = 0x3b；0x50 + 2 = 0x52；0x5f + 1 = 0x60。',
              result: 'm1.o 共 4 条重定位项，引用偏移量 0xb、0x3b、0x52、0x60，目标符号均为 st_head。',
              basis: '教材 5.4.1 重定位信息：重定位项的偏移量指向「需要被修改的字段」在节内的位置，而不是指令的起始位置。',
            },
            {
              title: '判定这 4 条的重定位类型',
              method:
                '这 4 条指令的操作数都是 32 位绝对地址（mov moffs32 形式或带绝对位移的 mov），链接器需要把符号的绝对地址填进去，属于绝对引用。',
              result: '类型均为 R_386_32。',
              basis: '教材 5.4.1/5.4.2：绝对地址引用用 R_386_32，相对位移引用用 R_386_PC32。',
            },
            {
              title: '在 m2.o 的 .text 里找出所有需要重定位的字段',
              method:
                'm2.o 中 main 有 3 处引用外部符号：偏移 0x1b 的 call（机器代码 e8 fc ff ff ff）引用 getbyte；偏移 0x2e 的 push（机器代码 68 00 00 00 00）压入的是格式串 "%d" 的地址，该字符串位于 .rodata，汇编时地址未知；偏移 0x33 的 call（机器代码 e8 fc ff ff ff）引用 printf。',
              substitution: '字段地址：0x1b + 1 = 0x1c；0x2e + 1 = 0x2f；0x33 + 1 = 0x34。',
              result: 'm2.o 共 3 条重定位项，引用偏移量 0x1c、0x2f、0x34。',
              basis: '教材 5.4.1 重定位信息与 5.3.1 符号和符号表。',
            },
            {
              title: '判定 m2.o 这 3 条的重定位类型',
              method:
                '两条 call 的 rel32 字段是「目标地址 − 下一条指令地址」的相对位移，属 PC 相对引用；push 的操作数是格式串的 32 位绝对地址，属绝对引用。',
              result: '0x1c → getbyte，R_386_PC32；0x2f → .rodata（格式串 "%d"），R_386_32；0x34 → printf，R_386_PC32。',
              basis: '教材 5.4.2 重定位过程：R_386_PC32 的修正值 = S + A − P，R_386_32 的修正值 = S + A。',
            },
          ],
          answer: {
            value:
              '共 7 条 .text 重定位项。m1.o：引用偏移量 0xb，目标符号 st_head，重定位类型 R_386_32（偏移 0xa 处 mov 0x0,%eax 的 4 字节绝对地址字段）；引用偏移量 0x3b，目标符号 st_head，R_386_32（偏移 0x3a 处 mov 0x0,%eax）；引用偏移量 0x52，目标符号 st_head，R_386_32（偏移 0x50 处 mov 0x0,%edx）；引用偏移量 0x60，目标符号 st_head，R_386_32（偏移 0x5f 处 mov %eax,0x0）。m2.o：引用偏移量 0x1c，目标符号 getbyte，重定位类型 R_386_PC32（偏移 0x1b 处 call 的 rel32 字段）；引用偏移量 0x2f，目标符号 .rodata（格式串 "%d" 所在节），R_386_32（偏移 0x2e 处 push 立即数 0x0 的 4 字节绝对地址字段）；引用偏移量 0x34，目标符号 printf，R_386_PC32（偏移 0x33 处 call 的 rel32 字段）。卷面答题表印有 8 个空白行，按反汇编独立推导只得到 7 条。',
            status: '独立推导',
            origin: '按 m1.o / m2.o 反汇编逐条找出引用外部符号或地址的字段，按教材 5.4.1 重定位信息确定偏移量与类型、5.4.2 重定位过程区分 R_386_32 与 R_386_PC32。',
          },
          verification:
            '反查：m1.o 中 4 处 00 00 00 00 占位分别落在偏移 0xb、0x3b、0x52、0x60，与卷面高亮的四行（a:、3a:、50:、5f:）一一对应；m2.o 中两处 fc ff ff ff 落在 0x1c、0x34，与卷面高亮的 1b:、33: 两行对应。偏移 0x2e 处 push 立即数 0x0 的 00 00 00 00 同样是需要重定位的绝对地址字段，但卷面未高亮。',
          scoring: 'm1.o 4 条与 m2.o 3 条各占一部分；把引用偏移量写成指令起始偏移（0xa、0x3a、0x50、0x5f、0x1b、0x2e、0x33）而不是字段偏移，是本题最集中的失分点。',
          commonErrors: [
            '把引用偏移量写成指令起始地址，漏加操作码长度。',
            '漏掉 m2.o 偏移 0x2f 对格式串的绝对地址引用，只答 6 条。',
            '把 call 的 rel32 类型写成 R_386_32；相对位移必须用 R_386_PC32。',
            '把 st_head 的 4 处引用合并成 1 条，重定位项是「一处引用一条」。',
            '把 m1.o 的目标符号写成 ST 或 main；getbyte 在 .text 里引用的只有 st_head。',
          ],
          points: [
            { unitId: 'u-5-4-1', role: 'primary' },
            { unitId: 'u-5-4-2', role: 'primary' },
            { unitId: 'u-5-2-2', role: 'secondary' },
            { unitId: 'u-5-3-1', role: 'secondary' },
          ],
        },
      ],
      summary:
        '看见「列出重定位」先在反汇编里找「机器代码里仍是 0 占位、但语义上应是地址」的字段，再用「字段地址 = 指令偏移 + 操作码长度」算出引用偏移量，最后按「绝对地址 → R_386_32、相对位移 → R_386_PC32」定类型。最容易错的是把引用偏移量写成指令起始偏移，以及漏掉格式串那一处绝对引用。',
      pitfalls: [
        '引用偏移量指向被修改的字段，不指向指令起始位置。',
        'm2.o 有 3 条而不是 2 条，偏移 0x2f 的格式串引用容易被漏。',
        'call 的 rel32 是 PC 相对，类型是 R_386_PC32。',
        '卷面表格有 8 行空白，独立推导只得 7 条；不要为了凑行数编造重定位项。',
      ],
      unitLinks: ['u-5-4-1', 'u-5-4-2', 'u-5-2-2', 'u-5-3-1'],
      source: { tag: 'exam', note: '原卷 ICS-2021期末.pdf 第 3 页（题干与空白答题表）与第 2 页（共用代码与反汇编）' },
    },

    /* ============================== 第六大题 ============================== */
    {
      questionId: 'pp-2021-Q6',
      originalNumber: '六',
      kind: 'calc',
      score: 20,
      pdfPage: 4,
      shared: SHARED_STEM,
      stem:
        '已知 IA-32 页大小为 4KB（4096 字节），主存地址位数为 32 位。假设指令和数据有各自独立的 Cache，其中数据 Cache 的数据区大小为 4KB，采用 4 路组相联映射、LRU 替换算法和回写（write-back）与写分配（write allocate）策略，主存块大小为 64 字节。系统使用一个包含 128 个页表项、采用 8 路组相联映射方式的 TLB。在链接后生成的可执行程序中，数组 ST 的虚拟起始地址为 0x804c040。系统中没有其他用户进程在执行。回答下列问题：',
      code: { lang: 'asm', lines: M1_O },
      subQuestions: [
        {
          subId: 'pp-2021-Q6-1',
          originalNumber: '(1)',
          score: 3,
          prompt:
            '在 32 位虚拟地址中，哪几位表示虚拟页号？虚拟页号中哪几位表示 TLB 组索引、哪几位表示 TLB 标记？（3 分）',
          analysis: [
            {
              title: '由页大小定页内偏移的位数',
              method: '页大小 4KB = 4096 = 2^12 字节，故页内偏移占 12 位，即虚拟地址的第 11 位至第 0 位。',
              result: '虚拟页号占虚拟地址的高 20 位，即第 31 位至第 12 位。',
              basis: '教材 7.2.1 页表和页表项的结构与 7.2.3 页式虚拟存储地址转换：虚拟地址 = 虚拟页号 + 页内偏移。',
            },
            {
              title: '由 TLB 容量与相联度定组数',
              method: 'TLB 含 128 个页表项、8 路组相联，故组数 = 128 / 8 = 16 = 2^4，组索引占 4 位。',
              result: 'TLB 组索引取虚拟页号的最低 4 位，即虚拟地址第 15 位至第 12 位。',
              basis: '教材 7.2.4 快表：TLB 按组相联组织时用虚拟页号的一部分作组索引、其余作标记。',
            },
            {
              title: '余下的页号位作 TLB 标记',
              method: '虚拟页号共 20 位，减去作组索引的 4 位，剩下 16 位作 TLB 标记。',
              result: 'TLB 标记为虚拟页号的高 16 位，即虚拟地址第 31 位至第 16 位。',
              basis: '教材 7.2.4 快表。',
            },
          ],
          answer: {
            value:
              '页大小 4KB = 2^12 字节，故页内偏移占虚拟地址第 11 位至第 0 位，虚拟页号占第 31 位至第 12 位（共 20 位）。TLB 有 128 个页表项、8 路组相联，组数 = 128 / 8 = 16，组索引占 4 位，取虚拟页号的最低 4 位，即虚拟地址第 15 位至第 12 位；TLB 标记为虚拟页号余下的高 16 位，即虚拟地址第 31 位至第 16 位。',
            status: '独立推导',
            origin: '按教材 7.2.3 页式虚拟存储地址转换划分页号与页内偏移，按 7.2.4 快表的组相联组织划分组索引与标记位数。',
          },
          verification: '反查：12 位偏移 + 20 位页号 = 32 位；4 位组索引 + 16 位标记 = 20 位页号，两处位数自洽。',
          commonErrors: [
            '把 TLB 组数算成 128/8 = 16 之后误用 8 位组索引；组索引位数是 log2(16) = 4，不是相联度 8。',
            '把页内偏移写成 4 位或 10 位；4KB 是 2^12，偏移是 12 位。',
            '把 TLB 标记写成 12 位；标记是页号扣掉组索引后的 16 位。',
          ],
          points: [
            { unitId: 'u-7-2-4', role: 'primary' },
            { unitId: 'u-7-2-3', role: 'primary' },
            { unitId: 'u-7-1-1', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2021-Q6-2',
          originalNumber: '(2)',
          score: 3,
          prompt:
            '假设 getbyte 函数已经顺序访问了数组 ST 中的前 128 个结构元素，则在访问后续 128 个结构元素的过程中是否会发生缺页异常？为什么？（3 分）',
          dependsOn: 'pp-2021-Q2-2',
          analysis: [
            {
              title: '算出数组 ST 的字节长度',
              method: 'sizeof(struct Record) = 16（见第二题 (2)），ST 有 256 个元素，故 ST 共占 256 × 16 = 4096 字节。',
              substitution: 'ST 占用地址区间 0x804c040 至 0x804d03f。',
              result: '数组总长恰为 4096 字节，与一个页大小相同。',
              basis: '按第二题 (2) 推出的 sizeof(struct Record) = 16 与教材 4.3.1 数组的分配和访问。',
            },
            {
              title: '看数组是否跨页',
              method: 'ST 的虚拟起始地址 0x804c040 不是页对齐的（页内偏移 0x040 = 64），所以数组虽然只有一页长，却会跨过 0x804d000 这个页边界。',
              substitution: '0x804c040 + 4032 = 0x804d000；即 ST[252]（偏移 252 × 16 = 4032）的首地址正好落在下一页的起点。',
              result: 'ST[0] 至 ST[251] 落在页 0x804c，ST[252] 至 ST[255] 落在页 0x804d。',
              basis: '教材 7.1.2 进程的虚拟地址空间与 7.2.3 页式虚拟存储地址转换（页边界由页内偏移位数决定）。',
            },
            {
              title: '判断访问后 128 个元素时是否缺页',
              method:
                '前 128 个元素 ST[0] 至 ST[127] 占用 0x804c040 至 0x804c83f，全部在页 0x804c 内，该页已被调入内存。后 128 个元素 ST[128] 至 ST[255] 占用 0x804c840 至 0x804d03f，其中 ST[128] 至 ST[251] 仍在页 0x804c，只有 ST[252] 至 ST[255] 落在页 0x804d。',
              result: 'ST[252] 是第一个落在页 0x804d 的数组元素。若该页尚未驻留，访问它时缺页 1 次。若此前已有其他访问调入该页，则缺页 0 次。这里假设已调入的页不被换出。',
              basis: '教材 7.2.3 页式虚拟存储地址转换与 8.2.2 异常的分类（缺页属于故障类异常）。',
            },
          ],
          answer: {
            value:
              '可能缺页，分界在 ST[252]。数组长 256 × 16 = 4096 字节，起始地址 0x804c040 在页内偏移 64 字节处，第一页只能容纳 (4096 − 64) ÷ 16 = 252 个元素。前 128 个元素已访问，后续 124 个仍在同一页。最后 4 个从 0x804d000 开始。若按需调页且第二页尚未驻留，首次访问 ST[252] 时缺页 1 次。若第二页已经驻留，例如 st_head 恰好紧接数组且已经读过，就不会缺页。题目未给出第二页的驻留状态，以上假设已调入的页不被换出。',
            status: '独立推导',
            origin: '按第二题 (2) 推出的 sizeof(struct Record) = 16 手算数组地址区间，再按教材 7.2.3 页式地址转换判定页归属、按 8.2.2 异常分类认定缺页。',
          },
          verification:
            '反查：252 × 16 = 4032 = 0xFC0，0x804c040 + 0xFC0 = 0x804d000，确为页边界；ST[251] 的末地址为 0x804cfff，仍在页 0x804c 内，ST[252] 首地址即下一页起点，与「跨页」结论一致。',
          commonErrors: [
            '只看「数组长 4096 字节 = 一页」就断言不跨页，忽略起始地址 0x804c040 不是页对齐。',
            '把 128 个元素 × 16 字节 = 2048 字节算成跨页；后半段前 124 个元素仍在同一页内，只有最后 4 个跨页。',
            '把 TLB 缺失当成缺页异常；TLB 缺失只触发页表遍历。',
            '把跨页直接判成缺页。前 128 个元素都在第一页，无法据此判断第二页是否驻留。',
          ],
          points: [
            { unitId: 'u-7-2-3', role: 'primary' },
            { unitId: 'u-8-2-2', role: 'secondary' },
            { unitId: 'u-7-2-2', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2021-Q6-3',
          originalNumber: '(3)',
          score: 4,
          prompt: '数组 ST 中第一个和最后一个结构所在主存块分别映射到数据 Cache 的哪一组？请给出计算过程。（4 分）',
          dependsOn: 'pp-2021-Q2-2',
          analysis: [
            {
              title: '由 Cache 容量、相联度与块大小定组数与组索引位数',
              method:
                '数据 Cache 数据区 4KB = 4096 字节，主存块 64 字节，共 4096 / 64 = 64 个缓存块；4 路组相联，故组数 = 64 / 4 = 16 = 2^4，组索引占 4 位；块内偏移占 6 位。',
              substitution: '组索引 = 地址第 9 位至第 6 位；块内偏移 = 地址第 5 位至第 0 位；标记 = 地址第 31 位至第 10 位。',
              result: '组号 = (地址 >> 6) mod 16。',
              basis: '教材 6.4.2 cache 的映射方式：组相联映射下组号由主存块号对组数取模得到。',
            },
            {
              title: '说明为什么可以直接用虚拟地址算组号',
              method:
                'IA-32/Linux 下 Cache 用物理地址索引，但组索引只占地址第 9 位至第 6 位，完全落在页内偏移（第 11 位至第 0 位）之内；地址转换不改变页内偏移，所以这 4 位在虚拟地址与物理地址中相同。',
              result: '组号可以直接用虚拟地址计算，不依赖物理页框号。',
              basis: '教材 7.3.2 CPU 访存过程与 6.4.2 cache 的映射方式。',
            },
            {
              title: '算 ST[0] 所在块的组号',
              method: 'ST[0] 的首地址是 0x804c040；取其第 9 位至第 6 位。',
              substitution: '0x804c040 mod 1024 = 0x040 = 64；64 >> 6 = 1；1 mod 16 = 1。',
              result: 'ST[0] 所在主存块映射到数据 Cache 的第 1 组。',
              basis: '按组号 = (地址 >> 6) mod 16 手算。',
            },
            {
              title: '算 ST[255] 所在块的组号',
              method: 'ST[255] 的首地址 = 0x804c040 + 255 × 16 = 0x804c040 + 0xFF0 = 0x804d030；取其第 9 位至第 6 位。',
              substitution: '0x804d030 mod 1024 = 0x030 = 48；48 >> 6 = 0；0 mod 16 = 0。',
              result: 'ST[255] 所在主存块映射到数据 Cache 的第 0 组。',
              basis: '按组号 = (地址 >> 6) mod 16 手算；ST[255] 占 0x804d030 至 0x804d03f，未跨块。',
            },
          ],
          answer: {
            value:
              '第一个结构 ST[0] 所在主存块映射到第 1 组，最后一个结构 ST[255] 所在主存块映射到第 0 组。计算过程：数据 Cache 数据区 4096 字节、块 64 字节，共 64 块，4 路组相联得 16 组，故组索引占 4 位（地址第 9 位至第 6 位），组号 = (地址 >> 6) mod 16。组索引位完全落在页内偏移（第 11 位至第 0 位）之内，地址转换不改这部分，故可直接用虚拟地址。ST[0] 地址 0x804c040：0x804c040 mod 1024 = 64，64 >> 6 = 1，得第 1 组。ST[255] 地址 = 0x804c040 + 255 × 16 = 0x804d030：0x804d030 mod 1024 = 48，48 >> 6 = 0，得第 0 组。',
            status: '独立推导',
            origin: '按教材 6.4.2 cache 组相联映射的组号公式手算；组索引落在页内偏移这一点按教材 7.3.2 CPU 访存过程核对；sizeof(struct Record) = 16 取自第二题 (2) 的推导。',
          },
          verification:
            '反查：ST[255] 所在块为 0x804d000 至 0x804d03f（块大小 64），0x804d000 是 1024 的整数倍，故组号为 0；ST[0] 所在块为 0x804c040 至 0x804c07f，该块相对页起点 0x804c000 的偏移是 64，故是页内第 1 块，映射到第 1 组，两种算法一致。',
          commonErrors: [
            '把组数算成 64 或 4；组数 = 缓存块数 / 相联度 = 64 / 4 = 16。',
            '把组索引取成地址第 5 位至第 0 位，那是块内偏移。',
            '用虚拟页号位去算组号；组索引在页内偏移里，与页号无关。',
            '把 ST[255] 的地址算成 0x804d040（多加了 16 字节），组号仍为 0 但过程错。',
          ],
          points: [
            { unitId: 'u-6-4-2', role: 'primary' },
            { unitId: 'u-6-4-1', role: 'secondary' },
            { unitId: 'u-7-3-2', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2021-Q6-4',
          originalNumber: '(4)',
          score: 5,
          prompt:
            '假设程序执行到 getbyte 函数中偏移量为 0x6 的 movb 指令时，EBP 寄存器的值为 0xbffff5d8，则按照图中所示出的 main 函数调用 getbyte 函数时传递的实际参数值，getbyte 函数自执行偏移量 0x19 处的 jmp 指令到偏移量 0x7d 处的 nop 指令之间，对函数参数 key 和 idx 的访问是否会发生数据 Cache 缺失？请给出详细解释。（5 分）',
          analysis: [
            {
              title: '算出 key、idx 与 movb 写入地址',
              method:
                'getbyte 中形参 key 在 0x8(%ebp)、idx 在 0xc(%ebp)，偏移 0x6 的 movb 写入 -0x9(%ebp)；EBP = 0xbffff5d8。',
              substitution:
                'key 地址 = 0xbffff5d8 + 8 = 0xbffff5e0；idx 地址 = 0xbffff5d8 + 0xc = 0xbffff5e4；movb 写入地址 = 0xbffff5d8 − 9 = 0xbffff5cf。',
              result: '三个地址分别为 0xbffff5e0、0xbffff5e4、0xbffff5cf。',
              basis: '按 m1.o 反汇编偏移 0x6、0x24、0x2c 的位移操作数与第一题推出的栈帧布局。',
            },
            {
              title: '判断三者是否落在同一个主存块',
              method: '主存块大小 64 字节，块边界在 64 的整数倍地址上。0xbffff5c0 与 0xbffff600 是相邻的两个块边界。',
              substitution: '0xbffff5cf、0xbffff5e0、0xbffff5e4 都落在区间 0xbffff5c0 至 0xbffff5ff 内。',
              result: 'movb 的写入地址与 key、idx 属于同一个主存块。',
              basis: '教材 6.4.1 cache 的基本工作原理：Cache 以块为单位在主存与 Cache 之间交换数据。',
            },
            {
              title: '由写分配策略推出该块已在 Cache 中',
              method:
                '从 0x19 开始统计。此前 0x06、0x0f、0x12 已依次写入栈上的 b、p、pp。若写命中，栈块已在 Cache 中。若写缺失，写分配策略会先调入整块再写。',
              result: '执行完 0x12 后，0xbffff5c0 至 0xbffff5ff 这一块已在数据 Cache 中，组号为 (0x5c0 >> 6) mod 16 = 7。',
              basis: '教材 6.4.4 cache 的写策略（写分配：写缺失时先调块再写）。',
            },
            {
              title: '检查 LRU 和分支，分别统计两个参数',
              method:
                '数组的相对块 6、22、38、54 也映射到第 7 组。每次读数组前刚访问过栈上的 p，两次栈访问间最多夹一次数组读取，4 路 LRU 会先替换更久未用的数组块。按第四题的比较结果，每次 0x27 的 jne 都跳到 0x66，跳过 0x2c 对 idx 的读取。',
              result: '按顺序遍历 256 项时，0x24 读取形参 key 共 256 次，全部命中。idx 读取 0 次。两个参数共缺失 0 次。',
              basis: '教材 6.4.1 cache 的基本工作原理与 6.4.3 cache 的替换算法（LRU 不会替换最近使用过的块）。',
            },
          ],
          answer: {
            value:
              '两个参数合计缺失 0 次。key 在 0xbffff5e0，idx 在 0xbffff5e4，与 b、p、pp 同处第 7 组的栈块 0xbffff5c0 至 0xbffff5ff。0x19 开始统计前已写过该块，若写缺失则按写分配调入。遍历时频繁访问栈上的 p，4 路 LRU 会保留这个栈块。按顺序访问 256 个结点，0x24 读形参 key 共 256 次，全部命中。由于没有结点匹配 171，0x2c 从未读取 idx，最终 0x7b 直接跳至 0x7e。',
            status: '独立推导',
            origin: '按第一题推出的栈帧布局算出三个地址，按教材 6.4.1 块粒度与 6.4.4 写分配策略判定块是否已被调入，按 6.4.3 LRU 判定不会被换出。',
          },
          verification:
            '按 64 字节块对齐，0xbffff5cf、0xbffff5e0、0xbffff5e4 的低 6 位清零后都是 0xbffff5c0。再沿分支核对，0x1e 读数组中的 p->key，0x24 才读栈上的形参 key。',
          commonErrors: [
            '只看到「参数还没被读过」就断言会缺失，忽略写分配已把同一块调入。',
            '把块边界算错：0xbffff5cf 所在块的起点是 0xbffff5c0，不是 0xbffff5d0。',
            '把 idx 未读取算作命中。本次比较始终不相等，读取 idx 的分支没有执行。',
            '把「回写」与「写分配」混为一谈：回写决定被替换块的写回时机，写分配决定写缺失时是否调块。',
          ],
          points: [
            { unitId: 'u-6-4-4', role: 'primary' },
            { unitId: 'u-6-4-1', role: 'primary' },
            { unitId: 'u-6-4-3', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2021-Q6-5',
          originalNumber: '(5)',
          score: 5,
          prompt:
            '详细描述在 IA-32/Linux 平台上，CPU 在读取虚拟地址 0x804c040 处的字节内容过程中的地址转换和存储访问过程。（5 分）',
          analysis: [
            {
              title: '拆分虚拟地址',
              method: '页大小 4KB，页内偏移占 12 位；0x804c040 的低 12 位是 0x040，高 20 位是虚拟页号 0x804c。',
              substitution: 'VA = 0x804c040 → VPN = 0x804c，页内偏移 = 0x040。',
              result: '虚拟页号 0x804c，页内偏移 0x040（64）。',
              basis: '教材 7.2.3 页式虚拟存储地址转换。',
            },
            {
              title: '先查 TLB',
              method:
                'TLB 组索引取 VPN 的低 4 位（虚拟地址第 15 位至第 12 位），标记取 VPN 的高 16 位（虚拟地址第 31 位至第 16 位）。',
              substitution: 'VPN = 0x804c：组索引 = 0x804c 的低 4 位 = 0xc，即第 12 组；标记 = 0x804c 的高 16 位 = 0x0804。',
              result: '到 TLB 第 12 组中查找标记为 0x0804 的页表项。',
              basis: '教材 7.2.4 快表。',
            },
            {
              title: 'TLB 缺失时走页表',
              method:
                '在本题的两级页表中，0x0804c040 按 10、10、12 位拆为 0x020、0x04c、0x040。CPU 从 CR3 指向的页目录查第 0x020 项，再查对应页表第 0x04c 项。若合法页面尚未驻留，内核处理缺页后重试。映射有效且允许读取时，得到页框号 PFN 并回填 TLB。',
              result: '得到物理页框号 PFN，物理地址 PA = (PFN << 12) | 0x040。',
              basis: '教材 7.2.2 页式存储管理总体结构、7.2.3 页式虚拟存储地址转换与 8.2.2 异常的分类。',
            },
            {
              title: '用物理地址访问数据 Cache',
              method:
                'PA 的低 6 位是块内偏移、第 9 位至第 6 位是组索引（共 16 组）、第 31 位至第 10 位是标记。组索引位落在页内偏移内，与虚拟地址的对应位相同。',
              substitution: '块内偏移 = PA 第 5 位至第 0 位 = 0x040 的低 6 位 = 0；组索引 = PA 第 9 位至第 6 位 = (0x040 >> 6) mod 16 = 1。',
              result: '到数据 Cache 第 1 组中比较标记；命中则直接读出该字节并返回。',
              basis: '教材 6.4.2 cache 的映射方式与 7.3.2 CPU 访存过程。',
            },
            {
              title: 'Cache 缺失时的处理',
              method:
                '若未命中，优先使用第 1 组的无效行。4 路全有效时按 LRU 选择替换行，遇到脏行先写回，再调入整个 64 字节块并更新标记。',
              result: '读取块内偏移 0 的字节，对应 ST[0].key，初值为 0x12。',
              basis: '教材 6.4.3 cache 的替换算法、6.4.4 cache 的写策略与 7.3.2 CPU 访存过程。',
            },
          ],
          answer: {
            value:
              '平坦模式下 DS 基址为 0，线性地址为 0x0804c040。虚页号 0x804c 的低 4 位选择 TLB 第 0xc 组，高 16 位给出标记 0x0804。命中且允许读取时得到页框号 PFN。未命中时从 CR3 指向的页目录查第 0x020 项，再查页表第 0x04c 项。合法页面尚未驻留时由内核处理缺页后重试。映射有效且权限允许时回填 TLB。物理地址 PA = (PFN << 12) | 0x040。PA 的第 9 至 6 位选择数据 Cache 第 1 组，第 31 至 10 位用于比较标记，低 6 位给出块内偏移 0。命中就读出该字节。缺失时先用无效行，组满时按 LRU 替换，脏行先写回，调入 64 字节块后再读取。所读字节是 ST[0].key，初值为 0x12。',
            status: '独立推导',
            origin: '按教材 7.2.3 页式虚拟存储地址转换、7.2.4 快表、7.2.2 页式存储管理总体结构、7.3.2 CPU 访存过程与 6.4.2/6.4.3/6.4.4 cache 的映射、替换与写策略逐步手推。',
          },
          verification:
            '反查：0x804c040 正是 ST 的起始地址，页内偏移 0x040 = 64，组索引 = (0x040 >> 6) mod 16 = 1，与第六题 (3) 中 ST[0] 映射到第 1 组的结论一致。',
          scoring: '拆分地址、查 TLB（含组号与标记）、页表遍历与缺页、查 Cache（含组号与标记）、缺失处理五个环节各占一部分；只写「先查 TLB 再查 Cache」而不给位数与组号会丢大半分数。',
          commonErrors: [
            '把 TLB 组索引写成虚拟页号的低 16 位或高 4 位；组索引是页号低 4 位。',
            '跳过 TLB 直接讲页表，漏掉「先查快表」这一步。',
            '把 Cache 标记写成 20 位；Cache 标记是物理地址第 31 位至第 10 位共 22 位。',
            '漏掉 Cache 缺失时的 LRU 替换与回写。',
            '把缺页异常与 TLB 缺失混为一谈。',
          ],
          points: [
            { unitId: 'u-7-3-2', role: 'primary' },
            { unitId: 'u-7-2-3', role: 'primary' },
            { unitId: 'u-7-2-4', role: 'secondary' },
            { unitId: 'u-6-4-2', role: 'secondary' },
          ],
        },
      ],
      summary:
        '本题五个小问围绕同一条链路：先按页大小与 TLB 容量切地址位（VPN / 组索引 / 标记），再按 sizeof(Record)=16 与起始地址 0x804c040 判断数组是否跨页，再按「组号 = (地址 >> 6) mod 16」算 Cache 组号，再借写分配说明参数访问为什么不缺失，最后把整条「TLB → 页表 → Cache → 主存」的访存过程串起来。最容易错的是把 TLB 组索引位数当成相联度、忽略数组起始地址未页对齐、以及漏掉写分配已经调块这一点。',
      pitfalls: [
        'TLB 组索引 4 位来自组数 16（128/8），不是来自相联度 8。',
        'ST 起始地址 0x804c040 未页对齐，数组跨 0x804d000 这个页边界。',
        'Cache 组索引在页内偏移内，可直接用虚拟地址算。',
        '从 0x19 开始统计时，先前的写入已使栈块驻留。形参 key 每次读取都命中，idx 本次未读取。',
        'TLB 缺失不是缺页异常。',
      ],
      unitLinks: [
        'u-7-2-4',
        'u-7-2-3',
        'u-7-1-1',
        'u-8-2-2',
        'u-7-2-2',
        'u-6-4-2',
        'u-6-4-1',
        'u-7-3-2',
        'u-6-4-4',
        'u-6-4-3',
      ],
      source: { tag: 'exam', note: '原卷 ICS-2021期末.pdf 第 4 页（题干与已知条件）与第 2 页（共用代码与反汇编）' },
    },

    /* ============================== 第七大题 ============================== */
    {
      questionId: 'pp-2021-Q7',
      originalNumber: '七',
      kind: 'short',
      score: 9,
      pdfPage: 4,
      shared: SHARED_STEM,
      stem:
        '具体描述所示程序执行printf函数的整个过程（包括从调用printf库函数开始、对应哪个系统调用、如何从用户态陷入内核态、内核的大致处理过程等，150字左右）。（9分）',
      subQuestions: [
        {
          subId: 'pp-2021-Q7-1',
          originalNumber: '未编号',
          score: 9,
          prompt:
            '具体描述所示程序执行printf函数的整个过程（包括从调用printf库函数开始、对应哪个系统调用、如何从用户态陷入内核态、内核的大致处理过程等，150字左右）。',
          analysis: [
            {
              title: '用户态：进入 C 标准 I/O 库',
              method:
                'main 执行 m2.o 偏移 0x33 的 call 指令进入 printf。printf 是 C 标准 I/O 库函数，属于用户态代码；它解析格式串 "%d"，把已格式化的字符序列写入用户态的 FILE 缓冲区。',
              result: '此时仍处在用户态，尚未请求内核服务。',
              basis: '教材 9.2.4 C 标准 I/O 库函数（printf 属用户态库函数，内部带缓冲区）。',
            },
            {
              title: '对应的系统调用',
              method:
                '当需要把缓冲区内容真正送到输出设备时，C 标准 I/O 库通过系统级 I/O 函数 write 发出请求，Linux 上对应的系统调用是 sys_write。',
              result: '对应的是 write 系统调用。',
              basis: '教材 9.2.3 系统级 I/O 函数（write、read、open 等）。',
            },
            {
              title: '从用户态陷入内核态',
              method:
                'write 的实现把系统调用号装入 %eax 并执行 int 0x80（或 sysenter）指令，CPU 由用户态切换到内核态，转入内核的系统调用入口；内核保存现场后按系统调用号查系统调用表，调用 sys_write。',
              result: '控制权由用户态经异常/陷阱机制进入内核态。',
              basis: '教材 8.2.4 异常和中断的响应（陷阱/系统调用经中断向量进入内核）与 9.1 I/O 子系统概述。',
            },
            {
              title: '内核的大致处理过程',
              method:
                'sys_write 经设备无关的 I/O 软件层把请求转交给终端设备驱动程序；驱动程序把数据写入显示设备的控制寄存器或启动一次输出，必要时挂起进程等待设备中断；中断服务程序完成输出后唤醒进程。',
              result: '数据最终由设备驱动程序送到显示设备，输出完成后内核返回用户态，printf 继续执行直到返回 main。',
              basis: '教材 9.3.1 设备无关的 I/O 软件层、9.3.2 设备驱动程序与 9.3.3 中断服务程序。',
            },
          ],
          answer: {
            value:
              'main 调用 printf 后先进入用户态的 C 标准 I/O 库：printf 解析格式串 "%d"，把格式化好的字符序列写入用户态的 FILE 缓冲区；需要真正输出时，库函数通过系统级 I/O 函数 write 发出请求，对应 Linux 的 write 系统调用。执行 write 时把系统调用号装入 %eax 并执行 int 0x80（或 sysenter）指令，CPU 由用户态陷入内核态，转入系统调用入口；内核保存现场后按系统调用号查系统调用表，调用 sys_write。sys_write 经设备无关的 I/O 软件层把请求转给终端设备驱动程序，驱动程序把数据写往显示设备并可能启动一次输出，必要时让进程等待设备中断；中断服务程序完成输出后唤醒进程。内核随后返回用户态，printf 继续执行直到返回 main。',
            status: '独立推导',
            origin: '按教材 9.2.4 C 标准 I/O 库函数、9.2.3 系统级 I/O 函数、8.2.4 异常和中断的响应、9.3.1 设备无关的 I/O 软件层、9.3.2 设备驱动程序与 9.3.3 中断服务程序串成完整链路。',
          },
          scoring:
            '按题面点名的四个环节给分：调用 printf 库函数、对应哪个系统调用（write）、如何陷入内核态（int 0x80 / sysenter + 系统调用表）、内核大致处理过程（设备无关 I/O 层 → 驱动程序 → 中断服务程序）；只写「printf 调用系统调用」而不写陷入方式与内核层次会丢大半分数。',
          commonErrors: [
            '把 printf 说成系统调用；printf 是用户态库函数，系统调用是 write。',
            '漏掉从用户态陷入内核态的具体机制（int 0x80 / sysenter 与系统调用表）。',
            '内核处理只写「驱动设备」，漏掉设备无关的 I/O 软件层与中断服务程序。',
            '误以为每次 printf 都立刻写设备；库函数有用户态缓冲区，可能先缓冲再一次性 write。',
          ],
          points: [
            { unitId: 'u-9-2-4', role: 'primary' },
            { unitId: 'u-9-2-3', role: 'primary' },
            { unitId: 'u-8-2-4', role: 'secondary' },
            { unitId: 'u-9-3-2', role: 'secondary' },
          ],
        },
      ],
      summary:
        '看见「描述 printf 的执行过程」就按「用户态库函数 → 系统调用 → 陷入内核 → 内核分层处理 → 返回用户态」五段来写，四个必答点分别是 printf 是用户态库函数、对应 write 系统调用、经 int 0x80（或 sysenter）陷入内核、内核经设备无关 I/O 层与设备驱动程序（必要时经中断服务程序）完成输出。最容易错的是把 printf 当成系统调用，以及漏掉陷入内核态的具体机制。',
      pitfalls: [
        'printf 本身不是系统调用，它最终才调用 write。',
        '陷入内核态要写清机制（系统调用号 + int 0x80 / sysenter + 系统调用表）。',
        '内核处理有层次：系统调用入口 → sys_write → 设备无关 I/O 软件层 → 设备驱动程序 → 中断服务程序。',
      ],
      unitLinks: ['u-9-2-4', 'u-9-2-3', 'u-8-2-4', 'u-9-3-2', 'u-9-3-1', 'u-9-3-3'],
      source: { tag: 'exam', note: '原卷 ICS-2021期末.pdf 第 4 页（题干）与第 2 页（共用代码与反汇编）' },
    },

    /* ============================== 第八大题 ============================== */
    {
      questionId: 'pp-2021-Q8',
      originalNumber: '八',
      kind: 'choice',
      score: 10,
      pdfPage: 4,
      stem: '选择题（每小题2分，共10分）',
      subQuestions: [
        {
          subId: 'pp-2021-Q8-1',
          originalNumber: '(1)',
          score: 2,
          prompt:
            '考虑以下 C 语言代码：int i = -137; unsigned short usi = i; 执行上述程序段后，usi 的值是（　　）。选项：A. $2^{32}-137$；B. $2^{31}-137$；C. $2^{16}-137$；D. $2^{15}-137$',
          analysis: [
            {
              title: '写出 -137 的 32 位补码',
              method: 'int i = -137 在 IA-32 上是 32 位补码 0xFFFFFF77。',
              substitution: '2^32 − 137 = 4294967159 = 0xFFFFFF77。',
              result: 'i 的机器表示为 0xFFFFFF77。',
              basis: '教材 2.2.1 无符号整数和带符号整数的补码表示。',
            },
            {
              title: '按 C 的转换规则把 int 转成 unsigned short',
              method:
                '目标类型 unsigned short 的宽度是 16 位，转换规则是把源值按 2^16 取模（等价于截取低 16 位），因此结果在 0 到 65535 之间。',
              substitution: '(−137) mod 2^16 = 65536 − 137 = 65399 = 2^16 − 137。',
              result: 'usi = 65399 = 2^16 − 137。',
              basis: '教材 2.2.2 C 语言中的整数及其相互转换（转成无符号类型时按目标类型的模取值）与 2.6.3 位扩展和位截断运算。',
            },
          ],
          answer: {
            value: 'C（$2^{16}-137$，即 65399）。',
            status: '独立推导',
            origin: '按教材 2.2.2 C 语言整数转换规则与 2.2.1 补码表示手算。',
          },
          verification: '反查：0xFFFFFF77 的低 16 位是 0xFF77 = 65399，65536 − 65399 = 137，故该值为 2^16 − 137。',
          commonErrors: [
            '按 32 位取模选 A；目标类型只有 16 位，模是 2^16。',
            '按 16 位带符号理解选 D；usi 是无符号 short，不按 2^15 取模。',
          ],
          points: [
            { unitId: 'u-2-2-2', role: 'primary' },
            { unitId: 'u-2-2-1', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2021-Q8-2',
          originalNumber: '(2)',
          score: 2,
          prompt:
            '假设 R[eax] = 0000 01F3H，R[ebx] = EF89 0010H，执行指令"mulw %bx"后，寄存器内容变化为（　　）。选项：A. R[eax] = 0000 0000H，R[dx] = 1F30H；B. R[eax] = 0000 1F30H，R[dx] = 0000H；C. R[eax] = 0000 1F30H，R[bx] = 0000H；D. R[eax] = 0000 1F30H，其余不变',
          analysis: [
            {
              title: '认出 mulw 的操作数宽度与隐含寄存器',
              method:
                'mulw 是 16 位无符号乘法，隐含被乘数为 %ax，结果的低 16 位放在 %ax、高 16 位放在 %dx；操作数 %bx 只提供乘数，不被修改。',
              substitution: '被乘数 %ax = R[eax] 的低 16 位 = 0x01F3；乘数 %bx = R[ebx] 的低 16 位 = 0x0010。',
              result: '参与相乘的是 0x01F3 与 0x0010。',
              basis: '教材 3.3.2 定点算术运算指令（mul 的隐含操作数与结果存放位置）与 3.2.2 寄存器组织（EAX/EDX 可拆成 AX/DX）。',
            },
            {
              title: '算 32 位乘积并分配到 DX:AX',
              method: '0x01F3 × 0x0010 = 0x01F3 << 4 = 0x1F30，乘积高 16 位为 0。',
              substitution: '0x1F30 的高 16 位 = 0x0000，低 16 位 = 0x1F30。',
              result: 'R[ax] = 0x1F30、R[dx] = 0x0000；R[eax] 的高 16 位本来就是 0x0000，故 R[eax] = 0000 1F30H。',
              basis: '教材 3.3.2 定点算术运算指令。',
            },
          ],
          answer: {
            value: 'B（R[eax] = 0000 1F30H，R[dx] = 0000H）。',
            status: '独立推导',
            origin: '按教材 3.3.2 定点算术运算指令中 mulw 的隐含操作数与结果存放规则、3.2.2 寄存器组织手算。',
          },
          verification: '反查：0x01F3 × 16 = 0x1F30，乘积不超过 0xFFFF，故高 16 位为 0，DX = 0；%bx 是乘数，指令不修改它，故 C、D 均错。',
          commonErrors: [
            '把高 16 位结果放进 %dx 时忘记写「R[dx] = 0000H」，漏选 B。',
            '误以为 mulw 会清空 %bx（选 C）；乘法不修改操作数寄存器。',
            '把 R[eax] 的高 16 位也当成结果的一部分；mulw 只改 AX 与 DX，EAX 的高 16 位保持不变（本题本来就是 0）。',
          ],
          points: [
            { unitId: 'u-3-3-2', role: 'primary' },
            { unitId: 'u-3-2-2', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2021-Q8-3',
          originalNumber: '(3)',
          score: 2,
          prompt:
            '指令序列如下（左边为指令地址，中间为机器代码，右边为汇编指令）：804866c: 39 c2 cmpl %eax, %edx；804866e: 7e f8 jle xxxxxxxx。若执行到上述 cmpl 指令时，R[edx] = 78，R[eax] = 66，则 jle 指令执行后将会执行（　　）处指令。选项：A. 8048670；B. 8048668；C. 8048664；D. 8048662',
          missing:
            '卷面「(3)」印了两次：第一次出现时只有上述两行指令序列，卷面未印题干问句与选项；第二次出现时为完整题目。本文件按第二次转写，重复排版的原因未核实。',
          analysis: [
            {
              title: '按 AT&T 顺序算 cmpl 的差',
              method: 'cmpl %eax,%edx 在 AT&T 语法下计算 %edx − %eax，只改标志位。',
              substitution: '78 − 66 = 12。',
              result: '差为正数 12，ZF = 0、SF = 0、OF = 0。',
              basis: '教材 3.3.2 定点算术运算指令（cmp 的操作数顺序与条件码）。',
            },
            {
              title: '判定 jle 是否跳转',
              method: 'jle 是带符号的「小于或等于」跳转，条件为 ZF = 1 或 SF ≠ OF。',
              substitution: 'ZF = 0，且 SF = 0 = OF，条件不成立。',
              result: 'jle 不跳转，顺序执行下一条指令。',
              basis: '教材 3.3.4 程序执行流控制指令（条件跳转的判断条件）。',
            },
            {
              title: '由机器代码定出下一条指令地址',
              method: 'jle 位于 0x804866e，机器代码 7e f8 占 2 字节，故顺序执行时下一条指令地址为 0x8048670。',
              result: '执行 0x8048670 处的指令。',
              basis: '按机器代码字节数计算指令长度；rel8 位移 f8（−8）只在跳转发生时才会用到。',
            },
          ],
          answer: {
            value: 'A（8048670）。',
            status: '独立推导',
            origin: '按教材 3.3.2 cmp 的操作数顺序与条件码、3.3.4 jle 的跳转条件手算，并按机器代码长度确定顺序执行的下一条指令地址。',
          },
          verification:
            '反查：若误把 cmpl 当成「%eax − %edx」，差为 66 − 78 = −12，SF = 1、OF = 0，jle 条件成立，会跳到 0x8048670 + (−8) = 0x8048668（选项 B）；这正是本题用来说明操作数顺序的干扰项。',
          commonErrors: [
            '把 cmpl 的操作数顺序弄反，误选 B。',
            '把 rel8 位移 f8 直接当成目标地址 0x8048668，忽略「不跳转时顺序执行」这一支。',
            '把 jle 当成无符号比较的 jbe；jle 是带符号比较，条件是 ZF = 1 或 SF ≠ OF。',
          ],
          points: [
            { unitId: 'u-3-3-4', role: 'primary' },
            { unitId: 'u-3-3-2', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2021-Q8-4',
          originalNumber: '(4)',
          score: 2,
          prompt:
            '假定静态 int 型二维数组 b 和指针数组 pb 的声明如下：static int b[4][4] = { {2,9,-1,5}, {3,1,-6,2}, {0,23,0,10},{0,20,3,12} }; static int *pb[4] = { b[0], b[1], b[2], b[3] }; 若 b 的首地址为 0x8049820，则 &pb[2] 和 pb[2] 分别是（　　）。选项：A. 0x8049868、0x8049860；B. 0x8049884、0x8049840；C. 0x8049868、0x8049840；D. 0x8049884、0x8049868',
          analysis: [
            {
              title: '算 b 各行的地址',
              method: 'b 是 int[4][4]，每行 4 个 int = 16 字节；b 的首地址为 0x8049820。',
              substitution: 'b[0] = 0x8049820；b[1] = 0x8049830；b[2] = 0x8049820 + 2 × 16 = 0x8049840；b[3] = 0x8049850。',
              result: 'pb[2] 的值就是 b[2] = 0x8049840。',
              basis: '教材 4.3.1 数组的分配和访问（二维数组按行存放，b[i] 的地址 = 首地址 + i × 每行字节数）。',
            },
            {
              title: '算 pb 数组自身的地址',
              method:
                'b 共占 4 × 16 = 64 字节，地址范围 0x8049820 至 0x804985f；pb 是含 4 个指针的数组，每个指针 4 字节，按静态数据在 .data 中依次排放，pb 的首地址紧接在 b 之后，为 0x8049860。',
              substitution: '&pb[2] = pb 首地址 + 2 × 4 = 0x8049860 + 8 = 0x8049868。',
              result: '&pb[2] = 0x8049868。',
              basis: '教材 4.3.1 数组的分配和访问与 2.5.1 数据的宽度和单位（指针占 4 字节）。',
            },
            {
              title: '合并两个结果',
              method: '&pb[2] 是指针数组第 3 个元素自身的地址，pb[2] 是该元素里存的指针值。',
              result: '&pb[2] = 0x8049868，pb[2] = 0x8049840。',
              basis: '按题面选项反查，四个选项中只有 C 同时满足这两个值。',
            },
          ],
          answer: {
            value: 'C（&pb[2] = 0x8049868，pb[2] = 0x8049840）。',
            status: '独立推导',
            origin: '按教材 4.3.1 数组的分配和访问与 2.5.1 数据的宽度和单位手算；pb 紧接在 b 之后排放这一点由选项给出的地址范围反推确认。',
          },
          verification:
            '反查：b 占 0x8049820 至 0x804985f 共 64 字节，pb 首地址 0x8049860 恰在其后；pb[2] 存的是 b[2] 的地址 0x8049840，与 b[2] = 0x8049820 + 32 一致；&pb[2] = 0x8049860 + 8 = 0x8049868。',
          commonErrors: [
            '把 &pb[2] 算成 pb 首地址 + 2 × 16（按 int 大小），得到 0x8049884（选项 B、D）。',
            '把 pb[2] 当成 &b[2][0] 之外的别的地址，或把 b[2] 的地址算错 16 字节。',
            '混淆 &pb[2]（元素自身的地址）与 pb[2]（元素存的指针值）。',
          ],
          points: [
            { unitId: 'u-4-3-1', role: 'primary' },
            { unitId: 'u-2-5-1', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2021-Q8-5',
          originalNumber: '(5)',
          score: 2,
          prompt:
            '以下选项中，不属于"故障"类的异常是（　　）。选项：A. 非法指令操作码；B. 整数除0；C. 缺页；D. 断点设置',
          analysis: [
            {
              title: '回忆异常的三种分类',
              method:
                '按教材的分类，异常分为故障（fault）、自陷（trap）和终止（abort）：故障在指令执行过程中被检测到，处理完成后返回到引起异常的指令重新执行；自陷是预先安排好的，处理完成后返回到下一条指令；终止通常无法恢复。',
              result: '判断标准是「处理完成后返回到哪条指令」。',
              basis: '教材 8.2.2 异常的分类。',
            },
            {
              title: '逐项归类',
              method:
                '非法指令操作码、整数除 0 与缺页都是在指令执行过程中被检测到、且在修正后可以重新执行该指令，属于故障；断点设置（INT3）是为调试预先安排的指令，处理完成后应继续执行下一条指令，属于自陷。',
              substitution: 'A 故障、B 故障、C 故障、D 自陷。',
              result: '不属于故障类的是 D。',
              basis: '教材 8.2.2 异常的分类与 8.2.4 异常和中断的响应。',
            },
          ],
          answer: {
            value: 'D（断点设置）。',
            status: '独立推导',
            origin: '按教材 8.2.2 异常的分类（故障 / 自陷 / 终止）与 8.2.4 异常和中断的响应逐项归类。',
          },
          verification: '反查：断点设置由 INT3 指令主动触发，异常处理完成后返回下一条指令，符合自陷的定义；其余三项都在指令执行中途被发现且可重执行，符合故障的定义。',
          commonErrors: [
            '把缺页当成自陷；缺页处理完成后要重新执行引起缺页的那条指令，属故障。',
            '把整数除 0 当成终止；除 0 异常在 IA-32 上属于故障。',
            '把「非法指令操作码」当成终止；它同样是故障。',
          ],
          points: [
            { unitId: 'u-8-2-2', role: 'primary' },
            { unitId: 'u-8-2-1', role: 'secondary' },
          ],
        },
      ],
      summary:
        '五道选择题各自独立：第 (1) 题按 C 的无符号转换取模规则算 2^16 − 137；第 (2) 题按 mulw 的隐含操作数与 DX:AX 结果存放规则算；第 (3) 题按 cmpl 的操作数顺序与 jle 的带符号跳转条件判定是否跳转；第 (4) 题按二维数组的行地址与指针数组的元素地址算；第 (5) 题按故障 / 自陷 / 终止的分类逐项归类。最容易错的是第 (2) 题漏掉 DX 与第 (3) 题把 cmpl 的操作数顺序弄反。',
      pitfalls: [
        '第 (1) 题的目标类型是 unsigned short，模是 2^16 不是 2^32。',
        '第 (2) 题 mulw 的结果占 DX:AX 两个寄存器，且不修改 %bx。',
        '第 (3) 题 cmpl 是「%edx − %eax」，顺序弄反就会误选 B。',
        '第 (4) 题 &pb[2] 按指针大小 4 字节偏移，不是按 int 大小 4×4 偏移。',
        '第 (5) 题断点设置属于自陷，其余三项属于故障。',
      ],
      unitLinks: [
        'u-2-2-2',
        'u-2-2-1',
        'u-3-3-2',
        'u-3-2-2',
        'u-3-3-4',
        'u-4-3-1',
        'u-2-5-1',
        'u-8-2-2',
        'u-8-2-1',
      ],
      source: { tag: 'exam', note: '原卷 ICS-2021期末.pdf 第 4 页（(1) 在上半幅，(2)~(5) 在下半幅）' },
    },
  ],
  gaps: [
    'pp-2021-Q3-3：题面指令助记符卷面印作「ine」，其首字符是否为「j」未核实；PDF 第 2 页 m1.o 反汇编偏移 0x79 行印作「jne」，机器代码为「75 ??」。本文件按 jne（短跳转 rel8）作答。',
    'pp-2021-Q8-3：卷面「(3)」印了两次，第一次出现时只有两行指令序列、卷面未印题干问句与选项，第二次出现时为完整题目。本文件按第二次转写，重复排版的原因未核实。',
  ],
  source: { tag: 'exam', note: '原卷 ICS-2021期末.pdf，共 4 页；题面逐页转写自 materials/notes/papers/pp-2021.md，并对 PDF 第 1、2、3、4 页做过本地单页渲染复核。' },
};

export default paper;
