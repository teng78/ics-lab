import type { IconName } from '../components/Icon';
import pages from './sheet-pages.json';

interface SheetInfo {
  id: keyof typeof pages;
  title: string;
  filename: string;
  format: string;
  description: string;
  icon: IconName;
  example: string;
}

const entries: SheetInfo[] = [
  {
    id: 'ia32-registers', title: 'IA-32 寄存器位数', icon: 'cpu', format: 'A5',
    filename: 'IA-32_寄存器位数速查.pdf', example: 'ECX',
    description: '通用寄存器的高低位、段寄存器、标志位与寄存器用途',
  },
  {
    id: 'assembly', title: '汇编指令', icon: 'terminal', format: 'A4 · 开卷手抄版',
    filename: '汇编指令速查表_开卷手抄版.pdf', example: 'movl',
    description: 'IA-32 和 AT&T 语法、寻址、算术、条件跳转与函数调用',
  },
  {
    id: 'c-types', title: 'C 语言数据类型', icon: 'code', format: 'A4 上半页',
    filename: 'C语言数据类型_字节与位数速查_A4上半页.pdf', example: 'long double',
    description: 'x86 Linux 下各类型在 IA-32 和 x86-64 中的字节数与位数',
  },
];

export const sheets = entries.map(item => ({
  ...item,
  page: pages[item.id],
  href: '#/sheets/' + item.id,
  pdf: './sheets/' + item.id + '.pdf',
  preview: './sheets/' + item.id + '.svg',
}));

export type Sheet = typeof sheets[number];

export function normalizeSheetText(text: string) {
  return text.toLowerCase().replace(/\s+/g, '');
}

export function findSheetLines(sheet: Sheet, query: string) {
  const q = normalizeSheetText(query);
  return q ? sheet.page.lines.filter(line => normalizeSheetText(line.text).includes(q)) : [];
}
