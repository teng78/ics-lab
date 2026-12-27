import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { sheets, findSheetLines } from '../src/content/sheets';
import { searchSheets } from '../src/content/search';

describe('速查表', () => {
  it('三份原件、预览与文字坐标一致，A4 上半页没有裁掉文字', () => {
    expect(sheets.map(s => s.filename)).toEqual([
      'IA-32_寄存器位数速查.pdf', '汇编指令速查表_开卷手抄版.pdf', 'C语言数据类型_字节与位数速查_A4上半页.pdf',
    ]);
    for (const sheet of sheets) {
      const pdf = readFileSync(resolve('public', sheet.pdf));
      expect(pdf.subarray(0, 5).toString()).toBe('%PDF-');
      expect(pdf.length).toBe(sheet.page.bytes);
      const svg = readFileSync(resolve('public', sheet.preview), 'utf8');
      expect(svg).toContain('<svg');
      expect(svg).not.toMatch(/<script|<foreignObject|href="(?!#)/i);
      expect(sheet.page.lines.every(l =>
        l.x >= 0 && l.y >= 0 && l.x + l.w <= sheet.page.width + .01 && l.y + l.h <= sheet.page.height + .01
      )).toBe(true);
      expect(findSheetLines(sheet, sheet.example).length).toBeGreaterThan(0);
    }
  });

  it('全站搜索返回原表和可定位到命中行的链接', () => {
    expect(searchSheets(' ')).toEqual([]);
    expect(searchSheets('速查表')).toHaveLength(5);
    expect(searchSheets('GDB').some(h=>h.href==='#/sheets/gdb')).toBe(true);
    expect(searchSheets('-fPIC').some(h=>h.href==='#/sheets/gcc?q=-fPIC')).toBe(true);
    for (const sheet of sheets) {
      expect(searchSheets(sheet.filename)[0].href).toBe(sheet.href);
    }
    expect(searchSheets('xmm7')[0].href).toBe('#/sheets/ia32-registers?q=xmm7');
    expect(searchSheets('MOVL')[0].href).toBe('#/sheets/assembly?q=MOVL');
    expect(searchSheets('long double')[0].href).toBe('#/sheets/c-types?q=long%20double');
  });
});
