import type { UnitContent } from '../types';

/**
 * 9.2.4 C标准I/O库函数（教材 PDF p1910–p1915；图 9.7 在 p1911，图 9.8 的图面在 p1911 底部、
 * 图注在 p1912 顶部，图 9.9 在 p1913，图 9.10 在 p1914–p1915）。
 * 第一个 block 是考点速览；图 9.7 / 图 9.8 按教材图面重绘为 SVG（不含外层 <svg>）。
 * 实验用 io-buffer（bufferSize 16 / chunk 16 / deviceBytes 40），params 与 u-9-2-3 的不同。
 */

/** 图 9.7 输入流缓冲区的工作原理（按教材 p1911 图面重绘）。 */
const FIG_97_SVG = `
<defs>
  <marker id="arw924a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
    <path d="M0 0 L10 5 L0 10 z" fill="#0284c7"></path>
  </marker>
  <marker id="arw924b" viewBox="0 0 10 10" refX="1" refY="5" markerWidth="6" markerHeight="6" orient="auto">
    <path d="M10 0 L0 5 L10 10 z" fill="#0284c7"></path>
  </marker>
</defs>
<g font-size="13" fill="#334155">
  <text x="60" y="40">输入流缓冲</text>
</g>
<rect x="60" y="52" width="140" height="56" fill="#e2e8f0" stroke="#94a3b8" stroke-width="1.2"></rect>
<rect x="200" y="52" width="320" height="56" fill="#dbeafe" stroke="#0284c7" stroke-width="1.4"></rect>
<g font-size="12" fill="#0f172a" text-anchor="middle">
  <text x="130" y="72">已读部分</text>
  <text x="360" y="72">未读部分</text>
</g>
<g stroke="#0284c7" stroke-width="1.2">
  <line x1="210" y1="96" x2="510" y2="96" marker-start="url(#arw924b)" marker-end="url(#arw924a)"></line>
</g>
<g font-size="11" fill="#0284c7" text-anchor="middle">
  <text x="360" y="90">(fp)-&gt;cnt</text>
</g>
<g stroke="#0284c7" stroke-width="1.4" marker-end="url(#arw924a)">
  <line x1="60" y1="134" x2="60" y2="114"></line>
  <line x1="200" y1="134" x2="200" y2="114"></line>
</g>
<g font-size="11" fill="#0f172a" text-anchor="middle">
  <text x="60" y="150">(fp)-&gt;base</text>
  <text x="200" y="150">(fp)-&gt;ptr</text>
</g>
<line x1="560" y1="212" x2="560" y2="116" stroke="#0284c7" stroke-width="1.6" marker-end="url(#arw924a)"></line>
<g font-size="11" fill="#0284c7">
  <text x="572" y="160">输入</text>
  <text x="572" y="178">预先读入缓冲区</text>
</g>
<rect x="60" y="220" width="130" height="44" fill="#e2e8f0" stroke="#94a3b8" stroke-width="1.2"></rect>
<rect x="190" y="220" width="120" height="44" fill="#f1f5f9" stroke="#94a3b8" stroke-width="1.2"></rect>
<rect x="310" y="220" width="110" height="44" fill="#dbeafe" stroke="#0284c7" stroke-width="1.2"></rect>
<rect x="420" y="220" width="180" height="44" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.2"></rect>
<g font-size="11" fill="#0f172a" text-anchor="middle">
  <text x="125" y="247">已读入并出缓冲</text>
  <text x="250" y="247">已读部分</text>
  <text x="365" y="247">未读部分</text>
  <text x="510" y="247">未缓冲部分</text>
</g>
<g font-size="13" fill="#334155">
  <text x="60" y="288">fd 文件对应的字节流</text>
</g>
<line x1="420" y1="306" x2="420" y2="270" stroke="#0284c7" stroke-width="1.4" marker-end="url(#arw924a)"></line>
<g font-size="11" fill="#0f172a">
  <text x="430" y="304">文件当前指针</text>
</g>
`;

/** 图 9.8 输出流缓冲区的工作原理（按教材 p1911 底部图面重绘）。 */
const FIG_98_SVG = `
<defs>
  <marker id="arw924c" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
    <path d="M0 0 L10 5 L0 10 z" fill="#0284c7"></path>
  </marker>
  <marker id="arw924d" viewBox="0 0 10 10" refX="1" refY="5" markerWidth="6" markerHeight="6" orient="auto">
    <path d="M10 0 L0 5 L10 10 z" fill="#0284c7"></path>
  </marker>
</defs>
<g font-size="13" fill="#334155">
  <text x="60" y="40">输出流缓冲</text>
</g>
<rect x="60" y="52" width="160" height="56" fill="#e2e8f0" stroke="#94a3b8" stroke-width="1.2"></rect>
<rect x="220" y="52" width="300" height="56" fill="#dbeafe" stroke="#0284c7" stroke-width="1.4"></rect>
<g font-size="12" fill="#0f172a" text-anchor="middle">
  <text x="140" y="72">已写部分</text>
  <text x="370" y="72">未写部分</text>
</g>
<g stroke="#0284c7" stroke-width="1.2">
  <line x1="230" y1="96" x2="510" y2="96" marker-start="url(#arw924d)" marker-end="url(#arw924c)"></line>
</g>
<g font-size="11" fill="#0284c7" text-anchor="middle">
  <text x="370" y="90">(fp)-&gt;cnt</text>
</g>
<g stroke="#0284c7" stroke-width="1.4" marker-end="url(#arw924c)">
  <line x1="60" y1="134" x2="60" y2="114"></line>
  <line x1="220" y1="134" x2="220" y2="114"></line>
</g>
<g font-size="11" fill="#0f172a" text-anchor="middle">
  <text x="60" y="150">(fp)-&gt;base</text>
  <text x="220" y="150">(fp)-&gt;ptr</text>
</g>
<line x1="560" y1="116" x2="560" y2="212" stroke="#0284c7" stroke-width="1.6" marker-end="url(#arw924c)"></line>
<g font-size="11" fill="#0284c7">
  <text x="572" y="160">输出</text>
  <text x="572" y="178">一次性写回文件中</text>
</g>
<rect x="60" y="220" width="190" height="44" fill="#e2e8f0" stroke="#94a3b8" stroke-width="1.2"></rect>
<rect x="250" y="220" width="150" height="44" fill="#f1f5f9" stroke="#94a3b8" stroke-width="1.2"></rect>
<rect x="400" y="220" width="200" height="44" fill="#dbeafe" stroke="#0284c7" stroke-width="1.2"></rect>
<g font-size="11" fill="#0f172a" text-anchor="middle">
  <text x="155" y="247">已出缓冲并写入 fd</text>
  <text x="325" y="247">已写部分</text>
  <text x="500" y="247">未写部分</text>
</g>
<g font-size="13" fill="#334155">
  <text x="60" y="288">fd 文件对应的字节流</text>
</g>
<line x1="250" y1="306" x2="250" y2="270" stroke="#0284c7" stroke-width="1.4" marker-end="url(#arw924c)"></line>
<g font-size="11" fill="#0f172a">
  <text x="260" y="304">文件当前指针</text>
</g>
`;

