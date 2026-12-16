import type { UnitContent } from '../types';

/**
 * 4.1.5 非静态局部变量的存储分配（教材 PDF p659–p662）。
 * 第一个 block 是考点速览；图 4.12 按教材图面重绘为 SVG（不含外层 <svg>）。
 */
const mainFrameSvg = `
<defs>
  <marker id="arw415" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
    <path d="M0 0 L10 5 L0 10 z" fill="#475569"></path>
  </marker>
  <pattern id="hatch415" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
    <line x1="0" y1="0" x2="0" y2="6" stroke="#64748b" stroke-width="1.5"></line>
  </pattern>
</defs>
<text x="12" y="12" font-size="11" fill="#334155">地址自上而下递减；左侧偏移量相对执行完 subl $0x20,%esp 之后的 R[esp]</text>
<g font-size="11" fill="#0f172a">
  <rect x="150" y="22" width="230" height="24" fill="#f1f5f9" stroke="#94a3b8"></rect>
  <text x="265" y="38" text-anchor="middle">⋮</text>
  <rect x="150" y="46" width="230" height="24" fill="#e2e8f0" stroke="#94a3b8"></rect>
  <rect x="150" y="70" width="230" height="24" fill="#f1f5f9" stroke="#94a3b8"></rect>
  <text x="265" y="86" text-anchor="middle">⋮</text>
  <rect x="150" y="94" width="230" height="28" fill="#dbeafe" stroke="#94a3b8"></rect>
  <text x="265" y="112" text-anchor="middle">局部变量 a = 1</text>
  <rect x="150" y="122" width="230" height="28" fill="#dbeafe" stroke="#94a3b8"></rect>
  <rect x="150" y="122" width="115" height="28" fill="#dbeafe" stroke="#94a3b8"></rect>
  <text x="207" y="140" text-anchor="middle">b = 1</text>
  <rect x="265" y="122" width="58" height="28" fill="#dbeafe" stroke="#94a3b8"></rect>
  <text x="294" y="140" text-anchor="middle">c = −1</text>
  <rect x="323" y="122" width="57" height="28" fill="url(#hatch415)" stroke="#94a3b8"></rect>
  <rect x="150" y="150" width="230" height="28" fill="#dcfce7" stroke="#94a3b8"></rect>
  <text x="265" y="168" text-anchor="middle">局部变量 d</text>
  <rect x="150" y="178" width="230" height="24" fill="#f1f5f9" stroke="#94a3b8"></rect>
  <text x="265" y="194" text-anchor="middle">⋮</text>
  <rect x="150" y="202" width="230" height="28" fill="#fef3c7" stroke="#94a3b8"></rect>
  <text x="265" y="220" text-anchor="middle">入口参数 d</text>
  <rect x="150" y="230" width="230" height="28" fill="#fef3c7" stroke="#94a3b8"></rect>
  <text x="265" y="248" text-anchor="middle">字符串 "%d\\n" 首地址 0x8048520</text>
  <rect x="150" y="258" width="230" height="28" fill="#fee2e2" stroke="#94a3b8"></rect>
  <text x="265" y="276" text-anchor="middle">返回地址</text>
  <rect x="150" y="286" width="230" height="24" fill="#f1f5f9" stroke="#94a3b8"></rect>
  <text x="265" y="302" text-anchor="middle">⋮</text>
</g>
<text x="142" y="112" font-size="11" fill="#334155" text-anchor="end">+0x1c</text>
<text x="142" y="140" font-size="11" fill="#334155" text-anchor="end">+0x18</text>
<text x="142" y="168" font-size="11" fill="#334155" text-anchor="end">+0x14</text>
<text x="142" y="194" font-size="11" fill="#334155" text-anchor="end">+8</text>
<text x="142" y="220" font-size="11" fill="#334155" text-anchor="end">+4</text>
<line x1="98" y1="70" x2="144" y2="70" stroke="#475569" stroke-width="1.5" marker-end="url(#arw415)"></line>
<text x="92" y="74" font-size="12" fill="#0f172a" text-anchor="end">EBP</text>
<line x1="98" y1="258" x2="144" y2="258" stroke="#475569" stroke-width="1.5" marker-end="url(#arw415)"></line>
<text x="92" y="262" font-size="12" fill="#0f172a" text-anchor="end">ESP</text>
<path d="M386 22 h8 v48 h-8" fill="none" stroke="#0ea5e9" stroke-width="1.5"></path>
<text x="402" y="50" font-size="11" fill="#0f172a">调用过程栈帧</text>
<path d="M386 70 h8 v216 h-8" fill="none" stroke="#0ea5e9" stroke-width="1.5"></path>
<text x="402" y="182" font-size="11" fill="#0f172a">main 的栈帧</text>
<text x="12" y="328" font-size="10" fill="#334155">斜线格是未使用的填充字节；EBP 箭头所指那一格图面未印文字。</text>
`;

