import {describe,expect,it} from 'vitest';
import {appendices,findCommands} from '../src/content/appendices';
import {manifest} from '../src/content';
import {gccCommand,gdbMove,gdbStop} from '../src/core/algorithms/appendix';
import {unitForNumber} from '../src/content/guides';

describe('教材附录的命令与可复现轨迹',()=>{
  it('附录可回到讲义，大小写不同的选项分开匹配',()=>{
    for (const a of appendices) {
      expect(a.rows.length).toBeGreaterThan(15);
      for (const [n] of a.links) expect(manifest.unitById[unitForNumber(n)]?.hasContent).toBe(true);
    }
    expect(findCommands(appendices[0],'-S').map(row=>row[1])).toContain('-S');
    expect(findCommands(appendices[0],'-s').map(row=>row[1])).not.toContain('-S');
    expect(findCommands(appendices[1],'BREAK','断点').length).toBeGreaterThan(1);
  });
  it('GCC 的结束阶段决定输出格式，调试和宏选项可以独立组合',()=>{
    expect(gccCommand(1,'-O0',true,true,false)).toBe('gcc -S -O0 -Wall -g demo.c -o demo.s');
    expect(gccCommand(3,'-O2',false,false,true)).toBe('gcc -O2 -DLIMIT=8 demo.c -o demo');
  });
  it('GDB 在执行当前行前暂停，next 与 step 可分开走',()=>{
    expect(gdbStop(gdbMove(-1,'run',[6])).line).toBe(6);
    expect(gdbStop(gdbMove(0,'next',[6])).line).toBe(7);
    expect(gdbStop(gdbMove(1,'step',[6])).line).toBe(2);
    expect(gdbStop(gdbMove(1,'next',[6])).line).toBe(8);
    expect(gdbStop(gdbMove(1,'next',[6,2])).line).toBe(2);
    expect(gdbStop(gdbMove(2,'finish',[6])).locals).toContain('out = 6');
    expect(gdbStop(gdbMove(0,'continue',[6])).live).toBe(false);
  });
});
