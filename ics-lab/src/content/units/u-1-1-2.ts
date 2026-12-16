import type { UnitContent } from '../types';

/**
 * 1.1.2 冯·诺依曼机的基本结构（教材 PDF p22–p23，图 1.1）。
 * 第一个 block 是考点速览；图 1.1 重绘为 SVG，实验用 vn-stepper 盯住 PC / IR / MAR / MDR / ACC 的分工。
 */
const content: UnitContent = {
  unitId: 'u-1-1-2',
  contentVersion: 1,
  opening: 'CPU 要从主存读出一个 8 位字：地址、数据、读命令各走哪条线？先后顺序是什么？',
  source: { tag: 'textbook', page: 22, bookRef: '1.1.2 冯·诺依曼机的基本结构' },
  requires: ['u-1-1-1'],
  terms: [
    { zh: '主存储器', en: 'main memory', aliases: ['主存', '内存'] },
    { zh: '算术逻辑部件', en: 'Arithmetic Logic Unit', aliases: ['ALU', '运算器'] },
    { zh: '控制部件', en: 'Control Unit', aliases: ['CU', '控制器'] },
    { zh: '通用寄存器', en: 'General Purpose Register', aliases: ['GPR', '通用寄存器组', 'GPRs'] },
    { zh: '标志寄存器', en: 'flags register', aliases: ['零标志 ZF', '符号标志 SF'] },
    { zh: '指令寄存器', en: 'Instruction Register', aliases: ['IR'] },
    { zh: '程序计数器', en: 'Program Counter', aliases: ['PC'] },
    { zh: '主存地址寄存器', en: 'Memory Address Register', aliases: ['MAR'] },
    { zh: '主存数据寄存器', en: 'Memory Data Register', aliases: ['MDR'] },
    { zh: '中央处理器', en: 'Central Processing Unit', aliases: ['CPU', '处理器'] },
    { zh: '总线', en: 'bus', aliases: ['地址线', '数据线', '控制线'] },
    { zh: '主存单元地址', en: 'main memory address', aliases: ['主存地址'] },
    { zh: '输入设备', en: 'input device' },
    { zh: '输出设备', en: 'output device' },
  ],
  blocks: [
    {
      kind: 'callout',
      tone: 'tip',
      title: '考点速览',
      items: [
        '判据：见到「控制器、运算器和各类寄存器互连组成的电路」→ 这是中央处理器 CPU（简称处理器）。五大部件里的「运算器」在图 1.1 中就是 ALU。',
        '判据：PC 存的是下一条指令的地址（指令地址）；IR 临时保存刚从主存取来的指令；MAR 存 CPU 发送到地址线的主存地址；MDR 存发送到数据线或从数据线获取的信息。四个寄存器各管一段，混用就丢分。',
        '判据：ALU 两个输入端 A、B 的数据来自通用寄存器组 GPRs；ALU 结果 F 会产生标志信息（零标志 ZF、符号标志 SF 等），记录在专门的标志寄存器里。',
        '判据：总线 = 连接不同部件进行信息传输的介质，含地址线（地址信息）、数据线（数据信息）、控制线（控制信息）。CPU 访问主存时先把主存地址、读/写命令分别送到地址线、控制线，再通过数据线发送或接收数据。',
        '易错：模型机字长 8 位——主存单元、ALU、通用寄存器、IR、MDR 都是 8 位，PC 和 MAR 是 4 位（16 个主存单元）。不要把 PC 的宽度写成字长。',
        '易错：存储部件从 0 开始编号——图 1.1 中 4 个通用寄存器编号 0、1、2、3，16 个主存单元编号 0～15。',
        '易错：图 1.1 的虚线是控制信号线，实线是数据传送线；Read / Write / ALUop 这类信号走虚线。',
      ],
      source: { tag: 'textbook', page: 23, bookRef: '图 1.1 模型机的基本硬件结构' },
    },
    {
      kind: 'p',
      text: '1.1.1 给了五条原则，1.1.2 把它们落成一张硬件结构图：主存负责存放指令和数据，ALU 负责算术逻辑运算，控制部件负责自动逐条取指并译码，输入/输出设备负责人机交互。为了让「自动」成立，CPU 内部还必须有一圈寄存器——通用寄存器暂存数据，标志寄存器记下结果特征，IR 暂存指令，PC 记住下一条指令在哪，MAR / MDR 则是 CPU 与总线之间的两个接口。下面用一台教学机把这圈寄存器的分工逐一演示。',
      source: { tag: 'supplement', page: 23, note: '本站开场，部件划分依据教材 p22–p23 与图 1.1' },
    },
    {
      kind: 'definition',
      id: 'def-cpu',
      label: '定义 1.1.2-1 中央处理器（CPU）',
      text: '通常把控制器、运算器和各类寄存器互连组成的电路称为中央处理器（Central Processing Unit，CPU），简称处理器。',
      counterexample:
        'CPU 不等于运算器：运算器（ALU）只是 CPU 的一个部件；主存、输入设备和输出设备都在 CPU 之外，通过总线与 CPU 相连。',
      source: { tag: 'textbook', page: 23 },
    },
    {
      kind: 'definition',
      id: 'def-bus',
      label: '定义 1.1.2-2 总线与 MAR / MDR',
      text: '为了从主存取指令和数据，CPU 需要通过传输介质和主存相连。通常把连接不同部件进行信息传输的介质称为总线，其中包含用于传输地址信息、数据信息和控制信息的地址线、数据线和控制线。CPU 访问主存时，需先将主存地址、读/写命令分别发送到总线的地址线、控制线，然后通过数据线发送或接收数据。CPU 发送到地址线的主存地址应先存放在主存地址寄存器（MAR）中，发送到数据线或从数据线获取的信息存放在主存数据寄存器（MDR）中。',
      counterexample:
        '把「读命令」说成走数据线、把「主存地址」说成走控制线就错了：地址线走主存地址，数据线走指令字或数据，控制线走读/写命令。',
      source: { tag: 'textbook', page: 23 },
    },
    {
      kind: 'table',
      caption: '表 1.1.2-1 图 1.1 各部件的职责与模型机位宽',
      head: ['部件', '记号', '职责（教材 p22–p23）', '模型机位宽'],
      rows: [
        ['主存储器（主存 / 内存）', 'M[addr]', '存放指令和数据；每个单元都要编号，称为主存单元地址，简称主存地址', '8 位 / 单元，共 16 个单元（编号 0～15）'],
        ['算术逻辑部件（运算器）', 'ALU', '在 ALU 操作控制信号 ALUop 的控制下，对输入端 A 和 B 进行不同的运算，得到结果 F', '8 位'],
        ['控制部件（控制器）', 'CU', '自动逐条取出指令并进行译码', '—'],
        ['通用寄存器组', 'GPRs', '临时存放从主存取来的数据或运算的结果；ALU 两个输入端 A、B 的数据来自通用寄存器', '8 位，4 个，编号 0～3'],
        ['标志寄存器', '—', '记录 ALU 运算结果产生的标志信息，例如结果是否为 0（零标志 ZF）、是否为负数（符号标志 SF）', '—'],
        ['指令寄存器', 'IR', '临时保存从主存取来的指令（图 1.1 中分为 op 与 addr 两个字段）', '8 位'],
        ['程序计数器', 'PC', '在执行当前指令的过程中，自动计算出下一条指令的地址并送到 PC 中保存', '4 位'],
        ['主存地址寄存器', 'MAR', 'CPU 发送到地址线的主存地址先存放在这里', '4 位'],
        ['主存数据寄存器', 'MDR', '发送到数据线或从数据线获取的信息存放在这里', '8 位'],
        ['输入设备 / 输出设备', '—', '和用户交互', '—'],
        ['总线', '—', '连接 CPU 与主存、输入/输出设备的传输介质', '4 位地址线、8 位数据线、若干位控制线（含读/写命令线）'],
      ],
      note: '位宽一列取自教材 p24 对模型机的假定（属 1.1.3）：字长 8 位，PC 与 MAR 宽度 4 位。',
      source: { tag: 'textbook', page: 23, bookRef: '图 1.1' },
    },
    {
      kind: 'example',
      id: 'ex-1-1-2-memory-read',
      label: '例 1.1.2-1 读图 1.1：CPU 从主存读出一个字要动哪些部件',
      text: '在图 1.1 的模型机上，CPU 要从主存 6 号单元读出一个 8 位字。按教材的部件划分，依次要动哪些部件、走哪些线？反过来写一个字时顺序怎么变？',
      steps: [
        '先有地址：取指时这个地址来自 PC，取操作数时来自指令的地址码字段；地址先落到主存地址寄存器 MAR（MAR ← 地址）。',
        'MAR 的内容经地址线送到主存：地址线 ← MAR。',
        '控制器把读命令放到控制线：控制线 ← Read。地址与命令先到位，数据随后才到。',
        '主存把 6 号单元的 8 位内容放到数据线，CPU 接进主存数据寄存器 MDR：MDR ← M[6]。',
        '最后由控制器控制把 MDR 的内容送到目的地——取指阶段送 IR，取数阶段送通用寄存器（教材图 1.1 的模型机里是 GPRs）。',
        '写一个字时顺序换成：MAR ← 地址；MDR ← 要写的数据；控制线 ← Write；主存把 MDR 的内容写入该单元。',
      ],
      marks: [
        'MAR 存地址、MDR 存数据，两者不能互换。',
        '顺序是「地址 + 命令先到位，数据后到」，不是「先把数据放到线上再给地址」。',
      ],
      figure: {
        id: 'fig-1-1-model-machine',
        caption: '图 1.1 模型机的基本硬件结构（本站重绘）',
        alt: '模型机硬件结构图：CPU 内含通用寄存器组 GPRs（编号 0–3）、ALU（输入 A 与 B、输出 F、受 ALUop 控制）、标志寄存器、控制部件、指令寄存器 IR（op 与 addr 两个字段）、程序计数器 PC、主存地址寄存器 MAR、主存数据寄存器 MDR；CPU 经总线（数据线、控制线、地址线）与 16 个单元的主存相连，主存再经数据、控制、状态三类信号与输入设备和输出设备相连；虚线为控制信号线，实线为数据传送线。',
        viewBox: '0 0 670 390',
        svg: `<rect x="6" y="24" width="404" height="330" rx="6" fill="none" stroke="#64748b" stroke-dasharray="6 4"/>
<text x="18" y="44" font-size="13" fill="#334155">中央处理器（CPU）</text>
<rect x="24" y="60" width="96" height="120" fill="#f8fafc" stroke="#0ea5e9"/>
<text x="30" y="76" font-size="11" fill="#0369a1">GPRs</text>
<line x1="24" y1="84" x2="120" y2="84" stroke="#0ea5e9"/>
<line x1="24" y1="108" x2="120" y2="108" stroke="#0ea5e9"/>
<line x1="24" y1="132" x2="120" y2="132" stroke="#0ea5e9"/>
<line x1="24" y1="156" x2="120" y2="156" stroke="#0ea5e9"/>
<text x="12" y="98" font-size="10" fill="#475569">0</text>
<text x="12" y="122" font-size="10" fill="#475569">1</text>
<text x="12" y="146" font-size="10" fill="#475569">2</text>
<text x="12" y="170" font-size="10" fill="#475569">3</text>
<polygon points="40,212 112,212 96,252 56,252" fill="#f8fafc" stroke="#0ea5e9"/>
<text x="58" y="236" font-size="12" fill="#0369a1">ALU</text>
<text x="32" y="208" font-size="10" fill="#475569">A</text>
<text x="108" y="208" font-size="10" fill="#475569">B</text>
<text x="70" y="268" font-size="10" fill="#475569">F</text>
<text x="102" y="270" font-size="10" fill="#475569">ALUop</text>
<rect x="150" y="60" width="110" height="34" fill="#f8fafc" stroke="#0ea5e9"/>
<text x="156" y="82" font-size="12" fill="#0369a1">IR</text>
<line x1="182" y1="60" x2="182" y2="94" stroke="#0ea5e9"/>
<text x="192" y="82" font-size="11" fill="#475569">op</text>
<text x="220" y="82" font-size="11" fill="#475569">addr</text>
<rect x="150" y="112" width="110" height="34" fill="#f8fafc" stroke="#0ea5e9"/>
<text x="166" y="134" font-size="12" fill="#0369a1">控制部件 CU</text>
<rect x="166" y="164" width="78" height="32" fill="#f8fafc" stroke="#0ea5e9"/>
<text x="196" y="185" font-size="12" fill="#0369a1">PC</text>
<rect x="300" y="60" width="84" height="34" fill="#f8fafc" stroke="#0ea5e9"/>
<text x="326" y="82" font-size="12" fill="#0369a1">MDR</text>
<rect x="300" y="164" width="84" height="32" fill="#f8fafc" stroke="#0ea5e9"/>
<text x="326" y="185" font-size="12" fill="#0369a1">MAR</text>
<rect x="150" y="286" width="150" height="32" fill="#f8fafc" stroke="#0ea5e9"/>
<text x="158" y="307" font-size="12" fill="#0369a1">标志寄存器 ZF / SF</text>
<rect x="452" y="40" width="100" height="300" fill="#f8fafc" stroke="#0ea5e9"/>
<text x="490" y="58" font-size="12" fill="#0369a1">主存</text>
<line x1="452" y1="66" x2="552" y2="66" stroke="#0ea5e9"/>
<line x1="452" y1="82" x2="552" y2="82" stroke="#0ea5e9"/>
<line x1="452" y1="98" x2="552" y2="98" stroke="#0ea5e9"/>
<line x1="452" y1="114" x2="552" y2="114" stroke="#0ea5e9"/>
<line x1="452" y1="130" x2="552" y2="130" stroke="#0ea5e9"/>
<line x1="452" y1="146" x2="552" y2="146" stroke="#0ea5e9"/>
<line x1="452" y1="162" x2="552" y2="162" stroke="#0ea5e9"/>
<line x1="452" y1="178" x2="552" y2="178" stroke="#0ea5e9"/>
<line x1="452" y1="194" x2="552" y2="194" stroke="#0ea5e9"/>
<line x1="452" y1="210" x2="552" y2="210" stroke="#0ea5e9"/>
<line x1="452" y1="226" x2="552" y2="226" stroke="#0ea5e9"/>
<line x1="452" y1="242" x2="552" y2="242" stroke="#0ea5e9"/>
<line x1="452" y1="258" x2="552" y2="258" stroke="#0ea5e9"/>
<line x1="452" y1="274" x2="552" y2="274" stroke="#0ea5e9"/>
<line x1="452" y1="290" x2="552" y2="290" stroke="#0ea5e9"/>
<line x1="452" y1="306" x2="552" y2="306" stroke="#0ea5e9"/>
<line x1="452" y1="322" x2="552" y2="322" stroke="#0ea5e9"/>
<text x="458" y="78" font-size="10" fill="#475569">0</text>
<text x="458" y="94" font-size="10" fill="#475569">1</text>
<text x="458" y="110" font-size="10" fill="#475569">2</text>
<text x="458" y="126" font-size="10" fill="#475569">3</text>
<text x="458" y="142" font-size="10" fill="#475569">4</text>
<text x="458" y="158" font-size="10" fill="#475569">5</text>
<text x="458" y="174" font-size="10" fill="#475569">6</text>
<text x="458" y="190" font-size="10" fill="#475569">7</text>
<text x="500" y="212" font-size="12" fill="#475569">⋮</text>
<text x="454" y="302" font-size="10" fill="#475569">14</text>
<text x="454" y="318" font-size="10" fill="#475569">15</text>
<line x1="384" y1="77" x2="452" y2="77" stroke="#0ea5e9" marker-start="url(#arrow)" marker-end="url(#arrow)"/>
<text x="410" y="70" font-size="11" fill="#0369a1">数据</text>
<line x1="260" y1="129" x2="452" y2="129" stroke="#64748b" stroke-dasharray="5 3" marker-end="url(#arrowGray)"/>
<text x="410" y="122" font-size="11" fill="#475569">控制</text>
<line x1="384" y1="180" x2="452" y2="180" stroke="#0ea5e9" marker-end="url(#arrow)"/>
<text x="410" y="173" font-size="11" fill="#0369a1">地址</text>
<rect x="604" y="110" width="56" height="150" fill="#f8fafc" stroke="#0ea5e9"/>
<text x="610" y="160" font-size="11" fill="#0369a1">输入设备</text>
<text x="620" y="182" font-size="11" fill="#0369a1">和</text>
<text x="610" y="204" font-size="11" fill="#0369a1">输出设备</text>
<line x1="552" y1="130" x2="604" y2="130" stroke="#0ea5e9" marker-start="url(#arrow)" marker-end="url(#arrow)"/>
<text x="566" y="123" font-size="11" fill="#0369a1">数据</text>
<line x1="552" y1="185" x2="604" y2="185" stroke="#64748b" stroke-dasharray="5 3" marker-end="url(#arrowGray)"/>
<text x="566" y="178" font-size="11" fill="#475569">控制</text>
<line x1="552" y1="240" x2="604" y2="240" stroke="#64748b" stroke-dasharray="5 3" marker-end="url(#arrowGray)"/>
<text x="566" y="233" font-size="11" fill="#475569">状态</text>
<line x1="20" y1="368" x2="60" y2="368" stroke="#64748b" stroke-dasharray="5 3"/>
<text x="68" y="372" font-size="11" fill="#475569">控制信号线</text>
<line x1="200" y1="368" x2="240" y2="368" stroke="#0ea5e9" marker-end="url(#arrow)"/>
<text x="248" y="372" font-size="11" fill="#475569">数据传送线</text>
<defs>
<marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="#0ea5e9"/></marker>
<marker id="arrowGray" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="#64748b"/></marker>
</defs>`,
        source: { tag: 'textbook', page: 23, bookRef: '图 1.1' },
      },
      source: { tag: 'textbook', page: 23, bookRef: '图 1.1 模型机的基本硬件结构' },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-1-1-2-parts',
        kind: 'vn-stepper',
        title: '部件分工：谁存指令地址、谁存指令字、谁存数据',
        question:
          '程序把 x + y 的结果写回 z（x = 16、y = 33）。先预测每一步会改变哪些部件，再执行；每一步都对照「MAR 存地址、MDR 存数据、IR 存指令字、PC 存下一条指令地址、ACC 存数据」。',
        tasks: [
          '第 1 步 load 5#：取指阶段 MAR、IR、PC 分别变成什么？执行阶段 MAR 又变成什么？',
          '第 1 步结束时，IR 里是「指令字」还是「数据」？ACC 里呢？',
          '第 2 步 add 6#：MDR 读回的是指令还是数据？ACC 变成多少？',
          '第 3 步 store 7#：MDR 的内容从哪来？控制线上出现的是 Read 还是 Write？',
          '第 3 步之后主存哪个单元变了？PC 指向哪里？',
          '回退到第 3 步之前，确认 7 号单元恢复为 0。',
          '把 6 号单元初值改成 2A 再跑一遍，记录第 2 步结束时的 ACC。',
        ],
        params: {
          width: 8,
          instructions: [
            { text: 'load 5#  ; ACC ← M[5]（x）', opcode: 'load', operand: 5 },
            { text: 'add 6#   ; ACC ← ACC + M[6]（+ y）', opcode: 'add', operand: 6 },
            { text: 'store 7# ; M[7] ← ACC（z）', opcode: 'store', operand: 7 },
            { text: 'hlt      ; 停机', opcode: 'hlt' },
          ],
          memory: { base: 0, size: 16, bytes: { '5': [0x10], '6': [0x21], '7': [0x00] } },
        },
        notes: [
          '教学机位宽 8 位（1 个主存单元 = 1 字节），主存按字节编址，基址 0，共 16 字节；指令区占 0–3，数据区 4–15。',
          '本机是累加器结构：ALU 的一路输入固定为 ACC，另一路来自 M[addr]；教材图 1.1 的通用寄存器组 GPRs 与 R 型指令（op=0000 的 mov）未在本机实现，add 按 M 型实现为 ACC ← ACC + M[addr]。操作码 1110 = load、1111 = store 与教材图 1.2 一致。',
          '教材模型机里 PC 与 MAR 宽度 4 位、其余 8 位；本机界面统一按 8 位展示，地址范围仍只有 16 字节，位宽差异不影响结论。',
          '访存计数只统计数据区与指令区的实际读写，取指也计入；越界是运行期错误，停在当前步不截断。',
          '数据与指令在主存里形式上没有区别，界面上用底色区分只是为了让读者看清 PC 取指的位置，不是机器自带标记。',
        ],
        source: {
          tag: 'supplement',
          page: 23,
          note: '程序与初态为本站自拟；x = 16、y = 33、z = 49 的取值与教材图 1.3（p24）一致',
        },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-1-1-2-x1',
        kind: 'choice',
        level: 1,
        prompt: '下列四个寄存器的职责配对，完全正确的是？',
        options: [
          { label: 'A', text: 'PC 存当前指令字；IR 存下一条指令地址；MAR 存数据；MDR 存地址' },
          { label: 'B', text: 'PC 存下一条指令地址；IR 存从主存取来的指令；MAR 存送上地址线的主存地址；MDR 存送上或取自数据线的信息' },
          { label: 'C', text: 'PC 存主存数据；IR 存地址；MAR 存指令字；MDR 存控制命令' },
          { label: 'D', text: 'PC 存 ALU 结果标志；IR 存通用寄存器编号；MAR 存数据线内容；MDR 存地址线内容' },
        ],
        answer: 'B',
        hints: ['PC 的全名是 Program Counter：数的是「下一条指令在哪」。', 'MAR 的 M 是 Memory Address、MDR 的 D 是 Data：一个是地址，一个是数据。'],
        solution: [
          'PC 在执行当前指令的过程中自动计算出下一条指令的地址并保存。',
          'IR 临时保存从主存取来的指令；MAR 存 CPU 发送到地址线的主存地址；MDR 存发送到数据线或从数据线获取的信息。',
          '所以选 B。',
        ],
        keyStep: 'PC=指令地址，IR=指令字，MAR=地址，MDR=数据',
        replay: { labId: 'lab-1-1-2-parts', step: 0 },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-1-1-2-x2',
        kind: 'choice',
        level: 2,
        prompt:
          '在样板教学机上执行第 1 条指令 `load 5#` 完毕后，PC、IR、MAR、MDR、ACC 分别是多少？（主存 0 号单元为 1110 0101，5 号单元内容为 0001 0000）',
        options: [
          { label: 'A', text: 'PC = 1，IR = 0xE5，MAR = 5，MDR = 0x10，ACC = 16' },
          { label: 'B', text: 'PC = 0，IR = 0x10，MAR = 0，MDR = 0xE5，ACC = 0' },
          { label: 'C', text: 'PC = 1，IR = 0xE5，MAR = 0，MDR = 0x10，ACC = 16' },
          { label: 'D', text: 'PC = 5，IR = 0xE5，MAR = 5，MDR = 0xE5，ACC = 16' },
        ],
        answer: 'A',
        hints: ['取指阶段结束后 PC 已经加 1，MAR 还留着取指时的指令地址；执行阶段 MAR 被地址码覆盖。', 'IR 存指令字 1110 0101 = 0xE5，不会被数据覆盖。'],
        solution: [
          '取指阶段：MAR ← PC(0)，MDR ← M[0] = 0xE5，IR ← MDR，PC ← 1。',
          '译码：op = 1110（load），addr = 0101 → 操作数地址 5。',
          '执行阶段：MAR ← 5，MDR ← M[5] = 0x10，ACC ← MDR = 16。',
          '最终 PC = 1、IR = 0xE5、MAR = 5、MDR = 0x10、ACC = 16，选 A。',
        ],
        keyStep: 'MAR 在一条指令里会被改两次：取指时是 PC，执行时是地址码',
        replay: { labId: 'lab-1-1-2-parts', step: 1 },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-1-1-2-x3',
        kind: 'numeric',
        level: 3,
        prompt:
          '把教学机 6 号单元的初值由 21（33）改成 2A（42），其余不变。执行完第 3 条指令后，主存 7 号单元的内容是多少（十进制）？',
        answer: '58',
        accepted: ['58', '0x3A', '0x3a', '3A'],
        unit: '十进制无符号数（8 位主存单元）',
        hints: ['第 1 步 ACC ← M[5] = 16；第 2 步 ACC ← ACC + M[6]。', '第 3 步 store 把 ACC 写进 7 号单元。'],
        solution: [
          '第 1 步 load 5#：ACC ← M[5] = 0x10 = 16。',
          '第 2 步 add 6#：ACC ← 16 + M[6] = 16 + 0x2A = 16 + 42 = 58 = 0x3A。',
          '第 3 步 store 7#：M[7] ← ACC = 58。',
          '所以 7 号单元内容为 58（0x3A）。',
        ],
        keyStep: 'store 写的是 ACC 的当前值，不是地址码',
        replay: {
          labId: 'lab-1-1-2-parts',
          step: 3,
          init: {
            width: 8,
            instructions: [
              { text: 'load 5#  ; ACC ← M[5]（x）', opcode: 'load', operand: 5 },
              { text: 'add 6#   ; ACC ← ACC + M[6]（+ y）', opcode: 'add', operand: 6 },
              { text: 'store 7# ; M[7] ← ACC（z）', opcode: 'store', operand: 7 },
              { text: 'hlt      ; 停机', opcode: 'hlt' },
            ],
            memory: { base: 0, size: 16, bytes: { '5': [0x10], '6': [0x2a], '7': [0x00] } },
          },
        },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'cards',
      cards: [
        {
          id: 'u-1-1-2-c1',
          front: '中央处理器（CPU）由哪些部分互连组成？',
          back: '控制器、运算器和各类寄存器互连组成的电路称为中央处理器（CPU），简称处理器。',
          oneLine: 'CPU = 控制器 + 运算器 + 各类寄存器。',
          tags: ['1.1.2', 'CPU'],
          source: { tag: 'textbook', page: 23 },
        },
        {
          id: 'u-1-1-2-c2',
          front: '总线包含哪三类线？各自传什么？',
          back: '地址线传地址信息，数据线传数据信息，控制线传控制信息；CPU 访问主存时先把主存地址、读/写命令分别送到地址线、控制线，再通过数据线发送或接收数据。',
          oneLine: '地址 + 命令先到位，数据后到。',
          tags: ['1.1.2', '总线'],
          source: { tag: 'textbook', page: 23 },
        },
        {
          id: 'u-1-1-2-c3',
          front: 'MAR 和 MDR 各自存什么？',
          back: 'CPU 发送到地址线的主存地址先存放在主存地址寄存器 MAR 中；发送到数据线或从数据线获取的信息存放在主存数据寄存器 MDR 中。',
          oneLine: 'MAR 存地址，MDR 存数据。',
          tags: ['1.1.2', '寄存器'],
          source: { tag: 'textbook', page: 23 },
        },
        {
          id: 'u-1-1-2-c4',
          front: '模型机里 PC 和 MAR 的宽度是多少？其余部件呢？',
          back: '字长 8 位：主存单元、ALU、通用寄存器、IR、MDR 宽度都是 8 位；PC 和 MAR 宽度都是 4 位（16 个主存单元，编号 0～15）。',
          oneLine: 'PC / MAR 4 位，其余 8 位。',
          tags: ['1.1.2', '模型机'],
          source: { tag: 'textbook', page: 24, note: '位宽出自教材 1.1.3 对模型机的假定（p24），部件划分出自 1.1.2' },
        },
      ],
    },
  ],
};

export default content;
