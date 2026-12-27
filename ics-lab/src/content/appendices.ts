/** Commands are original examples to read or simulate, never sent to a shell. */
export type AppendixId = 'gcc'|'gdb';
export type CommandRow = [section:string,command:string,purpose:string,example:string];
export interface Appendix {
  id:AppendixId;
  label:string;
  title:string;
  source:string;
  lead:string;
  links:[number:string,title:string][];
  rows:CommandRow[];
}
export const appendices:Appendix[]=[
  {
    id:'gcc', label:'附录 A · GCC', title:'GCC 的常用命令行选项', source:'教材附录 A · PDF 第 2461 页',
    lead:'先问想拿到哪一种文件。只想对照 C 和汇编，停在 .s 就够了。想让两个文件互相调用，就要让它们一起经过链接。',
    links:[['1.2.2','翻译的四个阶段'],['3.1.4','机器代码的生成'],['5.1.1','编译和汇编'],['5.5.2','加载共享库']],
    rows:[
      ['编译阶段','-E','预处理后停止。展开头文件和宏，默认写到标准输出。','gcc -E demo.c -o demo.i'],
      ['编译阶段','-S','生成汇编源文件后停止，方便对照指令与 C 表达式。','gcc -S demo.c -o demo.s'],
      ['编译阶段','-c','汇编成可重定位目标文件，不执行最终链接。','gcc -c demo.c -o demo.o'],
      ['编译阶段','-o 文件名','指定主要输出文件的名字。产物类型由所选阶段决定。','gcc demo.o -o demo'],
      ['诊断与调试','-v','在构建时显示工具链版本和执行的阶段命令。','gcc -v -c demo.c'],
      ['诊断与调试','-Wall','打开一组常见诊断。名字里的 all 不表示所有可能的警告。','gcc -Wall -c demo.c'],
      ['诊断与调试','-w','抑制警告显示。排查问题时保留警告通常更有帮助。','gcc -w -c demo.c'],
      ['诊断与调试','-g','加入调试信息，便于 GDB 对应行号、函数名和变量。','gcc -g -O0 demo.c -o demo'],
      ['诊断与调试','-pg','为 gprof 收集剖析数据插入支持代码。分步构建时编译和链接都要考虑此选项。','gcc -pg demo.c -o demo'],
      ['优化','-O0','适合先沿源码逐句观察。末尾是数字 0。','gcc -O0 -g demo.c -o demo'],
      ['优化','-O 或 -O1','启用基础优化，可以比较生成的汇编有何变化。','gcc -O1 -S demo.c -o level1.s'],
      ['优化','-O2、-O3','启用更多优化。优化级别更高不保证所有程序都更快。','gcc -O2 demo.c -o demo'],
      ['优化','-Os','以控制生成代码大小为目标选择优化。','gcc -Os -c demo.c'],
      ['名字与路径','-D名字[=值]','为预处理定义宏，省去等号和值时按 1 处理。','gcc -DLIMIT=8 -E demo.c -o demo.i'],
      ['名字与路径','-I目录','增加头文件搜索目录。大写字母 I。','gcc -Iinclude -c demo.c'],
      ['名字与路径','-L目录','把目录加入链接时的库搜索路径。它不能替代运行时的搜索设置。','gcc demo.o -Llib -lshape -o demo'],
      ['名字与路径','-l名字','链接时按名字查库，例中的 shape 对应 libshape。通常让引用者出现在它前面。','gcc demo.o -lshape -o demo'],
      ['名字与路径','-fPIC 和 -shared','补充第 5 章。前者请求位置无关代码，后者链接为共享对象。','gcc -fPIC -shared shape.c -o libshape.so'],
    ],
  },
  {
    id:'gdb', label:'附录 B · GDB', title:'GDB 的常用命令', source:'教材附录 B · PDF 第 2462–2463 页',
    lead:'把高亮行读成“下一条要做什么”。程序停在调用处时，step 进函数，next 通常在当前层等它返回。用同一段小程序亲手走两种路径。',
    links:[['3.2.2','寄存器组织'],['4.1.4','调用栈与递归'],['4.1.5','局部变量'],['7.7.4','内存访问检查']],
    rows:[
      ['准备','gdb 文件名','在终端启动 GDB 并读入自己的调试程序。下面其他命令在 GDB 内使用。','gdb ./demo'],
      ['准备','help','查看命令语法与参数。','help break'],
      ['准备','file','在 GDB 内选择要调试的文件并读入符号。','file ./demo'],
      ['准备','run / r','从头启动，可附程序参数。若当前已有进程，需留意重新启动提示。','run red blue'],
      ['准备','list / l','按函数、文件行号、相对位置或指令地址查源码。','list demo.c:6'],
      ['断点','break / b','在可执行行、函数或地址处设断点。运行到这里先停下。','break twice'],
      ['断点','break … if','只在条件满足时停下，适合观察循环中特定一轮。','break demo.c:6 if n == 3'],
      ['断点','info breakpoints','查看断点编号、启用情况和命中记录。','info breakpoints'],
      ['断点','disable / enable','临时关掉或恢复指定编号的断点，保留设置。','disable 1'],
      ['断点','delete','删除指定的断点。编号用 info breakpoints 确认。','delete 1'],
      ['断点','watch','在表达式值改变时暂停。变量需位于可用的作用域内。','watch n'],
      ['观察','print / p','计算并显示当前栈帧中可用的表达式。','print n'],
      ['观察','info args / info locals','分别查看当前帧中的函数参数、局部变量。','info args'],
      ['观察','info registers / info source','检查寄存器或当前源文件信息。','info registers'],
      ['观察','backtrace / bt','按调用层次查看栈帧，最上层是当前暂停处。','bt'],
      ['观察','x/NFU 地址','N 是数量，F 是显示格式，U 是单元宽度。下例按十六进制显示本例 4 字节 int 的四个字节。','x/4xb &n'],
      ['单步','step / s','推进一条源码行，有可调试的函数调用时可以进入函数。','step'],
      ['单步','next / n','通常停在当前层的下一行。被调函数里的有效断点也可能让执行先停下。','next'],
      ['单步','finish','执行到当前函数返回，回到调用者附近。','finish'],
      ['单步','continue / c','从当前暂停处继续，直到再次停下或退出。','continue'],
      ['单步','quit / q','离开调试器。','quit'],
    ],
  },
];
export function findCommands(a:Appendix,query:string,group='全部') {
  const q=query.trim().replace(/\s+/g,' ');
  return a.rows.filter(row=>(group==='全部'||row[0]===group)&&(
    !q || (a.id==='gcc'&&q.startsWith('-') ? row.slice(1).some(s=>s.includes(q))
      :row.join(' ').toLowerCase().includes(q.toLowerCase()))
  ));
}
export const appendixHref=(id:AppendixId)=>'#/sheets/'+id;
