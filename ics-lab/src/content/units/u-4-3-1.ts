import type { UnitContent } from '../types';

/**
 * 4.3.1 数组的分配和访问（教材 PDF p855–p860）。
 * 第一个 block 是考点速览；图 4.19、图 4.20 按教材图面重绘为 SVG（不含外层 <svg>）。
 */

const addFrameSvg = `
<defs>
  <marker id="arw431a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
    <path d="M0 0 L10 5 L0 10 z" fill="#475569"></path>
  </marker>
</defs>
<text x="12" y="14" font-size="11" fill="#334155">地址自上而下递减；左侧标注是每一格的低地址</text>
<g font-size="12" fill="#0f172a">
  <rect x="150" y="24" width="210" height="28" fill="#fee2e2" stroke="#94a3b8"></rect>
  <text x="255" y="43" text-anchor="middle">EBP 在 P 中的旧值</text>
  <rect x="150" y="52" width="210" height="28" fill="#dcfce7" stroke="#94a3b8"></rect>
  <text x="255" y="71" text-anchor="middle">buf[1] = 20</text>
  <rect x="150" y="80" width="210" height="28" fill="#dcfce7" stroke="#94a3b8"></rect>
  <text x="255" y="99" text-anchor="middle">buf[0] = 10</text>
  <rect x="150" y="108" width="210" height="28" fill="#f1f5f9" stroke="#94a3b8"></rect>
  <text x="255" y="127" text-anchor="middle">⋮</text>
</g>
<text x="142" y="77" font-size="11" fill="#334155" text-anchor="end">R[ebp]−4</text>
<text x="142" y="105" font-size="11" fill="#334155" text-anchor="end">R[ebp]−8</text>
<line x1="58" y1="52" x2="144" y2="52" stroke="#475569" stroke-width="1.5" marker-end="url(#arw431a)"></line>
<text x="52" y="56" font-size="12" fill="#0f172a" text-anchor="end">EBP</text>
<path d="M366 26 h8 v108 h-8" fill="none" stroke="#0ea5e9" stroke-width="1.5"></path>
<text x="382" y="84" font-size="11" fill="#0f172a">add 的栈帧</text>
<text x="12" y="156" font-size="10" fill="#334155">buf 是 add() 的非静态局部数组，在栈中占 8B；i 在 ECX、sum 在 EAX，未使用 EBX / ESI / EDI。</text>
`;

const ptrArraySvg = `
<defs>
  <marker id="arw431b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
    <path d="M0 0 L10 5 L0 10 z" fill="#475569"></path>
  </marker>
</defs>
<text x="12" y="12" font-size="11" fill="#334155">地址自上而下递减；每组 4 字节按小端存放，低地址在下方</text>
<g font-size="12" fill="#0f172a">
  <rect x="200" y="16" width="140" height="20" fill="#f1f5f9" stroke="#94a3b8"></rect>
  <text x="270" y="31" text-anchor="middle">⋮</text>
  <rect x="200" y="36" width="140" height="20" fill="#fef3c7" stroke="#94a3b8"></rect>
  <text x="270" y="51" text-anchor="middle">08H</text>
  <rect x="200" y="56" width="140" height="20" fill="#fef3c7" stroke="#94a3b8"></rect>
  <text x="270" y="71" text-anchor="middle">04H</text>
  <rect x="200" y="76" width="140" height="20" fill="#fef3c7" stroke="#94a3b8"></rect>
  <text x="270" y="91" text-anchor="middle">8AH</text>
  <rect x="200" y="96" width="140" height="20" fill="#fef3c7" stroke="#94a3b8"></rect>
  <text x="270" y="111" text-anchor="middle">00H</text>
  <rect x="200" y="116" width="140" height="20" fill="#f1f5f9" stroke="#94a3b8"></rect>
  <text x="270" y="131" text-anchor="middle">⋮</text>
  <rect x="200" y="136" width="140" height="20" fill="#dbeafe" stroke="#94a3b8"></rect>
  <text x="270" y="151" text-anchor="middle">12H</text>
  <rect x="200" y="156" width="140" height="20" fill="#dbeafe" stroke="#94a3b8"></rect>
  <text x="270" y="171" text-anchor="middle">56H</text>
  <rect x="200" y="176" width="140" height="20" fill="#dbeafe" stroke="#94a3b8"></rect>
  <text x="270" y="191" text-anchor="middle">FFH</text>
  <rect x="200" y="196" width="140" height="20" fill="#dbeafe" stroke="#94a3b8"></rect>
  <text x="270" y="211" text-anchor="middle">00H</text>
  <rect x="200" y="216" width="140" height="20" fill="#f1f5f9" stroke="#94a3b8"></rect>
  <text x="270" y="231" text-anchor="middle">⋮</text>
  <rect x="200" y="236" width="140" height="20" fill="#dcfce7" stroke="#94a3b8"></rect>
  <text x="270" y="251" text-anchor="middle">01H</text>
  <rect x="200" y="256" width="140" height="20" fill="#dcfce7" stroke="#94a3b8"></rect>
  <text x="270" y="271" text-anchor="middle">23H</text>
  <rect x="200" y="276" width="140" height="20" fill="#dcfce7" stroke="#94a3b8"></rect>
  <text x="270" y="291" text-anchor="middle">45H</text>
  <rect x="200" y="296" width="140" height="20" fill="#dcfce7" stroke="#94a3b8"></rect>
  <text x="270" y="311" text-anchor="middle">67H</text>
  <rect x="200" y="316" width="140" height="20" fill="#dcfce7" stroke="#94a3b8"></rect>
  <text x="270" y="331" text-anchor="middle">ABH</text>
  <rect x="200" y="336" width="140" height="20" fill="#dcfce7" stroke="#94a3b8"></rect>
  <text x="270" y="351" text-anchor="middle">CDH</text>
  <rect x="200" y="356" width="140" height="20" fill="#dcfce7" stroke="#94a3b8"></rect>
  <text x="270" y="371" text-anchor="middle">EFH</text>
  <rect x="200" y="376" width="140" height="20" fill="#dcfce7" stroke="#94a3b8"></rect>
  <text x="270" y="391" text-anchor="middle">00H</text>
</g>
<text x="190" y="211" font-size="11" fill="#334155" text-anchor="end">0x08048A24</text>
<text x="190" y="311" font-size="11" fill="#334155" text-anchor="end">0x08048A04</text>
<text x="190" y="391" font-size="11" fill="#334155" text-anchor="end">0x08048A00</text>
<path d="M346 38 h8 v76 h-8" fill="none" stroke="#0ea5e9" stroke-width="1.5"></path>
<text x="362" y="80" font-size="12" fill="#0f172a">ptr = 0x8048A00</text>
<path d="M346 138 h8 v76 h-8" fill="none" stroke="#0ea5e9" stroke-width="1.5"></path>
<text x="362" y="180" font-size="12" fill="#0f172a">a[9] = *(ptr+9)</text>
<path d="M346 238 h8 v76 h-8" fill="none" stroke="#0ea5e9" stroke-width="1.5"></path>
<text x="362" y="280" font-size="12" fill="#0f172a">a[1] = *(ptr+1)</text>
<path d="M346 318 h8 v76 h-8" fill="none" stroke="#0ea5e9" stroke-width="1.5"></path>
<text x="362" y="360" font-size="12" fill="#0f172a">a[0] = *ptr</text>
<text x="12" y="414" font-size="10" fill="#334155">ptr + i 不是首地址加 i，而是首地址加 4×i：ptr+1 = 0x8048A00 + 4 = 0x8048A04，ptr+9 = 0x08048A24。</text>
`;