const content: UnitContent = {
  unitId: 'u-9-2-4',
  contentVersion: 1,
  opening: '同一个 filecopy，getc/putc 版本只做 2 次系统调用，read/write 版本却要做 2n 次 —— 差别到底在哪一行？',
  source: { tag: 'textbook', page: 1910, bookRef: '9.2.4 C标准I/O库函数' },
  requires: ['u-9-2-1', 'u-9-2-3'],
  terms: [
    { zh: '流', en: 'stream' },
    { zh: '流缓冲区', en: 'stream buffer' },
    { zh: '全缓冲', en: 'fully buffered' },
    { zh: '行缓冲', en: 'line buffered' },
    { zh: '非缓冲', en: 'no buffering' },
    { zh: '缓冲区大小', en: 'BUFSIZ' },
    { zh: '填充缓冲区', en: '_fillbuf' },
    { zh: '刷新缓冲区', en: '_flushbuf' },
    { zh: '文件结束标志', en: 'EOF' },
  ],
  blocks: [
    {
      kind: 'callout',
      tone: 'tip',
      title: '考点速览',
      items: [
        '标准 I/O 库函数基于系统级 I/O 函数实现：它把打开的文件抽象成类型为 FILE 的「流」模型，FILE 结构在 stdio.h 中定义，描述了包含文件描述符在内的一组信息。',
        '流缓冲区状态由三个字段描述：缓冲区起始地址 base、当前读写指针 ptr、剩余未读写字节数 cnt。',
        '读方向：fread 实际从缓冲区的 ptr 处读，缓冲区里的信息是预先从文件 fd 读入的；每次读操作先判断缓冲区是否还有可读信息，若没有（cnt = 0）则从 fd 读入 1024 字节（BUFSIZ = 1024）到缓冲区，ptr 设为 base、cnt 设为 1024。',
        '写方向：fwrite 实际写到输出缓冲区的 ptr 处；输出缓冲区属性有全缓冲、行缓冲、非缓冲三种，普通文件默认全缓冲，只有缓冲区满才真正写入 fd。',
        '行缓冲：若本次写入的字节流中含有换行符 \\n，则需把缓冲区内容写入 fd；非缓冲：直接把每个字符写入文件。',
        '三个标准文件的缓冲属性（p1912 的 _iob 初始化）：stdin 只读（_READ）；stdout 只写 + 行缓冲（_WRITE | _LNBUF）；stderr 只写 + 非缓冲（_WRITE | _UNBUF）。',
        '系统级 I/O 函数每调用一次就进行一次系统调用；系统调用要冲刷流水线、切换特权级、保存 / 恢复寄存器现场，还会冲刷 CPU 缓存和分支预测器中用户程序的内容，返回时这些部件对用户程序几乎处于冷启动状态 → 应尽量减少系统调用次数。引入流缓冲区的目的正是减少系统调用次数。',
        'getc 宏：大部分情况只需更新流缓冲区指针（cnt 减 1、ptr 加 1）并返回当前字符；若 cnt 减 1 后为负数，说明流缓冲区已空，此时调用 _fillbuf() 填充缓冲区。',
        '易错：调用 getc 共 n 次且 n < 1024 时只需 1 次 read 系统调用；直接调用 read() 每次只读一个字符则要 n 次 read 系统调用。',
        'fopen() 的 mode 字符：a 追加写（写入位置初始化为文件尾部）；r 只读（文件必须存在，读出位置初始化为文件头部）；w 只写（不存在则创建、否则截断到 0 字节）；+ 允许读写；b 按二进制打开（POSIX 兼容系统不区分文本 / 二进制，该字符只用于与 C89 兼容）。',
      ],
      source: { tag: 'textbook', page: 1910, bookRef: '9.2.4 C标准I/O库函数' },
    },
    {
      kind: 'p',
      text: '9.2.1 节提到标准 I/O 库函数是基于系统级 I/O 函数实现的。本节通过若干例子介绍如何基于系统级 I/O 函数实现 C 标准 I/O 库函数：先看 FILE 结构与流缓冲区怎么描述读写位置，再看 getc 宏怎样在缓冲区空时才调用 _fillbuf()，最后看 fopen() 怎样用 creat() / open() / lseek() 拼出来。',
      source: { tag: 'textbook', page: 1910 },
    },
    {
      kind: 'definition',
      id: 'def-9-2-4-stream',
      label: '定义 9.2.4-1 FILE 流模型与流缓冲区',
      text: 'C 标准 I/O 库函数将一个打开的文件抽象为一个类型为 FILE 的「流」模型。FILE 结构在头文件 stdio.h 中定义，它描述了包含文件描述符在内的一组信息。文件 fd 的流缓冲区状态由缓冲区起始地址 base、当前读写指针 ptr 以及剩余未读写字节数 cnt 来描述。标准 I/O 库函数通常用一个指向 FILE 结构的指针 fp 表示文件类型的参数。',
      counterexample:
        '系统级 I/O 函数对文件的标识是文件描述符 fd，C 标准 I/O 库函数对文件的标识是指向 FILE 结构的指针 fp —— 把两者混用是最常见的错：printf 的参数是 FILE*（stdout），write 的参数是 int fd（1）。',
      source: { tag: 'textbook', page: 1911 },
    },
    {
      kind: 'code',
      lang: 'c',
      caption: 'stdio.h 摘录（教材 p1910 图；摘自 K&R《The C Programming Language》第二版，稍有改动）',
      lines: [
        '#define NULL      0',
        '#define EOF       (-1)',
        '#define BUFSIZ    1024      /* 缓冲区大小为 1024 字节 */',
        '#define OPEN_MAX  20        /* 同时最多可打开的文件数 */',
        '',
        'typedef struct _iobuf {',
        '    int  cnt;      /* 剩余未读写字节数 */',
        '    char *ptr;     /* 当前读写指针 */',
        '    char *base;    /* 缓冲区的起始地址 */',
        '    int  flag;     /* 文件的访问模式 */',
        '    int  fd;       /* 文件描述符 */',
        '} FILE;',
        'extern FILE _iob[OPEN_MAX];',
        '',
        '#define stdin  (&_iob[0])',
        '#define stdout (&_iob[1])',
        '#define stderr (&_iob[2])',
        '',
        'enum _flags {',
        '    _READ  = 01,   /* 打开的文件可读 */',
        '    _WRITE = 02,   /* 打开的文件可写 */',
        '    _UNBUF = 04,   /* 缓冲区属性为非缓冲 */',
        '    _EOF   = 010,  /* 文件遇到结束标志 EOF */',
        '    _ERR   = 020,  /* 文件读写发生了错误 */',
        '    _LNBUF = 040   /* 缓冲区属性为行缓冲 */',
        '};',
        '',
        'int _fillbuf(FILE *);',
        'int _flushbuf(int,FILE *);',
        '',
        '#define  feof(p)   (((p)->flag & _EOF) != 0)',
        '#define  ferror(p) (((p)->flag & _ERR) != 0)',
        '#define  fileno(p) ((p)->fd)',
        '',
        '#define  getc(p)   (--(p)->cnt >= 0 ? (unsigned char)*(p)->ptr++ : _fillbuf(p))',
        '#define  putc(x,p) (--(p)->cnt >= 0 ? *(p)->ptr++=(x) : _flushbuf((x),p))',
        '',
        '#define  getchar()  getc(stdin)',
        '#define  putchar(x) putc((x), stdout)',
      ],
      note: '记牢三个数：BUFSIZ = 1024（缓冲区大小）、OPEN_MAX = 20（同时最多可打开的文件数）、EOF = -1。getc / putc 是宏，不是函数。',
      source: { tag: 'textbook', page: 1910, bookRef: 'p1910 图' },
    },
    {
      kind: 'figure',
      id: 'fig-9-7',
      caption: '图 9.7 输入流缓冲区的工作原理（按教材图面重绘）',
      viewBox: '0 0 680 312',
      svg: FIG_97_SVG,
      alt: '上方一条标「输入流缓冲」的横条被分成两段：左段「已读部分」、右段「未读部分」；未读部分内部有一条双向箭头标注 (fp)->cnt（未读部分宽度）；横条下方有两个向上的箭头，(fp)->base 指向缓冲区起始位置（横条最左端），(fp)->ptr 指向「已读部分」与「未读部分」的分界。右侧一条向上的箭头标注「输入 / 预先读入缓冲区」，从下方的横条指向上方的缓冲。下方一条标「fd 文件对应的字节流」的横条被分成四段，从左到右依次是「已读入并出缓冲」「已读部分」「未读部分」「未缓冲部分」；一个向上的箭头标注「文件当前指针」，指向「未读部分」与「未缓冲部分」的分界。',
      source: { tag: 'textbook', page: 1911, bookRef: '图 9.7' },
    },
    {
      kind: 'p',
      text: '读文件时，FILE 结构在内存中维护一个输入流缓冲区。虽然 fread() 函数的功能是从文件中读信息，但实际上是从缓冲区的 ptr 处开始读信息，而缓冲区中的信息则是预先从文件 fd 中读入的。每次执行读操作时，会先判断当前缓冲区中是否还有可读信息。若没有（即 cnt = 0），则从文件 fd 中读入 1024 字节（缓冲区大小 BUFSIZ = 1024）到缓冲区，并将 ptr 设为 base，将 cnt 设为 1024。若 fread() 函数从缓冲区读 n 字节，则 ptr 前进 n 字节，cnt 减 n。',
      source: { tag: 'textbook', page: 1911 },
    },
    {
      kind: 'definition',
      id: 'def-9-2-4-buffer-attrs',
      label: '定义 9.2.4-2 输出缓冲区的三种属性：全缓冲 / 行缓冲 / 非缓冲',
      text: '写文件时 FILE 结构在内存中维护一个输出流缓冲区，fwrite() 实际上是写到输出缓冲区的 ptr 处。输出缓冲区的属性有三种：全缓冲（fully buffered）、行缓冲（line buffered）、非缓冲（no buffering）。普通文件的缓冲区属性默认为全缓冲，只有当缓冲区满时才会将缓冲区的内容真正写入文件 fd 中。每次执行写操作时，会先判断当前缓冲区是否已写满（即 cnt = 0）；若是，则将缓冲区信息一次性写入文件 fd，并将 ptr 设为 base，将 cnt 设为 1024。对于行缓冲，若本次写入的字节流中含有换行符 \\n，则需将缓冲区的内容写入文件 fd 中。若 fwrite() 函数向缓冲区写入 n 字节，则 ptr 前进 n 字节，cnt 减 n。',
      counterexample:
        '把「行缓冲」理解成「每写一个字符就写文件」是错的：行缓冲的触发条件是缓冲区满**或**本次写入的字节流里含有 \\n；只有非缓冲才是直接把每个字符写入文件（stderr 就是这种）。',
      source: { tag: 'textbook', page: 1911 },
    },
    {
      kind: 'figure',
      id: 'fig-9-8',
      caption: '图 9.8 输出流缓冲区的工作原理（按教材 p1911 底部 / p1912 顶部的跨页图重绘）',
      viewBox: '0 0 680 312',
      svg: FIG_98_SVG,
      alt: '上方一条标「输出流缓冲」的横条被分成两段：左段「已写部分」、右段「未写部分」；未写部分内部有一条双向箭头标注 (fp)->cnt（未写部分宽度）；横条下方有两个向上的箭头，(fp)->base 指向缓冲区起始位置（横条最左端），(fp)->ptr 指向「已写部分」与「未写部分」的分界。右侧一条向下的箭头标注「输出 / 一次性写回文件中」，从上方缓冲指向下方的横条。下方一条标「fd 文件对应的字节流」的横条被分成三段，从左到右依次是「已出缓冲并写入 fd」「已写部分」「未写部分」；一个向上的箭头标注「文件当前指针」，指向「已出缓冲并写入 fd」与「已写部分」的分界。',
      source: { tag: 'textbook', page: 1911, bookRef: '图 9.8' },
    },
    {
      kind: 'code',
      lang: 'c',
      caption: '三个标准文件在 _iob 数组中的初始化（教材 p1912 图）',
      lines: [
        'FILE _iob[OPEN_MAX] = { /* stdin, stdout, stderr: */',
        '    { 0, ( char * ) 0, ( char * ) 0, _READ, 0 },',
        '    { 0, ( char * ) 0, ( char * ) 0, _WRITE | _LNBUF, 1 },',
        '    { 0, ( char * ) 0, ( char * ) 0, _WRITE | _UNBUF, 2 },',
        '};',
      ],
      note: '五个字段依次是 cnt、ptr、base、flag、fd。三个标准文件的 base、ptr、cnt 都初始化为 0。',
      source: { tag: 'textbook', page: 1912, bookRef: 'p1912 图' },
    },
    {
      kind: 'table',
      caption: '表 9.2.4-1 三个标准文件的 fd、访问模式与缓冲属性',
      head: ['标准文件', 'fd', '访问模式', '缓冲属性', '什么时候真正写入 fd'],
      rows: [
        ['stdin', '0', '只读（_READ）', '—', '—（读方向）'],
        ['stdout', '1', '只写（_WRITE）', '行缓冲（_LNBUF）', '缓冲区满，或遇到换行符 \\n'],
        ['stderr', '2', '只写（_WRITE）', '非缓冲（_UNBUF）', '直接将每个字符写入文件'],
      ],
      note: '三个标准文件的流缓冲区初始化信息相同：base、ptr、cnt 都被初始化为 0。stdio.h 中还给出了 feof()、ferror()、fileno()、getc()、putc()、getchar()、putchar() 等函数或宏的定义。',
      source: { tag: 'textbook', page: 1912 },
    },
    {
      kind: 'p',
      text: '系统级 I/O 函数的功能通过执行内核中的系统调用服务例程实现，在用户程序中每调用一次系统级 I/O 函数，就进行一次系统调用。通常系统调用的响应过程和返回过程均需要进行较多操作。首先，在硬件上，CPU 需要冲刷流水线，切换特权级；在软件上，异常处理过程需要保存 / 恢复寄存器现场。其次，操作系统需要根据系统调用号进行一系列处理，此过程不仅要执行较多指令，还会因此冲刷 CPU 缓存和分支预测器等部件中用户程序的内容，使得从系统调用返回时，上述部件对用户程序来说几乎处于冷启动状态。由此可见，每次系统调用会增加许多额外开销，故应尽量减少系统调用次数以提升程序性能。在 C 标准 I/O 库函数中引入流缓冲区的目的正是减少系统调用次数：用户程序仅需要和缓冲区交换信息，而无须每次都直接读写文件。',
      source: { tag: 'textbook', page: 1912 },
    },
    {
      kind: 'p',
      text: '从 stdio.h 中 getc() 的宏定义可看出，大部分情况下 getc() 只需要更新文件的流缓冲区指针（如 cnt 减 1、ptr 加 1）并返回缓冲区中当前所指字符即可。若 cnt 减 1 后为负数，则说明流缓冲区已空，此时调用函数 _fillbuf() 填充缓冲区。通常在第一次调用 getc() 时，需要调用 _fillbuf() 函数填充缓冲区。',
      source: { tag: 'textbook', page: 1912 },
    },
    {
      kind: 'code',
      lang: 'c',
      caption: '图 9.9 分配并填充缓冲区函数 _fillbuf() 的实现（教材 p1913 图；摘自 K&R 第二版）',
      lines: [
        '#include "syscalls.h"',
        '',
        '/* _fillbuf: allocate and fill input buffer */',
        'int _fillbuf(FILE *fp) {',
        '    int bufsize;',
        '    if ((fp ->flag & ( _READ | _EOF | _ERR)) != _READ)',
        '        return EOF;',
        '    bufsize = (fp ->flag & _UNBUF) ? 1 : BUFSIZ;',
        '    if ((fp -> base == NULL) /* no buffer yet */',
        '        if (( fp -> base = (char *) malloc(bufsize))== NULL)',
        '            return EOF; /* can\'t get buffer */',
        '    fp -> ptr = fp -> base;',
        '    fp -> cnt = read (fp->fd, fp->ptr, bufsize);',
        '    if (--fp->cnt < 0) {',
        '        if (fp->cnt == -1) fp->flag |= _EOF;',
        '        else fp->flag |= _ERR;',
        '        fp -> cnt =0;',
        '        return EOF;',
        '    }',
        '    return (unsigned char ) *fp->ptr++;',
        '}',
      ],
      note: '若文件的打开模式不是 _READ（对应 mode 为 r 的情况），就立即返回 EOF；否则通过 malloc() 分配缓冲区。一旦建立好缓冲区，_fillbuf() 就会执行 read 系统调用，读入最多 1024（BUFSIZ = 1024）字节。',
      source: { tag: 'textbook', page: 1913, bookRef: '图 9.9' },
    },
    {
      kind: 'p',
      text: '假定有一个调用 getc() 共 n 次的应用程序，第一次调用 getc() 时，实际上先通过系统调用封装函数 read() 一次性读入 1024 字节到流缓冲区，以后每次调用只需从该流缓冲区读取并返回字符即可。这样，若 n < 1024，则只需执行 1 次 read 系统调用。若应用程序直接调用 read() 且每次只读一个字符，那么应用程序就要执行 n 次 read 系统调用，增加许多额外开销。',
      source: { tag: 'textbook', page: 1912 },
    },
    {
      kind: 'example',
      id: 'ex-9-2-4-filecopy',
      label: '例 9.2 比较 filecopy() 两种实现的系统调用次数',
      text: '已知函数 filecopy() 的功能是从输入文件复制信息到输出文件，比较以下两种实现方式的系统调用次数。',
      steps: [
        '方式二（read / write 版本）每次调用 read() 和 write() 都只读写一个字符。',
        '因此当文件长度为 n 字节时，方式二共需执行 2n 次系统调用。',
        '方式一用 getc 读取输入文件中的字符，第一次读取文件时会通过 read 系统调用将最多 1024 个字符一次读入流缓冲区。',
        '以后每次读取字符时可直接从流缓冲区读入，而无须调用 read() 函数。',
        '因而若输入文件长度小于 1024 字节，则 read 和 write 系统调用都仅需 1 次。',
        '结论：显然方式二的系统调用次数更多。',
      ],
      marks: [
        '方式一的 1 次 read 系统调用不是「读一个字符」，而是 _fillbuf() 里那次读入最多 BUFSIZ = 1024 字节的 read。',
        '方式二的 2n 是「n 次 read + n 次 write」，不是 n 次。',
        '方式一「read 和 write 系统调用都仅需 1 次」的前提是输入文件长度小于 1024 字节。',
      ],
      source: { tag: 'textbook', page: 1913, bookRef: '例 9.2' },
    },
    {
      kind: 'code',
      lang: 'c',
      caption: '例 9.2 的两种 filecopy() 实现（教材 p1913）',
      lines: [
        '/* 方式一：getc / putc 版本 */',
        'void filecopy(FILE *infp, FILE *outfp) {',
        '    int c;',
        '    while ((c=getc(infp)) != EOF)',
        '        putc(c,outfp);',
        '}',
        '',
        '/* 方式二：read / write 版本 */',
        'void filecopy(int *infd, int *outfd) {',
        '    char c;',
        '    while (read(infd,&c,1) != 0)',
        '        write(outfd,&c,1);',
        '}',
      ],
      note: '方式一的参数是指向 FILE 结构的指针 fp，方式二的参数是文件描述符 fd。',
      source: { tag: 'textbook', page: 1913, bookRef: '例 9.2' },
    },
    {
      kind: 'definition',
      id: 'def-9-2-4-fopen',
      label: '定义 9.2.4-3 fopen()：用法与 mode 字符',
      text: '用法：FILE * fopen(char *name, char *mode)。功能是打开路径为 name 的文件，具体地，函数将分配一个 FILE 结构，并初始化其中的流缓冲区，返回指向该 FILE 结构的指针；若打开失败，则返回 NULL。参数 mode 指出用户程序将如何访问文件，可以是「rwab+」中的一个或多个字符构成的字符串，如 "r""w""a""a+b" 等。',
      counterexample:
        '把 mode 里的 + 当成「可执行」是错的：+（updata）表示允许读写该文件；把 b 当成「必须写」也是错的：在包含 Linux 在内的 POSIX 兼容系统上不区分文本文件和二进制文件，b 只用于与 C89 语言标准保持兼容，没有实际作用。',
      source: { tag: 'textbook', page: 1914 },
    },
    {
      kind: 'table',
      caption: '表 9.2.4-2 fopen() 的 mode 字符含义',
      head: ['字符', '含义', '对当前读写位置的影响'],
      rows: [
        ['a（append）', '追加写', '当前写入位置被初始化为文件尾部'],
        ['r（read）', '只读，文件必须存在', '当前读出位置被初始化为文件头部'],
        ['w（write）', '只写；文件不存在则自动创建，否则截断到 0 字节', '当前写入位置被初始化为文件头部'],
        ['+（updata）', '允许读写该文件', '与 r 或 w 一起使用时当前读写位置初始化为文件头部；与 a 一起使用时当前写入位置初始化为文件尾部，但当前读出位置的初始值 C 语言标准和 POSIX 标准均未定义（glibc 设为文件头部，BSD 设为文件尾部）'],
        ['b（binary）', '按二进制形式打开，否则按文本形式打开', 'POSIX 兼容系统不区分文本文件和二进制文件，该字符只用于与 C89 语言标准保持兼容，没有实际作用'],
      ],
      source: { tag: 'textbook', page: 1914 },
    },
    {
      kind: 'code',
      lang: 'c',
      caption: '图 9.10 标准 I/O 库函数 fopen() 的一种实现版本（教材 p1914–p1915 图；摘自 K&R 第二版）',
      lines: [
        '#include <fcntl.h>',
        '#include "syscalls.h"',
        '#define PERMS 0666 /* RW for owner, group, others */',
        '',
        '/* fopen: open files, return file ptr */',
        'FILE *fopen(char *name, char *mode) {',
        '    int fd;',
        '    FILE *fp;',
        '    if (*mode !=\'r\' && *mode !=\'w\' && *mode !=\'a\')',
        '        return NULL;',
        '    for (fp = _iob; fp < _iob + OPEN_MAX; fp++)',
        '        if ((fp->flag & (_READ | _WRITE )) == 0)',
        '            break;              /* found free slot */',
        '    if (fp >= _iob + OPEN_MAX ) /* no free slots */',
        '        return NULL;',
        '    if (*mode ==\'w\') fd = creat(name, PERMS);',
        '    else if (*mode ==\'a\') {',
        '        if ((fd = open(name, O_WRONLY, 0)) == -1)',
        '            fd = creat(name, PERMS);',
        '        lseek(fd, 0L, 2);',
        '    } else fd = open(name, O_RDONLY, 0);',
        '    if (fd == -1) return NULL;  /* 文件名 name 不存在 */',
        '    fp->fd = fd;',
        '    fp->cnt = 0;',
        '    fp->base = NULL;',
        '    fp->flag = (*mode ==\'r\') ? _READ : _WRITE;',
        '    return fp;',
        '}',
      ],
      note: '该示例未对所有访问模式进行处理，缺少了 b 和 + 的情况。',
      source: { tag: 'textbook', page: 1914, bookRef: '图 9.10' },
    },
    {
      kind: 'p',
      text: '图 9.10 给出的示例未对所有访问模式进行处理，缺少了 b 和 + 的情况。其中，首先检查参数 mode 是否合法，若不合法，则返回 NULL，表示打开文件失败。其次从 _iob 数组中寻找一个空闲的 FILE 项，若 _iob 数组已满，则表示该用户程序打开的文件数量已达到最大值，此时返回 NULL，表示打开文件失败。再次根据参数 mode 尝试通过不同的方式打开文件：若为 w，则用 creat() 函数打开或创建文件，此时若文件已存在，则将其截断到 0 字节。若为 a，则先尝试通过 open() 函数打开文件，打开失败时再尝试通过 creat() 函数创建文件，在该情况下，若文件已存在，open() 函数将打开成功，从而避免被 creat() 函数截断文件，再通过 lseek() 函数将当前写入位置设为文件末尾，以实现追加写的功能；若为 r，则只尝试通过 open() 函数打开文件。若上述函数出错，则返回 NULL，表示打开文件失败。最后在空闲 FILE 结构中填写文件信息，并将该 FILE 结构的指针作为 fopen() 的返回值返回。',
      source: { tag: 'textbook', page: 1915 },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-9-2-4-stdio',
        kind: 'io-buffer',
        title: '流缓冲区现场：7 次库函数调用为什么只要 4 次底层 I/O？',
        question:
          '先预测每条 getc / fread / fwrite 会触发几次底层 I/O，再逐步执行。重点看第 2、3 条 getc / fread：它们一次底层 I/O 都没触发，字节是从哪里来的？',
        tasks: [
          '第 1 次 getc(fp)：缓冲区是空的，_fillbuf() 要读多少字节进来？',
          '第 2 次 getc(fp)：cnt 还没减到 0，需要再发系统调用吗？',
          'fread(buf,1,4,fp)：缓冲区里还有多少字节可用？',
          'fread(buf,1,12,fp)：缓冲区里的 10 字节够不够？不够时补几次底层读？',
          'fwrite(buf,1,10,fp)：缓冲区里还留着 14 字节，写满才刷出 —— 这次刷了吗？刷出多少字节？',
          'fwrite(buf,1,8,fp)：为什么这次一次底层 I/O 都没触发？',
          'fwrite(buf,1,6,fp)：刷出多少字节？序列结束时还剩多少字节留在缓冲区？',
          '把 bufferSize 从 16 改成 4 再跑一遍，底层 I/O 次数变成多少？',
        ],
        params: {
          bufferSize: 16,
          chunk: 16,
          deviceBytes: 40,
          ops: [
            { kind: 'read', n: 1, label: 'getc(fp) 第 1 次' },
            { kind: 'read', n: 1, label: 'getc(fp) 第 2 次' },
            { kind: 'read', n: 4, label: 'fread(buf,1,4,fp)' },
            { kind: 'read', n: 12, label: 'fread(buf,1,12,fp)' },
            { kind: 'write', n: 10, label: 'fwrite(buf,1,10,fp)' },
            { kind: 'write', n: 8, label: 'fwrite(buf,1,8,fp)' },
            { kind: 'write', n: 6, label: 'fwrite(buf,1,6,fp)' },
          ],
        },
        notes: [
          '教学模型：用户程序只调用库函数（getc / fread / fwrite），库函数在用户空间维护一个容量为 bufferSize 字节的流缓冲区；缓冲区空（读）或满（写）时才发起底层 read() / write()。',
          '教材的 BUFSIZ = 1024；此处按比例缩小到 16 字节以便逐字节显示，结论（一次底层读服务多次库函数调用）不变。',
          '底层 I/O 一次最多处理 chunk 字节；本实验 chunk = bufferSize，所以不会出现短读 / 短写（短读见 9.2.3 的实验）。',
          '读方向：缓冲区空才发底层 read()，一次读满 bufferSize 字节；写方向：字节先进缓冲区，缓冲区满才刷出。',
          '序列结束时仍留在缓冲区里的字节不会自动写出（要 fflush 或进程结束）。',
          '本实验的「库函数调用」对应教材里的 getc / fread / fwrite，「底层 I/O」对应 _fillbuf() 里的 read 系统调用与缓冲区满时的 write 系统调用。',
          '教学简化：模拟器只有一个缓冲区，读方向还没取走的字节与写方向放进来的字节共用它（所以第 5 条 fwrite 一开始缓冲区里已有 14 字节）；真实的 FILE 结构不会让读 / 写混用同一个缓冲区。',
        ],
        source: {
          tag: 'supplement',
          page: 1911,
          note: '流缓冲区与 getc / _fillbuf 的机制取自教材 p1911–p1913；具体参数与操作序列为本站自拟',
        },
      },
    },
    {
      kind: 'examFocus',
      title: '真题回链：库函数层与系统调用层怎么分层写',
      items: [
        '见到「printf 的执行全过程」→ 按层写：C 标准 I/O 库函数 printf → write() 系统调用封装函数（若干 mov + 一条陷阱指令 int 0x80 / sysenter）→ 陷入 system_call → 按 EAX 中的系统调用号跳到 sys_write → 内核空间 I/O 软件三部分（设备无关的 I/O 软件层、设备驱动程序、中断服务程序）→ 设备与中断。',
        '见到「fread 是怎么实现的」→ fread 先看流缓冲区（cnt、ptr、base）；缓冲区空时调用 _fillbuf()，_fillbuf() 里执行 read 系统调用一次读入最多 BUFSIZ = 1024 字节；之后每次 fread 只从缓冲区拷数据，不再发系统调用。',
        '见到「为什么需要 #include <stdio.h>」→ 因为 printf / fread 等标准 I/O 库函数的声明与 FILE 结构、stdin / stdout / stderr、EOF、BUFSIZ 等宏都定义在 stdio.h 中；不包含就无法通过编译或得到正确原型。',
        '见到「printf 没有指定输出文件名，为什么显示在屏幕上」→ 每次创建进程都会预先打开三个标准文件：标准输入（fd = 0）、标准输出（fd = 1）、标准错误（fd = 2）；printf 隐含的输出文件名就是 stdout（fd = 1）。',
        '见到「给一段含 printf / fprintf(stderr, ...) 的程序问输出顺序」→ 先判缓冲属性：stdout 输出到终端时是行缓冲（遇 \\n 或缓冲区满才写），stderr 是非缓冲（每个字符直接写）；再按「谁先真正写到底层」排顺序。',
        '见到「gets 读字符串时各层的执行顺序」→ 用户程序 → gets 标准库函数 → read() 系统调用封装函数 → system_call → sys_read → 设备驱动程序（→ 中断服务程序）。',
      ],
      intermediates: [
        '系统调用号放在 EAX，system_call() 据此跳到对应的系统调用服务例程（write → sys_write，read → sys_read）。',
        'BUFSIZ = 1024、OPEN_MAX = 20、EOF = -1；getc 是宏：(--(p)->cnt >= 0) ? (unsigned char)*(p)->ptr++ : _fillbuf(p)。',
        '三个标准文件：stdin fd = 0 只读；stdout fd = 1 只写 + 行缓冲（_LNBUF）；stderr fd = 2 只写 + 非缓冲（_UNBUF）。',
      ],
      pitfalls: [
        '把 printf 直接写成「调用 write 系统调用」，漏掉库函数这一层和它与 write 之间的流缓冲区。',
        '把 stderr 当成行缓冲：stderr 是非缓冲，直接把每个字符写入文件。',
        '把行缓冲的触发条件写成「每写一个字符就写文件」：实际是缓冲区满或本次写入的字节流含 \\n。',
        '认为「第一次 printf 与第二次以后的差别在于少一次系统调用」：差别在于第一次要多做延迟绑定的重定位，系统调用次数不变。',
        '漏写内核 I/O 软件的三部分（设备无关的 I/O 软件层、设备驱动程序、中断服务程序）。',
      ],
      verify: [
        '数系统调用次数时按「底层 read() / write() 的实际发生次数」数：getc 共 n 次且 n < 1024 时只有 1 次 read；read 每次读 1 字节则是 n 次。',
        '排输出顺序题时，逐条标出「这一次写是否触发真正写到底层」，再按触发先后排序。',
      ],
      refs: [
        'pp-2013ji-Q11-1',
        'pp-2013ji-Q11-3',
        'pp-2013ji-Q12-1',
        'pp-2014ji-Q7-1',
        'pp-2014ji-Q7-2',
        'pp-2014ji-Q7-3',
        'pp-2015ji-Q12-1',
        'pp-2017ji-Q10-2',
        'pp-2018ji-Q9-1',
        'pp-2021-Q7-1',
        'pp-2023a-Q6-9',
      ],
      source: { tag: 'exam', note: 'refs 为试卷数据文件中真实存在的 questionId / subId' },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-9-2-4-x1',
        kind: 'choice',
        level: 1,
        prompt: '本单元实验里 bufferSize = 16。第 1 次 getc(fp) 已经把缓冲区填满，那么第 2 次 getc(fp) 会触发几次底层 read()？',
        options: [
          { label: 'A', text: '0 次：cnt 减 1 后仍 ≥ 0，直接从缓冲区取字符' },
          { label: 'B', text: '1 次：getc 每次调用都要读文件' },
          { label: 'C', text: '2 次：一次读 1 字节再补一次' },
          { label: 'D', text: '16 次：把缓冲区重新填一遍' },
        ],
        answer: 'A',
        hints: [
          'getc 是宏：(--(p)->cnt >= 0) ? (unsigned char)*(p)->ptr++ : _fillbuf(p)。',
          '第 1 次 getc 后缓冲区里还剩 15 字节。',
        ],
        solution: [
          '第 1 次 getc 时 cnt = 0，减 1 后为负数，所以调用 _fillbuf() 分配并填充缓冲区：一次底层 read() 读入 16 字节，cnt 设为 16。',
          '第 1 次 getc 取走 1 字节后缓冲区还剩 15 字节。',
          '第 2 次 getc：cnt 减 1 后仍 ≥ 0，直接更新 ptr 并返回当前字符，不调用 _fillbuf()，因此触发 0 次底层 read()。',
          '所以选 A。',
        ],
        keyStep: 'cnt 未减到负数时 getc 只更新 ptr，不发系统调用',
        replay: { labId: 'lab-9-2-4-stdio', step: 7 },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-9-2-4-x2',
        kind: 'numeric',
        level: 2,
        prompt: '同一实验里，fread(buf, 1, 12, fp) 这一条调用触发了几次底层 read()？',
        answer: '1',
        accepted: ['1', '一次', '1 次'],
        unit: '次',
        hints: [
          '先数缓冲区里还剩多少字节可用，再看还差多少。',
          '缓冲区空的时候才发底层 read()，而且一次读满 bufferSize。',
        ],
        solution: [
          '前面已经取走 1 + 1 + 4 = 6 字节，缓冲区里还剩 16 − 6 = 10 字节。',
          'fread 要 12 字节：先把缓冲区里的 10 字节拷出（不触发底层 I/O），还差 2 字节。',
          '此时缓冲区已空，库函数发 1 次底层 read() 读入 16 字节，再拷出 2 字节凑满 12 字节。',
          '所以这次调用共触发 1 次底层 read()。',
        ],
        keyStep: '缓冲区剩余不够时才补一次底层读，且一次读满',
        replay: { labId: 'lab-9-2-4-stdio', step: 15 },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-9-2-4-x3',
        kind: 'numeric',
        level: 2,
        prompt: '整个操作序列（2 次 getc + 2 次 fread + 3 次 fwrite）跑完，库函数调用共 7 次，底层 I/O 一共发生了几次？',
        answer: '4',
        accepted: ['4', '四次', '4 次'],
        unit: '次',
        hints: [
          '把读方向和写方向分开数：读方向是缓冲区空才发 read，写方向是缓冲区满才发 write。',
          '读方向第 1 次 getc 填满一次、fread(buf,1,12,fp) 补一次；写方向看 3 次 fwrite 累计写了多少字节。',
        ],
        solution: [
          '读方向：第 1 次 getc 触发 1 次底层 read()；第 2 次 getc 触发 0 次；fread(buf,1,4,fp) 触发 0 次；fread(buf,1,12,fp) 触发 1 次 → 合计 2 次 read。',
          '写方向：fwrite(buf,1,10,fp) 先把 2 字节放进缓冲区凑满 16/16，触发 1 次底层 write()（写出 16 字节），剩下的 8 字节放进缓冲区 → 1 次；fwrite(buf,1,8,fp) 把缓冲区从 8 填到 16 字节，但循环结束时没有剩余字节要写，不会再刷出 → 0 次；fwrite(buf,1,6,fp) 一进来缓冲区已满，先触发 1 次底层 write()（写出 16 字节），再把 6 字节放进缓冲区 → 1 次。合计 2 次 write。',
          '总底层 I/O 次数 = 2 次 read + 2 次 write = 4 次，而库函数调用是 7 次。',
        ],
        keyStep: '7 次库函数调用只对应 4 次底层 I/O，差额来自流缓冲区',
        replay: { labId: 'lab-9-2-4-stdio', step: 27 },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-9-2-4-x4',
        kind: 'numeric',
        level: 1,
        prompt:
          '例 9.2 的方式二（read / write 版本）每次只读写一个字符。若输入文件长度为 512 字节，复制完需要执行多少次系统调用？',
        answer: '1024',
        accepted: ['1024', '2n=1024'],
        unit: '次',
        hints: [
          '每次循环体里有一次 read() 和一次 write()，各是一次系统调用。',
          '文件长度为 n 字节时共需 2n 次系统调用。',
        ],
        solution: [
          '方式二每次调用 read() 和 write() 都只读写一个字符，因此当文件长度为 n 字节时，共需执行 2n 次系统调用。',
          'n = 512 时：2 × 512 = 1024 次系统调用。',
          '对照方式一：若输入文件长度小于 1024 字节，read 和 write 系统调用都仅需 1 次。',
        ],
        keyStep: '方式二系统调用次数 = 2n',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-9-2-4-x5',
        kind: 'text',
        level: 3,
        prompt:
          '为什么在 C 标准 I/O 库函数里引入流缓冲区能减少系统调用次数？请结合 getc 的宏定义、_fillbuf() 的行为，以及系统调用本身的额外开销说明。',
        hints: [
          '先写 getc 宏在缓冲区非空时做了什么、缓冲区空时做了什么。',
          '再写一次系统调用在硬件和软件上各有哪些额外开销。',
        ],
        solution: [
          'getc 是宏：(--(p)->cnt >= 0) ? (unsigned char)*(p)->ptr++ : _fillbuf(p)。大部分情况下只需更新流缓冲区指针（cnt 减 1、ptr 加 1）并返回当前字符；只有 cnt 减 1 后为负数（流缓冲区已空）时才调用 _fillbuf()。',
          '_fillbuf() 先检查打开模式是不是 _READ，再通过 malloc() 分配缓冲区，一旦建立好缓冲区就执行 read 系统调用，一次读入最多 1024（BUFSIZ = 1024）字节，并设置 ptr 与 cnt。',
          '因此调用 getc 共 n 次且 n < 1024 时，只需 1 次 read 系统调用；若直接调用 read() 且每次只读一个字符，则要 n 次 read 系统调用。',
          '系统调用开销：硬件上 CPU 需要冲刷流水线、切换特权级；软件上异常处理过程需要保存 / 恢复寄存器现场；操作系统还要根据系统调用号做一系列处理，并因此冲刷 CPU 缓存和分支预测器中用户程序的内容，使返回时这些部件对用户程序几乎处于冷启动状态。所以每次系统调用都会增加许多额外开销，应尽量减少系统调用次数。',
          '结论：借助流缓冲区，用户程序只和缓冲区交换信息，无须每次都直接读写文件，从而减少了系统调用次数。',
        ],
        selfCheck: [
          '写出 getc 宏「cnt 减 1 后为负才调 _fillbuf」',
          '写出 _fillbuf 用 malloc 分配缓冲区并执行一次 read，读入最多 BUFSIZ = 1024 字节',
          '写出 n < 1024 时 1 次 read 对比直接 read 每次 1 字节的 n 次',
          '写出系统调用开销：冲刷流水线、切换特权级、保存 / 恢复寄存器现场、冲刷 CPU 缓存与分支预测器',
        ],
        keyStep: '缓冲区把「每次库函数调用」摊薄成「每 1024 字节一次系统调用」',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'cards',
      cards: [
        {
          id: 'u-9-2-4-c1',
          front: '流缓冲区的状态由 FILE 结构的哪三个字段描述？各是什么含义？',
          back: 'base：缓冲区的起始地址；ptr：当前读写指针；cnt：剩余未读写字节数。读方向 cnt = 0 时从 fd 读入 BUFSIZ = 1024 字节并把 ptr 设为 base、cnt 设为 1024；fread 从缓冲区读 n 字节则 ptr 前进 n、cnt 减 n。',
          oneLine: 'base 起始、ptr 当前指针、cnt 剩余字节数。',
          tags: ['9.2.4', '流缓冲区'],
          source: { tag: 'textbook', page: 1911 },
        },
        {
          id: 'u-9-2-4-c2',
          front: '输出缓冲区的三种属性是什么？各在什么时候真正写入 fd？',
          back: '全缓冲（fully buffered）：普通文件默认，只有缓冲区满才写入 fd；行缓冲（line buffered）：缓冲区满或本次写入的字节流含换行符 \\n 时写入 fd；非缓冲（no buffering）：直接把每个字符写入文件。stdout 是行缓冲，stderr 是非缓冲。',
          oneLine: '全缓冲 = 满才写；行缓冲 = 满或遇 \\n；非缓冲 = 每字符直写。',
          tags: ['9.2.4', '缓冲属性'],
          source: { tag: 'textbook', page: 1911 },
        },
        {
          id: 'u-9-2-4-c3',
          front: 'stdio.h 里 BUFSIZ、OPEN_MAX、EOF 分别是多少？三个标准文件的 fd 与模式？',
          back: 'BUFSIZ = 1024（缓冲区大小）、OPEN_MAX = 20（同时最多可打开的文件数）、EOF = (-1)。stdin = &_iob[0]，fd 0，只读（_READ）；stdout = &_iob[1]，fd 1，只写 + 行缓冲（_WRITE | _LNBUF）；stderr = &_iob[2]，fd 2，只写 + 非缓冲（_WRITE | _UNBUF）。',
          oneLine: '1024 / 20 / -1；stdout 行缓冲、stderr 非缓冲。',
          tags: ['9.2.4', 'stdio.h'],
          source: { tag: 'textbook', page: 1912 },
        },
        {
          id: 'u-9-2-4-c4',
          front: 'fopen() 的 mode 字符 a / r / w / + / b 各是什么含义？',
          back: 'a 追加写，当前写入位置初始化为文件尾部；r 只读，文件必须存在，当前读出位置初始化为文件头部；w 只写，文件不存在则自动创建、否则截断到 0 字节，当前写入位置初始化为文件头部；+ 允许读写该文件（与 r 或 w 一起用时读写位置初始化为文件头部，与 a 一起用时写入位置初始化为文件尾部，但读出位置初始值标准未定义：glibc 设为文件头部，BSD 设为文件尾部）；b 按二进制形式打开，POSIX 兼容系统不区分文本 / 二进制，只用于与 C89 兼容。',
          oneLine: 'a 尾部追加、r 只读、w 截断或创建、+ 可读写、b 仅为 C89 兼容。',
          tags: ['9.2.4', 'fopen'],
          source: { tag: 'textbook', page: 1914 },
        },
      ],
    },
  ],
};

export default content;
