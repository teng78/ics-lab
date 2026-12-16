import type { UnitContent } from '../types';

/**
 * 4.4.2 缓冲区溢出攻击（教材 PDF p926–p929）。
 * 第一个 block 是考点速览；图 4.27 按教材图面重绘为 SVG（不含外层 <svg>）。
 * 本单元只讲风险原理与防御性理解：不写攻击载荷、利用步骤或任何可操作的入侵内容。
 */
const outputsFrameSvg = `
<defs>
  <marker id="arw442" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
    <path d="M0 0 L10 5 L0 10 z" fill="#475569"></path>
  </marker>
</defs>
<text x="14" y="12" font-size="11" fill="#334155">地址自上而下递减；buffer 是 char[16]，下标即相对 buffer 首地址的字节偏移</text>
<g font-size="11" fill="#0f172a">
  <rect x="140" y="22" width="220" height="24" fill="#f1f5f9" stroke="#94a3b8"></rect>
  <text x="250" y="38" text-anchor="middle">⋮</text>
  <rect x="140" y="46" width="220" height="26" fill="#e2e8f0" stroke="#94a3b8"></rect>
  <text x="250" y="63" text-anchor="middle">命令行参数首址</text>
  <rect x="140" y="72" width="220" height="26" fill="#fee2e2" stroke="#94a3b8"></rect>
  <text x="250" y="89" text-anchor="middle">返回地址</text>
  <rect x="140" y="98" width="220" height="26" fill="#fee2e2" stroke="#94a3b8"></rect>
  <text x="250" y="115" text-anchor="middle">EBP 的旧值</text>
  <rect x="140" y="124" width="220" height="26" fill="#dcfce7" stroke="#94a3b8"></rect>
  <text x="250" y="141" text-anchor="middle">buffer[15] ~ buffer[12]</text>
  <rect x="140" y="150" width="220" height="26" fill="#dcfce7" stroke="#94a3b8"></rect>
  <text x="250" y="167" text-anchor="middle">buffer[11] ~ buffer[8]</text>
  <rect x="140" y="176" width="220" height="26" fill="#dcfce7" stroke="#94a3b8"></rect>
  <text x="250" y="193" text-anchor="middle">buffer[7] ~ buffer[4]</text>
  <rect x="140" y="202" width="220" height="26" fill="#dcfce7" stroke="#94a3b8"></rect>
  <text x="250" y="219" text-anchor="middle">buffer[3] ~ buffer[0]</text>
  <rect x="140" y="228" width="220" height="26" fill="#dbeafe" stroke="#94a3b8"></rect>
  <text x="250" y="245" text-anchor="middle">M[R[ebp]+8]</text>
  <rect x="140" y="254" width="220" height="26" fill="#dbeafe" stroke="#94a3b8"></rect>
  <text x="250" y="271" text-anchor="middle">R[ebp]−16</text>
  <rect x="140" y="280" width="220" height="26" fill="#e2e8f0" stroke="#94a3b8"></rect>
  <text x="250" y="297" text-anchor="middle">从 strcpy 返回的地址</text>
  <rect x="140" y="306" width="220" height="24" fill="#f1f5f9" stroke="#94a3b8"></rect>
  <text x="250" y="322" text-anchor="middle">⋮</text>
</g>
<line x1="64" y1="124" x2="136" y2="124" stroke="#475569" stroke-width="1.5" marker-end="url(#arw442)"></line>
<text x="58" y="128" font-size="12" fill="#0f172a" text-anchor="end">EBP</text>
<path d="M366 24 h8 v72 h-8" fill="none" stroke="#0ea5e9" stroke-width="1.5"></path>
<text x="382" y="56" font-size="11" fill="#0f172a">调用过程</text>
<text x="382" y="72" font-size="11" fill="#0f172a">main 的栈帧</text>
<text x="382" y="115" font-size="11" fill="#0f172a">outputs 栈帧底部</text>
<path d="M366 126 h8 v152 h-8" fill="none" stroke="#0ea5e9" stroke-width="1.5"></path>
<text x="382" y="192" font-size="11" fill="#0f172a">16 字节的</text>
<text x="382" y="208" font-size="11" fill="#0f172a">局部变量</text>
<text x="382" y="224" font-size="11" fill="#0f172a">和 strcpy</text>
<text x="382" y="240" font-size="11" fill="#0f172a">两个实参</text>
<text x="14" y="350" font-size="10" fill="#334155">M[R[ebp]+8] 与 R[ebp]−16 两格是传给 strcpy 的两个实参的值：命令行参数首址与 buffer 首地址。</text>
`;

