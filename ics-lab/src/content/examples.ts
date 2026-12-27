/** 独立的互动例题。顺序即展示顺序，不纳入教材单元、真题和卡片的统计。 */
export interface FeaturedExample {
  title: string;
  chapter: number;
  /** null 表示本站自编示例，避免误用列表序号作为教材习题号。 */
  exercise: number | null;
  question: string;
  description: string;
  keywords: string[];
  cover: string;
  coverAlt: string;
  href: string;
  filename: string;
  sections: { id: string; title: string; hint: string; aliases?: string[] }[];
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
];