const content: UnitContent = {
  unitId: 'u-4-1-5',
  contentVersion: 1,
  opening:
    '例 4.2 的 main 栈帧里，a、b、c、d 四个变量谁在高端、谁在低端？为什么 printf 的两个入口参数偏偏落在 R[esp] 和 R[esp]+4，而 d 却落在 R[esp]+0x14？',
  source: { tag: 'textbook', page: 659, bookRef: '4.1.5 非静态局部变量的存储分配' },
  requires: ['u-4-1-1', 'u-4-1-2'],
  terms: [
    { zh: '非静态局部变量', en: 'non-static local variable', aliases: ['自动变量'] },
    { zh: '栈帧', en: 'stack frame', aliases: ['过程活动记录'] },
    { zh: '未定义行为', en: 'undefined behavior', aliases: ['UB'] },
    { zh: '分配顺序', en: 'allocation order' },
    { zh: '栈指针寄存器', en: 'stack pointer', aliases: ['ESP', 'RSP'] },
    { zh: '帧指针寄存器', en: 'frame pointer', aliases: ['EBP', 'RBP'] },
    { zh: '入口参数', en: 'entry parameter', aliases: ['实参', '形参'] },
    { zh: '返回地址', en: 'return address' },
    { zh: '栈溢出', en: 'stack overflow' },
    { zh: '符号扩展', en: 'sign extension', aliases: ['movsbl'] },
    { zh: '零扩展', en: 'zero extension', aliases: ['movzbl', 'movzwl'] },
    { zh: '条件设置指令', en: 'conditional set', aliases: ['setb', 'setg'] },
  ],
  blocks: [
    {
      kind: 'callout',
      tone: 'tip',
      title: '考点速览',
      items: [
        '见到「非静态局部变量放在哪」→ 答栈帧；基本类型在优化时可能被分到通用寄存器，数组 / 结构体 / 联合体一定在栈帧里。',
        '见到「参数地址与局部变量地址谁大」→ 参数在调用前已入栈、局部变量在过程中才入栈 → 参数地址大；由此推出栈从高地址向低地址增长。',
        '见到「局部变量按什么顺序分配」→ 判「未定义行为」：C 标准与 ABI 都没规定顺序，对不同变量地址做 == 和 != 之外的关系运算都是未定义行为。',
        '见到「画栈帧 / 标出变量位置」→ 先读序言定边界：`push %ebp` → `mov %esp,%ebp` → `sub $n,%esp`；再把每条 `movl $imm, k(%esp)` 的 k 与变量对上号。',
        '例 4.2 的四个偏移要背下来：a 在 R[esp]+0x1c、b 在 R[esp]+0x1a、c 在 R[esp]+0x19、d 在 R[esp]+0x14；printf 的两个入口参数在 R[esp]（格式串首地址 0x8048520）与 R[esp]+4（d）。',
        '易错：`char c=-1` 参与比较时先符号扩展成全 1；与 `unsigned int` 比较按无符号比（c > a，d = 0），与 `unsigned short` 比较时两者都提升为 int 按带符号比（b > c，d = 1）。',
        '易错：`setb` / `setg` 只写 AL，必须紧跟一条 `movzbl %al,%eax` 才能当 32 位结果用；教材第 12、13 行（第 22、23 行同理）正是这一对。',
      ],
      source: { tag: 'textbook', page: 659, bookRef: '4.1.5 非静态局部变量的存储分配' },
    },
    {
      kind: 'p',
      text: '同一个 C 源程序，在 IA-32+Linux+GCC 上局部变量从小地址到大地址排，换一个编译器或换一个平台就可能反过来。所以这一节真正要背的不是「哪个变量在哪个地址」，而是「怎么从反汇编把位置读出来」以及「哪些结论不能依赖」。下面先用 func() 的实测地址把栈的增长方向定下来，再拿例 4.2 的反汇编逐行对。',
      source: { tag: 'supplement', page: 659, note: '本站开场；概念依据教材 p659–p660' },
    },
    {
      kind: 'definition',
      id: 'def-nonstatic-local-storage',
      label: '定义 4.1.5-1 非静态局部变量的存储位置',
      text: '编译器在给非静态局部变量分配空间时，通常将其占用的空间分配在本过程的栈帧中。有些编译器在编译优化的情况下，也可能会把属于基本数据类型的非静态局部变量分配在通用寄存器中，但是，对于复杂的数据类型变量，如数组、结构体和联合体等数据类型变量，一定会分配在栈帧中。',
      counterexample:
        '把「局部变量一定在栈帧里」当成铁律是错的：基本类型变量在优化后可能只在寄存器里出现。反过来，把数组 / 结构体 / 联合体说成「可能放在寄存器里」也是错的——它们一定在栈帧中。',
      source: { tag: 'textbook', page: 659 },
    },
    {
      kind: 'definition',
      id: 'def-alloc-order-ub',
      label: '定义 4.1.5-2 局部变量的分配顺序是未定义行为',
      text: '对于非静态局部变量的分配顺序，C 标准规范中没有规定必须按顺序从大地址到小地址分配，或从小地址到大地址分配，因而它属于未定义行为（undefined behavior），不同的编译器有不同的处理方式。事实上，C 语言标准和 ABI 规范都没有定义按何种顺序分配变量的空间；C 语言标准明确指出，对不同变量的地址进行除 == 和 != 之外的关系运算都属于未定义行为。',
      counterexample:
        '教材 p660 举的反例：对 func() 中的自动变量 var1 和 var2，语句 `if (&var1 < &var2) { … };` 属于未定义行为。有些编译器为了节省空间，并不一定完全按变量声明的顺序分配空间。',
      source: { tag: 'textbook', page: 659, bookRef: 'p659–p660' },
    },
    {
      kind: 'table',
      caption: '表 4.1.5-1 func() 的入口参数与非静态局部变量实测地址（IA-32+Linux+GCC）',
      head: ['对象', '类别', '实测地址', '相对关系'],
      rows: [
        ['param1', '入口参数', '0xffff2b50', '三者中最小'],
        ['param2', '入口参数', '0xffff2b54', '比 param1 大 4'],
        ['param3', '入口参数', '0xffff2b58', '比 param2 大 4'],
        ['var1', '非静态局部变量', '0xffff2b34', '比 param1 小 0x1c'],
        ['var2', '非静态局部变量', '0xffff2b38', '比 var1 大 4'],
        ['var3', '非静态局部变量', '0xffff2b3c', '比 var2 大 4'],
      ],
      note: '参数地址 > 局部变量地址：参数在调用 func() 之前已存入栈中，局部变量在 func 过程中才存入栈中，所以栈是从高地址向低地址方向增长的。该例中局部变量的分配是按顺序连续地从小地址到大地址进行的；但同样平台下的另一些程序（如例 4.2）局部变量按从大地址到小地址方向分配。',
      source: { tag: 'textbook', page: 660 },
    },
    {
      kind: 'p',
      text: '表 4.1.5-1 里 param1、param2、param3 的地址依次增大 4 字节，而 var1、var2、var3 依次增大 4 字节且整体低于参数——这是「同一过程内按声明顺序连续分配」的一种可能结果，不是规范要求。真正被规范钉死的只有一条：栈向低地址增长，所以后入栈的东西地址更小。',
      source: { tag: 'supplement', page: 660, note: '本站对表 4.1.5-1 的读法补充' },
    },
    {
      kind: 'code',
      lang: 'c',
      caption: '例 4.2 main.c（教材 p660）',
      lines: [
        '1  #include <stdio.h>',
        '2  int main(){',
        '3      unsigned int a=1;',
        '4      unsigned short b=1;',
        '5      char c=-1;',
        '6      int d;',
        '7      d=(a>c) ? 1 : 0;',
        '8      printf("%d\\n",d);',
        '9      d=(b>c) ? 1 : 0;',
        '10     printf("%d\\n",d);',
        '11     return 0;',
        '12 }',
      ],
      source: { tag: 'textbook', page: 660, bookRef: '例 4.2' },
    },
    {
      kind: 'code',
      lang: 'asm',
      caption: '例 4.2 可执行文件 objdump -d 得到的 main 反汇编（教材 p660–p661，行号按教材图面）',
      lines: [
        '1   0804841c <main>:',
        '2   804841c:  55                     push   %ebp',
        '3   804841d:  89 e5                  mov    %esp, %ebp',
        '4   804841f:  83 e4 f0               and    $0xfffffff0,%esp',
        '5   8048422:  83 ec 20               sub    $0x20,%esp',
        '6   8048425:  c7 44 24 1c 01 00 00 00   movl   $0x1,0x1c(%esp)',
        '7   804842c:  00',
        '8   804842d:  66 c7 44 24 1a 01 00   movw   $0x1,0x1a(%esp)',
        '9   8048434:  c6 44 24 19 ff         movb   $0xff,0x19(%esp)',
        '10  8048439:  0f be 44 24 19         movsbl 0x19(%esp),%eax',
        '11  804843e:  3b 44 24 1c            cmp    0x1c(%esp),%eax',
        '12  8048442:  0f 92 c0               setb   %al',
        '13  8048445:  0f b6 c0               movzbl %al,%eax',
        '14  8048448:  89 44 24 14            mov    %eax,0x14(%esp)',
        '15  804844c:  8b 44 24 14            mov    0x14(%esp),%eax',
        '16  8048450:  89 44 24 04            mov    %eax,0x4(%esp)',
        '17  8048454:  c7 04 24 20 85 04 08   movl   $0x8048520,(%esp)',
        '18  804845b:  e8 a0 fe ff ff         call   8048300 <printf@plt>',
        '19  8048460:  0f b7 54 24 1a         movzwl 0x1a(%esp),%edx',
        '20  8048465:  0f be 44 24 19         movsbl 0x19(%esp),%eax',
        '21  804846a:  39 c2                  cmp    %eax,%edx',
        '22  804846c:  0f 9f c0               setg   %al',
        '23  804846f:  0f b6 c0               movzbl %al,%eax',
        '24  8048472:  89 44 24 14            mov    %eax,0x14(%esp)',
        '25  8048476:  8b 44 24 14            mov    0x14(%esp),%eax',
        '26  804847a:  89 44 24 04            mov    %eax,0x4(%esp)',
        '27  804847e:  c7 04 24 20 85 04 08   movl   $0x8048520,(%esp)',
        '28  8048485:  e8 76 fe ff ff         call   8048300 <printf@plt>',
        '29  804848a:  c9                     leave',
        '30  804848b:  c3                     ret',
      ],
      note: '第 7 行是第 6 行 movl 机器码的最后 1 字节（0x00），单独占一行是 objdump 的显示效果，不是另一条指令。',
      source: { tag: 'textbook', page: 660, bookRef: '例 4.2 反汇编' },
    },
    {
      kind: 'table',
      caption: '表 4.1.5-2 例 4.2 中各对象在 main 栈帧里的位置（教材 p661–p662）',
      head: ['对象', '位置', '由哪条指令写 / 读', '字节数'],
      rows: [
        ['局部变量 a', 'R[esp]+0x1c', '第 6 行 movl $0x1,0x1c(%esp)；第 11 行 cmp 0x1c(%esp),%eax 读', '4'],
        ['局部变量 b', 'R[esp]+0x1a', '第 8 行 movw $0x1,0x1a(%esp)；第 19 行 movzwl 读', '2'],
        ['局部变量 c', 'R[esp]+0x19', '第 9 行 movb $0xff,0x19(%esp)；第 10、20 行 movsbl 读', '1'],
        ['局部变量 d', 'R[esp]+0x14', '第 14、24 行 mov %eax,0x14(%esp)；第 15、25 行读', '4'],
        ['printf 第 2 个入口参数 d', 'R[esp]+4', '第 16、26 行 mov %eax,0x4(%esp)', '4'],
        ['printf 第 1 个入口参数（格式串首地址）', 'R[esp]', '第 17、27 行 movl $0x8048520,(%esp)', '4'],
        ['返回地址', 'R[esp]−4', '第 18、28 行 call 压栈', '4'],
      ],
      note: 'a、b、c、d 四个变量共占 R[esp]+0x14 ~ R[esp]+0x1f 这 12 字节：d 占 +0x14～+0x17、c 占 +0x19、b 占 +0x1a～+0x1b、a 占 +0x1c～+0x1f，只有 R[esp]+0x18 这 1 字节是填充（图 4.12 里的斜线格）。偏移量相对的是执行完第 5 行 subl $0x20,%esp 之后的 R[esp]。',
      source: { tag: 'textbook', page: 661, bookRef: '例 4.2 解答①②③' },
    },
    {
      kind: 'figure',
      id: 'fig-4-12',
      caption: '图 4.12 main 栈帧中的内容（按教材图面重绘）',
      viewBox: '0 0 560 340',
      svg: mainFrameSvg,
      alt: '一列自上而下地址递减的存储单元：最上面是省略号，右侧方括号标为「调用过程栈帧」；第二格图面未印文字，左侧 EBP 箭头指向它与下一格的分界线；第三格是省略号；第四格「局部变量 a = 1」，左侧标 +0x1c；第五格被分成三段，依次是「b = 1」「c = −1」和一段斜线填充，左侧标 +0x18；第六格「局部变量 d」，左侧标 +0x14；第七格是省略号，左侧标 +8；第八格「入口参数 d」，左侧标 +4；第九格「字符串 "%d\\n" 首地址 0x8048520」，左侧 ESP 箭头指向这一格的下沿（与第十格「返回地址」之间的分界线）；第十格「返回地址」；最下面是省略号。右侧第二个方括号「main 的栈帧」覆盖第三格到第十格。',
      source: { tag: 'textbook', page: 662, bookRef: '图 4.12' },
    },
    {
      kind: 'p',
      text: '图 4.12 中 EBP 箭头所指那一格图面未印文字。按 4.1.1 的 IA-32 过程调用约定，main 序言 `push %ebp` 压入的正是调用者的 EBP 旧值，`mov %esp,%ebp` 之后 EBP 指向它；所以这一格是「main 保存的调用者 EBP 旧值」，属于 main 栈帧的一部分。教材图面把右侧方括号的分界画在 EBP 箭头上，这一点与 4.1.1 的帧划分不完全一致，此处按图面原样重绘、未改动。',
      source: { tag: 'supplement', page: 662, note: '对图 4.12 图面与 4.1.1 约定之间差异的说明，为本站补充' },
    },
    {
      kind: 'p',
      text: '第 13～17 行指令用于将函数 printf() 的参数存到栈帧中相应的地方。第 13 和 14 行指令将 AL 中的内容零扩展 32 位后，存到局部变量 d 所对应的存储单元 R[esp]+0x14；第 15 和 16 行指令将存储单元 R[esp]+0x14 中的变量 d 作为参数，存到栈帧中 R[esp]+4 处；第 17 行指令将字符串 "%d\\n" 所在的首地址 0x8048520 作为参数，存到栈帧中 R[esp] 处。',
      source: { tag: 'textbook', page: 662, bookRef: '例 4.2 解答③' },
    },
    {
      kind: 'algorithm',
      id: 'algo-frame-layout',
      label: '算法 4.1.5-1 由反汇编结果确定非静态局部变量在栈帧中的位置',
      input: '一段 IA-32 过程体的反汇编结果，其中包含序言（`push %ebp` / `mov %esp,%ebp` / 可能的 `and $0xfffffff0,%esp` / `sub $n,%esp`）、对局部变量的赋值指令、以及为被调用过程准备入口参数的指令。',
      output: '栈帧的底部与顶部位置；每个非静态局部变量与每个入口参数相对 R[esp]（或 R[ebp]）的偏移量与字节宽度。',
      preconditions: [
        '反汇编里局部变量是用 `k(%esp)` 或 `k(%ebp)` 寻址的，而不是被优化进了寄存器',
        '序言中 `sub $n,%esp` 之后 ESP 在过程体余下部分不再改变（若中途又有 `sub` / `push`，要按当时的 ESP 重新换算）',
        '`and $0xfffffff0,%esp` 只做 16 字节对齐，不改变「偏移量相对对齐后的 ESP」这一读法',
      ],
      invariant: '一条 `movl $imm, k(%esp)` 的 k 就是该变量的偏移量，宽度由指令后缀（b / w / l）决定；同一过程内只要 ESP 不变，同一个 k 永远指向同一个变量。',
      pseudocode: [
        '1  读序言：push %ebp 后 ESP ← ESP − 4；mov %esp,%ebp 后 EBP ← ESP',
        '2  if 有 and $0xfffffff0,%esp:  ESP ← ESP & 0xfffffff0   // 16 字节对齐',
        '3  if 有 sub $n,%esp:           ESP ← ESP − n            // 局部变量区共 n 字节',
        '4  栈帧底部 ← EBP，栈帧顶部 ← ESP；帧大小 ← EBP − ESP + 4（含保存的旧 EBP）',
        '5  for 每条形如 movX $imm, k(%esp) 的指令:',
        '6      变量 ← 由 k 与指令位置（对应 C 源程序的第几行）确定',
        '7      记录 变量 → (偏移 k, 宽度 X 对应的字节数)',
        '8  for 每条形如 movX reg, k(%esp) 且紧邻 call 的指令:',
        '9      入口参数 ← 按 k 从小到大编号（第 1 个参数在 k 最小处）',
        '10 填图：自高地址向低地址依次画 旧 EBP / 局部变量 / 入口参数 / 返回地址',
      ],
      correctness: '第 1–4 行把「栈帧边界」完全交给序言确定；第 5–7 行把「变量 ↔ 偏移」的对应交给指令的操作数宽度与 C 源程序行号确定；第 8–9 行依据 IA-32 的参数传递约定（参数在 call 之前按从右到左的顺序压栈，第 1 个参数地址最低）。三步各自只依赖反汇编本身，因此同一段反汇编得到同一张图。',
      complexity: 'O(指令条数)：一遍扫描反汇编即可。',
      storage: 'O(变量个数 + 参数个数)：一张偏移量表。',
      python: [
        'def frame_from_disasm(lines, c_line_of_asm):',
        '    esp = 0',
        '    ebp = None',
        '    layout = {}          # 偏移 -> (名字, 字节数)',
        '    for asm, c_line in zip(lines, c_line_of_asm):',
        '        if asm.startswith("push %ebp"):',
        '            esp -= 4',
        '        elif asm.startswith("mov %esp,%ebp"):',
        '            ebp = esp',
        '        elif asm.startswith("and $0xfffffff0,%esp"):',
        '            esp &= 0xFFFFFFF0',
        '        elif asm.startswith("sub $"):',
        '            esp -= int(asm.split("$")[1].split(",")[0], 0)',
        '        else:',
        '            k = displacement_of(asm)          # 例如 0x1c(%esp) -> 0x1c',
        '            if k is not None:',
        '                layout[k] = (name_from(c_line), width_of(asm))',
        '    return ebp, esp, layout',
      ],
      lab: 'lab-4-1-5-frame',
      source: {
        tag: 'supplement',
        page: 661,
        note: '伪代码与 Python 为本站按例 4.2 的解答①②③整理，教材未给算法形式',
      },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-4-1-5-frame',
        kind: 'call-stack',
        title: '例 4.2 的 main 栈帧：a、b、c、d 与 printf 的两个入口参数各落在哪一格',
        question:
          '先按图 4.12 预测执行完「movl %eax, 4(%esp)」之后栈帧里 12 个单元各自存什么，再逐步执行。重点看 call 之后被调用过程是怎么用 4(%esp) 和 8(%esp) 取到这两个参数的。',
        tasks: [
          '第 1～2 步：push %ebp 与 mov %esp,%ebp 之后，EBP 指向哪一格？栈帧底部在哪？',
          '第 3 步：and $0xfffffff0,%esp 把 ESP 从 0x107c 改成了多少？为什么这一步不改变后面所有偏移量的读法？',
          '第 4 步：sub $0x20,%esp 之后 ESP 是多少？栈帧顶部在哪？',
          '第 5～8 步：a、b、c、d 四个变量依次写到哪一格？b 和 c 只占 2 字节和 1 字节，它们落在哪个 4 字节单元里？',
          '第 9～11 步：printf 的两个入口参数写到哪两格？第 1 个参数为什么在低地址？',
          '第 12 步：call 压入的「返回地址」是哪一行的行号？压在哪一格？',
          '第 14～15 步：print_d 用 8(%esp) 和 4(%esp) 取到的是哪两个值？此时 ESP 相对调用者变了多少？',
          '第 18～19 步：leave 展开成哪两条指令？执行完 ESP 和 EBP 回到哪里？',
          '把初态 R[esp] 改成 0x1090、R[ebp] 改成 0x10f8 再跑一遍，a 的绝对地址变成多少？偏移量 R[esp]+0x1c 变不变？',
        ],
        params: {
          program: [
            'main: pushl %ebp                 # 例 4.2 第 2 行：保存调用者 EBP',
            'movl  %esp, %ebp                 # 例 4.2 第 3 行：EBP 指向栈帧底部',
            'andl  $0xfffffff0, %esp          # 例 4.2 第 4 行：ESP 按 16 字节对齐',
            'subl  $0x20, %esp                # 例 4.2 第 5 行：申请 32 字节栈帧',
            'movl  $1, 0x1c(%esp)             # 例 4.2 第 6 行：a = 1，a 在 R[esp]+0x1c',
            'movw  $1, 0x1a(%esp)             # 例 4.2 第 8 行：b = 1，b 在 R[esp]+0x1a',
            'movb  $0xff, 0x19(%esp)          # 例 4.2 第 9 行：c = -1，c 在 R[esp]+0x19',
            'movl  $0, 0x14(%esp)             # 本站补充：先给 d 赋 0，d 在 R[esp]+0x14',
            'movl  $0x8048520, (%esp)         # 例 4.2 第 17 行：格式串首地址 → R[esp]',
            'movl  0x14(%esp), %eax           # 例 4.2 第 15 行：EAX ← d',
            'movl  %eax, 4(%esp)              # 例 4.2 第 16 行：入口参数 d → R[esp]+4',
            'call  print_d                    # 教学机用 print_d 代替 printf：返回地址入栈',
            'leave                            # 例 4.2 第 29 行：ESP ← EBP，再弹出旧 EBP',
            'jmp   .done                      # 教材第 30 行是 ret；教学机主帧无返回目标，改跳到末尾',
            'print_d: movl 8(%esp), %eax      # 被调用过程：第 2 个参数 = 调用者 R[esp]+4',
            'movl  4(%esp), %ecx              # 第 1 个参数 = 调用者 R[esp]',
            'ret',
            '.done:',
          ],
          registers: { ESP: 0x1080, EBP: 0x10f0 },
          memory: { base: 0x1000, size: 0x100 },
          abi: 'ia32',
        },
        notes: [
          '教学机：IA-32、AT&T 语法、小端序；模拟内存只有 0x1000 起的 256 字节，栈向低地址增长。',
          '指令地址 = 行下标（0 基），call 压栈的「返回地址」= call 后第一条可执行行的行下标；本程序中 call 在第 12 行，返回地址是第 13 行（leave）的行下标 0xc。',
          '本程序是例 4.2 main 的教学化简版：只保留第一次 printf；第 10～12 行与第 19～22 行的比较序列（movsbl / setb / movzbl / setg）教学机不支持，故改由本站直接给 d 赋 0。',
          'print_d 是本站虚构的被调用过程，用来演示「入口参数在 call 之后相对 R[esp] 的位置」，它不调用真实的 printf。',
          '教材第 30 行的 ret 在教学机的主帧上没有可返回的调用，会报错，因此改用 jmp 跳到程序末尾收尾。',
          '栈槽表按 4 字节一格显示，b（2 字节）与 c（1 字节）会与相邻字节挤在同一格里。',
        ],
        source: {
          tag: 'supplement',
          page: 661,
          note: '程序与初态取自例 4.2 的反汇编（p660–p661），为适配教学机做了删改；删改处已在 notes 中逐条说明',
        },
      },
    },
    {
      kind: 'example',
      id: 'ex-4-1-5-d-value',
      label: '例 4.1.5-1 例 4.2 的第 7 行与第 9 行执行后 d 各是多少',
      text: '已知 a = 1（unsigned int）、b = 1（unsigned short）、c = −1（char）。C 程序第 7 行 `d=(a>c)?1:0;` 对应反汇编第 10～12 行；第 9 行 `d=(b>c)?1:0;` 对应第 19～22 行。求这两行执行后 d 的值。',
      steps: [
        '第 10 行 `movsbl 0x19(%esp),%eax`：把 c 符号扩展为 32 位后送 EAX。IA-32 中的 GCC 把 char 视为带符号整型，c = −1 扩展后为全 1，即 0xffffffff。',
        '第 11 行 `cmp 0x1c(%esp),%eax`：通过将变量 c 与 a 相减来对 c 和 a 进行比较，标志信息记录在 EFLAGS 中。',
        '第 12 行 `setb %al`：按无符号整数比较，若小于（CF = 1）则 AL 中置 1，否则清 0。',
        '第 7 行执行后 d = 0：a 是 unsigned int 型，所以 c 和 a 按无符号整数比较；c 扩展后为全 1，a 为 1，c > a，`setb` 得 0。',
        '第 19 行 `movzwl 0x1a(%esp),%edx`：把 b 零扩展为 32 位后送 EDX，b 是 unsigned short，结果为 1。',
        '第 20 行 `movsbl 0x19(%esp),%eax`：把 c 符号扩展为 32 位后送 EAX，结果为全 1。',
        '第 21 行 `cmp %eax,%edx`：通过将变量 b 与 c 相减来对其进行比较，标志信息记录在 EFLAGS 中。',
        '第 22 行 `setg %al`：按带符号整数比较，若大于（SF = OF 且 ZF = 0）则 AL 中置 1，否则清 0。',
        '第 9 行执行后 d = 1：根据 C 表达式中的数据类型自动转换规则，unsigned short 和 char 型都应提升为 int 型，故按带符号整数比较，结果为 b > c。',
        '两行的差别只在比较方式：第 7 行按无符号比（因为 a 是 unsigned int），第 9 行按带符号比（因为两者都提升为 int）。',
      ],
      marks: [
        '同一个 c = −1，在第 7 行里「比 a 大」，在第 9 行里「比 b 小」——差别来自比较的整数类型，不是来自 c 本身。',
        '`setb` 与 `setg` 后面都紧跟 `movzbl %al,%eax`，因为它们只写 AL 的低 8 位。',
      ],
      source: { tag: 'textbook', page: 661, bookRef: '例 4.2 解答②' },
    },
    {
      kind: 'examFocus',
      title: '真题回链：栈帧画图与局部变量位置在往年卷里怎么被考',
      items: [
        '见到「根据反汇编结果画出某函数（过程）的栈帧，要求用 EBP 和 ESP 标示底部和顶部，并标出某几个变量的位置」→ 先读序言三行定边界 → 第一步写 `push %ebp` 使 ESP 减 4、`mov %esp,%ebp` 使 EBP 指向保存的旧 EBP、`sub $n,%esp` 使 ESP 再降 n 字节。',
        '见到「标出 i / swapped / temp / sum / tmp 的位置」→ 在过程体里找形如 `movl $0,-0x4(%ebp)`、`mov %eax,-0x8(%ebp)` 的指令 → 第一步把每条写内存指令的位移量与变量名对上，位移为负表示在 EBP 之下（局部变量区）。',
        '见到「画出 main 调用某函数时包含两个函数的栈帧」→ 先画调用者的帧，再画 call 压入的返回地址，再画被调用者的帧 → 第一步把入口参数与返回地址放在调用者帧的 EBP+8、EBP+12… 与被调用者帧的 EBP+4。',
        '见到「某数组被定义为非静态局部数组 / 静态局部数组时分别存放在进程虚存空间的何处」→ 非静态局部数组在栈区（该过程的栈帧中）、静态局部数组在静态数据区 → 第一步先判「变量是不是非静态局部变量」。',
        '见到「从 main 跳到 sort 第一条指令后 R[esp] = 某值，求 sort 栈帧所在的虚拟地址范围」→ 逐行推 ESP / EBP → 第一步写「R[esp] 指向 call 压入的返回地址，`push %ebp` 后再减 4」。',
        '见到「执行某条 call 指令后 main 栈帧的状态，地址写成相对 EBP 的偏移」→ 先建立 EBP 基准 → 第一步写 EBP+0 存旧 EBP、EBP+4 存返回地址，再按 `push` / `sub` 的先后把 ESP 一路往下推。',
      ],
      intermediates: [
        'IA-32 帧内偏移的换算：相对 EBP 时局部变量为负偏移（−4、−8、…），入口参数为正偏移（+8、+12、…）；相对 ESP 时要先确定 ESP 当前指向哪一格。',
        '若序言里有 `and $0xfffffff0,%esp`，ESP 会被向下对齐到 16 字节边界，帧顶地址随之改变，但指令里写的 `k(%esp)` 偏移量不变。',
        '`sub $n,%esp` 的 n 只说明局部变量区总大小，不等于变量个数 × 4：编译器会为对齐留填充字节。',
      ],
      pitfalls: [
        '把 EBP 当成「栈帧底部的高地址端」而把 ESP 画在上面——栈向低地址增长，ESP 在低地址端。',
        '漏掉 call 压入的返回地址那一格，或把它画在被调用者帧的 EBP+0 位置（正确位置是 EBP+4）。',
        '把入口参数画进被调用者的局部变量区：入口参数在 EBP+8 及以上，局部变量在 EBP−4 及以下。',
        '把 `sub $n,%esp` 的 n 直接除以 4 当成变量个数，忽略填充与不同宽度的变量。',
        '在「静态局部数组存放在何处」这类题里答成栈区：静态局部变量不进栈帧。',
      ],
      verify: [
        '画完后反查：帧内每一格的地址都应落在 EBP（底部）与 ESP（顶部）之间，返回地址一格正好在 EBP+4。',
        '把图中每个变量格与反汇编里写它的那条指令对照，位移量应一致；不一致说明画错或漏了对齐。',
      ],
      refs: [
        'pp-2013ji-Q4-1',
        'pp-2013ji-Q4',
        'pp-2014ji-Q2-3',
        'pp-2014ji-Q2',
        'pp-2015ji-Q6-1',
        'pp-2015ji-Q6',
        'pp-2017ji-Q6-1',
        'pp-2017ji-Q6',
        'pp-2017ji-Q8-4',
        'pp-2017ji-Q8',
        'pp-2017ji-Q9-5',
        'pp-2017ji-Q9',
        'pp-2018ji-Q2-3',
        'pp-2018ji-Q2-5',
        'pp-2018ji-Q2',
        'pp-2021-Q1-1',
        'pp-2021-Q1',
        'pp-2023a-Q1-3',
        'pp-2023a-Q1',
        'pp-2024-Q4-1',
        'pp-2024-Q4',
        'pp-2024-Q6-4',
        'pp-2024-Q6',
      ],
      source: {
        tag: 'exam',
        note: 'refs 取自试卷数据中真实存在、且其 points / unitLinks 已指向 u-4-1-5 的 questionId / subId；pp-2024 为回忆稿，题干与分值未核实，pp-2024-Q6 各小问是跨卷对照而非 2024 原题',
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-4-1-5-x1',
        kind: 'choice',
        level: 1,
        prompt:
          '在实验里执行完「movl %eax, 4(%esp)」（第 11 步结束）时，栈槽表中 R[esp] 与 R[esp]+4 这两格存放的是什么？',
        options: [
          { label: 'A', text: 'R[esp] 存格式串首地址 0x8048520，R[esp]+4 存 d 的值 0' },
          { label: 'B', text: 'R[esp] 存 d 的值 0，R[esp]+4 存格式串首地址 0x8048520' },
          { label: 'C', text: 'R[esp] 存返回地址，R[esp]+4 存格式串首地址 0x8048520' },
          { label: 'D', text: 'R[esp] 存 a 的值 1，R[esp]+4 存 d 的值 0' },
        ],
        answer: 'A',
        hints: [
          'IA-32 的参数按从右到左的顺序压栈，所以第 1 个参数地址最低。',
          '例 4.2 第 17 行把格式串首地址写到 (%esp)，第 16 行把 d 写到 4(%esp)。',
        ],
        solution: [
          '第 17 行（实验中第 9 行）`movl $0x8048520,(%esp)` 把格式串 "%d\\n" 的首地址写到 R[esp]。',
          '第 16 行（实验中第 11 行）`movl %eax,4(%esp)` 把 d 的值 0 写到 R[esp]+4。',
          '返回地址要到 call 执行时才压栈，此刻还没有入栈，所以 C 不对。',
          '所以选 A。',
        ],
        keyStep: '参数按从右到左压栈，第 1 个参数在 R[esp]，第 2 个在 R[esp]+4',
        replay: { labId: 'lab-4-1-5-frame', step: 11 },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-4-1-5-x2',
        kind: 'numeric',
        level: 2,
        prompt:
          '实验初态 R[esp] = 0x1080、R[ebp] = 0x10f0。执行完 `pushl %ebp`、`movl %esp,%ebp`、`andl $0xfffffff0,%esp`、`subl $0x20,%esp` 四条指令后，ESP 的值是多少？局部变量 a 的绝对地址又是多少？（都写成十六进制，先答 ESP）',
        answer: '0x1050',
        accepted: ['0x1050', '4176'],
        unit: 'ESP 的十六进制值；a 的地址为 ESP + 0x1c',
        hints: [
          'pushl %ebp 先让 ESP 减 4；and $0xfffffff0,%esp 把 ESP 的低 4 位清零。',
          'a 相对最终 ESP 的偏移是 0x1c。',
        ],
        solution: [
          'R[esp] = 0x1080 → `pushl %ebp` → R[esp] = 0x107c。',
          '`movl %esp,%ebp` 只改 EBP，ESP 仍是 0x107c。',
          '`andl $0xfffffff0,%esp`：0x107c & 0xfffffff0 = 0x1070。',
          '`subl $0x20,%esp`：0x1070 − 0x20 = 0x1050，所以 ESP = 0x1050。',
          '局部变量 a 在 R[esp]+0x1c = 0x1050 + 0x1c = 0x106c。',
        ],
        keyStep: 'and $0xfffffff0 把 ESP 的低 4 位清零后再减 0x20',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-4-1-5-x3',
        kind: 'choice',
        level: 3,
        prompt:
          '把实验初态改成 R[esp] = 0x1090、R[ebp] = 0x10f8，重跑到第 11 步结束。此时局部变量 a 的绝对地址是多少？a 相对 R[esp] 的偏移量又是多少？',
        options: [
          { label: 'A', text: '绝对地址 0x106c，偏移量 +0x1c' },
          { label: 'B', text: '绝对地址 0x107c，偏移量 +0x1c' },
          { label: 'C', text: '绝对地址 0x107c，偏移量 +0x1a' },
          { label: 'D', text: '绝对地址 0x108c，偏移量 +0x1c' },
        ],
        answer: 'B',
        hints: [
          '绝对地址随初态变，偏移量由指令里写的 0x1c(%esp) 决定，不随初态变。',
          '新初态下：0x1090 → push → 0x108c → and → 0x1080 → sub 0x20 → 0x1060。',
        ],
        solution: [
          '新初态下 ESP 的推演：0x1090 → `pushl %ebp` → 0x108c → `andl $0xfffffff0,%esp` → 0x1080 → `subl $0x20,%esp` → 0x1060。',
          'a 写在 0x1c(%esp)，所以绝对地址 = 0x1060 + 0x1c = 0x107c。',
          '偏移量仍是 +0x1c：它来自指令操作数，与初态无关。',
          '所以选 B。',
        ],
        keyStep: '绝对地址 = 最终 ESP + 指令里写的偏移；偏移量本身不随初态改变',
        replay: {
          labId: 'lab-4-1-5-frame',
          step: 11,
          init: { registers: { ESP: 0x1090, EBP: 0x10f8 } },
        },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'cards',
      cards: [
        {
          id: 'u-4-1-5-c1',
          front: '非静态局部变量一定分配在栈帧里吗？',
          back: '通常分配在本过程的栈帧中；基本数据类型在编译优化时可能被分配到通用寄存器，但数组、结构体、联合体等复杂类型一定分配在栈帧中。',
          oneLine: '基本类型可能被优化进寄存器，复杂类型一定在栈帧里。',
          tags: ['4.1.5', '存储分配'],
          source: { tag: 'textbook', page: 659 },
        },
        {
          id: 'u-4-1-5-c2',
          front: '为什么「参数地址大于局部变量地址」能说明栈从高地址向低地址增长？',
          back: '参数在调用过程之前已存入栈中，局部变量在过程执行中才存入栈中；后入栈者地址更小，说明栈从高地址向低地址方向增长。',
          oneLine: '参数先入栈、局部变量后入栈，后入栈者地址更小。',
          tags: ['4.1.5', '栈'],
          source: { tag: 'textbook', page: 660 },
        },
        {
          id: 'u-4-1-5-c3',
          front: '能不能写 `if (&var1 < &var2)` 来判断两个局部变量的分配顺序？',
          back: '不能。C 标准明确指出，对不同变量的地址进行除 == 和 != 之外的关系运算都属于未定义行为；局部变量的分配顺序本身也属于未定义行为，不同编译器处理方式不同。',
          oneLine: '变量地址之间只允许做 == 和 !=，其余关系运算都是未定义行为。',
          tags: ['4.1.5', '未定义行为'],
          source: { tag: 'textbook', page: 660 },
        },
        {
          id: 'u-4-1-5-c4',
          front: '例 4.2 中 a、b、c、d 和 printf 的两个入口参数分别在 main 栈帧的什么位置？',
          back: 'a 在 R[esp]+0x1c、b 在 R[esp]+0x1a、c 在 R[esp]+0x19、d 在 R[esp]+0x14；printf 第 1 个入口参数（格式串 "%d\\n" 的首地址 0x8048520）在 R[esp]，第 2 个入口参数 d 在 R[esp]+4。',
          oneLine: '局部变量在 +0x14 ~ +0x1f，入口参数在 +0 与 +4。',
          tags: ['4.1.5', '例4.2', '栈帧'],
          source: { tag: 'textbook', page: 661, bookRef: '例 4.2 解答①③④、图 4.12' },
        },
        {
          id: 'u-4-1-5-c5',
          front: '例 4.2 中 c = −1，为什么第 7 行 d = 0 而第 9 行 d = 1？',
          back: '第 7 行 a 是 unsigned int，c 符号扩展成全 1 后与 a 按无符号整数比较，c > a，`setb` 得 0；第 9 行 b 是 unsigned short，与 char 都提升为 int，按带符号整数比较，b > c，`setg` 得 1。',
          oneLine: '比较方式由操作数类型决定：无符号比得 0，带符号比得 1。',
          tags: ['4.1.5', '例4.2', '类型转换'],
          source: { tag: 'textbook', page: 661, bookRef: '例 4.2 解答②' },
        },
      ],
    }
  ],
};

export default content;
