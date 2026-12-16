import type { UnitContent } from '../types';

/**
 * 4.3.2 结构体数据的分配和访问（教材 PDF p860–p862）。
 * 第一个 block 是考点速览；图 4.21 按教材图面重绘为 SVG（不含外层 <svg>）。
 */

const structPassSvg = `
<defs>
  <marker id="arw432a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
    <path d="M0 0 L10 5 L0 10 z" fill="#475569"></path>
  </marker>
</defs>
<text x="12" y="14" font-size="11" fill="#334155">两列都是自上而下地址递减；下半段的地址标注是静态存储区中变量 x 的成员地址</text>
<text x="200" y="28" font-size="12" fill="#0f172a" text-anchor="middle">调用 stu_phone1() 时的栈帧状态</text>
<g font-size="12" fill="#0f172a">
  <rect x="110" y="36" width="180" height="24" fill="#f1f5f9" stroke="#94a3b8"></rect>
  <text x="200" y="53" text-anchor="middle">⋮</text>
  <rect x="110" y="60" width="180" height="24" fill="#dbeafe" stroke="#94a3b8"></rect>
  <text x="200" y="77" text-anchor="middle">0x8049200</text>
  <rect x="110" y="84" width="180" height="24" fill="#e0e7ff" stroke="#94a3b8"></rect>
  <text x="200" y="101" text-anchor="middle">返回地址</text>
  <rect x="110" y="108" width="180" height="24" fill="#fee2e2" stroke="#94a3b8"></rect>
  <text x="200" y="125" text-anchor="middle">EBP 的旧值</text>
  <rect x="110" y="132" width="180" height="24" fill="#f1f5f9" stroke="#94a3b8"></rect>
  <text x="200" y="149" text-anchor="middle">⋮</text>
  <rect x="110" y="156" width="180" height="24" fill="#dcfce7" stroke="#94a3b8"></rect>
  <text x="200" y="173" text-anchor="middle">"12345678"</text>
  <rect x="110" y="180" width="180" height="24" fill="#dcfce7" stroke="#94a3b8"></rect>
  <text x="200" y="197" text-anchor="middle">⋮</text>
  <rect x="110" y="204" width="180" height="24" fill="#dcfce7" stroke="#94a3b8"></rect>
  <text x="200" y="221" text-anchor="middle">210022</text>
  <rect x="110" y="228" width="180" height="24" fill="#dcfce7" stroke="#94a3b8"></rect>
  <text x="200" y="245" text-anchor="middle">"ZhangS"</text>
  <rect x="110" y="252" width="180" height="24" fill="#dcfce7" stroke="#94a3b8"></rect>
  <text x="200" y="269" text-anchor="middle">"00000000"</text>
  <rect x="110" y="276" width="180" height="24" fill="#f1f5f9" stroke="#94a3b8"></rect>
  <text x="200" y="293" text-anchor="middle">⋮</text>
</g>
<text x="102" y="174" font-size="11" fill="#334155" text-anchor="end">0x8049274</text>
<text x="102" y="198" font-size="11" fill="#334155" text-anchor="end">0x8049218</text>
<text x="102" y="222" font-size="11" fill="#334155" text-anchor="end">0x8049214</text>
<text x="102" y="246" font-size="11" fill="#334155" text-anchor="end">0x8049208</text>
<text x="102" y="270" font-size="11" fill="#334155" text-anchor="end">0x8049200</text>
<line x1="48" y1="132" x2="104" y2="132" stroke="#475569" stroke-width="1.5" marker-end="url(#arw432a)"></line>
<text x="42" y="136" font-size="12" fill="#0f172a" text-anchor="end">EBP</text>
<path d="M296 38 h8 v68 h-8" fill="none" stroke="#0ea5e9" stroke-width="1.5"></path>
<text x="312" y="76" font-size="11" fill="#0f172a">调用过程的栈帧</text>
<text x="312" y="124" font-size="11" fill="#0f172a">stu_phone1 栈帧底部</text>
<text x="200" y="320" font-size="12" fill="#0f172a" text-anchor="middle">a) 按地址传递结构体</text>
<text x="670" y="28" font-size="12" fill="#0f172a" text-anchor="middle">调用 stu_phone2() 时的栈帧状态</text>
<g font-size="12" fill="#0f172a">
  <rect x="580" y="36" width="180" height="24" fill="#f1f5f9" stroke="#94a3b8"></rect>
  <text x="670" y="53" text-anchor="middle">⋮</text>
  <rect x="580" y="60" width="180" height="24" fill="#dbeafe" stroke="#94a3b8"></rect>
  <text x="670" y="77" text-anchor="middle">"12345678"</text>
  <rect x="580" y="84" width="180" height="24" fill="#dbeafe" stroke="#94a3b8"></rect>
  <text x="670" y="101" text-anchor="middle">⋮</text>
  <rect x="580" y="108" width="180" height="24" fill="#dbeafe" stroke="#94a3b8"></rect>
  <text x="670" y="125" text-anchor="middle">210022</text>
  <rect x="580" y="132" width="180" height="24" fill="#dbeafe" stroke="#94a3b8"></rect>
  <text x="670" y="149" text-anchor="middle">"ZhangS"</text>
  <rect x="580" y="156" width="180" height="24" fill="#dbeafe" stroke="#94a3b8"></rect>
  <text x="670" y="173" text-anchor="middle">"00000000"</text>
  <rect x="580" y="180" width="180" height="24" fill="#e0e7ff" stroke="#94a3b8"></rect>
  <text x="670" y="197" text-anchor="middle">返回地址</text>
  <rect x="580" y="204" width="180" height="24" fill="#fee2e2" stroke="#94a3b8"></rect>
  <text x="670" y="221" text-anchor="middle">EBP 的旧值</text>
  <rect x="580" y="228" width="180" height="24" fill="#f1f5f9" stroke="#94a3b8"></rect>
  <text x="670" y="245" text-anchor="middle">⋮</text>
  <rect x="580" y="252" width="180" height="24" fill="#dcfce7" stroke="#94a3b8"></rect>
  <text x="670" y="269" text-anchor="middle">"12345678"</text>
  <rect x="580" y="276" width="180" height="24" fill="#dcfce7" stroke="#94a3b8"></rect>
  <text x="670" y="293" text-anchor="middle">⋮</text>
  <rect x="580" y="300" width="180" height="24" fill="#dcfce7" stroke="#94a3b8"></rect>
  <text x="670" y="317" text-anchor="middle">210022</text>
  <rect x="580" y="324" width="180" height="24" fill="#dcfce7" stroke="#94a3b8"></rect>
  <text x="670" y="341" text-anchor="middle">"ZhangS"</text>
  <rect x="580" y="348" width="180" height="24" fill="#dcfce7" stroke="#94a3b8"></rect>
  <text x="670" y="365" text-anchor="middle">"00000000"</text>
  <rect x="580" y="372" width="180" height="24" fill="#f1f5f9" stroke="#94a3b8"></rect>
  <text x="670" y="389" text-anchor="middle">⋮</text>
</g>
<text x="572" y="270" font-size="11" fill="#334155" text-anchor="end">0x8049274</text>
<text x="572" y="294" font-size="11" fill="#334155" text-anchor="end">0x8049218</text>
<text x="572" y="318" font-size="11" fill="#334155" text-anchor="end">0x8049214</text>
<text x="572" y="342" font-size="11" fill="#334155" text-anchor="end">0x8049208</text>
<text x="572" y="366" font-size="11" fill="#334155" text-anchor="end">0x8049200</text>
<line x1="518" y1="144" x2="572" y2="144" stroke="#475569" stroke-width="1.5" marker-end="url(#arw432a)"></line>
<text x="512" y="148" font-size="12" fill="#0f172a" text-anchor="end">EBP+16</text>
<line x1="518" y1="228" x2="572" y2="228" stroke="#475569" stroke-width="1.5" marker-end="url(#arw432a)"></line>
<text x="512" y="232" font-size="12" fill="#0f172a" text-anchor="end">EBP</text>
<path d="M766 38 h8 v164 h-8" fill="none" stroke="#0ea5e9" stroke-width="1.5"></path>
<text x="782" y="124" font-size="11" fill="#0f172a">调用过程的栈帧</text>
<text x="782" y="220" font-size="11" fill="#0f172a">stu_phone2 栈帧底部</text>
<text x="670" y="416" font-size="12" fill="#0f172a" text-anchor="middle">b) 按值传递结构体</text>
`;

