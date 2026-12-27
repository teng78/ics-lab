import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';
import { featuredExamples } from '../src/content/examples';
import { searchExamples } from '../src/content/search';

const html = readFileSync('public/examples/stack-frame.html', 'utf8');
const source = html.match(/<script id="machine">([\s\S]*?)<\/script>/)?.[1];
if (!source) throw new Error('例题 03 缺少指令执行模块');
const machine = runInNewContext(source + '\nStackMachine', {}, { timeout: 1000 });
const { ops, asm } = machine;
const { frames, result, phases, duration } = machine.simulate();

describe('例题 03 · main 调用 func', () => {
  it('区分本站原创和教材题号，支持从搜索进入四个视图', () => {
    const example = featuredExamples[2];
    expect(example).toMatchObject({ chapter: 4, exercise: null, title: 'main 调用 func' });
    for (const [word, suffix] of [
      ['例题 03', ''], ['第三题', ''], ['push EBP', '#trace'], ['mov ebp,esp', '#trace'],
      ['main.cpp', '#code'], ['AT&T', '#code'], ['[EBP + 8]', '#frames'], ['cdecl', '#quiz'],
    ]) {
      expect(searchExamples(word)).toContainEqual(expect.objectContaining({
        href: example.href + suffix, title: expect.stringContaining('原创例题'),
      }));
    }
    expect(searchExamples('第4章第3题').some(hit => hit.href.includes('stack-frame'))).toBe(false);
  });

  it('两种汇编语法指向同一条指令，main 保留五条建帧和返回指令', () => {
    expect(ops).toHaveLength(25);
    expect([1, 2, 3, 24, 25].map(n => asm(ops[n - 1]))).toEqual([
      'push ebp', 'mov ebp, esp', 'sub esp, 16', 'leave', 'ret',
    ]);
    expect(asm(ops[1], true)).toBe('movl %esp, %ebp');
    expect(asm(ops[2], true)).toBe('subl $16, %esp');
    expect(asm(ops[9], true)).toBe('movl 8(%ebp), %eax');
    expect(asm(ops[9], false, true)).toBe('mov eax, DWORD PTR [ebp+8]');
    expect(ops.filter((o: { line: number }) => o.line === 8).map((o: { num: number }) => o.num))
      .toEqual([5, 6, 16, 17]);
  });

  it('指令边界与 IA-32 反汇编一致，call 的相对位移目标正确', () => {
    // 对照 g++ 11.4 生成的 ELF32，0x08048430 处的启动指令仅负责 call main。
    expect(frames.map((s: { eip: number }) => s.eip - 0x08048000)).toEqual([
      0x500, 0x501, 0x503, 0x506, 0x50d, 0x510, 0x4ec, 0x4ed, 0x4ef, 0x4f2, 0x4f5,
      0x4f8, 0x4fb, 0x4fe, 0x4ff, 0x515, 0x518, 0x51b, 0x522, 0x525, 0x528, 0x52a,
      0x52d, 0x530, 0x531, 0x435,
    ]);
    const call = ops[5];
    const bytes = Buffer.from(call.bytes.replaceAll(' ', ''), 'hex');
    expect(bytes[0]).toBe(0xe8);
    expect(call.address + bytes.length + bytes.readInt32LE(1)).toBe(ops[6].address);
    expect(frames[6].mem[0xfe4]).toBe(call.address + bytes.length);
    expect(frames[0].mem[0x1000]).toBe(0x08048435);
  });

  it('逐条检查 GDB 的栈顶和基址变化，区分预留空间和写入', () => {
    expect(frames.map((s: { esp: number }) => 0x1000 - s.esp)).toEqual([
      0,4,4,20,20,24,28,32,32,36,36,36,36,36,28,24,20,20,20,20,20,20,20,20,0,-4,
    ]);
    for (let i = 0; i < frames.length; i++) {
      const bp = i < 2 || i >= 24 ? 0x2000 : i >= 8 && i < 14 ? 0x0fe0 : 0x0ffc;
      expect(frames[i].ebp).toBe(bp);
    }
    expect(frames[3].mem[0xff8]).toBeUndefined();
    expect(frames[4].mem[0xff8]).toBe(5);
    expect(frames[9].mem[0xfdc]).toBeUndefined();
    const s = frames[12];
    expect([s.mem[s.ebp], s.mem[s.ebp + 4], s.mem[s.ebp + 8], s.mem[s.ebp - 4]])
      .toEqual([0xffc, 0x08048515, 5, 8]);
    expect(s.mem[0xff8]).toBe(5);
    expect(s.mem[0xff4]).toBeUndefined();
    expect(frames[17].mem[0xff4]).toBe(8);
    expect(frames[22].mem[0xfec]).toBe(9);
  });

  it('两次 leave 恢复不同的 EBP，ret 取回各自的地址，EAX 保留返回值', () => {
    expect(result[13].seq[0].after).toMatchObject({ esp: 0xfe0, ebp: 0xfe0 });
    expect(frames[14]).toMatchObject({ esp: 0xfe4, ebp: 0xffc, eax: 8 });
    expect(frames[15]).toMatchObject({ eip: 0x08048515, esp: 0xfe8, eax: 8 });
    expect(frames[16].esp).toBe(0xfec);
    expect(result[23].seq[0].after).toMatchObject({ esp: 0xffc, ebp: 0xffc });
    expect(frames[24]).toMatchObject({ esp: 0x1000, ebp: 0x2000 });
    expect(frames[25]).toMatchObject({ eip: 0x08048435, esp: 0x1004, ebp: 0x2000, eax: 9, edx: 8 });
  });

  it('任意拖动或倒退都能得到相同快照，教学分解动作连续且不更改过去的栈值', () => {
    let t = 0;
    for (const p of phases) {
      expect(p.start).toBe(t);
      expect(p.end).toBeGreaterThan(t);
      expect(p.formula).not.toMatch(/undefined|null|NaN/);
      t = p.end;
    }
    expect(t).toBe(duration);
    expect(machine.simulate().frames).toEqual(frames);
    expect(frames[0].mem).toEqual({ [0x1000]: 0x08048435 });
    expect(result[0].seq[0].after.mem[0xffc]).toBeUndefined();
    expect(result[0].seq[1].after.mem[0xffc]).toBe(0x2000);
  });
});
