/** 独立的互动例题。顺序即展示顺序，不纳入教材单元、真题和卡片的统计。 */
export interface FeaturedExample {
  title: string;
  chapter: number;
  exercise: number;
  question: string;
  description: string;
  keywords: string[];
  cover: string;
  href: string;
  filename: string;
  sections: { id: string; title: string; hint: string }[];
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
];
