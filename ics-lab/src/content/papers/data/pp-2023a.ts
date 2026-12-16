import type { Paper } from '../../types';

/**
 * pp-2023a · 2023 期末（A 卷）转写数据。
 * 题面逐字来自本地页图转写（materials/notes/papers/pp-2023a.md）。
 * 原卷为空白卷、无任何参考答案，因此所有小问 answer.status 均为「独立推导」，
 * origin 写明推导依据；卷面未印的总分、卷别、题号等一律标「未核实」。
 */
const paper: Paper = {
  paperId: 'pp-2023a',
  title: '2024 年 1 月　计算机系统基础　期终考试试卷',
  subtitle: '原卷文件名「2_2023期末试题（A卷）_空白.pdf」；卷面未印卷别与总分，本卷为空白卷、无参考答案',
  sourceFile: '2_2023期末试题（A卷）_空白.pdf',
  pages: 7,
  totalScore: null,
  dataStatus: 'partial',
  limitations: [
    '本卷为空白卷：卷面无任何作答内容，也没有任何参考答案，全部小问的答案均为本站独立推导，未参照随卷答案。',
    '卷面未印总分、卷别（A 卷等）、学年 / 学期、考试时间、适用年级，这些信息一律未核实；各题所印分值之和为 94 分（4+4+2+5+6+3+6+12+9+13+10+20），此为对卷面已印分值的统计，非卷面原文。',
    'PDF 第 2 页顶部那段文字（pp-2023a-Q1-3）卷面未印题号与分值，其归属（是第 1 大题第 2 问的续写，还是一道漏印编号的独立小问）无法从卷面判定，分值记为未核实。',
    '文件名与卷面不一致：卷面页眉逐字为「2024 年 1 月　计算机系统基础　期终考试试卷」，全卷未出现「2023」字样；卷面未印任何卷别字样；文件名前缀「2_」在卷面无对应信息。',
    '第 2 大题第 2 问的作答表卷面印了 5 个空行，但依据卷面所印 main.o 反汇编只能推出 4 处需要重定位的符号引用；反汇编中以「……」省略的指令未印出，是否还含其他引用无法核实。',
    '题面文字全部来自本地渲染页图后的逐字转写，未使用外部 OCR、网盘或任何在线服务。',
  ],
  overview: {
    structure:
      '全卷 7 页、6 道大题：一、综合题（可执行文件生成、目标代码、汇编、标志位、栈帧、printf 输出，8 个小问）；二、综合题（符号定义与重定位，2 个小问）；三、综合题（分页虚拟存储，2 个小问）；四、综合题（数据 cache，3 个小问）；五、论述题（1 个小问，300 字左右）；六、选择题（10 个小问）。第 1 页的 C 源文件图与第 2 页的 main.o / test.o 反汇编表是全卷共用材料，被第 1、2、3、4 大题反复引用。',
    pointDistribution:
      '卷面未印总分。各题所印分值之和为 94 分（统计值，非卷面原文）：一 30 分（4+4+2+5+6+3+6，另有一段无编号文字未印分值）；二 12 分（6+6）；三 9 分（5+4）；四 13 分（3+4+6）；五 10 分；六 20 分（卷面逐字「每小题 2 分，共 20 分」）。',
    perQuestionOneLine: [
      {
        questionId: 'pp-2023a-Q1',
        line: '预处理→编译→汇编→链接四步生成 test；两个源文件里的全局数组 ar 链接后合并成数据段里唯一的一个 4MB 符号，main 读到的 ar[0x2000] 已被 test 的循环改写成 0xC0080000，printf 输出 -2.125000。',
      },
      {
        questionId: 'pp-2023a-Q2',
        line: 'ar 在 main.o 属 .data、在 test.o 属未初始化的暂定定义（common 符号），可执行文件里只有一个 ar，位于读 / 写数据段、占 4194304 字节；main.o 的 .text 中共 4 处需要重定位的符号引用（0x12 test R_386_PC32、0x18 ar R_386_32、0x2d 格式串 R_386_32、0x32 printf R_386_PC32）。',
      },
      {
        questionId: 'pp-2023a-Q3',
        line: '数组从 0x804c040 起连续占 4MB、跨越 1025 个 4KB 页，顺序写一遍共 1025 次缺页；把 n1、n2 改成 int 后元素变 8 字节，循环要写 8MB 而符号 ar 仍只有 4MB，越界写触发段错误。',
      },
      {
        questionId: 'pp-2023a-Q4',
        line: '16KB / 64B = 256 行、8 路 → 32 组，组索引 5 位、块内地址 6 位；行优先顺序写时缺失率 1/32 = 3.125%，改成列优先后内循环的 1024 个块全落在同一组，缺失率升到 50%。',
      },
      {
        questionId: 'pp-2023a-Q5',
        line: '越界写触发缺页异常或保护异常，硬件压入现场并按 IDT 门描述符转入内核，内核的缺页处理程序发现地址不属于任何合法虚拟地址区或权限不符、无法修复，于是发 SIGSEGV，进程终止并打印 Segmentation fault。',
      },
      {
        questionId: 'pp-2023a-Q6',
        line: '十道选择题依次考整数类型转换、mulw 的乘积存放、struct 对齐、static 变量的初始化时机、DRAM 引脚数、TLB 标记位数、中断响应中由硬件完成的操作、cache 缺失不陷入内核、I/O 各层执行顺序、中断方式传输的 CPU 开销。',
      },
    ],
    easyLosses: [
      '把两个源文件里的全局数组 ar 当成两块独立内存，第 1 大题第 8 问的输出就会答成 0.000000（实际输出 -2.125000）。',
      '第 1 大题第 3 问画栈帧时漏掉 push %ecx 与 sub 0x14 的 20 字节保留区，或把 double 实参当成 4 字节。',
      '第 1 大题第 7 问把「下一条指令地址」算成指令本身地址，位移错成 0xbd。',
      '第 1 大题第 6 问把 0x3e 处 cmp 的比较对象当成 i（实际是 ebx = j）。',
      '第 2 大题第 2 问把重定位偏移写成指令地址，或把 call 的重定位类型写成 R_386_32。',
      '第 3 大题第 1 问直接用 4MB / 4KB = 1024，忽略数组首址不在页边界上。',
      '第 4 大题第 3 问没看出按列优先时 1024 个块全部映射到同一组，替换次数与缺失率随之算错。',
      '第 6 大题第 2 题把 EBX 的高 16 位也算进乘法，或以为 mulw 会改写 EAX 的高 16 位。',
    ],
    reviewRoute: [
      '先过第 5 章：编译—汇编—链接四步、可重定位目标文件与符号表、重定位信息与重定位过程（第 1、2 大题的全部依据）。',
      '再过第 4 章：IA-32 过程调用约定与栈帧、数组与结构体的分配和访问、数据的对齐（第 1 大题第 2、3、5 问与第 6 大题第 3、4 题）。',
      '接着过第 2 章：小端存放、整数类型转换、IEEE 754 单精度解释（第 1 大题第 4、8 问与第 6 大题第 1 题）。',
      '然后过第 3 章：按位运算指令、算术运算指令与条件转移指令（第 1 大题第 5、6、7 问与第 6 大题第 2 题）。',
      '再过第 6 章 cache：行数 / 组数 / 字段位数的换算、映射方式、替换算法、写策略与程序访问的局部性（第 4 大题全部）。',
      '最后过第 7、8、9 章：页式虚拟存储地址转换与缺页、异常和中断的检测与响应、I/O 各层软件与中断开销（第 3、5、6 大题）。',
    ],
  },
  questions: [
    /* ------------------------------------------------------------------ */
    /* 第 1 大题                                                          */
    /* ------------------------------------------------------------------ */
    {
      questionId: 'pp-2023a-Q1',
      originalNumber: '一',
      kind: 'calc',
      pdfPage: 1,
      shared:
        '共用材料有两份：（1）PDF 第 1 页的 C 源文件图，卷面为左右并排的两个带边框代码块，块内左列是行号 1–13（见本题表格）；（2）PDF 第 2 页的反汇编表，卷面为左右两栏的表格框，左栏标题「# main.o 部分反汇编结果 #」、右栏标题「# test.o 部分反汇编结果 #」，此处按 main.o、test.o 的顺序合并为一个代码块，地址、字节串、助记符、操作数与寻址表达式均按原样保留，「……」为原卷所印，表示前 / 后有未列出的指令。这两份材料同时被第 2、3、4 大题引用。',
      stem:
        '一、某 C 语言程序有两个源文件：main.c 和 test.c，它们的内容如下图所示。假设在 IA-32+Linux 平台上用 GCC 编译驱动程序处理，main.c 和 test.c 的可重定位目标文件名分别是 main.o 和 test.o，生成的可执行文件名为 test。回答下列问题或完成下列任务（提示：IA-32 为小端方式，字长为 32 位，按字节编址）。',
      table: {
        kind: 'table',
        caption: '第 1 页的 C 源文件图（原卷为左右并排的两个带边框代码块，块内左列为行号 1–13，块内首行为居中注释）',
        head: ['/* main.c */', '/* test.c */'],
        rows: [
          ['1   #include <stdio.h>', '1   struct R {'],
          ['2', '2       short n1, n2;'],
          ['3   float ar[0x100000] = { 1.0 };', '3   } ar[1024][1024];'],
          ['4   extern void test();', '4'],
          ['5', '5   void test() {'],
          ['6   void main()', '6       int i, j;'],
          ['7   {', '7       for( i = 0; i < 1024; i++ )'],
          ['8       float f;', '8           for( j = 0; j < 1024; j++ )'],
          ['9       test();', '9           {'],
          ['10', '10              ar[i][j].n1 = j;'],
          ['11      f = ar[0x2000];', '11              ar[i][j].n2 = i | 0xc000;'],
          ['12      printf("%f\\n", f);', '12          }'],
          ['13  }', '13  }'],
        ],
        note: '卷面事实：代码块内第 2、5、10 行（main.c）与第 4 行（test.c）为空行；test.c 的第 7、8 行被第 4 大题第 3 问引用，test.c 的 struct R 被第 3 大题第 2 问引用。',
        source: { tag: 'exam', note: '逐字转写自 PDF 第 1 页页图' },
      },
      code: {
        lang: 'asm',
        lines: [
          '# main.o 部分反汇编结果 #',
          '00000000 <main>:',
          '……',
          ' a:  55                     push   %ebp',
          ' b:  89 e5                  mov    %esp,%ebp',
          ' d:  51                     push   %ecx',
          ' e:  83 ec 14               sub    $0x14,%esp',
          '11:  e8 fc ff ff ff         call   12 <main+0x12>',
          '16:  d9 05 00 80 00 00      flds   0x8000',
          '1c:  d9 5d f4               fstps  -0xc(%ebp)',
          '1f:  d9 45 f4               flds   -0xc(%ebp)',
          '22:  83 ec 04               sub    $0x4,%esp',
          '25:  8d 64 24 f8            lea    -0x8(%esp),%esp',
          '29:  dd 1c 24               fstpl  (%esp)',
          '2c:  68 00 00 00 00         push   $0x0',
          '31:  e8 fc ff ff ff         call   32 <main+0x32>',
          '36:  83 c4 10               add    $0x10,%esp',
          '39:  b8 00 00 00 00         mov    $0x0,%eax',
          '3e:  8b 4d fc               mov    -0x4(%ebp),%ecx',
          '……',
          '',
          '# test.o 部分反汇编结果 #',
          '00000000 <test>:',
          '……',
          ' 5:  be 00 00 00 00          mov    $0x0,%esi',
          ' a:  eb 3d                   jmp    49 <test+0x49>',
          ' c:  bb 00 00 00 00          mov    $0x0,%ebx',
          '11:  eb 2b                   jmp    3e <test+0x3e>',
          '13:  89 da                   mov    %ebx,%edx',
          '15:  89 f0                   mov    %esi,%eax',
          '17:  c1 e0 0a                shl    $0xa,%eax',
          '1a:  01 d8                   add    %ebx,%eax',
          '1c:  66 89 14 85 00 00 00 00 mov    %dx,0x0(,%eax,4)',
          '24:  89 f0                   mov    %esi,%eax',
          '26:  66 0d 00 c0             or     $0xc000,%ax',
          '2a:  89 c2                   mov    %eax,%edx',
          '2c:  89 f0                   mov    %esi,%eax',
          '2e:  c1 e0 0a                shl    $0xa,%eax',
          '31:  01 d8                   add    %ebx,%eax',
          '33:  66 89 14 85 02 00 00 00 mov    %dx,0x2(,%eax,4)',
          '3b:  83 c3 01                add    $0x1,%ebx',
          '3e:  81 fb ff 03 00 00       cmp    $0x3ff,%ebx',
          '44:  7e cd                   jle    13 <test+0x13>',
          '46:  83 c6 01                add    $0x1,%esi',
          '49:  81 fe ff 03 00 00       cmp    $0x3ff,%esi',
          '4f:  7e bb                   jle    ……',
          '……',
        ],
      },
      subQuestions: [
        {
          subId: 'pp-2023a-Q1-1',
          originalNumber: '1',
          score: 4,
          prompt: '简述可执行文件 test 的生成过程。（4 分）',
          analysis: [
            {
              title: '拆成四步',
              method:
                'GCC 编译驱动程序把「源文件 → 可执行文件」拆成预处理、编译、汇编、链接四步，每一步的输入输出文件都不同，题面给的 main.o / test.o / test 正好对应其中的两步。',
              substitution: 'main.c、test.c → main.i、test.i → main.s、test.s → main.o、test.o → test',
              result: '最终得到可执行文件 test',
              basis: '教材 5.1.1 编译和汇编、5.1.2 可执行文件的生成',
            },
            {
              title: '预处理',
              method: '对 main.c、test.c 分别预处理：展开 #include <stdio.h>、处理宏与条件编译，生成 main.i、test.i（仍是 C 文本）。',
              basis: '教材 5.1.1 编译和汇编',
            },
            {
              title: '编译',
              method: '把 main.i、test.i 翻译成汇编语言文本 main.s、test.s（IA-32、AT&T 语法）。',
              basis: '教材 5.1.1 编译和汇编',
            },
            {
              title: '汇编',
              method:
                '汇编器把 main.s、test.s 翻译成机器指令，生成可重定位目标文件 main.o、test.o：.text 存机器指令，.data / .bss 存数据，.symtab 存符号表，.rel.text / .rel.data 存重定位信息。',
              result: '得到题面所说的 main.o 与 test.o',
              basis: '教材 5.1.1 编译和汇编、5.2.2 可重定位文件格式',
            },
            {
              title: '链接',
              method:
                '链接器把 main.o、test.o 与启动代码（crt1.o、crti.o、crtbegin.o、crtend.o、crtn.o）以及 C 标准库（libc.so 等）合并：合并各目标文件的节、解析符号引用（main.o 中的 test、printf、格式串、ar）、对需要重定位的引用填入最终地址。',
              result: '生成可执行文件 test，其中 .text / .rodata / .data / .bss 构成装入内存的映像',
              basis: '教材 5.1.2 可执行文件的生成、5.3.2 符号解析、5.4.2 重定位过程',
            },
          ],
          answer: {
            value:
              '预处理（cpp）→ 编译（cc1）→ 汇编（as）→ 链接（ld）四步：main.c / test.c 经预处理得到 main.i / test.i，编译得到 main.s / test.s，汇编得到可重定位目标文件 main.o / test.o；链接器再把 main.o、test.o 与启动代码 crt1.o / crti.o / crtbegin.o / crtend.o / crtn.o 以及 C 标准库 libc.so 等合并，解析符号引用并完成重定位，生成可执行文件 test。',
            status: '独立推导',
            origin: '原卷为空白卷，无随卷参考答案；本答案按教材 5.1.1 / 5.1.2 的四步流程独立推导，并结合题面给出的文件名 main.o、test.o、test。',
          },
          commonErrors: [
            '把「汇编」和「链接」混成一步，漏掉 main.o / test.o 这两个中间产物。',
            '忘记链接阶段还要合并启动代码与 C 标准库（printf 的实现在 libc 中）。',
            '漏掉预处理：#include <stdio.h> 的展开发生在预处理阶段。',
          ],
          points: [
            { unitId: 'u-5-1-1', role: 'primary' },
            { unitId: 'u-5-1-2', role: 'primary' },
            { unitId: 'u-1-2-2', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2023a-Q1-2',
          originalNumber: '2',
          score: 4,
          prompt:
            '假设 test.c 中数组 ar 在虚拟地址空间中的首址为 0x804c040，则数组元素 ar[4][4] 存放在哪些虚拟地址中？对应各存储单元中的内容分别是什么（用十六进制形式表示）？（4 分）',
          analysis: [
            {
              title: '先定元素大小与地址公式',
              method:
                'struct R 只有两个 short 成员 n1、n2，各占 2 字节、对齐要求 2 字节，所以 sizeof(struct R) = 4；ar[1024][1024] 按行优先存放，元素 ar[i][j] 的地址 = 首址 + (i × 1024 + j) × 4。',
              substitution: '0x804c040 + (4 × 1024 + 4) × 4 = 0x804c040 + 4100 × 4 = 0x804c040 + 0x4010',
              result: 'ar[4][4] 的首地址 = 0x8050050',
              basis: '教材 4.3.1 数组的分配和访问、4.3.2 结构体数据的分配和访问；test.o 中写 n1 的指令位移为 0、写 n2 的指令位移为 2，印证元素 4 字节、n1 在 +0、n2 在 +2',
            },
            {
              title: '展开成 4 个字节地址',
              method: '元素占 4 字节：n1 占 +0、+1 两个字节，n2 占 +2、+3 两个字节。',
              substitution: '0x8050050 ~ 0x8050053',
              result: 'n1 存放在 0x8050050、0x8050051；n2 存放在 0x8050052、0x8050053',
            },
            {
              title: '算 n1 的内容',
              method: '循环体 ar[i][j].n1 = j 写入的是 j = 4，即 short 型的 4。',
              result: 'n1 = 0x0004，小端存放：0x8050050 存 0x04、0x8050051 存 0x00',
              basis: '教材 2.5.2 数据的存储和排列顺序（小端：低字节在低地址）',
            },
            {
              title: '算 n2 的内容',
              method: '循环体 ar[i][j].n2 = i | 0xc000 写入 i | 0xc000 = 4 | 0xc000 = 0xc004，截断成 16 位仍是 0xc004。',
              result: 'n2 = 0xc004，小端存放：0x8050052 存 0x04、0x8050053 存 0xc0',
              basis: '教材 2.5.2 数据的存储和排列顺序',
            },
          ],
          answer: {
            value:
              'ar[4][4] 存放在 0x8050050 ~ 0x8050053 四个字节单元中：0x8050050 = 0x04、0x8050051 = 0x00（合起来是 n1 = 0x0004 = 4）；0x8050052 = 0x04、0x8050053 = 0xC0（合起来是 n2 = 0xC004 = 4 | 0xc000）。',
            status: '独立推导',
            origin: '原卷为空白卷，无随卷参考答案；本答案按题面给出的首址 0x804c040、struct R 的成员类型与 test.c 的循环体独立推导。',
          },
          verification:
            '反推：0x804c040 + 0x4010 = 0x8050050；test.o 中访问 n1 的位移是 0x0、访问 n2 的位移是 0x2，与「元素 4 字节、n2 在 +2」一致；按小端读 0x8050052、0x8050053 得 0xC004 = 49156 = 4 | 0xc000。',
          scoring: '建议按「地址算对（2 分）+ 四个字节内容全对（2 分）」给分；只写 16 位值不写字节地址的酌情扣分。',
          commonErrors: [
            '把元素大小当成 2 字节，地址算成 0x804c040 + (4 × 1024 + 4) × 2。',
            '把 n2 的值写成 0x0004 或 0xc000，漏掉按位或的结果 0xc004。',
            '把 0xc004 的两个字节按大端顺序写（0xc0 在低地址），题面已提示 IA-32 为小端。',
            '加法进位算错：0x804c040 + 0x4010 = 0x8050050，不是 0x804c050。',
          ],
          points: [
            { unitId: 'u-4-3-2', role: 'primary' },
            { unitId: 'u-2-5-2', role: 'primary' },
            { unitId: 'u-4-3-1', role: 'secondary' },
            { unitId: 'u-2-5-1', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2023a-Q1-3',
          originalNumber: '（无编号）',
          prompt:
            '依据下列图中 main.o 的反汇编代码，画出在执行 0x31 处的 call 指令后（在被调用函数返回前）main 函数栈帧的状态，要求给出栈帧中存放的内容及其所在的地址，并给出 ESP 所指的位置（地址和位置都表示为相对于 EBP 的偏移量形式，如 ebp-0xc 或 ebp-12）。',
          missing:
            '卷面未印题号与分值：该段文字位于 PDF 第 2 页顶部，承接第 2 问之后、第 3 问之前，页图与文字层均无题号、无「（N 分）」字样；其归属（是第 2 问的续写，还是一道漏印编号的独立小问）无法从卷面判定。',
          analysis: [
            {
              title: '先建立 EBP 基准与已用栈空间',
              method:
                'main 入口处 push %ebp 保存调用者的 EBP，mov %esp,%ebp 建立本帧基准：此时 EBP 指向保存的旧 EBP，EBP+4 是返回地址。随后 push %ecx 再 sub 0x14,%esp。',
              substitution: 'ESP = EBP − 0x4 − 0x14 = EBP − 0x18',
              result: 'EBP+4 存返回地址、EBP+0 存旧 EBP、EBP−4 存被保存的 ECX、EBP−0x18 ~ EBP−5 是 20 字节保留区',
              basis: '教材 4.1.1 IA-32 的过程调用约定',
            },
            {
              title: '跟踪 call test 之后到 0x31 之前的 ESP',
              method:
                'call test 期间在 EBP−0x1c 压入返回地址 0x16，test 返回后 ESP 回到 EBP−0x18；flds 0x8000 取出 ar[0x2000]，fstps -0xc(%ebp) 把该 float 存到 EBP−0xc（4 字节）；sub 0x4,%esp 使 ESP = EBP−0x1c，lea -0x8(%esp),%esp 再降 8 字节使 ESP = EBP−0x24，fstpl (%esp) 把提升后的 double 存到 EBP−0x24 ~ EBP−0x1d；随后 push 一个 32 位立即数使 ESP = EBP−0x28，该单元存格式串地址。',
              result: '执行 0x31 处的 call 之前 ESP = EBP − 0x28',
              basis: '教材 4.1.1 IA-32 的过程调用约定、4.1.5 非静态局部变量的存储分配',
            },
            {
              title: '执行 0x31 处的 call',
              method: 'call 把下一条指令的地址 0x36 压栈，ESP 再减 4。',
              substitution: 'ESP = EBP − 0x28 − 4 = EBP − 0x2c；[EBP−0x2c] = 0x36（main+0x36）',
              result: 'call 执行后（被调用函数返回前）ESP = EBP − 0x2c，ESP 所指单元存放返回地址 0x36',
            },
            {
              title: '整理成栈帧表',
              method:
                '按地址从高到低列出：EBP+4 返回地址；EBP+0 旧 EBP；EBP−4 保存的 ECX；EBP−0x18 ~ EBP−5 为 sub 0x14 保留区（其中 EBP−0xc ~ EBP−0x9 存 float f）；EBP−0x1c ~ EBP−0x19 为 sub 0x4 保留的 4 字节；EBP−0x24 ~ EBP−0x1d 存 double 型实参；EBP−0x28 ~ EBP−0x25 存格式串地址；EBP−0x2c ~ EBP−0x29 存返回地址 0x36；ESP = EBP − 0x2c。',
              result: '栈帧自高地址到低地址共 7 个区域，ESP 落在最低处',
              basis: '教材 4.1.1、4.1.5',
            },
          ],
          answer: {
            value:
              '（偏移均相对 EBP）EBP+4：返回地址（main 的调用者）；EBP+0：保存的旧 EBP；EBP−4：push %ecx 保存的 ECX；EBP−0x18 ~ EBP−5：sub 0x14 保留的 20 字节，其中 EBP−0xc ~ EBP−0x9 存 float f；EBP−0x1c ~ EBP−0x19：sub 0x4 保留的 4 字节（call test 的返回地址 0x16 曾占用 EBP−0x1c，test 返回后已被覆盖）；EBP−0x24 ~ EBP−0x1d：fstpl (%esp) 存入的 double 型实参；EBP−0x28 ~ EBP−0x25：格式串 "%f\\n" 的地址（push 的立即数占位，重定位后为 .rodata 中该串的地址）；EBP−0x2c ~ EBP−0x29：call 压入的返回地址 0x36（main+0x36）。ESP = EBP − 0x2c，指向该返回地址。',
            status: '独立推导',
            origin:
              '原卷为空白卷，无随卷参考答案；本答案按题面所印 main.o 反汇编逐条跟踪 ESP / EBP 的变化独立推导（push %ebp、mov %esp,%ebp、push %ecx、sub 0x14,%esp、call、sub 0x4,%esp、lea -0x8(%esp),%esp、fstpl (%esp)、push、call）。',
          },
          verification:
            '回代检查：call 返回后 ESP = EBP−0x28，0x36 处的 add 0x10,%esp 使 ESP = EBP−0x28 + 0x10 = EBP−0x18，与进入 0x22 之前的 ESP 一致；0x3e 处的 mov -0x4(%ebp),%ecx 正好恢复 push %ecx 保存的 ECX，说明 EBP−4 确实是 ECX 的保存位置。',
          commonErrors: [
            '把 ESP 写成 EBP − 0x28（call 之前）或 EBP − 0x24（漏掉 push 格式串指针那 4 字节）。',
            '忘记 sub 0x14,%esp 之前还有一条 push %ecx，把保留区算成从 EBP−4 开始。',
            '把 double 实参当成 4 字节：printf 的 %f 形参是 double，fstpl (%esp) 写 8 字节。',
            '把 EBP−0x1c 处的内容写成 test 的返回地址 0x16：那时 test 已返回，该单元被 sub 0x4 重新保留。',
          ],
          points: [
            { unitId: 'u-4-1-1', role: 'primary' },
            { unitId: 'u-4-1-5', role: 'primary' },
            { unitId: 'u-3-3-4', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2023a-Q1-4',
          originalNumber: '3',
          score: 2,
          prompt: '从上述 test.o 反汇编结果中的哪些指令能看出 IA-32 采用的是小端方式？为什么？（2 分）',
          analysis: [
            {
              title: '判据：看多字节立即数的字节顺序',
              method:
                '小端指多字节数据的低字节放在低地址。指令中的多字节立即数在机器代码里按地址从低到高排列，所以直接读字节串就能判断。',
              basis: '教材 2.5.2 数据的存储和排列顺序',
            },
            {
              title: '0x3e 与 0x49 处的 cmp',
              method:
                '两条 cmp 的字节串分别是 81 fb ff 03 00 00 与 81 fe ff 03 00 00，立即数 0x000003ff 在指令中按 ff 03 00 00 存放，低字节 ff 在前。',
              result: '这两条指令能看出小端',
            },
            {
              title: '0x26 处的 or',
              method: '字节串 66 0d 00 c0，16 位立即数 0xc000 按 00 c0 存放，低字节 00 在前。',
              result: '这条指令也能看出小端',
            },
            {
              title: '为什么其他指令不能作判据',
              method:
                'shl 0xa,%eax、add 0x1,%ebx 这类指令只有 1 字节立即数；写 n1 的那条 mov（0x1c）的 32 位位移是全 0，任何存放顺序看起来都一样；写 n2 的那条 mov（0x33）的位移是 0x00000002，按 02 00 00 00 存放，低字节在前，同样能看出小端。',
              result: '可作判据的是 0x3e、0x49 两条 cmp、0x26 的 or 与 0x33 的 mov',
            },
          ],
          answer: {
            value:
              '能看出小端的是 0x3e 与 0x49 两条 cmp 指令（字节串 81 fb ff 03 00 00 与 81 fe ff 03 00 00，立即数 0x3ff 按 ff 03 00 00 存放）、0x26 处的 or 指令（字节串 66 0d 00 c0，立即数 0xc000 按 00 c0 存放）以及 0x33 处写 n2 的 mov 指令（字节串 66 89 14 85 02 00 00 00，32 位位移 0x2 按 02 00 00 00 存放）。理由：多字节立即数 / 位移在指令中的字节顺序是低字节在前（地址低处），正是小端存放方式。',
            status: '独立推导',
            origin: '原卷为空白卷，无随卷参考答案；本答案依据题面所印 test.o 反汇编的字节串，按教材 2.5.2 的小端定义独立推导。',
          },
          commonErrors: [
            '拿只有 1 字节立即数的指令作判据，它们看不出字节顺序。',
            '拿位移全 0 的写 n1 指令（0x1c）作判据：0x00000000 的任何存放顺序都相同。',
            '把「小端」说成「高字节在低地址」，与结论正好相反。',
          ],
          points: [
            { unitId: 'u-2-5-2', role: 'primary' },
            { unitId: 'u-3-2-4', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2023a-Q1-5',
          originalNumber: '4',
          score: 5,
          prompt:
            '对照 test.c 和 test.o 的反汇编结果说明 test 函数中语句“ar[i][j].n2 = i | 0xc000”对应 test.o 中哪几条机器指令？逐一解释每条指令的功能。（5 分）',
          analysis: [
            {
              title: '先认出循环变量在哪个寄存器',
              method:
                'test.c 的双重循环里 i 是外层变量、j 是内层变量；反汇编中 0x5 处的 mov 把 esi 置 0（外层初始化）、0xc 处的 mov 把 ebx 置 0（内层初始化），0x46 与 0x3b 处的 add 分别给 esi、ebx 加 1。',
              result: 'esi = i，ebx = j',
              basis: '对照 test.c 第 6–8 行与 test.o 的 0x5、0xc、0x3b、0x46',
            },
            {
              title: '算出 i | 0xc000',
              method:
                '0x24 处 mov %esi,%eax 把 i 送入 eax；0x26 处 or 0xc000,%ax 对 ax（eax 的低 16 位）按位或 0xc000，因为 n2 是 short，只取低 16 位；0x2a 处 mov %eax,%edx 把结果送到 edx，准备用 dx 作 16 位源操作数。',
              result: 'edx 的低 16 位 = i | 0xc000',
              basis: '教材 3.3.3 按位运算指令',
            },
            {
              title: '算出元素下标',
              method:
                '0x2c 处 mov %esi,%eax 重新把 i 送入 eax（eax 被复用）；0x2e 处 shl 0xa,%eax 使 eax = i << 10 = i × 1024；0x31 处 add %ebx,%eax 使 eax = i × 1024 + j，即行优先下标。',
              result: 'eax = i × 1024 + j',
              basis: '教材 3.2.3 寻址方式、4.3.1 数组的分配和访问',
            },
            {
              title: '写入 n2',
              method:
                '0x33 处 mov %dx,0x2(,%eax,4) 是比例变址寻址：有效地址 = 位移 + eax × 4。位移字段在指令中占 4 字节（字节串 02 00 00 00），它是一条针对符号 ar 的重定位项，链接后实际位移 = ar 的地址 + 2，所以有效地址 = ar + 2 + (i × 1024 + j) × 4 = &ar[i][j].n2。',
              result: '把 i | 0xc000 以 16 位写入 ar[i][j].n2',
              basis: '教材 3.2.3 寻址方式、4.3.2 结构体数据的分配和访问、5.4.1 重定位信息',
            },
          ],
          answer: {
            value:
              '对应 0x24 ~ 0x33 之间的 7 条指令：0x24 mov %esi,%eax（取 i）→ 0x26 or $0xc000,%ax（ax = i | 0xc000，16 位按位或）→ 0x2a mov %eax,%edx（结果送 edx）→ 0x2c mov %esi,%eax（eax 复用，重新取 i）→ 0x2e shl 0xa,%eax（eax = i × 1024）→ 0x31 add %ebx,%eax（eax = i × 1024 + j，行优先下标）→ 0x33 mov %dx,0x2(,%eax,4)（把 dx 写到 &ar[i][j].n2；位移 0x2 是 n2 相对元素首址的偏移，位移字段由重定位项改成 ar 的地址 + 2）。',
            status: '独立推导',
            origin: '原卷为空白卷，无随卷参考答案；本答案对照 test.c 第 11 行与题面所印 test.o 反汇编的 0x24 ~ 0x33 独立推导。',
          },
          commonErrors: [
            '只答 0x33 一条指令，漏掉前面的取值、按位或与下标计算。',
            '把 or 的操作数说成 eax（32 位）：指令带 0x66 前缀，操作的是 ax。',
            '把 0x2c 处重新取 i 的一步漏掉，误以为 eax 一直是 i | 0xc000。',
            '把位移 0x2 解释成数组首址，忘记它是重定位占位（ar 的地址由链接器填入）。',
          ],
          points: [
            { unitId: 'u-4-3-2', role: 'primary' },
            { unitId: 'u-3-3-3', role: 'primary' },
            { unitId: 'u-4-3-1', role: 'secondary' },
            { unitId: 'u-3-2-3', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2023a-Q1-6',
          originalNumber: '5',
          score: 6,
          prompt:
            '指令 cmp 的执行将会影响 EFLAGS 寄存器中哪些常用标志？当 test 函数中的 i、j 变量均等于 10 时，test.o 中 0x3e 处的 cmp 指令的执行结果将如何影响下条 jle 指令？（6 分）',
          analysis: [
            {
              title: 'cmp 做了什么',
              method: 'cmp 的功能是做减法但不保存结果：按「目的操作数 − 源操作数」计算，只用结果设置标志位。0x3e 处的 cmp 计算的是 ebx − 0x3ff。',
              basis: '教材 3.3.2 定点算术运算指令',
            },
            {
              title: '受影响的常用标志',
              method:
                '影响 CF（无符号借位）、ZF（结果是否为 0）、SF（结果的最高位）、OF（带符号溢出）四个常用标志；AF、PF 也会被置位，但通常不作为条件转移的判据。',
              result: 'CF、ZF、SF、OF',
              basis: '教材 2.6.4 整数加减运算、3.3.2 定点算术运算指令',
            },
            {
              title: '代入 i = j = 10',
              method: '0x3e 处的 cmp 用的是 ebx = j = 10，源操作数是 0x3ff = 1023。',
              substitution: '10 − 1023 = −1013 = 0xFFFFFC0B（32 位）',
              result: 'ZF = 0（结果非 0）、SF = 1（最高位为 1）、CF = 1（10 < 1023，无符号比较有借位）、OF = 0（两个正数相减不溢出）',
            },
            {
              title: '判 jle 的条件',
              method: 'jle 是带符号条件转移，条件是 ZF = 1 或 SF ≠ OF。',
              substitution: 'ZF = 0，SF = 1，OF = 0 → SF ≠ OF 成立',
              result: 'jle 条件成立，程序跳转到 0x13，继续执行内循环体',
              basis: '教材 3.3.4 程序执行流控制指令',
            },
          ],
          answer: {
            value:
              'cmp 影响 EFLAGS 中常用的 CF、ZF、SF、OF 四个标志（AF、PF 也会被置位）。当 i、j 均为 10 时，0x3e 处 cmp 计算 ebx − 0x3ff = 10 − 1023 = −1013（0xFFFFFC0B），于是 ZF = 0、SF = 1、CF = 1、OF = 0；下条 jle 的条件是 ZF = 1 或 SF ≠ OF，这里 SF ≠ OF 成立，所以 jle 跳转到 0x13 继续内循环。',
            status: '独立推导',
            origin: '原卷为空白卷，无随卷参考答案；本答案按题面所印 test.o 的 0x3e、0x44 两条指令与教材 3.3.2 / 3.3.4 的标志与条件转移规则独立推导。',
          },
          verification: '0x44 处的 jle 目标正是 0x13（disp8 = 0xcd = −51，0x46 − 51 = 0x13），与「内循环体入口」一致，说明 0x3e 的 cmp 就是内层循环的条件判断。',
          commonErrors: [
            '把 CF 当成「带符号小于」的判据：CF 是无符号借位，带符号比较要看 SF 与 OF。',
            '漏算 OF：两个正数相减不会溢出，OF = 0，于是 SF ≠ OF 成立；若误以为 OF = 1 就会得出「不跳转」的错误结论。',
            '把 jle 的条件只写成 ZF = 1，漏掉 SF ≠ OF。',
            '把 0x3e 的 cmp 当成比较 i：0x3e 处用的是 ebx = j，0x49 处才是 esi = i。',
          ],
          points: [
            { unitId: 'u-3-3-4', role: 'primary' },
            { unitId: 'u-3-3-2', role: 'primary' },
            { unitId: 'u-2-6-4', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2023a-Q1-7',
          originalNumber: '6',
          score: 3,
          prompt: 'test.o 的反汇编代码中，0x4f 处的 jle 指令的第二字节为什么是 0xbb？请给出计算过程。（3 分）',
          analysis: [
            {
              title: '相对转移的编码规则',
              method: 'jle 的操作码是 0x7e（rel8 形式），第二字节是 8 位带符号位移 disp8，转移目标 = 下一条指令的地址 + disp8。',
              basis: '教材 3.3.4 程序执行流控制指令',
            },
            {
              title: '先用卷面另一条转移验证规则',
              method: '0x44 处的 jle 字节串是 7e cd，下一条指令地址 = 0x44 + 2 = 0x46，disp8 = 0xcd = −51，0x46 − 51 = 0x13，与反汇编标出的目标 0x13 一致。',
              result: '「目标 = 下一条指令地址 + disp8」这条规则成立',
            },
            {
              title: '算 0x4f 的下一条指令地址',
              method: '0x4f 处的 jle 是 2 字节指令，下一条指令地址 = 0x4f + 2 = 0x51。',
              result: '下一条指令地址 = 0x51',
            },
            {
              title: '确定跳转目标并算出位移',
              method:
                '0x49 处的 cmp 是外层循环的条件判断，外层循环体从 0xc 开始（0xc 处是把 ebx 置 0 的内层初始化指令），所以转移目标是 0x0c。',
              substitution: 'disp8 = 0x0c − 0x51 = −0x45 = −69；−69 的 8 位补码 = 256 − 69 = 187 = 0xbb',
              result: '第二字节为 0xbb，与卷面所印一致',
            },
          ],
          answer: {
            value:
              'jle 是相对转移，第二字节是 8 位带符号位移，转移目标 = 下一条指令地址 + disp8。0x4f 处的 jle 占 2 字节，下一条指令地址 = 0x4f + 2 = 0x51；外层循环体入口是 0xc，所以 disp8 = 0x0c − 0x51 = −0x45 = −69，写成 8 位补码是 256 − 69 = 187 = 0xbb。',
            status: '独立推导',
            origin: '原卷为空白卷，无随卷参考答案；本答案按题面所印 test.o 的 0x44、0x49、0x4f 三条指令与相对转移编码规则独立推导。',
          },
          verification: '反算：0x51 + (−69) = 0x51 − 0x45 = 0x0c，正是外层循环体入口；同规则下 0x44 处 0x46 + (−51) = 0x13，与卷面标注一致。',
          commonErrors: [
            '把「下一条指令地址」算成 0x4f（指令本身地址），得到 disp = 0x0c − 0x4f = −67 = 0xbd。',
            '把位移当成无符号数：0xbb = 187 是负数 −69，不是 +187。',
            '忘记 jle 是 rel8 形式（2 字节指令），把下一条地址算成 0x4f + 5。',
            '把外层循环体入口误认成 0x5（外层初始化）或 0x13（内层循环体）。',
          ],
          points: [
            { unitId: 'u-3-3-4', role: 'primary' },
            { unitId: 'u-3-2-4', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2023a-Q1-8',
          originalNumber: '7',
          score: 6,
          prompt: '所给程序运行时 printf 函数的具体输出结果是什么？请详细分析输出结果的由来。（6 分）',
          analysis: [
            {
              title: '先确定 main 读的是哪块内存',
              method:
                'main.c 中 float ar[0x100000] = { 1.0 }; 是 main.o 自己的全局数组；f = ar[0x2000]; 对应 0x16 处的 flds 0x8000，位移 0x8000 = 0x2000 × 4，即从 ar 起偏移 0x8000 处取一个 float。',
              result: 'main 读的是「ar 首址 + 0x8000」处的 4 个字节',
              basis: '教材 2.3.4 C 语言中的浮点数类型、4.3.1 数组的分配和访问',
            },
            {
              title: '两个 ar 在链接后是同一个符号',
              method:
                'main.o 的 ar 有初始化值，定义在 .data；test.o 的 ar 没有初始化值，是暂定定义，GCC 默认以 common 符号给出。链接时 common 符号被同名的强定义合并，可执行文件里只有一个 ar，占 0x100000 × 4 = 0x400000 字节。',
              result: 'test 的循环写入的就是 main 读的那块内存',
              basis: '教材 5.3.1 符号和符号表、5.3.2 符号解析',
            },
            {
              title: '把偏移 0x8000 换算成 test 的元素下标',
              method: '偏移 0x8000 = 32768 字节，元素 4 字节，对应第 32768 / 4 = 8192 个元素；行优先下标 8192 = 8 × 1024 + 0。',
              substitution: '0x8000 / 4 = 0x2000 = 8192；8192 = 8 × 1024 + 0',
              result: 'main 读到的是 ar[8][0] 的 4 个字节',
            },
            {
              title: '算出这 4 个字节的内容',
              method:
                '循环体写入 n1 = j = 0（short，2 字节：00 00）与 n2 = i | 0xc000 = 8 | 0xc000 = 0xc008（short，2 字节，小端：08 C0）。',
              result: '偏移 0x8000 起的 4 个字节依次是 00 00 08 C0',
              basis: '教材 2.5.2 数据的存储和排列顺序',
            },
            {
              title: '按 IEEE 754 单精度解释',
              method:
                '这 4 个字节按小端组成 0xC0080000：符号位 1，阶码 0x80 = 128（偏置 127，实际指数 1），尾数字段 0x080000（对应 1 + 2^19 / 2^23 = 1.0625）。',
              substitution: '值 = −(1 + 0.0625) × 2^1 = −1.0625 × 2 = −2.125',
              result: 'f = −2.125',
              basis: '教材 2.3.3 IEEE 754 浮点数标准',
            },
            {
              title: 'printf 的输出格式',
              method: 'printf("%f\\n", f) 的 %f 按 double 输出（f 先由 fstpl 提升为 double，−2.125 可精确表示），默认保留 6 位小数。',
              result: '输出 -2.125000',
              basis: '教材 2.3.4 C 语言中的浮点数类型',
            },
          ],
          answer: {
            value:
              'printf 输出 -2.125000。由来：main 的 f = ar[0x2000] 读的是 ar 首址 + 0x8000 处的 4 个字节；两个源文件的全局数组 ar 链接后合并为同一个符号，test 的双重循环把这 4 个字节写成了 ar[8][0] 的 n1 = 0（00 00）与 n2 = 8 | 0xc000 = 0xc008（小端 08 C0），合起来是 0xC0080000；按 IEEE 754 单精度解释为 −2.125，%f 默认 6 位小数，故输出 -2.125000。',
            status: '独立推导',
            origin:
              '原卷为空白卷，无随卷参考答案；本答案按题面 C 源文件与反汇编独立推导，其中「两个 ar 合并为一个符号」依据教材 5.3.2 符号解析中 common 符号与强定义的合并规则。',
          },
          verification:
            '0xC0080000 = 符号 1、阶码 0x80、尾数 0x080000 → −1.0625 × 2 = −2.125；−2.125 的 6 位小数形式即 -2.125000。反查下标：8192 = 8 × 1024 + 0，ar[8][0].n2 = 8 | 0xc000 = 0xc008，与 08 C0 两个字节一致。',
          scoring: '建议按「指出两个 ar 是同一块内存（2 分）+ 换算出 ar[8][0]（1 分）+ 算出 0xC0080000（1 分）+ 按 IEEE 754 解释出 −2.125（2 分）」给分。',
          commonErrors: [
            '以为两个 ar 是两块独立内存，答成 0.000000（main.o 的 ar 除 ar[0] 外初值为 0）。',
            '把偏移 0x8000 直接当成 test 数组的下标 0x2000，忘记要先除以元素大小 4。',
            '把 0xC0080000 的阶码或尾数算错，得到 −4.0 或 −1.0625。',
            '忘记 printf 的 %f 是 double 实参，fstpl (%esp) 先把 float 提升成 double。',
          ],
          points: [
            { unitId: 'u-2-3-3', role: 'primary' },
            { unitId: 'u-4-3-2', role: 'primary' },
            { unitId: 'u-5-3-2', role: 'secondary' },
            { unitId: 'u-2-3-4', role: 'secondary' },
          ],
        },
      ],
      summary:
        '看见「两个源文件 + IA-32 + GCC 驱动 + main.o / test.o / test」→ 先按预处理 / 编译 / 汇编 / 链接四步回答生成过程，再顺着 test.o 的反汇编逐条解释指令与标志位，最后落到 main 的栈帧与 printf 的输出。本题最关键的一步是意识到两个源文件里的全局数组 ar 链接后是同一个符号（main.o 的强定义覆盖 test.o 的暂定定义），否则第 8 问的输出无从谈起；最容易错在把两个 ar 当成两块内存、画栈帧时漏掉 push %ecx 与 8 字节的 double 实参、以及把 0x4f 处 jle 的「下一条指令地址」算错。',
      pitfalls: [
        '把 main.c 的 float ar 与 test.c 的 struct R ar 当成两个互不相干的数组。',
        '算 ar[4][4] 的地址时把元素大小当成 2 字节。',
        '画栈帧时漏掉 push %ecx / sub 0x14 的 20 字节保留区，或把 double 实参当成 4 字节。',
        '把 0x4f 处 jle 的位移按无符号 187 计算，或把下一条指令地址算错。',
        '把 0x3e 处 cmp 的比较对象当成 i（实际是 ebx = j）。',
      ],
      unitLinks: ['u-1-2-2', 'u-5-1-1', 'u-5-1-2', 'u-4-1-1', 'u-4-1-5', 'u-3-3-3', 'u-3-3-4', 'u-4-3-2', 'u-2-5-2', 'u-2-3-3'],
      source: { tag: 'exam', note: '题面逐字转写自本卷第 1–3 页页图；原卷为空白卷，无参考答案' },
    },

    /* ------------------------------------------------------------------ */
    /* 第 2 大题                                                          */
    /* ------------------------------------------------------------------ */
    {
      questionId: 'pp-2023a-Q2',
      originalNumber: '二',
      kind: 'calc',
      score: 12,
      pdfPage: 3,
      shared:
        '「题干」指第 1 大题第 1 页的 C 源文件图（main.c / test.c），「main.o 与 test.o 的部分反汇编结果」指第 1 大题第 2 页的两栏反汇编表；两者均见 pp-2023a-Q1。',
      stem: '二、针对题干和 main.o 与 test.o 的部分反汇编结果，回答下列问题。',
      table: {
        kind: 'table',
        caption: '第 4 页的作答表（卷面为空白作答表：表头 1 行 + 空白 5 行，3 列）',
        head: ['引用偏移量', '目标符号名', '重定位类型'],
        rows: [
          ['', '', ''],
          ['', '', ''],
          ['', '', ''],
          ['', '', ''],
          ['', '', ''],
        ],
        note: '卷面该表为空白，供作答使用；答案见下方第 2 小问。',
        source: { tag: 'exam', note: '逐字转写自 PDF 第 4 页页图' },
      },
      subQuestions: [
        {
          subId: 'pp-2023a-Q2-1',
          originalNumber: '1',
          score: 6,
          prompt:
            '在 main.o 和 test.o 中，符号 ar 分别定义在哪个节中？在可执行文件 test 中，符号 ar 定义在虚拟地址空间中的哪个段内？占据多少字节？程序中多处定义了符号 ar，为何在程序链接时未报告错误？（6 分）',
          analysis: [
            {
              title: 'main.o 中的 ar',
              method: 'float ar[0x100000] = { 1.0 }; 有初始化值且初值非全 0，编译后定义在 .data 节，其中 ar[0] = 1.0f = 0x3F800000，其余元素为 0。',
              result: 'main.o：ar 定义在 .data 节',
              basis: '教材 5.2.2 可重定位文件格式',
            },
            {
              title: 'test.o 中的 ar',
              method:
                'struct R ar[1024][1024]; 是没有初始化值的全局数组，属于暂定定义；GCC 默认把它作为 common 符号（符号表里节索引为 SHN_COMMON，不占 .o 文件空间，链接时才分配）。若编译器按 -fno-common 处理，它会落在 .bss 节。',
              result: 'test.o：ar 是未初始化的暂定定义（common 符号；若按 .bss 处理则在 .bss 节）',
              basis: '教材 5.3.1 符号和符号表',
            },
            {
              title: '可执行文件里的 ar',
              method: '链接时 common 符号被 main.o 中 .data 的强定义合并，最终只有一个 ar，位于可执行文件的读 / 写数据段（.data）。',
              substitution: '大小 = 0x100000 × 4 = 4194304 字节 = 4MB（与 test.c 的 1024 × 1024 × 4 相同）',
              result: 'ar 位于数据段，占 4194304 字节',
              basis: '教材 5.2.3 可执行文件格式、5.3.2 符号解析',
            },
            {
              title: '为何链接不报错',
              method:
                'C 语言中带初始化值的定义是强定义，不带初始化值的是暂定定义（common 符号）；链接器允许 common 符号与同名强定义合并（取强定义的节与大小），只有两个都是强定义时才会报 multiple definition。',
              result: '本例不构成重复定义，故链接不报错',
              basis: '教材 5.3.1 符号和符号表、5.3.2 符号解析',
            },
          ],
          answer: {
            value:
              'main.o 中 ar 定义在 .data 节（有初始化值 {1.0}）；test.o 中 ar 是未初始化的全局数组，属于暂定定义，GCC 默认以 common 符号给出（若按 -fno-common 编译则落在 .bss 节）。在可执行文件 test 中只有一个 ar，定义在虚拟地址空间的读 / 写数据段（.data）内，占 0x100000 × 4 = 4194304 字节（4MB）。链接不报错的原因是 main.o 的 ar 是带初值的强定义、test.o 的 ar 是暂定定义（common 符号），链接器把 common 符号与同名强定义合并为一个符号，只有两个都是强定义时才会报多重定义错误。',
            status: '独立推导',
            origin:
              '原卷为空白卷，无随卷参考答案；本答案按题面 C 源文件与教材 5.2.2 / 5.3.1 / 5.3.2 的节与符号规则独立推导，并以卷面「链接时未报告错误」这一前提确定 test.o 的 ar 必须是暂定定义而非 .bss 中的强定义。',
          },
          verification:
            '两个数组大小相同：main.c 的 0x100000 × 4 = 4194304 字节，test.c 的 1024 × 1024 × 4 = 4194304 字节，合并后不产生大小冲突；第 1 大题第 8 问的输出（-2.125000）也只有在「两个 ar 是同一块内存」时才成立。',
          commonErrors: [
            '把 ar 的大小算成 0x100000 字节，忘记 float 是 4 字节。',
            '把可执行文件里的 ar 说成在 .bss 段：main.o 的 ar 有初值 1.0，定义在 .data。',
            '把 test.o 的 ar 当成与 main.o 无关的另一个符号：链接后只有一个 ar，test 的写入就落在 main 读的那块内存上。',
            '把「不报错」的原因说成「两个 ar 的类型不同」：链接器只看符号名与强弱，与类型无关。',
            '把 test.o 的 ar 直接说成 .bss 里的强定义：那样链接时会报 multiple definition，与卷面「未报告错误」的前提矛盾。',
          ],
          points: [
            { unitId: 'u-5-3-1', role: 'primary' },
            { unitId: 'u-5-3-2', role: 'primary' },
            { unitId: 'u-5-2-2', role: 'secondary' },
            { unitId: 'u-5-2-3', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2023a-Q2-2',
          originalNumber: '2',
          score: 6,
          prompt: '列出所示 main.o 文件目标代码中需要重定位的所有符号引用的偏移量、目标符号名和重定位类型。（6 分）',
          analysis: [
            {
              title: '先分清哪些字段需要重定位',
              method:
                '只有引用了本模块未定义（或链接时才能确定地址）的符号的字段才需要重定位；寄存器操作数、栈相对寻址（ebp / esp 相对）和常量立即数不需要。',
              basis: '教材 5.4.1 重定位信息',
            },
            {
              title: '0x12：call test',
              method:
                '0x11 处的 call 字节串是 e8 fc ff ff ff，位移字段在 0x12（占 4 字节，当前值 0xfffffffc = −4 是占位），目标符号是 test，call 用相对位移。',
              result: '偏移 0x12，符号 test，类型 R_386_PC32',
              basis: '教材 5.4.1 重定位信息、5.4.2 重定位过程',
            },
            {
              title: '0x18：flds ar + 0x8000',
              method:
                '0x16 处的 flds 字节串是 d9 05 00 80 00 00，32 位位移字段在 0x18（值 0x00008000 是加数，即 ar[0x2000] 相对 ar 的偏移），目标符号是 ar，需要绝对地址。',
              result: '偏移 0x18，符号 ar，类型 R_386_32',
            },
            {
              title: '0x2d：格式串地址',
              method:
                '0x2c 处的 push 字节串是 68 00 00 00 00，立即数字段在 0x2d（占 4 字节，值 0 是占位），它要填的是 printf 的格式串 "%f\\n" 的地址，该串在 .rodata 中。',
              result: '偏移 0x2d，符号为 .rodata 中的格式串（局部符号），类型 R_386_32',
            },
            {
              title: '0x32：call printf',
              method: '0x31 处的 call 字节串是 e8 fc ff ff ff，位移字段在 0x32，目标符号是 printf（定义在 C 标准库中的全局符号）。',
              result: '偏移 0x32，符号 printf，类型 R_386_PC32',
            },
            {
              title: '汇总并说明空行',
              method:
                '以上 4 条就是卷面所印 main.o 代码中全部需要重定位的符号引用；卷面作答表印了 5 个空行，反汇编中以「……」省略的指令未印出，是否还有其他引用无法核实。',
              result: '填 4 行，第 5 行在卷面所印代码范围内没有可填的引用',
            },
          ],
          answer: {
            value:
              '（1）引用偏移量 0x12，目标符号 test，重定位类型 R_386_PC32（call 的相对位移）；（2）引用偏移量 0x18，目标符号 ar，重定位类型 R_386_32（flds 的 32 位位移，加数 0x8000）；（3）引用偏移量 0x2d，目标符号为 .rodata 中的格式串 "%f\\n"（printf 的第一个实参），重定位类型 R_386_32（push 的 32 位立即数）；（4）引用偏移量 0x32，目标符号 printf，重定位类型 R_386_PC32（call 的相对位移）。卷面作答表有 5 行，第 5 行在卷面所印代码范围内没有可填的引用。',
            status: '独立推导',
            origin: '原卷为空白卷，无随卷参考答案；本答案按题面所印 main.o 反汇编的字节串逐条判定哪些字段是占位值，并按教材 5.4.1 的重定位类型独立推导。',
          },
          verification:
            '占位值自洽：两条 call 的位移都是 0xfffffffc（相对位移的常见占位），0x18 处是 0x00008000（ar 的加数），0x2d 处是 0x00000000（未解析的地址）；0x39 处 mov 的立即数 0 是 main 的返回值常量，不需要重定位。',
          commonErrors: [
            '把偏移量写成指令地址 0x11、0x16、0x2c、0x31：重定位项的偏移是被修改字段的首地址，即指令地址加上该字段之前的字节数。',
            '把 call 的类型写成 R_386_32：call 用的是相对位移，应为 R_386_PC32。',
            '把 0x18 处的符号写成 main 或 .data：被引用的符号是 ar，0x8000 是 ar[0x2000] 的偏移（加数）。',
            '漏掉格式串那一项：push 的立即数是地址，必须重定位。',
            '把 0x39 处给 eax 置 0 的立即数当成需要重定位的引用，它只是常量 0。',
          ],
          points: [
            { unitId: 'u-5-4-1', role: 'primary' },
            { unitId: 'u-5-4-2', role: 'primary' },
            { unitId: 'u-5-2-2', role: 'secondary' },
          ],
        },
      ],
      summary:
        '看见「符号 ar 在两个 .o 里都出现」→ 先判各自落在哪个节（.data 与未初始化的暂定定义），再判链接后唯一符号所在的段与大小，最后按 main.o 的机器代码逐条找需要重定位的字段。最容易错在把重定位偏移写成指令地址、把 call 的类型写成 R_386_32，以及把 test.o 的 ar 说成 .bss 中的强定义（那样链接会报多重定义，与卷面「未报告错误」的前提矛盾）。',
      pitfalls: [
        '把 ar 的大小算成 0x100000 字节，忘记元素是 4 字节。',
        '把重定位偏移写成指令地址而不是被修改字段的首地址。',
        '把两条 call 的重定位类型写成 R_386_32。',
        '漏掉格式串那一处重定位。',
      ],
      unitLinks: ['u-5-2-2', 'u-5-2-3', 'u-5-3-1', 'u-5-3-2', 'u-5-4-1', 'u-5-4-2'],
      source: { tag: 'exam', note: '题面逐字转写自本卷第 3–4 页页图；原卷为空白卷，无参考答案' },
    },

    /* ------------------------------------------------------------------ */
    /* 第 3 大题                                                          */
    /* ------------------------------------------------------------------ */
    {
      questionId: 'pp-2023a-Q3',
      originalNumber: '三',
      kind: 'calc',
      score: 9,
      pdfPage: 4,
      stem:
        '三、假设系统采用分页虚拟存储管理方式，页大小为 4KB，在运行可执行文件 test 对应的进程时，系统中没有其他进程在运行，回答下列问题。',
      subQuestions: [
        {
          subId: 'pp-2023a-Q3-1',
          originalNumber: '1',
          score: 5,
          prompt:
            '假设 test 函数中双重循环对应的首条机器指令“mov $0x0,%esi”的虚拟地址为 0x80491a1，数组 ar 的起始虚拟地址为 0x804c040，则执行该双重循环的过程中，一共发生几次缺页异常？为什么？（5 分）',
          analysis: [
            {
              title: '先算数组占多少字节',
              method: '数组 ar 共 1024 × 1024 个元素，每个元素 4 字节。',
              substitution: '1024 × 1024 × 4 = 4194304 = 0x400000 字节（4MB）',
              result: '数组占 4MB',
              basis: '教材 4.3.1 数组的分配和访问',
            },
            {
              title: '算数组跨越的页数',
              method:
                '页大小 4KB = 0x1000。首址 0x804c040 不在页边界上，页内偏移为 0x40；末址 = 0x804c040 + 0x400000 − 1 = 0x844c03f。',
              substitution: '起始页号 0x804c040 / 0x1000 = 0x804c，结束页号 0x844c03f / 0x1000 = 0x844c，页数 = 0x844c − 0x804c + 1 = 1025',
              result: '数组跨越 1025 个页',
              basis: '教材 7.2.3 页式虚拟存储地址转换',
            },
            {
              title: '判断每个页会不会重复缺页',
              method:
                '双重循环按行优先顺序把每个元素恰好写一次，地址单调递增，一个页在第一次被访问时缺页调入，之后该页内的 16 个元素（各写 2 次）全部命中；题设系统中没有其他进程在运行，不存在页面被换出的情况。',
              result: '每个页恰好缺页 1 次',
              basis: '教材 7.1.1 虚拟存储器的基本概念',
            },
            {
              title: '循环代码本身是否额外缺页',
              method:
                '循环代码从 0x80491a1 到约 0x80491ed，落在第 0x8049 页内；test 的序言指令（入口在 0x804919c）在进入循环前已经执行过，该页已在内存中。',
              result: '缺页总数 = 1025',
            },
          ],
          answer: {
            value:
              '共 1025 次缺页异常。数组 ar 占 1024 × 1024 × 4 = 4MB，从 0x804c040 到 0x844c03f，因首址不在页边界（页内偏移 0x40）而跨越 0x804c ~ 0x844c 共 1025 个页；双重循环按地址递增顺序把每个元素写一次，每个页只在首次被访问时缺页一次，之后页内访问全部命中，且系统中没有其他进程、不会被换出。循环代码位于第 0x8049 页，test 的序言指令在进入循环前已访问过该页，不额外产生缺页。',
            status: '独立推导',
            origin: '原卷为空白卷，无随卷参考答案；本答案按题面给出的页大小、首址与 test.c 的循环范围独立推导。',
          },
          verification:
            '0x400000 / 0x1000 = 1024 个整页，首址页内偏移 0x40 使数组多跨 1 个页，共 1025 页；1025 × 4096 = 4198400 字节 ≥ 4194304，而 1024 × 4096 = 4194304 小于「数组长度 + 起始页内偏移 64」，故为 1025。',
          commonErrors: [
            '直接用 4MB / 4KB = 1024，忽略首址 0x804c040 不在页边界上。',
            '把「写」当成不会触发缺页：写缺失同样要调入页面（写分配），第一次写一个新页同样缺页。',
            '把循环代码的缺页也计进来：循环代码所在的 0x8049 页在进入循环前已被 test 的序言指令访问。',
            '以为缺页会重复发生：数组按顺序写，每个页只在首次访问时调入一次。',
          ],
          points: [
            { unitId: 'u-7-2-3', role: 'primary' },
            { unitId: 'u-7-1-1', role: 'secondary' },
            { unitId: 'u-4-3-1', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2023a-Q3-2',
          originalNumber: '2',
          score: 4,
          prompt:
            '若将 test.c 中结构 R 的两个字段 n1、n2 的类型改为 int，则重新编译、链接后生成的程序 test 在执行时显示“Segmentation fault”，请问程序执行过程中在数据访问时可能发生了什么问题？为什么会导致这种执行结果？（4 分）',
          analysis: [
            {
              title: '先算改动后的元素大小',
              method:
                'n1、n2 都改成 int 后，struct R 占 4 + 4 = 8 字节（对齐要求 4），数组 ar[1024][1024] 变成 1024 × 1024 × 8 = 8388608 = 0x800000 字节。',
              result: 'test 的循环要写 8MB',
              basis: '教材 4.3.2 结构体数据的分配和访问、4.3.4 数据的对齐',
            },
            {
              title: '符号 ar 的大小并没有跟着变',
              method:
                '链接后唯一的 ar 来自 main.o 的强定义（.data，4194304 字节）；test.o 的 ar 是 common 符号，被强定义合并时取强定义的节与大小，所以数据段里仍然只有 4MB。',
              result: '循环写到偏移 4MB 之后就越出了数据段末尾',
              basis: '教材 5.3.2 符号解析、5.2.4 可执行文件的存储器映像',
            },
            {
              title: '越界写触发什么',
              method:
                '偏移 0x400000 之后的地址（0x844c040 起）已经不在 .data 及其后的 .bss 范围内：这些地址要么没有映射（缺页后找不到合法的虚拟地址区），要么落在只读区域（对只读页写入触发保护异常）。',
              result: '触发缺页异常或一般保护异常',
              basis: '教材 4.4.1 数组的越界访问、7.2.3 页式虚拟存储地址转换',
            },
            {
              title: '为什么显示 Segmentation fault',
              method:
                '内核的缺页处理程序发现该地址不属于进程的任何合法虚拟地址区、或访问权限不符，无法通过调页修复，于是向进程发送 SIGSEGV 信号，进程被终止，终端打印 Segmentation fault。',
              result: '运行结果显示 Segmentation fault',
              basis: '教材 8.2.2 异常的分类',
            },
          ],
          answer: {
            value:
              '把 n1、n2 改成 int 后，struct R 由 4 字节变成 8 字节，数组 ar 需要写 1024 × 1024 × 8 = 8MB，但链接后数据段里的符号 ar 仍只有 4MB（来自 main.o 的强定义）。循环写到偏移 4MB 之后就越出了数据段末尾，写入的地址要么未映射、要么只读，于是触发缺页异常或保护异常；内核判定该地址不属于进程的合法虚拟地址空间或权限不符、无法修复，向进程发送 SIGSEGV，进程终止并显示 Segmentation fault。',
            status: '独立推导',
            origin:
              '原卷为空白卷，无随卷参考答案；本答案按题面 struct R 的改动与第 2 大题第 1 问的符号合并结论独立推导。',
          },
          commonErrors: [
            '只答「数组越界」而不说明为什么会越界：关键是链接后 ar 的大小仍由 main.o 的 4MB 强定义决定。',
            '以为改成 int 后数组会自动变成 8MB：test.o 的 ar 是 common 符号，合并时取强定义的节与大小。',
            '把 Segmentation fault 说成除零或非法指令：本题是数据访问越界导致的段错误。',
            '忽略写只读页的情形：越界写入若落在只读区，触发的是保护异常而不是普通缺页。',
          ],
          points: [
            { unitId: 'u-4-4-1', role: 'primary' },
            { unitId: 'u-5-2-4', role: 'primary' },
            { unitId: 'u-8-2-2', role: 'secondary' },
            { unitId: 'u-7-2-3', role: 'secondary' },
          ],
        },
      ],
      summary:
        '看见「分页虚拟存储、页大小 4KB、数组首址 0x804c040」→ 先算数组字节数与跨越的页数（首址不在页边界 → 1025 页），再判断每页是否只缺页一次；第 2 问的关键是把 struct R 改成 int 后的 8MB 与符号 ar 实际只有 4MB 对上，说明越界写导致段错误。最容易错在直接用 4MB / 4KB = 1024，以及把 Segmentation fault 归因于别的原因。',
      pitfalls: [
        '忽略数组首址不在页边界上，少算 1 个页。',
        '忘记写操作同样会触发缺页（写分配）。',
        '把循环代码所在页的缺页也计进来。',
        '只说「越界」而不指出 ar 的大小由 main.o 的强定义决定。',
      ],
      unitLinks: ['u-7-1-1', 'u-7-2-3', 'u-4-3-1', 'u-4-4-1', 'u-5-2-4', 'u-8-2-2'],
      source: { tag: 'exam', note: '题面逐字转写自本卷第 4 页页图；原卷为空白卷，无参考答案' },
    },

    /* ------------------------------------------------------------------ */
    /* 第 4 大题                                                          */
    /* ------------------------------------------------------------------ */
    {
      questionId: 'pp-2023a-Q4',
      originalNumber: '四',
      kind: 'calc',
      score: 13,
      pdfPage: 5,
      stem:
        '四、假设系统中有一个数据区容量为 16KB 的数据 cache，采用 8 路组相联映射方式和 LRU 替换算法以及写回（Write Back）与写分配（Write Allocate）方式，主存块大小为 64B。test 中数组 ar 被分配在连续的物理主存单元中，且起始地址位于一个主存块的开始处。编译器将 test 函数中的变量 i、j 分配在通用寄存器中，数据 cache 初始为空，测得 test 程序执行时间为 0.012s。请回答下列问题。',
      subQuestions: [
        {
          subId: 'pp-2023a-Q4-1',
          originalNumber: '1',
          score: 3,
          prompt: '该数据 cache 共有多少行？主存地址中的组索引和块内地址字段分别占几位？（3 分）',
          analysis: [
            {
              title: '算行数',
              method: '数据区容量 16KB = 16384 字节，主存块大小 64 字节，行数 = 容量 / 块大小。',
              substitution: '16384 / 64 = 256',
              result: '共 256 行',
              basis: '教材 6.4.1 cache 的基本工作原理',
            },
            {
              title: '算组数与组索引位数',
              method: '8 路组相联，组数 = 行数 / 8，组索引位数 = log2(组数)。',
              substitution: '256 / 8 = 32；log2(32) = 5',
              result: '组索引占 5 位',
              basis: '教材 6.4.2 cache 的映射方式',
            },
            {
              title: '算块内地址位数',
              method: '块内地址位数 = log2(块大小)。',
              substitution: 'log2(64) = 6',
              result: '块内地址占 6 位',
            },
          ],
          answer: {
            value: 'cache 行数 = 16KB / 64B = 256 行；8 路组相联 → 组数 = 256 / 8 = 32 组，组索引占 log2(32) = 5 位；块内地址占 log2(64) = 6 位。',
            status: '独立推导',
            origin: '原卷为空白卷，无随卷参考答案；本答案按题面给出的容量、相联度与块大小独立推导。',
          },
          verification: '回代：32 组 × 8 路 × 64B = 16384 字节 = 16KB，与题设容量一致；组索引 5 位 + 块内地址 6 位 = 11 位低位地址字段。',
          commonErrors: [
            '把行数算成 16KB / 8 = 2048：8 是相联度，不是块大小。',
            '把组索引算成 log2(256) = 8 位：那是行数，不是组数。',
            '把块内地址算成 log2(8) 或 log2(16)。',
          ],
          points: [
            { unitId: 'u-6-4-2', role: 'primary' },
            { unitId: 'u-6-4-1', role: 'primary' },
            { unitId: 'u-2-5-1', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2023a-Q4-2',
          originalNumber: '2',
          score: 4,
          prompt: 'test 函数中访问数组 ar 所得到的数据 cache 缺失率是多少？（4 分）',
          analysis: [
            {
              title: '先算访存次数与块数',
              method:
                '循环对每个元素写两次（n1 在 +0、n2 在 +2），元素 4 字节，n1 与 n2 同属一个 64B 块；数组共 4194304 字节。',
              substitution: '访存次数 = 1024 × 1024 × 2 = 2097152；块数 = 4194304 / 64 = 65536',
              result: '2097152 次数据访存，65536 个块',
              basis: '教材 4.3.2 结构体数据的分配和访问',
            },
            {
              title: '判断缺失次数',
              method:
                '按行优先访问时地址连续递增，每个块第一次被访问时缺失（写分配，把整块调入），随后该块内 16 个元素的 32 次写全部命中；一组 8 行，内层循环一次只用到 64 个连续块（映射到 32 组、每组 2 块），不会发生冲突替换。',
              result: '缺失次数 = 块数 = 65536',
              basis: '教材 6.4.2 cache 的映射方式、6.4.4 cache 的写策略',
            },
            {
              title: '算缺失率',
              method: '缺失率 = 缺失次数 / 数据访存次数。',
              substitution: '65536 / 2097152 = 1 / 32 = 0.03125',
              result: '缺失率 = 3.125%',
              basis: '教材 6.4.1 cache 的基本工作原理、6.1.4 程序访问的局部性',
            },
          ],
          answer: {
            value:
              '缺失率 = 1/32 = 3.125%。循环对每个元素写 n1、n2 两次，共 1024 × 1024 × 2 = 2097152 次数据访存；数组 4MB 共 65536 个块，按行优先顺序访问时每个块只在首次访问时缺失一次，共 65536 次缺失，65536 / 2097152 = 3.125%。',
            status: '独立推导',
            origin: '原卷为空白卷，无随卷参考答案；本答案按题面 cache 参数与 test.c 的访问顺序独立推导。',
          },
          verification: '每个 64B 块含 16 个元素、32 次写，只有第 1 次是缺失，所以缺失率 = 1/32；256 行、32 组下顺序访问时每组同时只需 2 行，不产生冲突缺失。',
          commonErrors: [
            '把访存次数算成 1024 × 1024 = 1048576（每个元素只算一次），得到 6.25%。',
            '把缺失次数算成数组元素个数 1048576。',
            '忘记写分配：写缺失同样要调入块，缺失次数按块数算。',
            '漏掉「数据 cache 初始为空」这一条件，误以为块已在 cache 中。',
          ],
          points: [
            { unitId: 'u-6-4-2', role: 'primary' },
            { unitId: 'u-6-4-1', role: 'primary' },
            { unitId: 'u-6-1-4', role: 'secondary' },
            { unitId: 'u-4-3-1', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2023a-Q4-3',
          originalNumber: '3',
          score: 6,
          prompt:
            '如果将源文件 test.c 中第 7、8 两行进行交换（即按列优先访问 ar 数组元素），则在其它运行环境都不变的情况下测得其执行时间为 0.048s。采用按列优先访问后，在外循环变量 j 确定时内循环变量 i 遍历一遍共有多少次数据访存操作？其中发生多少次 cache 替换？test 函数中访问数组 ar 所得到的数据 cache 缺失率是多少？程序性能变差的原因是什么？（6 分）',
          dependsOn: 'pp-2023a-Q4-1',
          analysis: [
            {
              title: '交换后的访问顺序',
              method:
                '交换 test.c 第 7、8 两行后，外层循环变量是 j、内层是 i，循环体不变：j 固定时 i 遍历 ar[i][j]，地址 = 首址 + (i × 1024 + j) × 4，相邻两次访问的地址相差 1024 × 4 = 4096 字节。',
              result: '同一遍内循环的 1024 个元素地址跨度为 4MB',
              basis: '教材 4.3.1 数组的分配和访问、6.1.4 程序访问的局部性',
            },
            {
              title: '算内循环一遍的数据访存次数',
              method: 'i 从 0 到 1023 共 1024 个元素，每个元素写 n1、n2 两次。',
              substitution: '1024 × 2 = 2048',
              result: '2048 次数据访存',
            },
            {
              title: '判断这些块映射到哪一组',
              method:
                '元素 (i, j) 的块号 = ⌊(i × 1024 + j) × 4 / 64⌋ = 64i + ⌊j / 16⌋（数组首址位于主存块开始处），组索引 = 块号 mod 32 = ⌊j / 16⌋ mod 32，因为 64i 是 32 的倍数。',
              result: 'j 固定时，1024 个块全部落在同一个组里',
              basis: '教材 6.4.2 cache 的映射方式',
            },
            {
              title: '算替换次数',
              method:
                '该组只有 8 行，1024 个块轮流进入同一组，LRU 下每访问一个新块就要替换掉一行；只有某一组第一次被访问的那一遍（j = 0、16、32、…、496，共 32 遍）前 8 次是填满空行、不发生替换。',
              substitution: '一般情况：1024 次替换；某一组首次被访问的那一遍：1024 − 8 = 1016 次',
              result: '每遍 1024 次替换（某一组首次被访问的那一遍为 1016 次）',
              basis: '教材 6.4.3 cache 的替换算法',
            },
            {
              title: '算缺失率',
              method:
                '每个元素的 n1 写入都要访问一个此前不在 cache 的块 → 缺失；n2 与 n1 同块 → 命中。全循环共 2097152 次访存，缺失 1024 × 1024 = 1048576 次。',
              substitution: '1048576 / 2097152 = 0.5',
              result: '缺失率 = 50%',
            },
            {
              title: '性能变差的原因',
              method:
                '按列优先访问后空间局部性失效：一个 64B 块里的 16 个元素被分散到 16 个不同的 j 遍历中才用到，每次缺失只用到块里 4 字节；同时 1024 个块全部映射到同一组、超过 8 行，LRU 不断替换，写回策略还要把被替换的脏行写回主存。',
              result: '缺失率由 3.125% 升到 50%，主存读写次数大幅增加，执行时间由 0.012s 增加到 0.048s',
              basis: '教材 6.4.2 cache 的映射方式、6.4.3 cache 的替换算法、6.4.4 cache 的写策略、6.1.4 程序访问的局部性',
            },
          ],
          answer: {
            value:
              '外层 j 固定、内层 i 遍历一遍时共有 1024 × 2 = 2048 次数据访存；这 1024 个块（块号 64i + ⌊j/16⌋）全部映射到同一个组，组内只有 8 行，LRU 下每访问一个新块就替换一次，共 1024 次替换（该组第一次被访问的那一遍，如 j = 0，为 1016 次）。全循环共 2097152 次访存、1024 × 1024 = 1048576 次缺失，缺失率 = 50%。性能变差的原因是按列优先访问后空间局部性失效，且内循环的 1024 个块全部冲突在同一组，缺失率由 3.125% 升到 50%，每次缺失还要调入整块并写回被替换的脏行，所以执行时间由 0.012s 增加到 0.048s。',
            status: '独立推导',
            origin: '原卷为空白卷，无随卷参考答案；本答案按题面 cache 参数、test.c 第 7、8 行交换后的访问顺序独立推导。',
          },
          verification:
            '块号 64i + ⌊j/16⌋ 对 32 取模与 i 无关，故同一遍内循环只用到一个组；1024 个块远多于 8 行，故每访问一个新块就替换一次。缺失 1048576 = 2097152 / 2，正好是「每元素第一次写缺失、第二次写命中」。',
          commonErrors: [
            '把内循环一遍的访存次数答成 1024（只算元素个数或只算 n1 一次）。',
            '以为按列优先只是「跨度变大」，没看出 1024 个块全部落在同一组、发生组相联冲突。',
            '把替换次数答成 1024 − 8 = 1016：只有某一组第一次被访问的那一遍（j = 0、16、…、496）才少 8 次，其余各遍都是 1024 次。',
            '把缺失率答成 100%：n2 与 n1 在同一个块里，第二次写是命中的。',
            '把性能变差只归因于「访存次数变多」：总访存次数没变，变的是缺失率与写回次数。',
          ],
          points: [
            { unitId: 'u-6-4-2', role: 'primary' },
            { unitId: 'u-6-4-3', role: 'primary' },
            { unitId: 'u-6-4-4', role: 'secondary' },
            { unitId: 'u-6-1-4', role: 'secondary' },
          ],
        },
      ],
      summary:
        '看见「16KB、8 路组相联、64B 块、LRU、写回 + 写分配、cache 初始为空」→ 先算行数、组数与各字段位数，再按访问顺序判断每个块被访问多少次、是否落在同一组。最容易错在把访存次数按元素数算（每个元素写 n1、n2 两次）、忽略按列优先时 1024 个块全部映射到同一组，以及把第一遍的 1016 次替换当成一般情况。',
      pitfalls: [
        '把行数算成 16KB / 8，把组索引算成 log2(256)。',
        '把访存次数算成元素个数 1048576。',
        '忽略写分配，误以为写操作不产生缺失。',
        '没看出按列优先时内循环的块全部映射到同一组。',
        '把 n2 的写入当成又一次缺失（它与 n1 同块）。',
      ],
      unitLinks: ['u-6-4-1', 'u-6-4-2', 'u-6-4-3', 'u-6-4-4', 'u-6-1-4', 'u-4-3-1'],
      source: { tag: 'exam', note: '题面逐字转写自本卷第 5 页页图；原卷为空白卷，无参考答案' },
    },

    /* ------------------------------------------------------------------ */
    /* 第 5 大题                                                          */
    /* ------------------------------------------------------------------ */
    {
      questionId: 'pp-2023a-Q5',
      originalNumber: '五',
      kind: 'short',
      score: 10,
      pdfPage: 6,
      stem:
        '五、针对第三题第 2 问中程序的运行结果，结合 IA-32+Linux 平台的异常处理机制，具体说明系统是如何检测、响应和处理该类异常事件的（300 字左右，10 分）。',
      subQuestions: [
        {
          subId: 'pp-2023a-Q5-1',
          originalNumber: '（无小问编号，大题即题目）',
          score: 10,
          prompt:
            '五、针对第三题第 2 问中程序的运行结果，结合 IA-32+Linux 平台的异常处理机制，具体说明系统是如何检测、响应和处理该类异常事件的（300 字左右，10 分）。',
          dependsOn: 'pp-2023a-Q3-2',
          analysis: [
            {
              title: '先定性异常类型',
              method:
                '第三题第 2 问中的错误是对越界地址的写操作。CPU 做地址转换时发现该地址没有对应的页表项（未映射），或页表项存在但权限为只读（写只读页），于是产生缺页异常（14 号，向量 0x0E）；若越界到了段界限之外，则产生段保护 / 一般保护异常（13 号）。',
              result: '属于同步的故障（fault），由当前指令引起',
              basis: '教材 8.2.2 异常的分类、7.2.3 页式虚拟存储地址转换、7.4 存储保护机制',
            },
            {
              title: '硬件响应阶段',
              method:
                'CPU 暂停当前指令，把 EFLAGS、CS、EIP 压入内核栈并压入出错码，按 IDT 中该异常向量对应的门描述符（中断门 / 陷阱门）取出处理程序入口的 CS : EIP，把 CPL 切换为 0，再跳转到 Linux 的异常入口（entry.S 中的 page_fault）。',
              result: '处理器进入内核态并转到缺页处理入口',
              basis: '教材 8.2.4 异常和中断的响应',
            },
            {
              title: '内核处理阶段',
              method:
                '内核的缺页处理程序（do_page_fault）读取出错地址与出错码，在进程的虚拟地址空间中查找该地址所属的合法区域（VMA）并核对访问权限：地址合法且权限相符时，分配物理页框、装入页面、修改页表后返回用户态重新执行该指令；地址不属于任何合法区域或权限不符时无法修复。',
              result: '本题属于无法修复的情形',
              basis: '教材 7.2.3 页式虚拟存储地址转换',
            },
            {
              title: '结果',
              method: '内核向进程发送 SIGSEGV 信号，进程被终止，终端打印 Segmentation fault。',
              result: '用户看到 Segmentation fault',
              basis: '教材 8.2.2 异常的分类',
            },
          ],
          answer: {
            value:
              '检测：CPU 执行 test 中的写指令时先做地址转换，越界地址所在的页没有页表项（未映射），或页表项存在但权限为只读，硬件立即产生缺页异常（14 号，向量 0x0E）；若越界到段界限之外则产生段保护 / 一般保护异常（13 号）。响应：CPU 暂停当前指令，把 EFLAGS、CS、EIP 压入内核栈并压入出错码，按 IDT 中该向量的门描述符取出处理程序入口的 CS : EIP，把 CPL 切到 0，转入 Linux 的异常入口。处理：内核的缺页处理程序读取出错地址与出错码，在进程的虚拟地址空间中查找该地址所属的合法区域并核对访问权限；地址合法且权限相符时分配物理页框、装入页面、修改页表，返回用户态重新执行该指令；本题的地址不属于任何合法区域，或是对只读区的写操作，无法修复，内核于是向进程发送 SIGSEGV 信号，进程被终止，终端显示 Segmentation fault。',
            status: '独立推导',
            origin:
              '原卷为空白卷，无随卷参考答案；本答案按教材 8.2（异常的分类与响应）与 7.2.3（页式虚拟存储地址转换）的机制独立推导，异常向量号与处理流程依据 IA-32+Linux 的一般处理过程。',
          },
          scoring: '建议按「检测（3 分）+ 硬件响应（3 分）+ 内核处理与结果（4 分）」给分；只写「系统报段错误」的最多给 2 分。',
          commonErrors: [
            '把「硬件响应」与「软件处理」混为一谈：压栈、查 IDT、切换到内核态由硬件完成，查找合法地址区、装入页面、发信号由内核软件完成。',
            '漏掉出错码：缺页异常会压入出错码，用来说明是读还是写、是用户态还是内核态、页表项是否存在。',
            '把异常说成「中断」：本题是同步的故障，由当前指令引起，返回地址指向引起异常的指令。',
            '忘记区分「可修复」与「不可修复」两种结局：合法的缺页会被内核修复并重新执行指令。',
          ],
          points: [
            { unitId: 'u-8-2-4', role: 'primary' },
            { unitId: 'u-8-2-2', role: 'primary' },
            { unitId: 'u-7-2-3', role: 'secondary' },
            { unitId: 'u-7-4', role: 'secondary' },
          ],
        },
      ],
      summary:
        '看见「第三题第 2 问的 Segmentation fault + IA-32+Linux 异常处理机制」→ 按「硬件检测与响应 → 内核处理 → 结果」三段写，把检测（页表项不存在 / 权限不符）、响应（压栈、查 IDT、切内核态）与处理（查找合法地址区、无法修复则发 SIGSEGV）分开。最容易错在把硬件完成的事与软件完成的事混在一起，以及漏掉可修复缺页与不可修复缺页的区分。',
      pitfalls: [
        '把异常说成中断，或漏掉「同步故障」这一性质。',
        '漏掉出错码与 IDT 门描述符这两个关键环节。',
        '不分硬件响应与内核处理，把两者写成一段。',
        '忘记说明合法缺页会被修复并重新执行指令。',
      ],
      unitLinks: ['u-8-2-1', 'u-8-2-2', 'u-8-2-4', 'u-7-2-3', 'u-7-4'],
      source: { tag: 'exam', note: '题面逐字转写自本卷第 6 页页图；原卷为空白卷，无参考答案' },
    },

    /* ------------------------------------------------------------------ */
    /* 第 6 大题                                                          */
    /* ------------------------------------------------------------------ */
    {
      questionId: 'pp-2023a-Q6',
      originalNumber: '六',
      kind: 'choice',
      score: 20,
      pdfPage: 6,
      stem: '六、选择题（每小题 2 分，共 20 分）',
      subQuestions: [
        {
          subId: 'pp-2023a-Q6-1',
          originalNumber: '1',
          score: 2,
          prompt:
            '考虑以下 C 语言代码：`unsigned char uc = -8;` `short s = uc;` 执行上述程序段后，s 的值是（　）。选项：A. -8；B. 8；C. 248；D. 65528。',
          analysis: [
            {
              title: '先算 uc 的值',
              method: 'unsigned char 的取值范围是 0 ~ 255，赋值 −8 时按模 256 转换。',
              substitution: '−8 + 256 = 248 = 0xF8',
              result: 'uc = 248',
              basis: '教材 2.2.2 C 语言中的整数及其相互转换',
            },
            {
              title: '再算 s 的值',
              method: 'uc 是无符号类型，转换成 short 时按其数值 248 转换（零扩展，不是符号扩展）。',
              result: 's = 248',
              basis: '教材 2.2.1 无符号整数和带符号整数',
            },
          ],
          answer: {
            value: 'C（s = 248）。',
            status: '独立推导',
            origin: '原卷为空白卷，无随卷参考答案；本答案按题面代码与教材 2.2.1 / 2.2.2 的整数转换规则独立推导。',
          },
          commonErrors: [
            '把 unsigned char 当成有符号，答 −8。',
            '把 uc 截断成 16 位补码 0xFFF8 = 65528，答 D：uc 只有 8 位，值是 248。',
            '把 248 当成溢出：short 完全能表示 248。',
          ],
          points: [
            { unitId: 'u-2-2-2', role: 'primary' },
            { unitId: 'u-2-2-1', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2023a-Q6-2',
          originalNumber: '2',
          score: 2,
          prompt:
            '假设 R[eax]=0000 2023H，R[ebx]=2023 0012H，执行指令“mulw %bx”后，寄存器内容变化为（　）。选项：A. R[eax]=0000 4276H，R[dx]=0000H；B. R[eax]=0002 4276H，R[dx]=0012H；C. R[eax]=0002 4276H，R[dx]=0000H；D. R[eax]=0000 4276H，R[dx]=0002H。',
          analysis: [
            {
              title: 'mulw 的功能',
              method: 'mulw 是 16 位无符号乘法：隐含操作数 AX 与显式操作数 BX 相乘，32 位乘积的高 16 位放 DX、低 16 位放 AX。',
              basis: '教材 3.3.2 定点算术运算指令',
            },
            {
              title: '取操作数',
              method: 'AX = R[eax] 的低 16 位 = 0x2023；BX = R[ebx] 的低 16 位 = 0x0012（EBX 的高 16 位 0x2023 不参与运算）。',
              result: 'AX = 0x2023，BX = 0x0012',
            },
            {
              title: '算乘积',
              method: '0x2023 × 0x0012 = 8227 × 18 = 148086 = 0x00024276。',
              substitution: 'DX = 0x0002，AX = 0x4276',
              result: 'DX : AX = 0x0002 : 0x4276',
            },
            {
              title: '注意 EAX 的高 16 位',
              method: 'mulw 只改写 AX 和 DX，EAX 的高 16 位保持原值 0x0000。',
              result: 'R[eax] = 0x0000 4276，R[dx] = 0x0002',
            },
          ],
          answer: {
            value: 'D（R[eax] = 0000 4276H，R[dx] = 0002H）。',
            status: '独立推导',
            origin: '原卷为空白卷，无随卷参考答案；本答案按题面寄存器初值与教材 3.3.2 的 mulw 语义独立推导。',
          },
          verification: '0x2023 × 0x0012 = 0x24276，高 16 位 0x0002 放 DX、低 16 位 0x4276 放 AX；EAX 高 16 位未变，仍是 0x0000。',
          commonErrors: [
            '把 EBX 的高 16 位 0x2023 也当成操作数，或把 0x2023 当成 BX 的值。',
            '以为 mulw 会把乘积写满 EAX 的 32 位：16 位乘法只写 AX 和 DX。',
            '把 DX 的值 0x0002 写进 EAX 的高 16 位，答成 B 或 C。',
          ],
          points: [
            { unitId: 'u-3-3-2', role: 'primary' },
            { unitId: 'u-2-2-1', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2023a-Q6-3',
          originalNumber: '3',
          score: 2,
          prompt:
            '某 C 程序中定义了一个结构类型“struct T { char c; int n; short s; float f; }”，则 C 表达式“sizeof(struct T)”的值是（　）。选项：A. 11；B. 12；C. 16；D. 20。',
          analysis: [
            {
              title: '按对齐要求排布各成员',
              method: 'char 对齐 1、int 对齐 4、short 对齐 2、float 对齐 4，每个成员的起始地址必须是其自身对齐要求的整数倍。',
              result: 'c 在 0；n 需 4 字节对齐 → 4 ~ 7；s 在 8 ~ 9；f 需 4 字节对齐 → 12 ~ 15',
              basis: '教材 4.3.4 数据的对齐',
            },
            {
              title: '结构体总长要对齐',
              method: '结构体大小必须是最大对齐要求（4）的整数倍。',
              substitution: '最后一个成员结束于 15，占用 0 ~ 15 共 16 字节，16 是 4 的倍数',
              result: 'sizeof(struct T) = 16',
              basis: '教材 4.3.2 结构体数据的分配和访问',
            },
          ],
          answer: {
            value: 'C（16）。',
            status: '独立推导',
            origin: '原卷为空白卷，无随卷参考答案；本答案按题面结构体定义与教材 4.3.4 的对齐规则独立推导。',
          },
          verification: '成员大小之和 1 + 4 + 2 + 4 = 11，填充 c 后的 3 字节与 f 前的 2 字节共 5 字节，11 + 5 = 16。',
          commonErrors: [
            '把成员大小直接相加得 11，忘记对齐填充。',
            '只补 c 后的 3 字节得 14，忘记 f 前还要补 2 字节、且总长要按 4 对齐。',
            '把 float 当成 8 字节（那是 double）。',
          ],
          points: [
            { unitId: 'u-4-3-4', role: 'primary' },
            { unitId: 'u-4-3-2', role: 'primary' },
            { unitId: 'u-2-5-1', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2023a-Q6-4',
          originalNumber: '4',
          score: 2,
          prompt:
            '某 C 函数中包含语句“static int *p = &n;”，其中 n 是一全局变量，则以下叙述中错误的是（　）。选项：A. 上列语句使用 n 的地址对 p 进行初始化发生于函数首次执行时；B. 变量 p 的存储空间位于程序的可读写数据段中；C. .rel.data 节中包含 p 的重定位信息；D. 编译该函数生成的可重定位目标文件的符号表中包含 p 的信息。',
          analysis: [
            {
              title: 'static 局部变量的初始化时机',
              method:
                'static 局部变量在程序装入时就已分配存储空间并完成初始化（初值写在 .data 节中），生存期贯穿整个程序，而不是函数首次执行时。',
              result: 'A 错误',
              basis: '教材 4.1.2 变量的作用域和生存期',
            },
            {
              title: 'p 存在哪个段',
              method: 'p 有非零初值（&n），存放在可读写的 .data 段。',
              result: 'B 正确',
              basis: '教材 5.2.2 可重定位文件格式',
            },
            {
              title: '是否需要重定位',
              method: 'p 的初值是 n 的地址，链接前 n 的地址未定，编译器在 .data 中留占位，并在 .rel.data 中记录重定位项（符号 n，R_386_32）。',
              result: 'C 正确',
              basis: '教材 5.4.1 重定位信息',
            },
            {
              title: '符号表里有没有 p',
              method: 'static 局部变量是模块内可见的局部符号，会出现在 .symtab 中。',
              result: 'D 正确',
              basis: '教材 5.3.1 符号和符号表',
            },
          ],
          answer: {
            value: 'A（错误的是「初始化发生于函数首次执行时」：static 局部变量在程序装入时由 .data 中的初值完成初始化，不是在函数首次执行时）。',
            status: '独立推导',
            origin: '原卷为空白卷，无随卷参考答案；本答案按题面语句与教材 4.1.2 / 5.4.1 / 5.3.1 独立推导。',
          },
          commonErrors: [
            '把 static 局部变量当成普通自动变量，以为每次进入函数都会重新初始化。',
            '以为 static 变量在 .bss：p 有初值 &n，存放在 .data。',
            '以为 .rel.data 里没有 p 的重定位项：指针初值是地址，必须重定位。',
          ],
          points: [
            { unitId: 'u-4-1-2', role: 'primary' },
            { unitId: 'u-5-4-1', role: 'primary' },
            { unitId: 'u-5-2-2', role: 'secondary' },
            { unitId: 'u-5-3-1', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2023a-Q6-5',
          originalNumber: '5',
          score: 2,
          prompt: '对于容量为 16M×4 位的 DRAM 芯片，其地址引脚数和数据引脚数各是（　）。选项：A. 16 和 4；B. 16 和 1；C. 12 和 4；D. 64 和 1。',
          analysis: [
            {
              title: '先看数据引脚',
              method: '芯片组织为 16M × 4 位，一次读出 4 位，数据引脚数就是 4。',
              result: '数据引脚 4 根',
              basis: '教材 6.2.2 DRAM 芯片',
            },
            {
              title: '再看地址引脚',
              method: 'DRAM 采用行列地址复用：存储单元数 16M = 2^24，需要 24 位地址，行地址与列地址各 12 位，分时复用同一组引脚。',
              substitution: '24 / 2 = 12',
              result: '地址引脚 12 根',
              basis: '教材 6.2.2 DRAM 芯片',
            },
          ],
          answer: {
            value: 'C（12 和 4）。',
            status: '独立推导',
            origin: '原卷为空白卷，无随卷参考答案；本答案按题面芯片组织与教材 6.2.2 的行列地址复用独立推导。',
          },
          commonErrors: [
            '按 24 位地址直接答 24 根地址引脚，忘记 DRAM 的行列地址复用。',
            '把 16M×4 位理解成 16M 个 4 字节单元。',
            '把数据引脚答成 1 根：一次读出的位数就是数据引脚数。',
          ],
          points: [
            { unitId: 'u-6-2-2', role: 'primary' },
            { unitId: 'u-6-2-1', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2023a-Q6-6',
          originalNumber: '6',
          score: 2,
          prompt:
            '假设一个采用 8 路组相联映射方式的 TLB 具有 128 个页表项，用以查询 TLB 的虚页号表示为 20 位，则虚页号中有（　）位是 TLB 标记。选项：A. 10；B. 12；C. 14；D. 16。',
          analysis: [
            {
              title: '算 TLB 的组数',
              method: 'TLB 共 128 项，8 路组相联 → 组数 = 128 / 8 = 16。',
              result: '16 组',
              basis: '教材 7.2.4 快表',
            },
            {
              title: '算组索引位数',
              method: '组索引位数 = log2(16) = 4。',
              result: '组索引 4 位',
            },
            {
              title: '算标记位数',
              method: '虚页号 20 位 = 标记 + 组索引（TLB 项内没有块内偏移）。',
              substitution: '20 − 4 = 16',
              result: 'TLB 标记 16 位',
              basis: '教材 7.2.4 快表、6.4.2 cache 的映射方式',
            },
          ],
          answer: {
            value: 'D（16 位）。',
            status: '独立推导',
            origin: '原卷为空白卷，无随卷参考答案；本答案按题面 TLB 参数与教材 7.2.4 独立推导。',
          },
          verification: '128 项 / 8 路 = 16 组 → 组索引 4 位；20 − 4 = 16 位标记。',
          commonErrors: [
            '把 128 当成组数，得到 7 位组索引、13 位标记。',
            '把页内偏移也算进虚页号：虚页号不含页内偏移。',
            '把相联度 8 当成组数。',
          ],
          points: [
            { unitId: 'u-7-2-4', role: 'primary' },
            { unitId: 'u-6-4-2', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2023a-Q6-7',
          originalNumber: '7',
          score: 2,
          prompt:
            '以下操作中，由硬件完成而不是通过执行指令完成的是（　）。选项：A. 从 I/O 接口取数；B. 保护断点；C. 保护现场；D. 设置中断屏蔽字。',
          analysis: [
            {
              title: '区分中断响应与中断处理',
              method:
                '中断响应阶段由硬件自动完成：关中断、保存断点（PC / PSW）、识别中断源并转入服务程序；中断处理阶段由软件完成。',
              basis: '教材 8.2.4 异常和中断的响应',
            },
            {
              title: '逐项判断',
              method:
                '从 I/O 接口取数要执行 I/O 指令；保护现场要由中断服务程序把通用寄存器压栈；设置中断屏蔽字要写中断屏蔽寄存器——这三项都靠执行指令完成。',
              result: '只有「保护断点」是硬件自动完成的',
              basis: '教材 9.4.5 中断系统、8.2.3 中断的分类',
            },
          ],
          answer: {
            value: 'B（保护断点）。',
            status: '独立推导',
            origin: '原卷为空白卷，无随卷参考答案；本答案按教材 8.2.4 的中断响应流程独立推导。',
          },
          commonErrors: [
            '把「保护现场」也当成硬件完成：现场（通用寄存器）由中断服务程序保存。',
            '把「设置中断屏蔽字」当成硬件自动完成：它要写寄存器，属于软件操作。',
            '把「从 I/O 接口取数」当成硬件完成：它需要执行 I/O 指令。',
          ],
          points: [
            { unitId: 'u-8-2-4', role: 'primary' },
            { unitId: 'u-9-4-5', role: 'secondary' },
            { unitId: 'u-8-2-3', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2023a-Q6-8',
          originalNumber: '8',
          score: 2,
          prompt:
            '以下给出的选项中，不会引起从用户态陷入内核态的是（　）。选项：A. 发生 cache 缺失；B. 发生缺页；C. DMA 传送完成；D. 按“Ctrl+C”键。（卷面标注：「不会」二字在原卷带着重号。）',
          analysis: [
            {
              title: '哪些事件需要操作系统介入',
              method:
                '缺页异常要由内核调页；DMA 传送完成会向 CPU 发出中断；按 Ctrl+C 会产生键盘中断、操作系统要处理并向进程发信号——这三者都要进入内核态。',
              basis: '教材 8.2.1 异常和中断的基本概念',
            },
            {
              title: 'cache 缺失由硬件处理',
              method: 'cache 缺失时由 cache 控制器从下一级存储器调入数据块，整个过程不产生异常、不需要操作系统介入。',
              result: 'A 不会陷入内核态',
              basis: '教材 6.4.1 cache 的基本工作原理',
            },
          ],
          answer: {
            value: 'A（发生 cache 缺失）。',
            status: '独立推导',
            origin: '原卷为空白卷，无随卷参考答案；本答案按教材 6.4.1 与 8.2.1 独立推导。',
          },
          commonErrors: [
            '把 cache 缺失当成异常：cache 缺失由硬件透明处理，不进入内核。',
            '以为缺页也是硬件直接处理：缺页要由内核的缺页处理程序调页。',
            '把 DMA 传送完成当成不需要 CPU 参与：它会触发中断。',
          ],
          points: [
            { unitId: 'u-6-4-1', role: 'primary' },
            { unitId: 'u-8-2-1', role: 'primary' },
            { unitId: 'u-7-2-3', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2023a-Q6-9',
          originalNumber: '9',
          score: 2,
          prompt:
            'IA32+Linux 系统中，用户程序调用 gets 库函数从标准输入设备读入一个字符串的过程中，以下不同层软件的执行顺序是（　）。卷面所印条目：I．用户程序；II．gets 标准库函数；III．系统调用服务例程(sys_read)；IV．系统调用处理程序(system_call)；V．设备驱动程序；VI．read()系统调用封装函数。选项：A. I→II→III→IV→VI→V；B. I→II→VI→V→IV→III；C. I→II→VI→IV→III→V；D. I→II→IV→III→V→VI。',
          analysis: [
            {
              title: '从用户代码往下走',
              method: '用户程序调用 gets，gets 是 C 标准库函数，它内部调用 read() 系统调用封装函数。',
              result: 'I → II → VI',
              basis: '教材 9.2.4 C 标准 I/O 库函数、9.2.3 系统级 I/O 函数',
            },
            {
              title: '进入内核',
              method: 'read() 封装函数执行系统调用指令陷入内核，由系统调用处理程序 system_call 根据系统调用号分发到对应的服务例程 sys_read。',
              result: 'VI → IV → III',
              basis: '教材 9.2.3 系统级 I/O 函数',
            },
            {
              title: '驱动设备',
              method: 'sys_read 通过设备驱动程序从标准输入设备读数据。',
              result: 'III → V，整体顺序 I→II→VI→IV→III→V',
              basis: '教材 9.3.2 设备驱动程序',
            },
          ],
          answer: {
            value: 'C（I→II→VI→IV→III→V）。',
            status: '独立推导',
            origin: '原卷为空白卷，无随卷参考答案；本答案按教材 9.2.3 / 9.2.4 / 9.3.2 的 I/O 层次独立推导。',
          },
          commonErrors: [
            '把系统调用服务例程（sys_read）排在系统调用处理程序（system_call）之前：先由 system_call 分发，再进入 sys_read。',
            '把设备驱动程序排在 system_call 之前。',
            '漏掉 read() 系统调用封装函数这一层。',
          ],
          points: [
            { unitId: 'u-9-2-3', role: 'primary' },
            { unitId: 'u-9-2-4', role: 'primary' },
            { unitId: 'u-9-3-2', role: 'secondary' },
          ],
        },
        {
          subId: 'pp-2023a-Q6-10',
          originalNumber: '10',
          score: 2,
          prompt:
            '假设计算机系统中软盘以中断方式与 CPU 进行数据交换，主频为 100MHz，传输单位为 32 位，软盘的数据传输率为 128kB/s。若每次数据传输的开销（包括中断响应和中断处理）为 100 个时钟周期，则软盘工作时 CPU 用于软盘数据传输的时间占整个 CPU 时间的百分比是（　）。选项：A. 1%；B. 3.2%；C. 6.4%；D. 10%。',
          analysis: [
            {
              title: '算每秒的传输次数',
              method: '传输单位 32 位 = 4 字节，数据传输率 128kB/s。',
              substitution: '128 × 1024 / 4 = 32768 次/秒（按 1kB = 1000 字节算则是 32000 次/秒）',
              result: '约 3.2 万次/秒',
              basis: '教材 9.4.5 中断系统',
            },
            {
              title: '算每秒花掉的时钟周期',
              method: '每次传输的开销是 100 个时钟周期。',
              substitution: '32768 × 100 = 3276800 周期/秒',
              result: '约 3.28 × 10^6 周期/秒',
            },
            {
              title: '算占 CPU 时间的百分比',
              method: '主频 100MHz = 10^8 周期/秒。',
              substitution: '3276800 / 10^8 = 3.2768% ≈ 3.2%',
              result: '约 3.2%',
              basis: '教材 9.1 I/O 子系统概述',
            },
          ],
          answer: {
            value: 'B（约 3.2%）。',
            status: '独立推导',
            origin: '原卷为空白卷，无随卷参考答案；本答案按题面给出的主频、传输率与每次开销独立推导。',
          },
          verification: '按 1kB = 1000 字节：128000 / 4 = 32000 次/秒，32000 × 100 = 3.2 × 10^6 周期/秒，占 10^8 的 3.2%；两种换算都落在选项 B。',
          commonErrors: [
            '把 32 位当成 32 字节。',
            '忘记每次传输都要付 100 个周期的开销，只用数据率去除主频。',
            '把 100MHz 当成 10^6 周期/秒。',
          ],
          points: [
            { unitId: 'u-9-4-5', role: 'primary' },
            { unitId: 'u-9-1', role: 'secondary' },
          ],
        },
      ],
      summary:
        '十道选择题依次落在整数类型转换、乘除指令、结构体对齐、static 变量与重定位、DRAM 引脚、TLB 标记、中断响应中由硬件完成的动作、哪些事件会陷入内核、I/O 各层执行顺序、中断方式传输的 CPU 开销。共同做法是先把题面给的位宽 / 容量 / 频率换算清楚，再判断这件事由哪一层、哪个部件负责。最容易错在位宽与容量换算（32 位 = 4 字节、16M = 2^24、128 项 / 8 路 = 16 组）以及把硬件自动完成的动作与软件完成的动作弄反。',
      pitfalls: [
        '把 unsigned char 当成有符号。',
        '把 mulw 的乘积写满 EAX 的 32 位。',
        '结构体成员大小直接相加，忘记对齐填充。',
        '把 static 局部变量的初始化时机说成函数首次执行时。',
        'DRAM 忘记行列地址复用。',
        'TLB 忘记先除以相联度算组数。',
        '把 cache 缺失当成会陷入内核的异常。',
      ],
      unitLinks: [
        'u-2-2-1',
        'u-2-2-2',
        'u-3-3-2',
        'u-4-1-2',
        'u-4-3-2',
        'u-4-3-4',
        'u-5-2-2',
        'u-5-3-1',
        'u-5-4-1',
        'u-6-2-2',
        'u-6-4-1',
        'u-7-2-4',
        'u-8-2-1',
        'u-8-2-4',
        'u-9-2-3',
        'u-9-4-5',
      ],
      source: { tag: 'exam', note: '题面逐字转写自本卷第 6–7 页页图；原卷为空白卷，无参考答案' },
    },
  ],
  gaps: [
    'pp-2023a-Q1-3（PDF 第 2 页顶部，原卷无编号段）：卷面未印题号与分值，其归属（是第 1 大题第 2 问的续写，还是一道漏印编号的独立小问）无法从卷面判定，分值记为未核实。',
  ],
  source: {
    tag: 'exam',
    note: '题面逐字转写自本卷 7 页页图（本地渲染后看图转写）；原卷为空白卷，无任何作答与参考答案，全部答案为独立推导。',
  },
};

export default paper;