const content: UnitContent = {
  unitId: 'u-4-4-2',
  contentVersion: 1,
  opening: '`strcpy(buffer, str)` 之前 buffer 只有 16 个字节，strcpy 自己又不看长度——为什么命令行字符串一长，程序就不只是「输出错了」，而是会转到别的地方去执行？',
  source: { tag: 'textbook', page: 926, bookRef: '4.4.2 缓冲区溢出攻击' },
  requires: ['u-4-4-1'],
  terms: [
    { zh: '缓冲区溢出攻击', en: 'buffer overflow attack', aliases: ['buffer overrun', 'smash the stack', 'trash the stack'] },
    { zh: '缓冲区边界检查', en: 'bounds check' },
    { zh: '返回地址', en: 'return address' },
    { zh: '栈帧', en: 'stack frame' },
    { zh: '命令行参数', en: 'command-line argument', aliases: ['argv'] },
    { zh: '段错误', en: 'segmentation fault' },
    { zh: 'Morris 蠕虫', en: 'Morris worm' },
    { zh: 'suid 权限', en: 'set-user-ID' },
  ],
  blocks: [
    {
      kind: 'callout',
      tone: 'tip',
      title: '考点速览',
      items: [
        '判据：缓冲区溢出攻击是利用缓冲区溢出漏洞所进行的攻击行为。缓冲区溢出攻击可以导致程序运行失败、系统关机、系统重新启动等后果。',
        '原理：栈中分配的缓冲区发生写溢出时，被覆盖的相邻数据按地址递增方向依次是 buffer 之后的区域、EBP 的旧值、返回地址。返回地址一旦被改写，函数执行到 ret 时取到的就不是原来的返回地址，程序会转到不可预期的位置执行。',
        '根源：程序没有对作为缓冲区的数组进行越界检查。strcpy() 没有进行缓冲区边界检查，直接把 str 参数所指的内容复制到 buffer；存在同样问题的标准函数还有 strcat()、sprintf()、vsprintf()、gets()、scanf() 等。',
        '栈帧尺寸：outputs 的第 3 行 sub $0x18,%esp 在栈帧中分配了 0x18 = 24B 空间；这 24 字节是 16 字节的局部变量 buffer 加上 strcpy 的两个实参。第 6 行 lea 0xfffffff0(%ebp),%eax 的偏移量 0xfffffff0 真值为 −16，即 buffer 首地址 R[ebp]−16。',
        'strcpy 的两个实参：一个是 outputs() 的入口参数 str（存放在栈中地址为 R[ebp]+8 之处），另一个是 buffer 数组在栈中的首地址 R[ebp]−16。',
        '名称与历史：缓冲区溢出攻击的英文名称有 buffer overflow、buffer overrun、smash the stack、trash the stack、scribble the stack、mangle the stack、memory leak、overrun screw 等；第一个缓冲区溢出攻击是 Morris 蠕虫，发生在 1988 年 11 月，曾造成全世界 6000 多台网络服务器瘫痪。',
        '为什么危险：缓冲区溢出漏洞太普遍并且易于实现；被植入的攻击代码以一定的权限运行有缓冲区溢出漏洞的程序，从而得到被攻击主机的控制权。如果该程序属于 root 且有 suid 权限，攻击者就可获得一个有 root 权限的 shell。',
        '易错：不是「随便往缓冲区填内容」就能达到攻击目的——教材明确指出，随意向缓冲区填内容造成溢出一般只会出现段错误，而不能达到攻击的目的。',
        '易错：0xfffffff0 是 −16 的 32 位补码，不是无符号的大数；24 字节也不是「16 字节 buffer + 8 字节返回地址」，而是 16 字节局部变量 + strcpy 的两个实参（各 4 字节）。',
      ],
      source: { tag: 'textbook', page: 926, bookRef: '4.4.2 缓冲区溢出攻击' },
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: '本节只讲风险原理与防御',
      items: [
        '本节回答三个问题：为什么会越界、越界会破坏什么、怎么防。不给出攻击载荷、利用步骤或任何可操作的入侵内容。',
        '教材 4.4.2 用一个具体例子演示了跳转过程；本站只保留其中「栈帧里各区域的相对位置」与「写溢出的覆盖顺序」这两个防御性结论，演示跳转的代码与构造方法不收录。',
        '防御方法见 4.4.3：程序员角度（编写没有漏洞的正确代码）与编译器 / 操作系统角度（地址空间随机化、栈破坏检测、可执行代码区域限制）。',
      ],
      source: { tag: 'supplement', page: 927, note: '本站边界声明；教材 4.4.2 的演示性内容不收录' },
    },
    {
      kind: 'definition',
      id: 'def-bo-attack',
      label: '定义 4.4.2-1 缓冲区溢出攻击',
      text: '缓冲区溢出是一种非常普遍、非常危险的漏洞，在各种操作系统和应用软件中广泛存在。缓冲区溢出攻击是利用缓冲区溢出漏洞所进行的攻击行为。缓冲区溢出攻击可以导致程序运行失败、系统关机、系统重新启动等后果。如果攻击者恶意利用在栈中分配的缓冲区的写溢出，悄悄地将一个恶意代码段的首地址作为「返回地址」覆盖写到原先正确的返回地址处，那么，程序就会在执行 ret 指令时悄悄地转到恶意代码段执行，从而可以轻易取得系统特权，进行各种非法操作。',
      counterexample: '「缓冲区溢出」不等于「缓冲区溢出攻击」。前者是程序缺陷（越界访问），后者是利用这个缺陷实施的攻击行为；4.4.1 的 fun(2) 只是结果出错，并没有攻击者参与。',
      source: { tag: 'textbook', page: 926 },
    },
    {
      kind: 'p',
      text: '造成缓冲区溢出的一个原因是程序没有对作为缓冲区的数组进行越界检查。下面用教材 p927 的有漏洞函数 outputs 说明：为什么一个不检查长度的复制会把栈帧里保存的返回地址也写掉。',
      source: { tag: 'textbook', page: 927 },
    },
    {
      kind: 'code',
      lang: 'c',
      caption: '教材 p927 文件 test.c 中有漏洞的 outputs() 与调用它的 main()（教材该文件共三个函数，此处不收录用于演示跳转的第三个）',
      lines: [
        '#include <stdio.h>',
        '#include "string.h"',
        '',
        'void outputs(char *str) {',
        '    char buffer[16];',
        '    strcpy(buffer, str);',
        '    printf("%s \\n", buffer);',
        '}',
        '',
        'int main(int argc, char *argv[]) {',
        '    outputs(argv[1]);',
        '    return 0;',
        '}',
      ],
      source: { tag: 'textbook', page: 927, note: '原样转写教材 p927 的 test.c，仅保留 outputs() 与 main()' },
    },
    {
      kind: 'code',
      lang: 'asm',
      caption: '教材 p927 用反汇编工具得到的 outputs 汇编代码（IA-32，AT&T 语法，行号与教材一致）',
      lines: [
        ' 1 0x080483e4 <outputs+0>:   push   %ebp',
        ' 2 0x080483e5 <outputs+1>:   mov    %esp,%ebp',
        ' 3 0x080483e7 <outputs+3>:   sub    $0x18,%esp',
        ' 4 0x080483ea <outputs+6>:   mov    0x8(%ebp),%eax',
        ' 5 0x080483ed <outputs+9>:   mov    %eax,0x4(%esp)',
        ' 6 0x080483f1 <outputs+13>:  lea    0xfffffff0(%ebp),%eax',
        ' 7 0x080483f4 <outputs+16>:  mov    %eax,(%esp)',
        ' 8 0x080483f7 <outputs+19>:  call   0x8048330 <__gmon_start__@plt+16>',
        ' 9 0x080483fc <outputs+24>:  lea    0xfffffff0(%ebp),%eax',
        '10 0x080483ff <outputs+27>:  mov    %eax,0x4(%esp)',
        '11 0x08048403 <outputs+31>:  movl   $0x8048500,(%esp)',
        '12 0x0804840a <outputs+38>:  call   0x8048310',
        '13 0x0804840f <outputs+43>:  leave',
        '14 0x08048410 <outputs+44>:  ret',
      ],
      source: { tag: 'textbook', page: 927 },
    },
    {
      kind: 'p',
      text: '第 3 行的指令说明编译器在栈帧中分配了 0x18 = 24B 空间；在第 8 行的 call 指令调用 strcpy 函数之前，栈中存放了两个参数，一个是 outputs() 入口参数 str（存放在栈中地址为 R[ebp]+8 之处），另一个是 buffer 数组在栈中的首地址 R[ebp]−16；第 6 行指令中的偏移量为 0xfffffff0（真值为 −16）；第 12 行用 call 指令调用 printf() 函数。根据上述分析，可以画出如图 4.27 所示的 outputs 栈帧中数据的存放状态。',
      source: { tag: 'textbook', page: 927 },
    },
    {
      kind: 'figure',
      id: 'fig-4-27',
      caption: '图 4.27 outputs 栈帧中数据的存放状态（按教材图面重绘）',
      viewBox: '0 0 520 360',
      svg: outputsFrameSvg,
      alt: '一列自上而下地址递减的存储单元：最上面是省略号；接着「命令行参数首址」和「返回地址」两格；再往下是「EBP 的旧值」一格，左侧 EBP 箭头指向它的下边界，右侧标注「outputs 栈帧底部」；再往下是四格 buffer，从上到下依次是 buffer[15]~buffer[12]、buffer[11]~buffer[8]、buffer[7]~buffer[4]、buffer[3]~buffer[0]；再往下是「M[R[ebp]+8]」和「R[ebp]−16」两格；然后是「从 strcpy 返回的地址」，最下面是省略号。右侧两个方括号分别标出「调用过程 main 的栈帧」（覆盖最上面的省略号、命令行参数首址、返回地址）与「16 字节的局部变量和 strcpy 两个实参」（覆盖 buffer 的四格与 M[R[ebp]+8]、R[ebp]−16 两格）。',
      source: { tag: 'textbook', page: 928, bookRef: '图 4.27' },
    },
    {
      kind: 'table',
      caption: '表 4.4.2-1 写溢出会破坏什么：按地址递增方向的覆盖顺序',
      head: ['写入的下标', '落在栈帧的哪一格', '相对 R[ebp] 的地址', '被破坏的后果'],
      rows: [
        ['0 ~ 15', 'buffer[0] ~ buffer[15]', 'R[ebp]−16 ~ R[ebp]−1', '仍在缓冲区内，没有越界'],
        ['16 ~ 19', 'EBP 的旧值', 'R[ebp] ~ R[ebp]+3', 'outputs 的 leave 会把它弹回调用过程的 EBP，调用过程随后按错误的基址访问数据'],
        ['20 ~ 23', '返回地址', 'R[ebp]+4 ~ R[ebp]+7', 'ret 取到的不是原来的返回地址，程序会转到不可预期的位置执行'],
        ['24 ~ 27', '入口参数 str 的存放位置', 'R[ebp]+8 ~ R[ebp]+11', '调用过程传给 outputs 的参数被改'],
      ],
      note: 'buffer 是 char[16]，元素 1 字节，所以下标就是相对 buffer 首地址的字节偏移；第 3 行 sub $0x18,%esp 分配的 24 字节覆盖 R[ebp]−24..R[ebp]−1，其中低地址的 8 字节是 strcpy 的两个实参。',
      source: { tag: 'textbook', page: 928, bookRef: '图 4.27' },
    },
    {
      kind: 'definition',
      id: 'def-no-length-check',
      label: '定义 4.4.2-2 造成写溢出的直接原因：不检查长度',
      text: '造成缓冲区溢出的一个原因是程序没有对作为缓冲区的数组进行越界检查。strcpy() 函数没有进行缓冲区边界检查而直接把 str 参数所指的内容复制到 buffer，这就是写溢出的直接原因。存在这种问题的标准函数还有 strcat()、sprintf()、vsprintf()、gets()、scanf() 等。',
      counterexample: '不是「调用了 strcpy 就一定会溢出」：只有当源字符串的长度（含结束符）超过目标缓冲区容量时才会写溢出。危险在于 strcpy 自己不判断这个长度，是否越界完全由程序员事先保证。',
      source: { tag: 'textbook', page: 929 },
    },
    {
      kind: 'p',
      text: '缓冲区溢出攻击有多个英文名称：buffer overflow，buffer overrun，smash the stack，trash the stack，scribble the stack，mangle the stack，memory leak，overrun screw 等。第一个缓冲区溢出攻击是 Morris 蠕虫，发生在 1988 年 11 月，它曾造成全世界 6000 多台网络服务器瘫痪。',
      source: { tag: 'textbook', page: 929 },
    },
    {
      kind: 'p',
      text: '随意向缓冲区填内容造成溢出一般只会出现段错误，而不能达到攻击的目的。最常见的手段是通过制造缓冲区溢出使程序运行一个用户 shell，再通过 shell 执行其他命令。如果该程序属于 root 且有 suid 权限的话，攻击者就可获得一个有 root 权限的 shell，从而可对系统进行任意操作。',
      source: { tag: 'textbook', page: 929 },
    },
    {
      kind: 'p',
      text: '缓冲区溢出攻击之所以成为一种常见的安全攻击手段，是因为缓冲区溢出漏洞太普遍，并且易于实现。缓冲区溢出成为远程攻击的主要手段，其原因在于缓冲区溢出漏洞使攻击者能够植入并且执行攻击代码。被植入的攻击代码以一定的权限运行有缓冲区溢出漏洞的程序，从而得到被攻击主机的控制权。',
      source: { tag: 'textbook', page: 929 },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-4-4-2-outputs-frame',
        kind: 'bounds-demo',
        title: 'outputs 栈帧：写溢出依次覆盖了哪些相邻数据',
        question:
          '实验把 outputs 栈帧里从 buffer[0] 开始的一段空间映射成隔离的示意内存：对象 buffer 占 0x2010–0x201F，其后的相邻数据依次对应 EBP 的旧值、返回地址和入口参数 str。先预测每次访问落在哪个区域、会不会越界，再逐步执行。',
        tasks: [
          '第 1 次访问（下标 0）与第 2 次访问（下标 15）：它们都在对象内吗？「被覆盖的相邻数据」一栏显示什么？',
          '第 3 次访问（下标 16）：它是第一次越界，被覆盖的地址是哪一个？对应教材图 4.27 里的哪一格？',
          '第 4 次访问（下标 19）：与第 3 次相比地址高了几字节？这一格与第 3 次那一格合起来是什么？',
          '第 5 次访问（下标 20）与第 6 次访问（下标 23）：落在哪一格？为什么这一格被改写最危险？',
          '回到初始内存，只执行前 2 次访问：此时 EBP 的旧值和返回地址有没有被动过？',
          '对照「全部访问」表：6 次访问里有几次被判为越界？越界方向都是什么？',
        ],
        params: {
          base: 0x2000,
          size: 48,
          objectSize: 16,
          objectOffset: 16,
          accesses: [
            { index: 0, width: 1 },
            { index: 15, width: 1 },
            { index: 16, width: 1 },
            { index: 19, width: 1 },
            { index: 20, width: 1 },
            { index: 23, width: 1 },
          ],
        },
        notes: [
          '示意内存 0x2000–0x202F（48 字节）由本实验独立模拟，与真实内存无关，不会读写任何真实地址。',
          '对象 = char buffer[16]（16 字节），占 0x2010–0x201F；访问地址 = 对象起始地址 + 下标 × 1（char 元素 1 字节）。',
          '按教材图 4.27 的对应关系：R[ebp] = 0x2020；buffer[0]..buffer[15] = 0x2010..0x201F；EBP 的旧值 = 0x2020–0x2023；返回地址 = 0x2024–0x2027；入口参数 str 存放在 R[ebp]+8 = 0x2028–0x202B；0x2000–0x200F 是比 buffer 更低地址的栈空间（strcpy 的两个实参与从 strcpy 返回的地址）。',
          '每次访问写入中性的演示值，不构造任何攻击载荷；本实验只演示「写溢出会依次覆盖哪些相邻数据」，不演示跳转。',
          '教材 p927 的栈帧由第 3 行 sub $0x18,%esp 分配 24 字节，即 16 字节局部变量加 strcpy 的两个实参。',
          '越出示意内存会报错并停在该步，后续访问不再执行，不截断、不静默继续。',
        ],
        source: {
          tag: 'supplement',
          page: 928,
          note: '教材 4.4.2 给出 outputs 的 C 源程序、汇编代码与图 4.27；把栈帧映射成示意内存的 params 为本站设计，只保留防御性结论',
        },
      },
    },
    {
      kind: 'example',
      id: 'ex-4-4-2-frame',
      label: '例 4.4.2-1 手算 outputs 栈帧各区域的地址并判断越界落点',
      text: '设 outputs 栈帧的 EBP = 0x0804A000（示意值）。已知第 3 行 `sub $0x18,%esp` 在栈帧中分配 24 字节，第 6 行 `lea 0xfffffff0(%ebp),%eax` 给出 buffer 首地址。求 buffer[0]、buffer[15]、EBP 的旧值、返回地址、入口参数 str 的地址，并判断下标 16 和下标 20 的写入分别落在哪个区域。',
      steps: [
        '第 3 行 sub $0x18,%esp：栈帧大小增长 0x18 = 24 字节，即 R[ebp]−24..R[ebp]−1；教材说明这 24 字节是 16 字节的局部变量 buffer 加上 strcpy 的两个实参（各 4 字节）。',
        '第 6 行 lea 0xfffffff0(%ebp),%eax 的偏移量 0xfffffff0 真值为 −16，所以 buffer 首地址 = R[ebp] − 16 = 0x0804A000 − 16 = 0x08049FF0。',
        'buffer 是 char[16]，元素 1 字节：buffer[0] = 0x08049FF0，buffer[15] = 0x08049FF0 + 15 = 0x08049FFF，buffer 占 0x08049FF0..0x08049FFF 共 16 字节。',
        'EBP 的旧值占 R[ebp]..R[ebp]+3 = 0x0804A000..0x0804A003；返回地址占 R[ebp]+4..R[ebp]+7 = 0x0804A004..0x0804A007；入口参数 str 存放在 R[ebp]+8 = 0x0804A008。',
        '下标 16 的写入地址 = 0x08049FF0 + 16 = 0x0804A000，落在 EBP 旧值的最低字节——这是第一次越界。',
        '下标 20 的写入地址 = 0x08049FF0 + 20 = 0x0804A004，落在返回地址的最低字节。',
        '结论：strcpy() 不做缓冲区边界检查，直接把 str 所指内容复制到 buffer。写入长度一旦超过 16 字节，就会按地址递增方向依次覆盖 buffer 之后的相邻数据、EBP 的旧值、返回地址。返回地址被改写意味着 ret 取到的不是原来的返回地址——这就是缓冲区溢出攻击能够得逞的原理，也是 4.4.3 要防的东西。',
      ],
      marks: [
        '0xfffffff0 是 −16 的 32 位补码，不是无符号的大数。',
        'buffer 占 R[ebp]−16..R[ebp]−1，EBP 的旧值在 R[ebp]，返回地址在 R[ebp]+4——三者紧挨着，中间没有空隙。',
        '24 字节 = 16 字节局部变量 + strcpy 的两个实参（各 4 字节），不是「16 字节 buffer + 8 字节返回地址」。',
      ],
      source: {
        tag: 'textbook',
        page: 927,
        bookRef: '图 4.27',
        note: '栈帧尺寸、偏移量与两个实参取自教材 p927；EBP 取示意值，逐步手算为本站整理',
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-4-4-2-x1',
        kind: 'choice',
        level: 1,
        prompt: 'outputs 的第 3 行 `sub $0x18,%esp` 在栈帧中分配了多大空间？由哪两部分组成？',
        options: [
          { label: 'A', text: '24 字节 = 16 字节的局部变量 buffer + strcpy 的两个实参' },
          { label: 'B', text: '16 字节 = 局部变量 buffer' },
          { label: 'C', text: '24 字节 = 16 字节 buffer + 8 字节返回地址' },
          { label: 'D', text: '18 字节（0x18 按十进制算）' },
        ],
        answer: 'A',
        hints: [
          '0x18 = 24，不是 18。',
          '教材图 4.27 的右侧括号标出了这 24 字节的组成。',
        ],
        solution: [
          '第 3 行 sub $0x18,%esp 说明编译器在栈帧中分配了 0x18 = 24B 空间。',
          '教材图 4.27 用括号标出：这 24 字节是「16 字节的局部变量和 strcpy 两个实参」，即 buffer[0..15] 的 16 字节加上传给 strcpy 的两个实参各 4 字节。',
          '所以选 A。返回地址不在这个 24 字节里，它在 R[ebp]+4。',
        ],
        keyStep: '0x18 = 24 字节 = 16 字节局部变量 + 两个实参',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-4-4-2-x2',
        kind: 'multi',
        level: 2,
        prompt: '下列标准库函数中，哪些不做长度检查、容易造成写溢出（教材 p929 列出的清单）？',
        options: [
          { label: 'A', text: 'strcpy()' },
          { label: 'B', text: 'strcat()' },
          { label: 'C', text: 'sprintf()' },
          { label: 'D', text: 'vsprintf()' },
          { label: 'E', text: 'gets()' },
          { label: 'F', text: 'scanf()' },
          { label: 'G', text: 'strncpy()' },
          { label: 'H', text: 'snprintf()' },
        ],
        answer: 'A,B,C,D,E,F',
        hints: [
          '教材 p929：strcpy() 没有进行缓冲区边界检查；存在这种问题的标准函数还有 strcat()、sprintf()、vsprintf()、gets()、scanf() 等。',
          '带长度参数的函数不在这个清单里。',
        ],
        solution: [
          'A 正确：strcpy() 没有进行缓冲区边界检查而直接把 str 参数所指的内容复制到 buffer。',
          'B、C、D、E、F 正确：教材列出的同类函数还有 strcat()、sprintf()、vsprintf()、gets()、scanf()。',
          'G、H 不选：strncpy()、snprintf() 带长度参数，教材没有把它们列入该清单。',
          '所以选 A、B、C、D、E、F。',
        ],
        keyStep: '不检查输入长度的库函数清单',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-4-4-2-x3',
        kind: 'numeric',
        level: 2,
        prompt: '在实验的示意内存里（对象 buffer 占 0x2010–0x201F），下标 20 的那次访问写入的地址是多少（十六进制）？',
        answer: '0x2024',
        accepted: ['0x2024', '8228'],
        unit: '字节地址（示意内存）',
        hints: [
          '访问地址 = 对象起始地址 + 下标 × 元素字节数。',
          'buffer 是 char 数组，元素 1 字节，所以下标就是字节偏移。',
        ],
        solution: [
          '访问地址 = 0x2010 + 20 × 1 = 0x2024。',
          '按教材图 4.27 的对应关系，R[ebp] = 0x2020，EBP 的旧值占 0x2020–0x2023，返回地址占 0x2024–0x2027，所以 0x2024 是返回地址的最低字节。',
          '实验里第 5 次访问就是它；这也是为什么「返回地址被改写」是写溢出里最危险的一步。',
        ],
        keyStep: '下标 20 落在返回地址的最低字节',
        replay: { labId: 'lab-4-4-2-outputs-frame', step: 5 },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-4-4-2-x4',
        kind: 'choice',
        level: 3,
        prompt: '写溢出时，被覆盖的相邻数据按地址递增方向依次是？',
        options: [
          { label: 'A', text: 'buffer 之后的相邻数据 → EBP 的旧值 → 返回地址' },
          { label: 'B', text: '返回地址 → EBP 的旧值 → buffer 之后的相邻数据' },
          { label: 'C', text: '只覆盖 buffer 之后的第一个字节，不会碰到 EBP 的旧值' },
          { label: 'D', text: '覆盖顺序取决于编译器，没有固定次序' },
        ],
        answer: 'A',
        hints: [
          '栈向低地址增长，写入从 buffer 首地址向高地址推进。',
          '图 4.27 里 buffer 的上方紧挨着 EBP 的旧值，再往上是返回地址。',
        ],
        solution: [
          'buffer 占 R[ebp]−16..R[ebp]−1；写入从 buffer 首地址开始向高地址推进，越过 buffer 上界后先碰到 EBP 的旧值（R[ebp]..R[ebp]+3），再往上就是返回地址（R[ebp]+4..R[ebp]+7）。',
          '所以顺序是 buffer 之后的相邻数据 → EBP 的旧值 → 返回地址，选 A。',
          '实验里下标 16 覆盖 EBP 旧值的第 0 字节、下标 20 覆盖返回地址的第 0 字节，正好是这个顺序。',
        ],
        keyStep: '越界写按地址递增方向依次覆盖',
        replay: { labId: 'lab-4-4-2-outputs-frame', step: 6 },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-4-4-2-x5',
        kind: 'judge',
        level: 3,
        prompt: '判断：随意向缓冲区填内容造成溢出，一般就能达到攻击的目的。',
        answer: 'false',
        hints: ['教材 p929 区分了「随便填」和「有目的地构造」。', '想一想只破坏数据但没改返回地址时程序会怎样。'],
        solution: [
          '错误。教材 p929 明确指出：随意向缓冲区填内容造成溢出一般只会出现段错误，而不能达到攻击的目的。',
          '攻击之所以成为常见手段，是因为缓冲区溢出漏洞太普遍且易于实现——被植入的攻击代码以一定的权限运行有漏洞的程序，从而得到被攻击主机的控制权。',
          '这也从反面说明防御的重点是「不让越界写发生」和「不让被改写的返回地址起作用」，见 4.4.3。',
        ],
        keyStep: '随意填充一般只导致段错误',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'cards',
      cards: [
        {
          id: 'u-4-4-2-c1',
          front: '什么是缓冲区溢出攻击？可能造成哪些后果？',
          back: '缓冲区溢出攻击是利用缓冲区溢出漏洞所进行的攻击行为。缓冲区溢出攻击可以导致程序运行失败、系统关机、系统重新启动等后果。',
          oneLine: '利用溢出漏洞实施的攻击，后果从程序崩溃到系统重启。',
          tags: ['4.4.2', '缓冲区溢出攻击'],
          source: { tag: 'textbook', page: 926 },
        },
        {
          id: 'u-4-4-2-c2',
          front: '为什么 strcpy 会造成写溢出？还有哪些标准函数有同样问题？',
          back: 'strcpy() 没有进行缓冲区边界检查而直接把 str 参数所指的内容复制到 buffer。存在这种问题的标准函数还有 strcat()、sprintf()、vsprintf()、gets()、scanf() 等。',
          oneLine: '不检查输入长度的库函数是写溢出的直接原因。',
          tags: ['4.4.2', '库函数'],
          source: { tag: 'textbook', page: 929 },
        },
        {
          id: 'u-4-4-2-c3',
          front: 'outputs 栈帧里从低地址到高地址依次是什么？',
          back: '从低地址到高地址：strcpy 的两个实参与从 strcpy 返回的地址 → buffer[0]..buffer[15]（R[ebp]−16 起 16 字节）→ EBP 的旧值（R[ebp]）→ 返回地址（R[ebp]+4）；入口参数 str 存放在 R[ebp]+8。写溢出按地址递增方向依次覆盖。',
          oneLine: 'buffer → EBP 的旧值 → 返回地址，三者紧挨着。',
          tags: ['4.4.2', '栈帧'],
          source: { tag: 'textbook', page: 928 },
        },
        {
          id: 'u-4-4-2-c4',
          front: '缓冲区溢出攻击有哪些英文名称？第一个缓冲区溢出攻击是什么？',
          back: 'buffer overflow、buffer overrun、smash the stack、trash the stack、scribble the stack、mangle the stack、memory leak、overrun screw 等。第一个缓冲区溢出攻击是 Morris 蠕虫，发生在 1988 年 11 月，它曾造成全世界 6000 多台网络服务器瘫痪。',
          oneLine: '别名一串；首个案例是 1988 年 11 月的 Morris 蠕虫。',
          tags: ['4.4.2', '历史'],
          source: { tag: 'textbook', page: 929 },
        },
      ],
    },
  ],
};

export default content;