const content: UnitContent = {
  unitId: 'u-4-3-2',
  contentVersion: 1,
  opening:
    '结构体变量 x 分配在 0x8049200，成员 x.post 的地址为什么是 0x8049214 而不是 0x804920C？编译器凭什么把 8+12 加到首地址上，又凭什么认为这个偏移量对所有 x 都成立？',
  source: { tag: 'textbook', page: 860, bookRef: '4.3.2 结构体数据的分配和访问' },
  requires: ['u-3-2-3', 'u-4-1-5', 'u-4-3-1'],
  terms: [
    { zh: '结构体', en: 'struct', aliases: ['结构'] },
    { zh: '结构体成员', aliases: ['成员', '字段'] },
    { zh: '字节偏移量', en: 'byte offset', aliases: ['偏移量'] },
    { zh: '基址加偏移量寻址', aliases: ['基址加位移'] },
    { zh: '按值传递', en: 'pass by value' },
    { zh: '按地址传递', en: 'pass by address', aliases: ['传指针'] },
    { zh: '参数区', aliases: ['栈中参数区'] },
    { zh: '指向结构的指针', aliases: ['结构指针'] },
    { zh: '箭头运算符', aliases: ['->'] },
  ],
  blocks: [
    {
      kind: 'callout',
      tone: 'tip',
      title: '考点速览',
      items: [
        '判据先看结构体怎么存：结构体中的数据成员存放在存储器中一段连续的存储区中，指向结构的指针就是其第一个字节的地址；每个成员的首地址等于结构首地址加上一个固定的偏移量。',
        '偏移量由前面各成员的大小累加得到：cont_info 中 &x.name = x+8、&x.post = x+8+12 = x+20、&x.address = x+8+12+4 = x+24、&x.phone = x+8+12+4+100 = x+124。',
        '访问成员用「基址加偏移量」寻址：`unsigned xpost=x.post;` 在 x 存于 EDX、xpost 存于 EAX 时转成 `movl 20(%edx), %eax`，偏移量 20 = 8+12。',
        '存放位置与数组一致：分配在栈中的 auto 型结构变量首地址由 EBP 或 ESP 定位；静态和外部结构变量的首地址是一个确定的静态存储区地址。',
        '结构体作入口参数通常按地址传递：按值传递要把每个成员复制到栈中参数区，既增加时间开销又增加空间开销；按地址传递只把结构体首地址送到参数区。',
        '按地址传递时 M[R[ebp]+8] = 结构首地址 0x8049200；按值传递时形参 stu_info 的地址为 R[ebp]+8，stu_info.name 在 R[ebp]+16。',
        '易错：`(*stu_info_ptr).name` 与 `stu_info_ptr->name` 等价，前者要先取指针内容再取成员，后者直接用箭头。',
        '易错：按地址传递改的是静态区的结构，修改结果一直有效；按值传递改的是栈帧中作为参数的结构，修改结果不能带回到调用过程。',
        '易错：结构体大小不是成员大小简单相加，还要按 4.3.4 的对齐规则补填充；本节的 cont_info 恰好没有填充，换一个成员类型就不一定。',
      ],
      source: { tag: 'textbook', page: 860, bookRef: '4.3.2 结构体数据的分配和访问' },
    },
    {
      kind: 'p',
      text: 'C 语言的结构体（也称结构）可以将不同类型的数据结合在一个数据结构中。组成结构体的每个数据称为结构体的成员或字段。',
      source: { tag: 'textbook', page: 860 },
    },
    {
      kind: 'heading',
      level: 3,
      text: '1. 结构体成员在存储空间的存放和访问',
      anchor: 'u-4-3-2-member',
    },
    {
      kind: 'definition',
      id: 'def-struct-member-offset',
      label: '定义 4.3.2-1 结构体成员的存放与字节偏移量',
      text: '结构体中的数据成员存放在存储器中一段连续的存储区中，指向结构的指针就是其第一个字节的地址。编译器在处理结构型数据时，根据每个成员的数据类型获得相应的字节偏移量，然后通过每个成员的字节偏移量来访问结构成员。结构体变量 x 的每个成员的首地址等于 x 加上一个固定的偏移量。',
      counterexample:
        '「连续存放」不等于「紧挨着存放」：成员之间是否插空取决于 4.3.4 的对齐规则。cont_info 的五个成员恰好都满足各自对齐，所以没有填充；把 `unsigned post` 换成 `short post`，后面的偏移就全变了。',
      source: { tag: 'textbook', page: 860 },
    },
    {
      kind: 'code',
      lang: 'c',
      caption: '教材 p860 的个人联系信息结构体与变量 x 的初始化',
      lines: [
        'struct cont_info {',
        '    char id[8];',
        '    char name[12];',
        '    unsigned post;',
        '    char address[100];',
        '    char phone[20];',
        '};',
        '',
        'struct cont_info x={"00000000", "ZhangS", 210022,',
        '    "273 long street, High Building #3015", "12345678"};',
      ],
      note: '该结构体定义了关于个人联系信息的数据类型 struct cont_info，可以把一个变量 x 定义成这个类型并赋初值。',
      source: { tag: 'textbook', page: 860 },
    },
    {
      kind: 'p',
      text: '与数组一样，分配在栈中的 auto 型结构类型变量的首地址由 EBP 或 ESP 来定位，分配在静态存储区的静态和外部结构变量首地址是一个确定的静态存储区地址。',
      source: { tag: 'textbook', page: 860 },
    },
    {
      kind: 'table',
      caption: '表 4.3.2-1 struct cont_info 各成员的大小、偏移与地址（x 分配在 0x8049200 开始的区域）',
      head: ['成员', '类型', '大小/B', '相对 x 的偏移', '地址'],
      rows: [
        ['id', 'char[8]', '8', '0', '0x8049200'],
        ['name', 'char[12]', '12', '8', '0x8049208'],
        ['post', 'unsigned', '4', '20', '0x8049214'],
        ['address', 'char[100]', '100', '24', '0x8049218'],
        ['phone', 'char[20]', '20', '124', '0x804927C'],
      ],
      note: '教材 p861 给出的算式：&(x.name) = 0x8049200+8；&(x.post) = 0x8049200+8+12；&(x.address) = 0x8049200+8+12+4；&(x.phone) = 0x8049200+8+12+4+100。五个成员大小之和为 8+12+4+100+20 = 144 字节。',
      source: { tag: 'textbook', page: 861 },
    },
    {
      kind: 'p',
      text: '可以看出 x 初始化后，对于 name 字段，在地址 0x8049208～0x804920D 处存放的是字符串 "ZhangS"，地址 0x804920E 处存放的是字符 `\\0`，在地址 0x804920F～0x8049213 处存放的都是空字符。name 字段共 12 字节，"ZhangS" 只占 7 字节（含结束符），其余 5 字节是空字符。',
      source: { tag: 'textbook', page: 861 },
    },
    {
      kind: 'definition',
      id: 'def-struct-member-access',
      label: '定义 4.3.2-2 用「基址加偏移量」访问结构成员',
      text: '访问结构体变量的成员时，对应的机器级代码可以通过「基址加偏移量」的寻址方式来实现。例如，假定编译器在处理语句 `unsigned xpost=x.post;` 时，x 被分配在 EDX 中，xpost 被分配在 EAX 中，则转换得到的汇编指令为 `movl 20(%edx), %eax`。这里的基址就是 0x8049200，它被存放在 EDX 中，偏移量为 8+12=20。',
      counterexample:
        '偏移量 20 是「id 的 8 字节 + name 的 12 字节」，不是 post 在结构体里的序号 2。把它写成 12，读到的是 name 的后半段；写成 8，读到的是 name 的前半段。',
      source: { tag: 'textbook', page: 861 },
    },
    {
      kind: 'formula',
      tex: '\\mathrm{EA}(x.m) = SA + \\mathrm{off}(m)',
      label: '成员地址 = 结构首地址 + 该成员的固定字节偏移量',
      source: { tag: 'textbook', page: 861 },
    },
    {
      kind: 'heading',
      level: 3,
      text: '2. 结构体数据作为入口参数',
      anchor: 'u-4-3-2-param',
    },
    {
      kind: 'definition',
      id: 'def-struct-parameter',
      label: '定义 4.3.2-3 结构体作入口参数：按值传递与按地址传递',
      text: '当结构体变量需要作为一个函数的形式参数时，形式参数和调用函数中的实参应该具有相同的结构。与普通变量传递参数的方式一样，也有按值传递和按地址传递两种方式。如果采用按值传递方式，则结构的每个成员都要被复制到栈中的参数区，这既会增加时间开销又会增加空间开销，因而对于结构体变量通常采用按地址传递的方式。也就是说，对于结构类型参数，通常不会直接作为参数，而是把指向结构的指针作为参数，这样，在执行 call 指令之前，就无须把结构成员复制到栈中的参数区，而只要把相应的结构体首地址送到参数区，即仅传递指向结构体的指针而不复制每个成员。',
      counterexample:
        '按值传递不是「传了个地址进去」：图 4.21b 的参数区里放的是 x 的全部成员值，形参 stu_info 的地址是 R[ebp]+8；按地址传递时参数区只有一个字，M[R[ebp]+8] = 0x8049200。',
      source: { tag: 'textbook', page: 861 },
    },
    {
      kind: 'code',
      lang: 'c',
      caption: '教材 p861 处理学生电话信息的两个函数（行号与教材一致）',
      lines: [
        '1  void stu_phone1(struct cont_info *stu_info_ptr) {',
        '2      printf("%s phone number: %s", (*stu_info_ptr).name, (*stu_info_ptr).phone);',
        '3  }',
        '4',
        '5  void stu_phone2(struct cont_info stu_info) {',
        '6      printf("%s phone number: %s", stu_info.name, stu_info.phone);',
        '7  }',
      ],
      note: '函数 stu_phone1() 按地址传递参数，而 stu_phone2() 按值传递参数。对于结构体变量 x，若被调用函数为 stu_phone1()，则调用函数中使用的语句应为 `stu_phone1(&x);`；若被调用函数为 stu_phone2()，则调用函数中使用的语句应为 `stu_phone2(x);`。',
      source: { tag: 'textbook', page: 861 },
    },
    {
      kind: 'figure',
      id: 'fig-4-21',
      caption: '图 4.21 按地址传递和按值传递结构体数据（按教材图面重绘）',
      viewBox: '0 0 920 430',
      svg: structPassSvg,
      alt: '左右两列自上而下地址递减的存储单元。左列标题「调用 stu_phone1() 时的栈帧状态」：自上而下依次是省略号、0x8049200、返回地址、EBP 的旧值、省略号，然后是静态存储区中变量 x 的成员，依次为 "12345678"（左侧标 0x8049274）、省略号（标 0x8049218）、210022（标 0x8049214）、"ZhangS"（标 0x8049208）、"00000000"（标 0x8049200），最下面是省略号。左侧 EBP 箭头指向「EBP 的旧值」一格的下边界；右侧大括号覆盖前三格，标「调用过程的栈帧」，并在「EBP 的旧值」一格右侧标「stu_phone1 栈帧底部」；下方标「a) 按地址传递结构体」。右列标题「调用 stu_phone2() 时的栈帧状态」：自上而下依次是省略号、"12345678"、省略号、210022、"ZhangS"、"00000000"、返回地址、EBP 的旧值、省略号，然后同样重复静态存储区中 x 的五个成员并标出 0x8049274、0x8049218、0x8049214、0x8049208、0x8049200，最下面是省略号。左侧 EBP+16 箭头指向参数区里的 "ZhangS" 一格，EBP 箭头指向「EBP 的旧值」一格的下边界；右侧大括号覆盖前七格，标「调用过程的栈帧」，并在「EBP 的旧值」一格右侧标「stu_phone2 栈帧底部」；下方标「b) 按值传递结构体」。',
      source: { tag: 'textbook', page: 862, bookRef: '图 4.21' },
    },
    {
      kind: 'code',
      lang: 'asm',
      caption: '按地址传递时，实现表达式 `(*stu_info_ptr).name` 的结果送到 EAX 的指令序列（教材 p862）',
      lines: ['movl  8(%ebp), %edx', 'leal  8(%edx), %eax'],
      note: '执行完上述两条指令后，EAX 中存放的是字符串 "ZhangS" 在静态存储区内的首地址 0x8049208。先从参数区取出结构指针，再加成员 name 的偏移 8。',
      source: { tag: 'textbook', page: 862 },
    },
    {
      kind: 'code',
      lang: 'asm',
      caption: '按值传递时，实现表达式 `stu_info.name` 的结果送到 EAX 的指令序列（教材 p862）',
      lines: ['leal  8(%ebp), %edx', 'leal  8(%edx), %eax'],
      note: '上述两条指令的功能实际上是将 R[ebp]+16 的值送到 EAX 中，EAX 中存放的是字符串 "ZhangS" 在栈中参数区内的首地址。形参 stu_info 的地址是 R[ebp]+8，成员 name 的偏移是 8。',
      source: { tag: 'textbook', page: 862 },
    },
    {
      kind: 'p',
      text: '从图 4.21 可看出，虽然调用 stu_phone1 和 stu_phone2 可以实现完全相同的功能，但是两种方式下的时间和空间开销都不一样。显然，后者的开销更大，因为它需要对结构体成员整体从静态存储区复制到栈中。若对结构体信息进行修改的话，前者因为是在静态区进行修改，所以修改结果一直有效；而后者是对栈帧中作为参数的结构体进行修改，因而修改结果不能带回到调用过程。',
      source: { tag: 'textbook', page: 862 },
    },
    {
      kind: 'table',
      caption: '表 4.3.2-2 按地址传递与按值传递结构体的对照（x 分配在 0x8049200）',
      head: ['对比项', '按地址传递 stu_phone1(&x)', '按值传递 stu_phone2(x)'],
      rows: [
        ['实参', 'x 的地址 0x8049200', 'x 的所有成员值'],
        ['参数区内容', '一个指针字，M[R[ebp]+8] = 0x8049200', '整个结构的成员值副本'],
        ['形参', 'stu_info_ptr（指针）', 'stu_info（结构体本身），地址为 R[ebp]+8'],
        ['引用成员', '(*stu_info_ptr).name 或 stu_info_ptr->name', 'stu_info.name'],
        ['取 name 的指令', 'movl 8(%ebp),%edx 后 leal 8(%edx),%eax', 'leal 8(%ebp),%edx 后 leal 8(%edx),%eax'],
        ['name 所在', '静态存储区 0x8049208', '栈中参数区 R[ebp]+16'],
        ['时间与空间开销', '只传一个指针，开销小', '要把结构成员整体从静态存储区复制到栈中，开销更大'],
        ['修改能否带回', '在静态区修改，结果一直有效', '改的是栈帧中的参数副本，不能带回到调用过程'],
      ],
      source: { tag: 'supplement', page: 862, note: '对照表为本站按教材 p861–p862 的文字与图 4.21 整理' },
    },
    {
      kind: 'algorithm',
      id: 'algo-struct-member-address',
      label: '算法 4.3.2-1 由结构首地址与成员偏移求成员地址并取数',
      input:
        '结构首地址 SA（静态区常数、EBP/ESP 相对位移，或参数区里取出的结构指针）、成员偏移量 off、成员位宽 w，以及这条指令是「只求地址」「取数」还是「存数」。',
      output: '成员地址 EA = SA + off；取数时给出从内存读出的 w 位值，存数时把源值写进内存。',
      preconditions: [
        'off 由编译器按成员类型与对齐规则确定，对同一个结构定义是常数',
        'SA 指向结构体的第一个字节（指向结构的指针就是其第一个字节的地址）',
        'EA 与 EA + w − 1 都落在该结构体的存储区内',
      ],
      invariant: 'EA = SA + off 与结构体内容无关；同一结构定义下 off 不随实例改变，所以同一条指令可以复用于任何实例。',
      pseudocode: [
        '1  EA ← SA + off',
        '2  if 只需成员地址（&x.post、stu_info_ptr->post）:',
        '3      dst ← EA                    // leal，不访存',
        '4      return',
        '5  if 取成员值（x.post）:',
        '6      value ← MEM[EA .. EA+w-1]   // 小端：低地址是低位',
        '7      dst ← value',
        '8  if 写成员（x.post = v）:',
        '9      MEM[EA .. EA+w-1] ← src    // 小端',
      ],
      correctness:
        '教材 p861 明确「结构体变量 x 的每个成员的首地址等于 x 加上一个固定的偏移量」，并给出 &x.name = x+8、&x.post = x+8+12、&x.address = x+8+12+4、&x.phone = x+8+12+4+100 的逐项累加；因此一条「基址加偏移量」指令就能定位任意成员。',
      complexity: 'O(1)：一次地址加法，最多一次定宽访存。',
      storage: 'O(1)：不需要额外存储。',
      python: [
        'def member_addr(base, offset):',
        '    return base + offset',
        '',
        'def load_le(mem, ea, width):',
        '    return int.from_bytes(mem[ea:ea + width], "little")',
      ],
      lab: 'lab-4-3-2-struct',
      source: {
        tag: 'supplement',
        page: 861,
        note: '伪代码与 Python 为本站按教材 p861 的偏移量算式整理，原书未给算法形式',
      },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-4-3-2-struct',
        kind: 'layout-viewer',
        title: 'struct cont_info 的成员偏移：为什么 post 在 20 而不是 12？',
        question:
          '先按教材 p861 的算式手算五个成员的偏移，再展开成员逐个核对。重点看 post 的偏移 20 是怎么累加出来的，以及整体大小为什么是 144。',
        tasks: [
          '展开到第 1 个成员：id 是 char[8]，占用多少字节？偏移是多少？',
          '展开到第 2 个成员：name 是 char[12]，偏移为什么是 8？',
          '展开到第 3 个成员：post 是 4 字节，偏移 20 是否满足它的对齐要求？',
          '展开到第 4、5 个成员：address 与 phone 的偏移分别是多少？和教材 p861 的 0x8049218、0x804927C 对得上吗？',
          '把 post 的类型改成 short，再看 address、phone 的偏移与整体大小怎么变。',
          '把成员顺序改成 post → id → name → address → phone，看整体大小变不变。',
          '点「采用最省空间的顺序」，记录最省时的大小与填充合计。',
          '切换到 amd64 模型（本结构体里没有 long / double / 指针），确认布局是否变化。',
        ],
        params: {
          kind: 'struct',
          model: 'i386',
          members: [
            { name: 'id', type: 'char', array: 8 },
            { name: 'name', type: 'char', array: 12 },
            { name: 'post', type: 'int' },
            { name: 'address', type: 'char', array: 100 },
            { name: 'phone', type: 'char', array: 20 },
          ],
        },
        notes: [
          '成员与教材 p860 的 struct cont_info 一一对应：char id[8]、char name[12]、unsigned post、char address[100]、char phone[20]。',
          '教材里的 `unsigned post` 在本实验里按 int 处理（4 字节、按 4 字节对齐），大小与对齐要求与 unsigned 相同。',
          '默认数据模型取 i386，与教材 p861 的地址算式（x 分配在 0x8049200，post 偏移 20）一致。',
          '本实验只算布局（偏移、大小、填充），不访存、不执行指令；越界与攻击内容属于 4.4 节，这里不涉及。',
          '对齐规则本身是 4.3.4 的内容；本实验用它解释 cont_info 恰好没有填充的原因，并演示换成 short 后填充如何出现。',
        ],
        source: {
          tag: 'textbook',
          page: 860,
          bookRef: 'struct cont_info',
          note: '成员定义与初值取自教材 p860，偏移算式取自教材 p861',
        },
      },
    },
    {
      kind: 'example',
      id: 'ex-4-3-2-offset',
      label: '例 4.3.2-1 手算 cont_info 的成员地址与结构大小',
      text: '按教材 p860 的 struct cont_info 定义，变量 x 分配在 0x8049200 开始的区域。求 &x.post、&x.phone 与 sizeof(struct cont_info)，并写出 `unsigned xpost=x.post;` 对应的指令。',
      steps: [
        '先列各成员大小：char id[8] → 8B；char name[12] → 12B；unsigned post → 4B；char address[100] → 100B；char phone[20] → 20B。',
        '逐项累加：&x.id = x + 0 = 0x8049200；&x.name = x + 8 = 0x8049208；&x.post = x + 8 + 12 = 0x8049214。',
        '继续累加：&x.address = x + 8 + 12 + 4 = 0x8049218；&x.phone = x + 8 + 12 + 4 + 100 = 0x804927C。',
        'sizeof = 8 + 12 + 4 + 100 + 20 = 144 字节。五个成员的偏移分别是 0、8、20、24、124，都已满足各自的对齐要求，所以没有填充。',
        '`unsigned xpost=x.post;`：x 在 EDX、xpost 在 EAX，偏移量 8 + 12 = 20 → `movl 20(%edx), %eax`。',
        '对照实验：把 cont_info 的五个成员按原顺序放进 layout-viewer（i386 模型），偏移正好是 0 / 8 / 20 / 24 / 124，整体大小 144、整体对齐 4、内部填充 0、尾部填充 0。',
      ],
      marks: [
        '偏移量要按「前面所有成员的大小」累加，不是按成员序号。',
        'phone 的偏移 124 = 8 + 12 + 4 + 100，教材写成 0x8049200 + 8 + 12 + 4 + 100 = 0x804927C。',
        '本例没有填充只是巧合：把 post 换成 short，后面成员的偏移与整体大小都会变。',
      ],
      source: { tag: 'textbook', page: 861, note: '算式逐项取自教材 p861；最后一步的实验对照为本站补充' },
    },
    {
      kind: 'examFocus',
      title: '真题回链：结构体布局、成员偏移与传参方式',
      items: [
        '见到「结构体在内存中占多少字节 / 画出各成员布局」→ 第一步先列每个成员的大小与对齐要求，再按「每个成员起始地址是其对齐要求的整数倍」排布，最后把总长补齐到结构对齐要求的整数倍。',
        '见到「编译器如何确定结构及各成员所占的字节数」→ 必须写清三步：成员自身大小由类型决定；成员起始地址要满足自身对齐；结构总长是结构对齐要求（成员对齐要求的最大值）的整数倍。',
        '见到「p->成员 / (*p).成员 对应哪些机器指令」→ 第一步先算成员偏移（前面所有成员大小之和，必要时加填充），再看指令里的位移是不是这个偏移。',
        '见到「按地址传递」→ 参数区只放结构首地址，M[R[ebp]+8] = 结构首地址；成员地址 = 该首地址 + 偏移。',
        '见到「按值传递」→ 参数区放的是整个结构的副本，形参地址为 R[ebp]+8，成员地址 = R[ebp] + 8 + 偏移。',
        '见到反汇编里出现 0xc、0x2 这类位移 → 用它反推成员偏移，再回头核对结构定义里的成员顺序与对齐填充。',
      ],
      intermediates: [
        'cont_info：&x.name = x+8，&x.post = x+20，&x.address = x+24，&x.phone = x+124，合计 144 字节。',
        '按值传递时 stu_info.name 的地址 = R[ebp] + 8 + 8 = R[ebp] + 16。',
        '按地址传递时取 name 的首地址：先 `movl 8(%ebp), %edx` 取出结构指针，再 `leal 8(%edx), %eax`。',
      ],
      pitfalls: [
        '把成员大小直接相加当结构体大小，漏掉对齐填充。',
        '把某个成员的对齐要求当成整个结构的对齐要求。',
        '把按值传递说成「传地址」，或把按地址传递说成「复制成员」。',
        '把偏移量写成成员序号或成员个数。',
        '把联合体成员的大小相加（联合体只取最大成员）。',
      ],
      verify: [
        '用反汇编里出现的位移（教材 p861 的 20、卷面里的 0xc 与 0x2）反查成员偏移，两者应一致。',
        '把算出的总长除以结构对齐要求，应为整数。',
      ],
      refs: [
        'pp-2017ji-Q4-1',
        'pp-2017ji-Q4-2',
        'pp-2017ji-Q6-1',
        'pp-2017ji-Q9-2',
        'pp-2021-Q2-2',
        'pp-2021-Q3-2',
        'pp-2021-Q3-4',
        'pp-2023a-Q1-2',
        'pp-2023a-Q1-5',
        'pp-2023a-Q1-8',
        'pp-2023a-Q6-3',
      ],
      source: {
        tag: 'exam',
        note: 'refs 为试卷数据中实际关联到本单元的小问；考点归纳为本站按教材 4.3.2 整理',
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-4-3-2-x1',
        kind: 'choice',
        level: 1,
        prompt: '教材 p861 中，x 是 struct cont_info 类型的变量、x 被分配在 EDX 中。指令 `movl 20(%edx), %eax` 取的是哪个成员？',
        options: [
          { label: 'A', text: 'x.id，因为它是第一个成员' },
          { label: 'B', text: 'x.name，因为它的偏移是 8' },
          { label: 'C', text: 'x.post，因为它的偏移是 8 + 12 = 20' },
          { label: 'D', text: 'x.address，因为它的偏移是 24' },
        ],
        answer: 'C',
        hints: [
          '偏移量要按「前面所有成员的大小」累加。',
          'id 占 8 字节、name 占 12 字节，post 紧跟其后。',
        ],
        solution: [
          'x.id 偏移 0，x.name 偏移 8，x.post 偏移 8 + 12 = 20。',
          '指令里的位移 20 正好是 post 的偏移，所以取的是 x.post，结果送 EAX。',
          '选 C。',
        ],
        keyStep: '位移 = 前面所有成员大小之和',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-4-3-2-x2',
        kind: 'numeric',
        level: 2,
        prompt: '按教材 p861，struct cont_info 类型的变量 x 分配在地址 0x8049200 开始的区域。求 &x.phone 的值（十六进制）。',
        answer: '0x804927C',
        accepted: ['0x804927C', '0x804927c', '134517372'],
        unit: '虚拟地址（十六进制）',
        hints: [
          '&x.phone = x + 8 + 12 + 4 + 100。',
          '先算出偏移量 124，再加到 0x8049200 上。',
        ],
        solution: [
          '偏移量 = 8（id）+ 12（name）+ 4（post）+ 100（address）= 124。',
          '&x.phone = 0x8049200 + 124 = 0x8049200 + 0x7C = 0x804927C。',
          '与教材 p861 写出的 0x8049200 + 8 + 12 + 4 + 100 = 0x804927C 一致。',
        ],
        keyStep: '偏移量逐项累加后再加首地址',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-4-3-2-x3',
        kind: 'choice',
        level: 2,
        prompt: '按值传递调用 `stu_phone2(x)` 时（教材图 4.21b），形参 stu_info.name 的地址是？',
        options: [
          { label: 'A', text: 'R[ebp] + 8' },
          { label: 'B', text: 'R[ebp] + 12' },
          { label: 'C', text: 'R[ebp] + 16' },
          { label: 'D', text: '0x8049208（静态存储区）' },
        ],
        answer: 'C',
        hints: [
          '按值传递时形参 stu_info 的地址为 R[ebp] + 8。',
          'name 在结构体里的偏移是 8。',
        ],
        solution: [
          '按值传递把 x 的所有成员值复制到栈中参数区，形参 stu_info 的地址为 R[ebp] + 8。',
          'stu_info.name 的地址 = R[ebp] + 8 + 8 = R[ebp] + 16。',
          '教材 p862 也指出那两条指令的功能实际上是把 R[ebp]+16 的值送到 EAX。选 C。',
        ],
        keyStep: '形参首地址 + 成员偏移',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-4-3-2-x4',
        kind: 'choice',
        level: 3,
        prompt: '把本单元实验里 post 的类型从 int 改成 short（其余成员与顺序不变），phone 的偏移与整体大小分别是多少？',
        options: [
          { label: 'A', text: '偏移 122，整体 142 字节' },
          { label: 'B', text: '偏移 124，整体 144 字节' },
          { label: 'C', text: '偏移 122，整体 144 字节' },
          { label: 'D', text: '偏移 120，整体 140 字节' },
        ],
        answer: 'A',
        hints: [
          'short 占 2 字节、按 2 字节对齐；id 与 name 都是 char 数组，偏移不受影响。',
          'post 从偏移 20 开始，只占 2 字节。',
        ],
        solution: [
          'id 占偏移 0~7，name 占 8~19；post 现在是 short，偏移 20，占 2 字节，结束于偏移 21。',
          'address 是 char[100]，对齐要求 1，偏移 22，占 22~121；phone 是 char[20]，偏移 122，占 122~141。',
          '已用 142 字节；整体自然对齐取所有成员对齐要求的最大值 2，142 是 2 的整数倍，无需尾部填充，整体大小 142 字节。选 A。',
        ],
        keyStep: '成员大小变了，后面所有成员的偏移与整体大小都要重算',
        replay: {
          labId: 'lab-4-3-2-struct',
          step: 5,
          init: {
            members: [
              { name: 'id', type: 'char', array: 8 },
              { name: 'name', type: 'char', array: 12 },
              { name: 'post', type: 'short' },
              { name: 'address', type: 'char', array: 100 },
              { name: 'phone', type: 'char', array: 20 },
            ],
          },
        },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-4-3-2-x5',
        kind: 'judge',
        level: 2,
        prompt: '按值传递调用 `stu_phone2(x)` 时，如果在 stu_phone2 里修改了 stu_info.post，调用过程中 x.post 的值会跟着变吗？',
        options: [
          { label: 'A', text: '会，因为形参和实参是同一个结构' },
          { label: 'B', text: '不会，改的是栈帧中作为参数的结构副本' },
        ],
        answer: 'B',
        hints: [
          '按值传递要把结构的每个成员复制到栈中的参数区。',
          '教材 p862 明确说明两种方式下修改结果的去向。',
        ],
        solution: [
          '按值传递时，调用函数把 x 的所有成员值复制到栈中参数区，形参 stu_info 是栈帧里的副本。',
          '在 stu_phone2 里改 stu_info.post，改的是栈帧中作为参数的结构体，修改结果不能带回到调用过程。',
          '按地址传递时改的是静态区的结构，修改结果才一直有效。选 B。',
        ],
        keyStep: '按值传递改副本，按地址传递改原对象',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'cards',
      cards: [
        {
          id: 'u-4-3-2-c1',
          front: '结构体成员的首地址怎么算？',
          back: '成员首地址 = 结构首地址 + 该成员的固定字节偏移量；偏移量由前面各成员的大小累加得到。cont_info 中 &x.name = x+8、&x.post = x+20、&x.address = x+24、&x.phone = x+124。',
          oneLine: '偏移量是前面成员大小之和，不是成员序号。',
          tags: ['4.3.2', '结构体'],
          source: { tag: 'textbook', page: 861 },
        },
        {
          id: 'u-4-3-2-c2',
          front: '访问结构成员用哪种寻址方式？',
          back: '「基址加偏移量」：基址是结构首地址（在寄存器里），偏移量是成员的字节偏移量。例：`unsigned xpost=x.post;` → `movl 20(%edx), %eax`，20 = 8 + 12。',
          oneLine: '基址 + 成员偏移量。',
          tags: ['4.3.2', '寻址方式'],
          source: { tag: 'textbook', page: 861 },
        },
        {
          id: 'u-4-3-2-c3',
          front: '结构体作入口参数为什么通常按地址传递？',
          back: '按值传递要把结构的每个成员复制到栈中的参数区，既增加时间开销又增加空间开销；按地址传递只把结构体首地址送到参数区，不复制成员。',
          oneLine: '按值传递要复制整个结构，开销大。',
          tags: ['4.3.2', '参数传递'],
          source: { tag: 'textbook', page: 861 },
        },
        {
          id: 'u-4-3-2-c4',
          front: '按地址传递与按值传递时，参数区里分别放什么？',
          back: '按地址传递：参数区只有一个指针字，M[R[ebp]+8] = 结构首地址（0x8049200）；按值传递：参数区放结构的所有成员值副本，形参 stu_info 的地址为 R[ebp]+8，stu_info.name 在 R[ebp]+16。',
          oneLine: '传指针只占一个字，传值要占整个结构。',
          tags: ['4.3.2', '参数传递'],
          source: { tag: 'textbook', page: 862 },
        },
        {
          id: 'u-4-3-2-c5',
          front: '`(*stu_info_ptr).name` 与 `stu_info_ptr->name` 是什么关系？',
          back: '两者等价。按地址传递时，教材 p862 给出的指令序列是先 `movl 8(%ebp), %edx` 取出结构指针，再 `leal 8(%edx), %eax` 加上 name 的偏移 8，得到 "ZhangS" 在静态存储区内的首地址 0x8049208。',
          oneLine: '先取指针，再加成员偏移。',
          tags: ['4.3.2', '指针'],
          source: { tag: 'textbook', page: 862 },
        },
      ],
    },
  ],
};

export default content;