const content: UnitContent = {
  unitId: 'u-4-3-1',
  contentVersion: 1,
  opening:
    '数组 A 的首地址在 RDX、下标 i 在 RCX，要把 A[i] 取到 AX——汇编里为什么写成 `movw (%rdx,%rcx,2), %ax`？那个 2 是从哪来的，为什么不是 1？',
  source: { tag: 'textbook', page: 855, bookRef: '4.3.1 数组的分配和访问' },
  requires: ['u-3-2-3', 'u-4-1-5'],
  terms: [
    { zh: '数组', en: 'array' },
    { zh: '数组元素', en: 'array element' },
    { zh: '数组首地址', aliases: ['&A[0]', 'A'] },
    { zh: '静态存储型数组', en: 'static array' },
    { zh: '外部存储型数组', en: 'extern array' },
    { zh: '自动存储型数组', en: 'auto array', aliases: ['非静态局部数组'] },
    { zh: '静态数据存储区', aliases: ['静态数据区'] },
    { zh: '指针数组', en: 'array of pointers' },
    { zh: '二维数组', en: 'two-dimensional array' },
    { zh: '比例因子', en: 'scale factor', aliases: ['比例系数'] },
    { zh: '取有效地址指令', en: 'lea', aliases: ['leal'] },
    { zh: '可读写数据段', aliases: ['.data'] },
  ],
  blocks: [
    {
      kind: 'callout',
      tone: 'tip',
      title: '考点速览',
      items: [
        '判据先看存放位置：数组是数据的集合，不可能存放在一个寄存器中或作为指令中的立即数，一定分配在存储器中；元素在存储器中连续存放，用索引值访问。',
        '第 i 个元素的地址 = 数组首地址 + i × 元素字节数。比例因子是元素字节数，不是数组长度：`static short A[4]` 的公式是 &A[0]+2*i（教材 p855）。',
        '表 4.2（x86-64）：int S[10] 占 40B、元素地址 &S[0]+4*i；char *SA[10]、long D[10]、float *DA[10] 各占 80B、元素地址 &SA[0]+8*i 等。x86-64 中指针占 64 位。',
        '存储类型决定放在哪：只有 auto 型数组分配在栈中，static / extern 型数组都分配在静态数据区。',
        '静态数组首地址在编译、链接期就确定，机器级指令里直接写「数组名（, 下标, 比例）」，例如 `addl buf(,%ecx,4), %eax`；auto 型数组首地址由 ESP 或 EBP 定位。',
        'auto 型数组赋初值要逐个写栈单元，再用 `leal` 把首地址送进寄存器；之后访问元素就用「寄存器 + 比例变址」。',
        '数组与指针等价：a = &a[0]，&a[i] = ptr+i = a+i，a[i] = ptr[i] = *(ptr+i) = *(a+i)。但 ptr+i 的值是首地址加 i×元素字节数，不是加 i。',
        '易错：表 4.3 中序号 1、4、8 只是求地址，用 `leal` 实现、不访存；序号 2、3、6、7 才是引用数组元素，必须访存。序号 3 与 6 等价。',
        '易错：序号 5 的 `&A[i]-A` 是两个指针相减，结果是相差的元素个数（要除以元素字节数 4），类型是 int，不是字节数。',
        '易错：指针数组 `int *a[10]` 引用元素时比例因子是指针本身的长度（IA-32 为 4）；但指针每次增量加的是目标数据的长度（目标 short 则每次加 2）。',
      ],
      source: { tag: 'textbook', page: 855, bookRef: '4.3.1 数组的分配和访问' },
    },
    {
      kind: 'p',
      text: '4.3 节以 C 语言为例说明复杂类型数据处理的机器级代码。在 IA-32/x86-64 机器级代码中，基本类型对应的数据通常通过单条指令就可以访问和处理，这些数据在指令中或者以立即数的形式出现，或者以寄存器或存储器数据的形式出现。而对于构造类型数据，由于其包含多个基本类型数据，因此不能直接用单条指令访问和运算，通常需要特定的代码结构和寻址方式对其进行处理。',
      source: { tag: 'textbook', page: 855 },
    },
    {
      kind: 'heading',
      level: 3,
      text: '1. 数组元素在存储空间的存放和访问',
      anchor: 'u-4-3-1-element',
    },
    {
      kind: 'definition',
      id: 'def-array-element-address',
      label: '定义 4.3.1-1 数组的存放与元素地址公式',
      text: '数组可以将同一类型数据组合起来形成一个大的数据集合。因为数组是数据的集合，所以它不可能存放在一个寄存器中或作为指令中的立即数，而一定是分配在存储器中。数组中的每个元素在存储器中连续存放，可用一个索引值访问数组元素。一维数组定义的一般形式是「存储类型 数据类型 数组名[元素个数];」，其中存储类型可以缺省。例如定义一个具有 4 个元素的静态存储型 short 型数组 A，可写成 `static short A[4];`。这 4 个数组元素为 A[0]、A[1]、A[2] 和 A[3]，它们连续存放在静态数据存储区中，每个数组元素都为 short 型数据，故占 2B 的空间，数组 A 共占 8B 空间，首地址是元素 A[0] 的地址，因而通常用 &A[0] 表示，也可简单用 A 表示数组 A 的首地址，第 i（0≤i≤3）个元素的地址计算公式为 &A[0]+2*i。假定数组 A 的首地址存放在 RDX 中，i 存放在 RCX 中，现需要将 A[i] 取到 AX 中，则对应汇编指令为 `movw (%rdx,%rcx,2), %ax`。',
      counterexample:
        '公式里的 2 是元素字节数（short），不是数组长度 4。若把比例因子写成 4，i = 1 时算出的地址就落在 A[2] 上，读出来的不是 A[1]。',
      source: { tag: 'textbook', page: 855 },
    },
    {
      kind: 'formula',
      tex: '\\mathrm{EA}(A[i]) = SA + i \\times e',
      label: '数组元素地址（SA 为首地址，e 为元素字节数）',
      source: { tag: 'textbook', page: 855 },
    },
    {
      kind: 'table',
      caption: '表 4.2 数组定义及其内存存放情况示例（x86-64）',
      head: ['数组定义', '数组元素类型', '元素大小/B', '数组大小/B', '起始地址', '元素 i 的地址'],
      rows: [
        ['int S[10]', 'int', '4', '40', '&S[0]', '&S[0]+4*i'],
        ['char *SA[10]', 'char *', '8', '80', '&SA[0]', '&SA[0]+8*i'],
        ['long D[10]', 'long', '8', '80', '&D[0]', '&D[0]+8*i'],
        ['float *DA[10]', 'float *', '8', '80', '&DA[0]', '&DA[0]+8*i'],
      ],
      note: '表 4.2 给出的 4 个数组定义中，数组 SA 和 DA 中每个元素都是一个指针，x86-64 中指针占 64 位，SA 中每个元素指向一个 char 型数据，DA 中每个元素指向一个 float 型数据。',
      source: { tag: 'textbook', page: 855, bookRef: '表 4.2' },
    },
    {
      kind: 'heading',
      level: 3,
      text: '2. 数组的存储分配和初始化',
      anchor: 'u-4-3-1-storage',
    },
    {
      kind: 'definition',
      id: 'def-array-storage-class',
      label: '定义 4.3.1-2 数组的存储类型与存放位置',
      text: '数组可以定义为静态（static）存储型数组、外部（extern）存储型数组、自动（auto）存储型数组，其中，只有 auto 型数组分配在栈中，其他存储型数组都分配在静态数据区。数组的初始化就是在定义数组时给数组元素赋初值，例如声明 `static short A[4]={-3, 80, 90, 65};` 可以对数组 A 的 4 个元素初始化。由于在编译、链接时就可以确定在静态区中数组的首地址，因此在编译、链接阶段就可将数组首址和数组变量建立关联。',
      counterexample:
        '`int buf[2] = {10, 20};` 写在函数体里又没有 static，它是 auto 型数组，分配在栈中；有初值不等于在静态数据区。',
      source: { tag: 'textbook', page: 855 },
    },
    {
      kind: 'code',
      lang: 'c',
      caption: '教材 p856 的静态数组例子（IA-32）',
      lines: [
        'int buf[2] = {10, 20};',
        'int main(){',
        '    int i, sum=0;',
        '    for (i=0; i<2; i++)',
        '        sum+=buf[i];',
        '    return sum;',
        '}',
      ],
      note: 'buf 是一个在静态数据区分配的可被其他程序模块使用的全局数组型变量，编译、链接后，buf 在可执行目标文件的可读写数据段中分配相应的空间。',
      source: { tag: 'textbook', page: 856 },
    },
    {
      kind: 'code',
      lang: 'text',
      caption: 'buf 首地址为 0x8048908 时，该地址开始的 8B 空间中的存放情况',
      lines: ['1 08048908 <buf>:', '2 08048908: 0A 00 00 00 14 00 00 00'],
      note: '小端存放：buf[0] = 10 = 0x0000000A，buf[1] = 20 = 0x00000014。',
      source: { tag: 'textbook', page: 856 },
    },
    {
      kind: 'p',
      text: '编译器在处理语句 `sum+=buf[i];` 时，假定 i 分配在 ECX 中，sum 分配在 EAX 中，则该语句可转换为指令 `addl buf(,%ecx,4), %eax`，其中 buf 的值可重定位为 0x8048908。静态数组的首地址在指令里以符号形式出现，链接后被重定位成常数，所以不需要基址寄存器。',
      source: { tag: 'textbook', page: 856 },
    },
    {
      kind: 'code',
      lang: 'c',
      caption: '教材 p856 的 auto 型数组例子（IA-32）',
      lines: [
        'int add(){',
        '    int buf[2] = {10, 20};',
        '    int i, sum=0;',
        '    for (i=0; i<2; i++)',
        '        sum+=buf[i];',
        '    return sum;',
        '}',
      ],
      note: 'buf 是一个在栈区分配的非静态局部数组，在栈中分配了相应的 8B 空间。假定 add() 函数的调用函数为 P，并且在 add 过程中没有使用被调用者保存寄存器 EBX、ESI、EDI，局部变量 i 和 sum 分别分配在寄存器 ECX 和 EAX 中。',
      source: { tag: 'textbook', page: 856 },
    },
    {
      kind: 'figure',
      id: 'fig-4-19',
      caption: '图 4.19 add 对应的栈帧状态（按教材图面重绘；左侧偏移标注取自教材 p857 指令注释）',
      viewBox: '0 0 560 166',
      svg: addFrameSvg,
      alt: '一列自上而下地址递减的存储单元：最上面一格是「EBP 在 P 中的旧值」，左侧 EBP 箭头指向它与下一格的分界线；往下依次是「buf[1] = 20」「buf[0] = 10」，最下面一格是省略号。左侧在 buf[1] 一格的下边界标 R[ebp]−4，在 buf[0] 一格的下边界标 R[ebp]−8。右侧一个大括号覆盖这四格，标注「add 的栈帧」。',
      source: { tag: 'textbook', page: 856, bookRef: '图 4.19' },
    },
    {
      kind: 'p',
      text: '对于 auto 型数组，因为被分配在栈中，所以数组首地址通过 ESP 或 EBP 来定位，机器级代码中数组元素地址由首地址与数组元素的下标值计算得到。',
      source: { tag: 'textbook', page: 856 },
    },
    {
      kind: 'code',
      lang: 'asm',
      caption: '处理 auto 型数组赋初值语句 `int buf[2]={10, 20};` 时编译器生成的指令序列（教材 p857）',
      lines: [
        '1  movl  $10, -8(%ebp)     #buf[0] 的地址为 R[ebp]-8，将 10 赋给 buf[0]',
        '2  movl  $20, -4(%ebp)     #buf[1] 的地址为 R[ebp]-4，将 20 赋给 buf[1]',
        '3  leal  -8(%ebp), %edx    #buf[0] 的地址为 R[ebp]-8，将 buf 首址送 EDX',
      ],
      note: '执行完上述指令序列后，数组 buf 的首地址在 EDX 中，因此处理语句 `sum+=buf[i];` 时，编译器可以将该语句转换为汇编指令 `addl (%edx,%ecx,4), %eax`。',
      source: { tag: 'textbook', page: 857 },
    },
    {
      kind: 'heading',
      level: 3,
      text: '3. 数组与指针',
      anchor: 'u-4-3-1-pointer',
    },
    {
      kind: 'definition',
      id: 'def-array-pointer',
      label: '定义 4.3.1-3 数组与指针的等价关系',
      text: 'C 语言中指针与数组之间的关系十分密切，它们均用于处理存储器中连续存放的一组数据，因而在访问存储器时两者的地址计算方法是一致的，数组元素的引用可以用指针来实现。在指针变量的目标数据类型与数组元素的数据类型相同的前提下，指针变量可以指向数组或者数组中的任意元素。数组变量 a 的值就是其首地址，即 a=&a[0]，因而 a=ptr，从而有 &a[i]=ptr+i=a+i 和 a[i]=ptr[i]=*(ptr+i)=*(a+i)。',
      counterexample:
        '`ptr+i` 的值不是用首地址加 i 得到，而是等于首地址加 i×元素字节数。对图 4.20 的 int 数组，ptr+1 = 0x8048A00 + 4×1 = 0x8048A04，而不是 0x8048A01。',
      source: { tag: 'textbook', page: 857 },
    },
    {
      kind: 'formula',
      tex: 'ptr + i = SA + i \\times e',
      label: '指针加 i 等于首地址加 i 个元素的长度',
      source: { tag: 'textbook', page: 858 },
    },
    {
      kind: 'code',
      lang: 'c',
      caption: '教材 p857 给出的两个功能完全相同的程序段：都使指针 ptr 指向 a[0]',
      lines: [
        '/* 程序段 1 */',
        'int a[10];',
        'int *ptr=&a[0];',
        '/* 程序段 2 */',
        'int a[10], *ptr;',
        'ptr=&a[0];',
      ],
      source: { tag: 'textbook', page: 857 },
    },
    {
      kind: 'figure',
      id: 'fig-4-20',
      caption: '图 4.20 用指针和数组表示连续存放的一组数据（按教材图面重绘）',
      viewBox: '0 0 600 424',
      svg: ptrArraySvg,
      alt: '一列自上而下地址递减的存储单元。最上面一格是省略号；接着是 4 个字节 08H、04H、8AH、00H，右侧括号标注「ptr = 0x8048A00」；再往下是省略号；接着是 4 个字节 12H、56H、FFH、00H，右侧标注「a[9] = *(ptr+9)」，左侧在最低字节处标地址 0x08048A24；再往下是省略号；接着是 4 个字节 01H、23H、45H、67H，右侧标注「a[1] = *(ptr+1)」，左侧标地址 0x08048A04；最下面 4 个字节 ABH、CDH、EFH、00H，右侧标注「a[0] = *ptr」，左侧标地址 0x08048A00。',
      source: { tag: 'textbook', page: 858, bookRef: '图 4.20' },
    },
    {
      kind: 'p',
      text: '假定 0x8048A00 处开始的存储区有 10 个 int 型数据，部分内容如图 4.20 所示，以小端方式存放。图中 a[0]=0xABCDEF00、a[1]=0x01234567、a[9]=0x1256FF00。数组首地址 0x8048A00 存放在指针变量 ptr 中，从图中可以看出，ptr+i 的值并不是用 0x8048A00 加 i 得到，而是等于 0x8048A00+4*i。',
      source: { tag: 'textbook', page: 858 },
    },
    {
      kind: 'table',
      caption: '表 4.3 数组元素和指针变量的表达式计算示例（IA-32；数组 A 为 int 型，首地址 SA 在 ECX 中，下标 i 在 EDX 中，结果在 EAX 中）',
      head: ['序号', '表达式', '类型', '值的计算方式', '汇编代码'],
      rows: [
        ['1', 'A', 'int *', 'SA', 'leal (%ecx), %eax'],
        ['2', 'A[0]', 'int', 'M[SA]', 'movl (%ecx), %eax'],
        ['3', 'A[i]', 'int', 'M[SA+4*i]', 'movl (%ecx,%edx,4), %eax'],
        ['4', '&A[3]', 'int *', 'SA+12', 'leal 12(%ecx), %eax'],
        ['5', '&A[i]-A', 'int', '(SA+4*i-SA)/4=i', 'movl %edx, %eax'],
        ['6', '*(A+i)', 'int', 'M[SA+4*i]', 'movl (%ecx,%edx,4), %eax'],
        ['7', '*(&A[0]+i-1)', 'int', 'M[SA+4*i-4]', 'movl -4(%ecx,%edx,4), %eax'],
        ['8', 'A+i', 'int *', 'SA+4*i', 'leal (%ecx,%edx,4), %eax'],
      ],
      note: '因为数组元素的类型都为 int 型，所以比例因子都为 4。',
      source: { tag: 'textbook', page: 859, bookRef: '表 4.3' },
    },
    {
      kind: 'p',
      text: '表 4.3 中序号为 2、3、6 和 7 的表达式都是引用数组元素，其中 3 和 6 是等价的。对应的汇编指令都需要有访存操作，指令中源操作数的寻址方式分别是「基址」「基址加比例变址」「基址加比例变址」和「基址加比例变址加位移」的方式。序号为 1、4 和 8 的表达式都是有关数组元素地址的计算，都可以用取有效地址指令 leal 来实现。对于序号为 1 的表达式，也可以用指令 `movl %ecx, %eax` 实现。序号为 5 的表达式则是计算两个数组元素之间相差的元素个数，即是两个指针之间的运算，因此表达式的值的类型应该是 int，运算时应该是两个数组元素地址之差再除以 4，结果就是 i。',
      source: { tag: 'textbook', page: 859 },
    },
    {
      kind: 'heading',
      level: 3,
      text: '4. 指针数组和多维数组',
      anchor: 'u-4-3-1-pointer-array',
    },
    {
      kind: 'definition',
      id: 'def-pointer-array',
      label: '定义 4.3.1-4 指针数组',
      text: '由若干个指向同类目标的指针变量组成的数组称为指针数组。C 程序中的指针数组定义形式是「存储类型 数据类型 *指针数组名[元素个数];」，指针数组中每个元素都是指针，每个元素指向的目标数据类型都相同，就是上述定义中的数据类型，存储类型通常缺省。例如 `int *a[10];` 定义了一个指针数组 a，它有 10 个元素，每个元素都是一个指向 int 型数据的指针。一个指针数组可以实现一个二维数组。',
      counterexample:
        '`int *a[10]` 是「元素为指针的数组」，不是「指向数组的指针」。引用 a 的元素时比例因子是指针本身的长度（IA-32 为 4），而指针每次增量加的是目标数据的长度——目标为 short 时每次加 2。',
      source: { tag: 'textbook', page: 859 },
    },
    {
      kind: 'code',
      lang: 'c',
      caption: '教材 p859 计算两行四列整数矩阵每行数据之和的程序（行号与教材一致）',
      lines: [
        ' 1 #include <stdio.h>',
        ' 2 int main(){',
        ' 3     static short num[][4]={{2, 9, -1, 5}, {3, 8, 2, -6}};',
        ' 4     static short *pn[]={num[0], num[1]};',
        ' 5     static short s[2]={0, 0};',
        ' 6     int i, j;',
        ' 7     for (i=0; i<2; i++) {',
        ' 8         for (j=0; j<4; j++)',
        ' 9             s[i]+=*pn[i]++;',
        '10         printf ("sum of line %d:%d\\n", i, s[i]);',
        '11     }',
        '12     return 0;',
        '13 }',
      ],
      source: { tag: 'textbook', page: 859 },
    },
    {
      kind: 'code',
      lang: 'text',
      caption: 'IA-32 下 num 分配在 0x8049300、pn 分配在 0x8049310 时，该地址开始的一段存储区中的存放情况（教材 p860）',
      lines: [
        '1 08049300 <num>:',
        '2 08049300: 02 00 09 00 ff ff 05 00 03 00 08 00 02 00 fa ff',
        '3 08049310 <pn>:',
        '4 08049310: 00 93 04 08 08 93 04 08',
      ],
      note: 'num[0] = {2, 9, -1, 5}、num[1] = {3, 8, 2, -6}，每个 short 占 2B、按小端存放；pn[0] = 0x08049300、pn[1] = 0x08049308。',
      source: { tag: 'textbook', page: 860 },
    },
    {
      kind: 'p',
      text: '该例中，num 是一个在静态数据区分配的静态数组，因而在可执行目标文件的可读写数据段中分配了相应的空间。因此 num=num[0]=&num[0][0]=0x8049300，pn=&pn[0]=0x8049310，pn[0]=num[0]=0x8049300，pn[1]=num[1]=0x8049308。',
      source: { tag: 'textbook', page: 860 },
    },
    {
      kind: 'code',
      lang: 'asm',
      caption: '编译器处理第 9 行语句 `s[i]+=*pn[i]++;` 时生成的指令（i 在 ECX 中，s[i] 在 AX 中，教材 p860）',
      lines: [
        'movl  pn(,%ecx,4), %edx    # 先将 pn[i] 送到 EDX',
        'addw  (%edx), %ax          # s[i] += *pn[i]',
        'addl  $2, pn(,%ecx,4)      # pn[i]++：指针运算，每次加目标数据长度 2',
      ],
      note: '执行第一条加法指令 addw 时 pn[i] 已在 EDX 中，因为是 short 型数据，所以数据宽度为 16 位，助记符长度后缀为 w；因为 pn 为指针数组，所以在引用 pn 的元素时其比例因子为 4。第二条加法指令 addl 用来实现「pn[i]+1→pn[i]」，pn[i] 是指针，故操作数长度为 4B，后缀为 l；指针变量每次增量时应加目标数据的长度，目标数据类型为 short，所以每次加 2。',
      source: { tag: 'textbook', page: 860 },
    },
    {
      kind: 'p',
      text: '当 i = 1 时，pn[i] = *(pn+i) = M[pn+4*i] = M[0x8049310+4] = M[0x8049314] = 0x8049308。这里的 4 是引用指针数组 pn 的元素时的比例因子（指针本身 4B）；注意 num 的元素是 short 型（2B），访问 num 元素时比例因子是 2，不要和这里的 4 混起来。',
      source: { tag: 'textbook', page: 860 },
    },
    {
      kind: 'algorithm',
      id: 'algo-array-element-address',
      label: '算法 4.3.1-1 由数组首地址与下标求元素地址并取数',
      input:
        '数组首地址 SA（静态数组是链接后的常数，auto 型数组是 EBP/ESP 相对位移或 leal 得到的寄存器值）、元素字节数 e、下标 i、元素位宽 w，以及这条指令是「只求地址」「取数」还是「存数」。',
      output: '元素地址 EA；取数时给出从内存读出的 w 位值，存数时把源值写进内存。',
      preconditions: [
        'e 等于元素类型的字节数（char 1、short 2、int / float 4、x86-64 的 long 与指针 8）',
        '0 ≤ i < 元素个数（越界访问属于 4.4.1 的内容，本节不讨论）',
        'SA 已对齐到元素类型的对齐边界',
        'EA 与 EA + e − 1 都落在该数组的存储区内',
      ],
      invariant: 'EA = SA + i × e 只由首地址、下标与元素字节数决定，与数组内容无关；只有取数 / 存数步骤才改变访存计数。',
      pseudocode: [
        '1  EA ← SA + i × e',
        '2  if 只需地址（&A[i]、A+i、A）:',
        '3      dst ← EA                   // leal，不访存',
        '4      return',
        '5  if 取数（A[i]、*(A+i)）:',
        '6      value ← MEM[EA .. EA+e-1]  // 小端：低地址是低位',
        '7      dst ← value',
        '8  if 存数（A[i] = x）:',
        '9      MEM[EA .. EA+e-1] ← src    // 小端',
      ],
      correctness:
        '教材表 4.3 中 int 型数组的比例因子都是 4，正好等于元素字节数 e，所以「基址 + 比例变址」一次加法就得到元素地址；序号 1、4、8 的表达式只求地址，对应 leal，不访存，序号 2、3、6、7 才访存。',
      complexity: 'O(1)：一次地址加法，最多一次定宽访存。',
      storage: 'O(1)：不需要额外存储。',
      python: [
        'def elem_addr(base, i, elem_size):',
        '    return base + i * elem_size',
        '',
        'def load_le(mem, ea, width):',
        '    return int.from_bytes(mem[ea:ea + width], "little")',
      ],
      lab: 'lab-4-3-1-array',
      source: {
        tag: 'supplement',
        page: 859,
        note: '伪代码与 Python 为本站按教材 p855 的地址公式与表 4.3 整理，原书未给算法形式',
      },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-4-3-1-array',
        kind: 'layout-viewer',
        title: '数组的连续存放与成员对齐：SA 之前为什么多出 7 字节？',
        question:
          '先自己手算一遍每个数组成员占多少字节、落在哪个偏移，再展开成员逐个核对。重点看最后一个成员 SA 之前为什么会出现 7 字节填充。',
        tasks: [
          '展开到第 1 个成员：A 是 short[4]，占用多少字节？偏移是多少？和教材 p855 的「数组 A 共占 8B」一致吗？',
          '展开到第 2 个成员：S 是 int[10]，占用多少字节？偏移为什么是 8 而不是 9？',
          '展开到第 3 个成员：c 是 char，占 1 字节，结束于偏移 49。',
          '展开到第 4 个成员：SA 是 char *[10]，为什么偏移是 56？多出来的 7 字节是什么？',
          '把成员顺序改成 c → A → S → SA，看整体大小变不变、填充在哪里。',
          '点「采用最省空间的顺序」，记录最省时的大小与填充合计。',
          '切换数据模型到 i386，指针变成 4 字节，重新看 SA 的偏移与整体大小。',
          '点「按 packed 排」，观察填充是否消失、整体大小变成多少。',
        ],
        params: {
          kind: 'struct',
          model: 'amd64',
          members: [
            { name: 'A', type: 'short', array: 4 },
            { name: 'S', type: 'int', array: 10 },
            { name: 'c', type: 'char' },
            { name: 'SA', type: 'ptr', array: 10 },
          ],
        },
        notes: [
          '本实验用「含数组成员的结构体」承载 4.3.1 的数组：每个数组成员内部连续存放，占 元素个数 × 元素字节数 字节；成员之间仍按对齐规则插空。',
          '裸数组本身没有成员间对齐问题：静态数组的首地址由编译、链接确定，auto 型数组的首地址由 EBP / ESP 定位，元素之间永远连续。',
          '默认数据模型取 LP64（x86-64），与教材表 4.2 一致：指针与 long 都是 8 字节且按 8 字节对齐。切换到 i386 后指针与 long 变成 4 字节。',
          '本实验只算布局（偏移、大小、填充），不访存、不执行指令；数组越界属于 4.4.1 的内容，这里不涉及。',
          '「最省空间的顺序」在成员数不超过 7 时穷举全部排列，结果可靠；成员更多时改用按对齐降序的启发式，界面会标注。',
        ],
        source: {
          tag: 'supplement',
          page: 855,
          note: '成员取自教材 p855 的 static short A[4] 与表 4.2 的 int S[10]、char *SA[10]；放进同一个结构体是为了在同一画面里比较「元素字节数 × 个数」与成员对齐，教材 4.3.1 本身不讨论结构体',
        },
      },
    },
    {
      kind: 'example',
      id: 'ex-4-3-1-expr',
      label: '例 4.3.1-1 按表 4.3 与图 4.20 手算数组表达式',
      text: '已知 int 型数组 A 的首地址 SA 在 ECX 中、下标 i 在 EDX 中。按教材表 4.3 求表达式 `*(&A[0]+i-1)` 在 i = 1 时对应的汇编指令与所取的元素；再按图 4.20 求 `*(ptr+9)` 的值。',
      steps: [
        '先按表 4.3 第 7 行读出计算方式：M[SA+4*i-4]，汇编代码 `movl -4(%ecx,%edx,4), %eax`。',
        '代入 i = 1：EA = SA + 4×1 − 4 = SA，即 &A[0]；这条指令取的就是 A[0]。',
        '位移 −4 来自表达式里的「−1 个元素」，int 型一个元素 4 字节，所以是 −4 而不是 −1。',
        '再按图 4.20：ptr = 0x8048A00，ptr+9 = 0x8048A00 + 4×9 = 0x08048A24，指向 a[9]。',
        '从 0x08048A24 起按小端读 4 字节（低地址在下方）：00 FF 56 12 → 0x1256FF00，与图 4.20 标注的 a[9] = 0x1256FF00 一致。',
        '对照表 4.3 序号 8：表达式 A+i 只求地址，用 `leal (%ecx,%edx,4), %eax`，不访存；序号 3 与 6 等价，都是 M[SA+4*i]。',
      ],
      marks: [
        '比例因子 4 来自 int 的字节数，不是数组长度。',
        '`ptr+9` 是首地址加 36，不是加 9。',
        '图 4.20 中每组 4 字节自上而下是高位到低位，读值时要按「最下面那个字节是最低位」来拼。',
      ],
      source: { tag: 'supplement', page: 859, note: '本站自拟算例，算式与指令取自教材表 4.3 与图 4.20' },
    },
    {
      kind: 'examFocus',
      title: '真题回链：数组元素的地址、长度与访问方式',
      items: [
        '见到「基址 + 比例变址 + 位移」且基址是 EBP / ESP → 先认出这是 auto 型数组的元素地址；比例因子就是元素字节数（int 4、short 2、char 1）。',
        '见到「数组名(, 下标, 比例)」不带基址寄存器 → 数组首地址在编译、链接期已确定（静态 / 全局数组），首地址在指令里以可重定位的符号形式出现。',
        '见到「sizeof(数组) / 数组共占多少字节」→ 第一步写「元素个数 × sizeof(元素类型)」；元素是结构体时，先按 4.3.2 与 4.3.4 算出结构体大小再乘。',
        '见到「&A[i]」「A+i」「A」这类只求地址的表达式 → 第一步写 leal，不访存；见到「A[i]」「*(A+i)」才要访存。',
        '见到「两个指针相减」→ 结果是相差的元素个数而不是字节数：先算地址之差，再除以元素字节数。',
        '见到「指针数组」→ 引用数组元素的比例因子是指针本身的长度（IA-32 为 4），而指针每次增量加的是目标数据的长度。',
      ],
      intermediates: [
        '元素地址 EA = SA + i × e，e 由元素类型决定。',
        '教材例子里的静态数组首地址：buf = 0x8048908（p856）、num = 0x8049300、pn = 0x8049310（p860）。',
        '教材例子里的 auto 型数组首地址：buf[0] 在 R[ebp]−8、buf[1] 在 R[ebp]−4（p857）。',
        'sizeof(数组) = 元素个数 × e；指针数组还要先确定指针长度（IA-32 为 4B、x86-64 为 8B）。',
      ],
      pitfalls: [
        '把比例因子当成数组长度。',
        '把「数组共占多少字节」答成元素个数。',
        '把 ptr+i 算成首地址加 i。',
        '把只求地址的表达式（表 4.3 序号 1、4、8）写成访存指令。',
        '把 `&A[i]-A` 的结果当成字节数。',
      ],
      verify: [
        '把 i 代入 EA 公式，核对 EA 是否落在 [SA, SA + n×e) 内。',
        '用反汇编里的位移与比例因子反推元素类型：比例 4 对应 int，比例 2 对应 short，比例 8 对应 long 或 x86-64 指针。',
      ],
      refs: [
        'pp-2013ji-Q6-4',
        'pp-2014ji-Q5-1',
        'pp-2014ji-Q5-2',
        'pp-2014ji-Q5-3',
        'pp-2017ji-Q4-1',
        'pp-2017ji-Q9-2',
        'pp-2018ji-Q2-4',
        'pp-2018ji-Q2-5',
        'pp-2021-Q3-4',
        'pp-2023a-Q1-2',
        'pp-2023a-Q1-5',
      ],
      source: {
        tag: 'exam',
        note: 'refs 为试卷数据中实际关联到本单元的小问；考点归纳为本站按教材 4.3.1 整理',
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-4-3-1-x1',
        kind: 'choice',
        level: 1,
        prompt: '在 x86-64 下定义 `float *DA[10];`（教材表 4.2）。数组 DA 共占多少字节？元素 DA[i] 的地址怎么算？',
        options: [
          { label: 'A', text: '40 字节；&DA[0]+4*i' },
          { label: 'B', text: '80 字节；&DA[0]+8*i' },
          { label: 'C', text: '80 字节；&DA[0]+4*i' },
          { label: 'D', text: '160 字节；&DA[0]+8*i' },
        ],
        answer: 'B',
        hints: [
          'DA 的元素类型是 `float *`，不是 float。',
          'x86-64 中指针占 64 位。',
        ],
        solution: [
          'DA 是指针数组，每个元素是一个指向 float 型数据的指针。',
          'x86-64 中指针占 8 字节，所以元素大小为 8B，数组大小为 10 × 8 = 80B。',
          '元素 i 的地址为 &DA[0] + 8*i。选 B。',
        ],
        keyStep: '先看元素类型是不是指针，再定元素字节数',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-4-3-1-x2',
        kind: 'numeric',
        level: 2,
        prompt: '按教材图 4.20，ptr = 0x8048A00，数组 a 是 int 型。求表达式 `*(ptr+9)` 的值（十六进制）。',
        answer: '0x1256FF00',
        accepted: ['0x1256FF00', '0x1256ff00', '307691264'],
        unit: '32 位十六进制值',
        hints: [
          'ptr+9 不是首地址加 9，而是首地址加 9 个 int 的长度。',
          '图 4.20 中每组 4 字节自上而下是高位到低位，最下面那个字节是最低位。',
        ],
        solution: [
          'ptr+9 = 0x8048A00 + 4×9 = 0x8048A00 + 36 = 0x08048A24，指向 a[9]。',
          '从 0x08048A24 起按小端读 4 字节：00 FF 56 12，拼成 0x1256FF00。',
          '与图 4.20 标注的 a[9] = 0x1256FF00 一致。',
        ],
        keyStep: 'ptr+i 要乘元素字节数；小端读值时最低地址是最低位',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-4-3-1-x3',
        kind: 'choice',
        level: 2,
        prompt: '在本单元实验的默认模型（LP64 / x86-64）下，成员 A（short[4]）、S（int[10]）、c（char）依次排好后，成员 SA（char *[10]）的偏移是多少？',
        options: [
          { label: 'A', text: '偏移 49，前面没有填充' },
          { label: 'B', text: '偏移 56，前面有 7 字节填充' },
          { label: 'C', text: '偏移 64，前面有 15 字节填充' },
          { label: 'D', text: '偏移 48，与成员 c 重叠' },
        ],
        answer: 'B',
        hints: [
          'A 占 2×4 = 8 字节（偏移 0~7），S 占 4×10 = 40 字节（偏移 8~47），c 占 1 字节（偏移 48）。',
          'SA 的元素是指针，LP64 下 8 字节且按 8 字节对齐。',
        ],
        solution: [
          'c 结束于偏移 49，而 SA 要求按 8 字节对齐，49 不是 8 的倍数。',
          '向上取到 8 的倍数：56，中间 49~55 共 7 字节是对齐填充。',
          'SA 占 8×10 = 80 字节（偏移 56~135），整体大小 136 字节、整体对齐 8 字节。选 B。',
        ],
        keyStep: '数组成员的偏移也要满足元素类型的对齐要求',
        replay: { labId: 'lab-4-3-1-array', step: 3 },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-4-3-1-x4',
        kind: 'choice',
        level: 2,
        prompt: '教材表 4.3 中，数组 A 为 int 型、首地址 SA 在 ECX 中、下标 i 在 EDX 中。当 i = 3 时，表达式 `&A[i]-A` 的值与类型是？',
        options: [
          { label: 'A', text: '12，类型 int *' },
          { label: 'B', text: '3，类型 int' },
          { label: 'C', text: '12，类型 int' },
          { label: 'D', text: '3，类型 int *' },
        ],
        answer: 'B',
        hints: [
          '&A[i] = SA + 4×i，所以两个地址之差是 4×i 字节。',
          '两个指针相减得到的是「相差的元素个数」，不是字节数。',
        ],
        solution: [
          '&A[i] − A = (SA + 4×i) − SA = 4×i 字节。',
          '两个指针相减要除以元素字节数 4：(SA+4*i−SA)/4 = i，类型是 int。',
          'i = 3 时结果为 3。表 4.3 序号 5 给的汇编代码是 `movl %edx, %eax`，即直接把 i 送到 EAX。选 B。',
        ],
        keyStep: '指针相减的结果是元素个数，要除以元素字节数',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-4-3-1-x5',
        kind: 'choice',
        level: 3,
        prompt: '把本单元实验的数据模型从 LP64 切换到 i386 后（成员不变），成员 SA 的偏移与整体大小分别是多少？',
        options: [
          { label: 'A', text: '偏移 52，整体 92 字节' },
          { label: 'B', text: '偏移 56，整体 136 字节' },
          { label: 'C', text: '偏移 52，整体 96 字节' },
          { label: 'D', text: '偏移 49，整体 89 字节' },
        ],
        answer: 'A',
        hints: [
          'i386 下指针是 4 字节，按 4 字节对齐；SA 的对齐要求随之从 8 变成 4。',
          'c 仍然结束于偏移 49，向上取到 4 的倍数是多少？',
        ],
        solution: [
          'c 结束于偏移 49；i386 下 SA 要求 4 字节对齐，向上取到 52，中间 49~51 共 3 字节填充。',
          'SA 占 4×10 = 40 字节（偏移 52~91），已用 92 字节。',
          '整体自然对齐取所有成员对齐要求的最大值 4，92 是 4 的整数倍，无需尾部填充，整体大小 92 字节。选 A。',
        ],
        keyStep: '换数据模型先换指针长度与对齐要求，再重排偏移',
        replay: { labId: 'lab-4-3-1-array', step: 4, init: { model: 'i386' } },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'cards',
      cards: [
        {
          id: 'u-4-3-1-c1',
          front: '数组第 i 个元素的地址怎么算？',
          back: 'EA = SA + i × e，SA 是数组首地址（&A[0]，也可写成 A），e 是元素字节数。汇编里 e 就是比例因子：`static short A[4]` 对应 `movw (%rdx,%rcx,2), %ax`。',
          oneLine: '比例因子是元素字节数，不是数组长度。',
          tags: ['4.3.1', '数组'],
          source: { tag: 'textbook', page: 855 },
        },
        {
          id: 'u-4-3-1-c2',
          front: 'static / extern / auto 型数组分别分配在哪里？',
          back: '只有 auto 型数组分配在栈中（首地址由 ESP 或 EBP 定位）；static 与 extern 型数组都分配在静态数据区，首地址在编译、链接期就确定。',
          oneLine: 'auto 在栈，其余在静态数据区。',
          tags: ['4.3.1', '存储分配'],
          source: { tag: 'textbook', page: 855 },
        },
        {
          id: 'u-4-3-1-c3',
          front: '数组与指针的等价关系有哪些？',
          back: 'a = &a[0]；&a[i] = ptr+i = a+i；a[i] = ptr[i] = *(ptr+i) = *(a+i)。前提是指针的目标数据类型与数组元素类型相同。',
          oneLine: '地址算法一致，但 ptr+i 等于首地址加 i×元素字节数。',
          tags: ['4.3.1', '指针'],
          source: { tag: 'textbook', page: 857 },
        },
        {
          id: 'u-4-3-1-c4',
          front: '教材表 4.3 中哪些表达式只求地址、哪些要访存？',
          back: '序号 1（A）、4（&A[3]）、8（A+i）只求地址，用 leal 实现、不访存；序号 2、3、6、7 引用数组元素，必须访存，其中 3 与 6 等价。',
          oneLine: '求地址用 leal，取引用要访存。',
          tags: ['4.3.1', '寻址方式'],
          source: { tag: 'textbook', page: 859 },
        },
        {
          id: 'u-4-3-1-c5',
          front: '指针数组里有两个容易混的「长度」，分别用在哪？',
          back: '引用指针数组元素时，比例因子是指针本身的长度（IA-32 为 4）；指针变量每次增量加的是目标数据的长度（目标为 short 时每次加 2）。教材 p860 的 `addw (%edx), %ax` 与 `addl $2, pn(,%ecx,4)` 正是这两个长度。',
          oneLine: '下标比例 = 指针长度；指针增量 = 目标数据长度。',
          tags: ['4.3.1', '指针数组'],
          source: { tag: 'textbook', page: 860 },
        },
      ],
    },
  ],
};

export default content;
