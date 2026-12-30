interface ExampleSection {
  id: string;
  title: string;
  hint: string;
  aliases?: string[];
  subId?: string;
}

/** 独立的互动例题。顺序即展示顺序，不纳入教材单元、真题和卡片的统计。 */
export interface FeaturedExample {
  title: string;
  chapter: number;
  /** 章末习题号。正文例题、真题或自编示例填 null。 */
  exercise: number | null;
  textbook?: { unitId: string; label: string };
  paper?: { paperId: string; questionId: string; label: string };
  question: string;
  description: string;
  keywords: string[];
  cover: string;
  coverAlt: string;
  href: string;
  filename: string;
  sections: ExampleSection[];
  shortcuts?: ExampleSection[];
  related: string[];
}

export const featuredExamples: FeaturedExample[] = [
  {
    title: '内存图书馆',
    chapter: 7,
    exercise: 4,
    question: '从虚拟地址 067AH 读出一个 short',
    description: '跟着图 7.27 的六个箭头查 TLB、页表和 L1 Cache，再按小端序合并两个字节。',
    keywords: ['虚拟存储器', '地址转换', '物理地址', '快表', '页框', '缺页', 'PTE', '第七章第四题'],
    cover: './examples/memory-library.webp',
    coverAlt: '机器人带着借书单，经过便签、登记册和书架，找到桌上的书。',
    href: './examples/memory-library.html',
    filename: '内存图书馆-地址转换互动演示.html',
    sections: [
      { id: 'library', title: '图书馆类比', hint: '借书单、便签和书架分别代表什么？' },
      { id: 'lab', title: '地址计算', hint: '翻转地址位，比较命中和缺页。' },
      { id: 'pages', title: '二级页表', hint: '查两级表，再试读写权限。' },
      { id: 'review', title: '原题自测', hint: '核对四个小问，再做 7 道自测题。' },
    ],
    related: ['u-7-2-1', 'u-7-2-3', 'u-7-2-4', 'u-7-3-2'],
  },
  {
    title: 'CPU 的门禁卡',
    chapter: 7,
    exercise: 6,
    question: '执行一条 addl，CPU 怎样找到指令和数组元素？',
    description: '用校园卡理解分段，切换 GDT 和 LDT，观察段寄存器的隐藏部分，再算出第 6 题的两条访存路径。',
    keywords: ['第七章第六题', '分段机制', '段页式', '门禁卡', 'IA-32', '虚拟存储器', '习题6'],
    cover: './examples/segment-pass.webp',
    coverAlt: '背蓝书包的小机器人在图书馆入口刷校园卡，读卡器亮起绿勾。',
    href: './examples/segment-pass.html',
    filename: 'CPU的门禁卡-第7章第6题与分段机制.html',
    sections: [
      {
        id: 'load', title: '装入段寄存器', hint: '谁装入 DS？隐藏部分保存什么？',
        aliases: ['段寄存器', '段cache', '段缓存', '隐藏部分', '隐藏区域', '描述符cache', '段描述符cache',
          'GDTR', 'LDTR', 'CS', 'DS', 'SS', 'ES', 'FS', 'GS', '逻辑地址', '全局描述符表', '局部描述符表'],
      },
      {
        id: 'lab', title: '分段实验', hint: '用选择符查表，亲手试出越界和越权。',
        aliases: ['段选择符', '段描述符', '段表项', 'GDT', 'LDT', 'TI', 'RPL', 'CPL', 'DPL', '段基址',
          '段限界', '段内偏移', '粒度', '001B', '001F', '越界', '越权', '改表不重装'],
      },
      {
        id: 'walk', title: '取指与取数', hint: '从 a[50] 算到两级页表和指令 Cache。',
        aliases: ['线性地址', '有效地址', '0x08048C08', '0x080493C8', '0x003FCC08', '指令TLB',
          '指令Cache', '数组跨页', 'a[1200]', 'a[50]', '页目录项', '两级页表', 'CR3'],
      },
      {
        id: 'answers', title: '八问与自测', hint: '逐问核对教材答案，练习判断常见误区。',
        aliases: ['CR0', 'CR2', '缺页异常', '基址加比例变址', 'GCC', '循环指令'],
      },
    ],
    related: ['u-7-1-3', 'u-7-2-3', 'u-7-3-2', 'u-7-4'],
  },
  {
    title: 'main 调用 func',
    chapter: 4,
    exercise: null,
    question: '同一条指令 ret，为什么两次返回的地址不同？',
    description: 'main 把 5 传给 func，得到 8，最后算出 9。对照 C++ 和 25 条 IA-32 指令，逐步看两层栈帧怎样建立和撤销。',
    keywords: ['例题03', '例题3', '第三题', '第3题', '第4章', '函数调用', '过程调用', '栈帧动画', 'IA-32', '栈指针', '压栈', '出栈'],
    cover: './examples/stack-frame.webp',
    coverAlt: '小机器人将橙色的 func 托盘放到蓝色的 main 托盘上。',
    href: './examples/stack-frame.html',
    filename: 'main调用func-栈帧动画.html',
    sections: [
      { id: 'trace', title: '栈帧动画', hint: '逐条执行，在两次 leave 和 ret 之间定格。',
        aliases: ['栈帧', 'EBP', 'ESP', 'EIP', '函数栈帧', 'push ebp', 'mov ebp, esp', 'sub esp, 16', 'call', 'leave', 'ret', 'pop ebp'] },
      { id: 'code', title: 'C++ 与汇编', hint: '点一行源码，找到对应的 Intel 和 AT&T 指令。',
        aliases: ['main.cpp', 'CPP', 'func(int)', 'main 调用 func', 'AT&T', 'Intel', '汇编代码'] },
      { id: 'frames', title: '寄存器对照', hint: '比较两个帧基址和栈上的两份返回地址。',
        aliases: ['[ebp+8]', '栈顶', '帧指针', '局部变量', '返回值', '参数传递', '返回地址', '0x08048515'] },
      { id: 'quiz', title: '随堂自测', hint: '判断参数在哪一格、谁清理参数、结果往哪传。',
        aliases: ['cdecl', '调用者清栈', '函数返回'] },
    ],
    related: ['u-4-1-1', 'u-4-1-2', 'u-4-1-3', 'u-4-1-5'],
  },
  {
    title: 'IEEE 754 浮点数双向转换',
    chapter: 2,
    exercise: null,
    textbook: { unitId: 'u-2-3-3', label: '例 2.22、2.23' },
    question: '−0.75 怎样存进 32 位？尾数全 0 就一定是零吗？',
    description: '跟着教材两道单精度例题和两道双精度配套题，移动小数点、加减偏置、补回隐藏位。再翻转一位，看看无穷怎样变成 NaN。',
    keywords: ['例题04', '例题4', '第四题', '第4题', '第2章', '2.3.3', 'IEEE754', '浮点数标准', '浮点数转换', '浮点数编码', '浮点数解码', '机器数', '真值', '偏置', '隐藏位', '规格化'],
    cover: './examples/float-bits.webp',
    coverAlt: '小机器人在教室里用蓝绿色积木拼出二进制小数 10.11。',
    href: './examples/float-bits.html',
    filename: 'IEEE754浮点数双向转换-例题04.html',
    sections: [
      { id: 'f32-encode', title: 'float 编码', hint: '例 2.22 · 把 −0.75 写成 32 位机器数。',
        aliases: ['例2.22', '-0.75', '−0.75', 'BF400000H', 'float', 'binary32', '单精度', '单精度编码', '十进制转二进制', '小数转二进制', '乘2取整'] },
      { id: 'f32-decode', title: 'float 解码', hint: '例 2.23 · 还原 C0A0 0000H。',
        aliases: ['例2.23', 'C0A00000', 'C0A00000H', '单精度解码', '二进制转十进制', '二进制转小数'] },
      { id: 'f64-encode', title: 'double 编码', hint: '配套 A · 分开算 13 和 0.625。',
        aliases: ['13.625', 'double', 'binary64', '双精度', '双精度编码', '402B400000000000H', '除2取余'] },
      { id: 'f64-decode', title: 'double 解码', hint: '配套 B · 拆开 64 位，按位权求和。',
        aliases: ['-9.625', '−9.625', 'C023400000000000', 'C023400000000000H', '双精度解码', '按位权求和'] },
    ],
    shortcuts: [
      { id: 'special', title: '特殊值实验', hint: '对照阶码和尾数，区分正负零、非规格化数、无穷和 NaN。',
        aliases: ['特殊情况', '阶码全1', '阶码全0', '尾数为0', '尾数全0', '正负零', '非规格化数', '非正规数', '无穷大', '无穷', 'NaN', 'qNaN', 'sNaN', '7F800000H'] },
      { id: 'round', title: '精度与舍入', hint: '比较 0.1 在两种精度下的实际存储值，观察相邻浮点数的间距。',
        aliases: ['0.1', '16777217', '33554431', 'f_max', 'GRS', '保护位', '舍入位', '粘位', '就近舍入', '舍入到偶数', '逐级下溢', '上溢', '下溢'] },
      { id: 'quiz', title: '随堂自测', hint: '用 10 道题检查双向转换和特殊值判断。', aliases: ['浮点数自测'] },
    ],
    related: ['u-2-3-2', 'u-2-3-3', 'u-2-3-4', 'u-2-6-7'],
  },
  {
    title: '矩阵求和与 Cache 缺失率',
    chapter: 6,
    exercise: null,
    paper: { paperId: 'pp-2014ji', questionId: 'pp-2014ji-Q5', label: '2014 级 A 卷 · 第五题' },
    question: '第三问按列读，隔了 127 次访问，为什么 src[0][1] 还能命中？',
    description: '跟着 src 和 dest 的下标，看每块里的 8 个整数怎样装入同一 Cache 行。逐次检查哪些块会被替换，再算出三问的缺失率。',
    keywords: ['例题05', '例题5', '第5题', '第6章', '2014级A卷第五题', '2014级A卷第5题', '2014级第五题', '2014级第5题',
      '矩阵访问', '矩阵求和', '直接映射', 'Cache不命中率', '缓存缺失率', '高速缓存', '冷缺失', '空间局部性', 'sum1_matrix'],
    cover: './examples/cache-matrix.webp',
    coverAlt: '小机器人将蓝色和橙色的矩阵块排入 Cache。',
    href: './examples/cache-matrix.html',
    filename: '矩阵求和与Cache缺失率-例题05.html',
    sections: [
      { id: 'row64', subId: 'pp-2014ji-Q5-1', title: '第一问 · 按行读', hint: '64 × 64，两个矩阵怎样分用 1024 行？',
        aliases: ['64×64', '64x64', '按行访问'] },
      { id: 'row128', subId: 'pp-2014ji-Q5-2', title: '第二问 · 行号互换', hint: '128 × 64，换出旧块会多缺失一次吗？',
        aliases: ['128×64', '128x64', '反向行号', '块替换'] },
      { id: 'column96', subId: 'pp-2014ji-Q5-3', title: '第三问 · 按列读', hint: '64 × 96，跟踪一组 8 列共用的 128 个块。',
        aliases: ['64×96', '64x96', '按列访问', '按列遍历', '列优先', 'sum2_matrix', '2014级A卷第五题第三问', '第5题第3问'] },
      { id: 'summary', title: '三问对照', hint: '用缺失次数除以总访问次数，比较三问的结果。',
        aliases: ['缺失率计算', '缺失次数', '总访问次数'] },
    ],
    related: ['u-6-1-4', 'u-6-4-1', 'u-6-4-2', 'u-4-3-1'],
  },
];
