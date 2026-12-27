import { choice, displayNumber as fmt, range, type Cell, type Models } from './model';

const percent = (part: number, total: number) => fmt(100 * part / total) + '%';
const ms = (value: number) => fmt(value, 3) + ' ms';
const sec = (value: number) => fmt(value, 3) + ' s';

export const ch10: Models = {
  '10.1.1': {
    assumptions: '所有作业在第 0 秒同时到达，按顺序分给空闲的同款机器。一份作业只占一台，换作业不另计时间。',
    inputs: [
      range('作业数', 1, 8, 5, '份'),
      range('机器数', 1, 4, 2, '台'),
      range('单份处理', 1, 10, 4, '秒'),
    ],
    compute: ([jobs, machines, duration]) => {
      const queue = Array.from({ length: jobs }, (_, i) => {
        const start = Math.floor(i / machines) * duration;
        return [i + 1, i % machines + 1, start, start + duration];
      });
      const end = queue[jobs - 1][3];
      const sum = queue.reduce((s, row) => s + row[3], 0);
      const idle = (machines - jobs % machines) % machines;
      return {
        caption: '每份的开印时刻就是排队时长，完成时刻就是响应时间',
        table: {
          headers: ['作业号', '机器号', '开印时刻 / s', '完成时刻 / s'],
          rows: queue,
          active: queue.flatMap((row, i) => row[3] === end ? [i] : []),
        },
        steps: [
          ['首份完成', sec(duration), '第 1 份到达即开印。'],
          ['整批用时', sec(end), `共 ${Math.ceil(jobs / machines)} 轮，每轮 ${duration} 秒。`],
          ['平均响应', sec(sum / jobs), `各自等候合计 ${sum} 秒，除以 ${jobs} 份。`],
          ['整批吞吐率', fmt(jobs / end, 3) + ' 份/s', `${jobs} 份除以墙钟的 ${end} 秒。`],
        ],
        note: idle
          ? `最后一轮有 ${idle} 台机器空闲。单份打印用时固定，增加机器主要减少排队。`
          : '最后一轮也全部占满，整批吞吐率达到了这里的满负荷速率。',
      };
    },
    try: '保留两台机器的结果，再改为三台。哪一份作业第一次提前交付？',
  },

  '10.1.2': {
    assumptions: '只计用户指令，按固定频率执行。普通指令的 CPI 为 1，慢指令的平均 CPI 可调。所有等待都已折入两类 CPI。',
    inputs: [
      range('动态指令总数', 10, 100, 50, '百万条', 10),
      range('慢指令占条数', 0, 100, 20, '%', 10),
      range('慢指令 CPI', 2, 8, 6),
      range('主频', 500, 4000, 2000, 'MHz', 250),
    ],
    compute: ([n, share, cpi, mhz]) => {
      const slow = n * share / 100;
      const fast = n - slow;
      const cycles = fast + slow * cpi;
      return {
        caption: '条数和周期数以百万为单位，最后一列看各自的耗时份额',
        table: {
          headers: ['指令', '动态条数', 'CPI', '周期贡献', '占总时间'],
          rows: [
            ['普通', fast, 1, fast, percent(fast, cycles)],
            ['慢', slow, cpi, slow * cpi, percent(slow * cpi, cycles)],
          ],
          active: [1],
        },
        steps: [
          ['找到慢指令', slow + ' 百万条', `${n} × ${share}%`],
          ['总周期数', cycles + ' 百万', `${fast} × 1 + ${slow} × ${cpi}`],
          ['综合 CPI', fmt(cycles / n), `总周期数除以总条数，${cycles} ÷ ${n}。`],
          ['CPU 用时', ms(1000 * cycles / mhz), `${cycles} ÷ ${mhz} 得秒，再乘 1000。`],
        ],
        note: `每周期约 ${fmt(1000 / mhz, 4)} ns。在相同频率下，慢指令占了 ${share}% 的条数，贡献了 ${percent(slow * cpi, cycles)} 的总周期。`,
      };
    },
    try: '先从 20% 调到 60%，再调高主频。看看能否恢复原先的 CPU 用时。',
  },

  '10.1.3': {
    assumptions: '固定 100 MHz。原程序有 6000 万条普通指令和 2000 万条慢指令，CPI 各为 1 和 3。假设被删工作冗余，结果不变。',
    inputs: [
      choice('删去哪一类', ['普通指令', '慢指令']),
      range('删去该类的比例', 0, 100, 50, '%', 5),
    ],
    compute: ([kind, remove]) => {
      const fast = 60 - (kind === 0 ? 60 * remove / 100 : 0);
      const slow = 20 - (kind === 1 ? 20 * remove / 100 : 0);
      const n = fast + slow;
      const cycles = fast + 3 * slow;
      const rate = 100 * n / cycles;
      return {
        caption: '先比较两版的指令组合，再比较总时间和指令处理率',
        table: {
          headers: ['版本', '普通 / 百万条', '慢 / 百万条', '综合 CPI', 'MIPS', '总用时'],
          rows: [
            ['原版', 60, 20, 1.5, fmt(100 * 80 / 120), '1.2 s'],
            ['修改后', fast, slow, fmt(cycles / n, 3), fmt(rate), sec(cycles / 100)],
          ],
          active: [1],
        },
        steps: [
          ['新条数', n + ' 百万条', `慢指令占 ${percent(slow, n)}。`],
          ['新周期数', cycles + ' 百万', `${fast} + 3 × ${slow}`],
          ['新 MIPS', fmt(rate), `100 × ${n} ÷ ${cycles}，中途保留精度。`],
          ['节省时间', sec((120 - cycles) / 100), `总周期减少了 ${percent(120 - cycles, 120)}。`],
        ],
        note: remove === 0 ? '没有删去指令，两版指标相同。'
          : kind === 0 ? '删掉便宜的指令后，慢指令所占比例增加，平均每条更贵。MIPS 降低了，程序却提前完成。'
            : '删掉高成本指令后，平均每条耗费的周期减少，MIPS 上升，总用时也缩短。',
      };
    },
    try: '保持删去比例为 50%，把删除对象从普通指令切到慢指令。哪项结果相同？',
  },

  '10.1.4': {
    assumptions: '按清单逐条执行，不重叠。甲查询和导出各需 2、12 秒，乙各需 6、4 秒。两项固定基准的参考时间分别为 12 秒、24 秒。',
    inputs: [
      range('查询次数', 0, 12, 5, '次'),
      range('导出次数', 1, 6, 1, '次'),
    ],
    compute: ([queries, exports]) => {
      const a = 2 * queries + 12 * exports;
      const b = 6 * queries + 4 * exports;
      const winner = a === b ? '两机打平' : a < b ? '甲更省时' : '乙更省时';
      const score = (query: number, report: number) => fmt(Math.sqrt((12 / query) * (24 / report)), 3);
      return {
        caption: '实际清单按次数算秒，固定跑分仍用原先的两项等权测试',
        table: {
          headers: ['机器', '查询耗时', '导出耗时', '平均每单', '两项比值', '几何平均'],
          rows: [
            ['甲', sec(2 * queries), sec(12 * exports), sec(a / (queries + exports)), '6、2', score(2, 12)],
            ['乙', sec(6 * queries), sec(4 * exports), sec(b / (queries + exports)), '2、6', score(6, 4)],
          ],
          active: a === b ? [0, 1] : [a < b ? 0 : 1],
        },
        steps: [
          ['甲总时间', sec(a), `2 × ${queries} + 12 × ${exports}`],
          ['乙总时间', sec(b), `6 × ${queries} + 4 × ${exports}`],
          ['甲查询省时', sec(4 * queries), `但导出比乙多用 ${8 * exports} 秒。`],
          ['按清单选择', winner, `整批相差 ${Math.abs(a - b)} 秒。`],
        ],
        note: `每增加一次导出，需要两次查询才会抵消它的时间差。按当前导出量，查询 ${2 * exports} 次打平。两项固定基准的几何分数都等于 √12。`,
      };
    },
    try: '把导出设为 3 次，查询逐次增加。在哪一点应该改变选择？',
  },

  '10.1.5': {
    assumptions: '原用时固定为 100 秒，两个阶段串行，改动没有额外成本。只加快选中的一段，其余时间不变。',
    inputs: [
      range('原耗时占比', 0, 100, 80, '%', 5),
      range('局部加速比', 1, 20, 4, '倍'),
      range('目标整体加速比', 2, 10, 5, '倍'),
    ],
    compute: ([p, k, goal]) => {
      const fixed = 100 - p;
      const changed = p / k;
      const total = fixed + changed;
      // Keep the attainability test exact even when the target time is a repeating decimal.
      const budgetTimesGoal = 100 - fixed * goal;
      const reached = k * budgetTimesGoal >= p * goal;
      const needed = budgetTimesGoal > 0 ? p * goal / budgetTimesGoal : null;
      const limit = fixed ? fmt(100 / fixed, 3) + ' 倍' : '无固定上限';
      let note: string;
      if (needed === null) {
        note = budgetTimesGoal === 0
          ? '不变部分刚好用完目标时间，改进段仍需正时间。任何有限的局部加速比都达不到这个目标。'
          : '即使可改进部分瞬间完成，不变部分也超过了目标时间。需要扩大改进范围。';
      } else {
        const minInteger = Math.ceil(needed);
        note = `局部至少需要 ${p * goal}/${budgetTimesGoal} 倍。按整数倍调节，最少 ${minInteger} 倍。` +
          (minInteger > 20 ? '这个值超出了滑杆的范围。' : reached ? '当前已经达标。' : '当前还未达标。');
      }
      return {
        diagram: {kind:'time',fixed,changed,target:100/goal,reached},
        caption: '只缩短可变部分，横向对照改动前和改动后',
        table: {
          headers: ['版本', '不变部分', '可变部分', '总时间', '可变部分占时'],
          rows: [
            ['改动前', sec(fixed), sec(p), '100 s', p + '%'],
            ['改动后', sec(fixed), sec(changed), sec(total), percent(changed, total)],
          ],
          active: [1],
        },
        steps: [
          ['新总用时', sec(total), `${fixed} + ${p} ÷ ${k} 秒`],
          ['整体加速比', fmt(100 / total, 3) + ' 倍', '用原来的 100 秒除以新用时。'],
          ['整体上限', limit, fixed ? `固定耗时为 ${fixed} 秒。` : '全部时间都能加快。'],
          ['目标用时', sec(100 / goal), reached ? '已经达到目标。' : '当前仍然超时。'],
        ],
        note, caution: !reached,
      };
    },
    try: '把局部加速比升到 16 倍，再把目标从 5 倍改为 4 倍。观察目标时间是否还有余量。',
  },


  '10.2.1': {
    assumptions: '自编单线程报告，主调函数自身用 2 ms，顺序调用解析和变换。两者没有子调用。给出的是精确用时，忽略剖析开销。',
    inputs: [
      range('解析次数', 1, 24, 12, '次'),
      range('每次解析', 1, 10, 2, 'ms'),
      range('变换次数', 1, 24, 3, '次'),
      range('每次变换', 1, 20, 12, 'ms'),
    ],
    compute: ([pCalls, pTime, tCalls, tTime]) => {
      const parse = pCalls * pTime;
      const transform = tCalls * tTime;
      const self = [2, parse, transform];
      const total = 2 + parse + transform;
      const names = ['主调', '解析', '变换'];
      const peak = Math.max(...self);
      const active = self.flatMap((v, i) => v === peak ? [i] : []);
      const hot = active.map(i => names[i]).join('、');
      return {
        caption: '按自身时间找热点，着色行代表自身时间最长的函数',
        table: {
          headers: ['函数', '调用次数', '每次自身', '自身总计', '自身占比', '含子调用总计'],
          rows: [
            ['主调', 1, '2 ms', '2 ms', percent(2, total), ms(total)],
            ['解析', pCalls, ms(pTime), ms(parse), percent(parse, total), ms(parse)],
            ['变换', tCalls, ms(tTime), ms(transform), percent(transform, total), ms(transform)],
          ],
          active,
        },
        steps: [
          ['解析用时', ms(parse), `${pCalls} × ${pTime}`],
          ['变换用时', ms(transform), `${tCalls} × ${tTime}`],
          ['本次用时', ms(total), `三段自身时间相加，2 + ${parse} + ${transform}。`],
          ['最大自身占比', percent(peak, total), hot + (active.length > 1 ? '并列。' : '占用时间最多。')],
        ],
        note: `若把${active.length > 1 ? '并列热点中的一个' : hot}的自身速度加快到 2 倍，可省 ${ms(peak / 2)}，总时间变为 ${ms(total - peak / 2)}。主调函数含子调用的总计已经包括解析和变换，不能再加一次。`,
      };
    },
    try: '先找出默认报告的热点，再让两位帮手占时相等。只看调用次数会选中谁？',
  },

  '10.2.2': {
    assumptions: '一段连续数据从偏移 0 开始。每次按剩余量尽量多请求，按返回量向前推进。一次调用的耗时等于固定开销加实际接收字节数除以 8，单位为微秒，无失败或并发。',
    inputs: [
      range('总数据量', 1, 128, 100, 'B'),
      choice('单次请求上限', ['16 B', '32 B', '64 B', '128 B'], 2),
      choice('内核单次接收', ['全部接收', '最多 32 B', '最多 16 B'], 1),
      range('每次固定开销', 1, 20, 8, 'μs'),
    ],
    compute: ([bytes, requestIndex, capIndex, fixed]) => {
      const requestLimit = [16, 32, 64, 128][requestIndex];
      const cap = [requestLimit, 32, 16][capIndex];
      const rows: (string | number)[][] = [];
      const short: number[] = [];
      let offset = 0;
      while (offset < bytes) {
        const request = Math.min(requestLimit, bytes - offset);
        const written = Math.min(request, cap);
        if (written < request) short.push(rows.length);
        rows.push([rows.length + 1, offset, request, written, bytes - offset - written, fixed + written / 8]);
        offset += written;
      }
      const overhead = rows.length * fixed;
      const transfer = bytes / 8;
      return {
        caption: '每行代表一次 write，着色行只接受了部分请求。末次请求量较小本身不算短写',
        table: {
          headers: ['调用', '起点 / B', '请求 / B', '返回 / B', '剩余 / B', '耗时 / μs'],
          rows, active: short,
        },
        steps: [
          ['调用次数', rows.length + ' 次', `其中短写 ${short.length} 次，返回量合计 ${offset} B。`],
          ['固定开销', overhead + ' μs', `每次 ${fixed} μs，共 ${rows.length} 次。`],
          ['传输部分', transfer + ' μs', `${bytes} B ÷ 8 B/μs`],
          ['合计耗时', (transfer + overhead) + ' μs', '两部分相加，不重复计算已写入数据。'],
        ],
        note: short.length
          ? '只推进成功写入的字节数。即使请求缓冲区很大，内核单次接收量较小也会让程序多次往返。'
          : '每次都写完本次请求。最后一段若不足单次上限，程序只提交尚未写完的字节。',
      };
    },
    try: '保持请求上限为 64 B，比较每次最多接收 16 B 与全部接收。哪部分耗时保持不变？',
  },

  '10.3.1': {
    assumptions: '把按 64 B 对齐的缓冲区首字节记为 0。一次访问连续若干字节，宽度也作为自然对齐要求。只画机器访问范围，内存足够，不模拟具体缓存命中和罚时。',
    inputs: [
      range('起点相对缓冲区', 0, 71, 57, 'B'),
      choice('访问宽度', ['1 B', '2 B', '4 B', '8 B', '16 B'], 3),
    ],
    compute: ([start, widthIndex]) => {
      const width = 2 ** widthIndex;
      const first = Math.floor(start / 64);
      const last = start + width - 1;
      const r = start % 64;
      const aligned = start % width === 0;
      const next = Math.max(0, r + width - 64);
      const cells: Cell[] = Array.from({ length: width }, (_, i) => {
        const current = start + i;
        const block = Math.floor(current / 64);
        return {
          label: `地址 +${current}`, value: `块${block} · ${current % 64}`,
          state: block === first ? 'active' : 'warn',
        };
      });
      return {
        caption: '每格是一个实际访问的字节，格内标出块号和块内位置',
        cells,
        steps: [
          ['块内起点', r + ' B', `${start} 对 64 取余。`],
          ['自然对齐', aligned ? '满足' : '未满足', `${start} 对 ${width} 取余为 ${start % width}。`],
          ['末字节地址', '+' + last, `${start} + ${width} − 1`],
          ['触及块数', next ? '2 块' : '1 块', `${r} + ${width} ${next ? '>' : '≤'} 64`],
        ],
        note: next ? `本块提供 ${width - next} B，相邻块还要提供 ${next} B。两个块也可能都已在 Cache 中。`
          : aligned ? '本次访问既满足对齐，也没有越过块尾。' : '这次起点没有自然对齐，但所有字节仍落在同一块内。',
        caution: next > 0,
      };
    },
    try: '保留偏移 56、宽度 8 B 的结果，再把起点只向后挪 1 B。',
  },

  '10.3.2': {
    assumptions: '独立元素按通道宽度分批，最后一批允许空位。流水线从空闲开始，每段一拍，每拍可接收一批，没有停顿。拍号从 1 开始。',
    inputs: [
      range('元素总数', 1, 12, 10, '个'),
      choice('每批通道数', ['1 路', '2 路', '4 路', '8 路'], 2),
      range('流水线深度', 1, 6, 3, '段'),
      range('主频', 1, 4, 2, 'GHz'),
      choice('观察流水线', ['首拍', '首批完成', '末批输入', '末批完成'], 1),
    ],
    compute: ([n, widthIndex, depth, ghz, moment = 1]) => {
      const width = 2 ** widthIndex;
      const batches = Math.ceil(n / width);
      const cycles = depth + batches - 1;
      const empty = batches * width - n;
      const tick = [1, depth, batches, cycles][moment];
      const cells: Cell[] = Array.from({ length: depth }, (_, i) => {
        const batch = tick - i;
        const busy = batch >= 1 && batch <= batches;
        return {
          label: `第 ${i + 1} 段`,
          value: busy ? `第 ${batch} 批` : '空闲',
          state: busy ? (i === depth - 1 ? 'ok' : 'active') : 'muted',
        };
      });
      const rows = Array.from({ length: batches }, (_, i) => {
        const count = Math.min(width, n - i * width);
        return [i + 1, count, width - count, i + 1, depth + i];
      });
      return {
        diagram: {kind:'pipeline',batches,depth,tick,cycles},
        caption: `第 ${tick} 拍正在执行的批次已标出。下面的状态栏从左向右依次列出各段`,
        cells,
        table: {
          headers: ['批次', '有效元素', '空位', '输入拍', '完成拍'], rows,
          active: rows.flatMap((row, i) => row[3] <= tick && row[4] >= tick ? [i] : []),
        },
        steps: [
          ['分批', batches + ' 批', `${n} ÷ ${width} 向上取整。`],
          ['首批完成', '第 ' + depth + ' 拍末', '第一批走完所有流水段。'],
          ['总周期', cycles + ' 拍', `${depth} + ${batches} − 1`],
          ['总时间', fmt(cycles / ghz, 3) + ' ns', `${cycles} 拍 ÷ ${ghz} GHz`],
        ],
        note: `尾批空出 ${empty} 个通道，全部批次的通道利用率为 ${percent(n, batches * width)}。固定主频和每拍接收能力时，更深的流水线会增加首批延迟。`,
      };
    },
    try: '把 8 个元素改成 9 个，每批 4 路。为什么仅加一个元素也要多排一批？',
  },


  '10.4.1': {
    assumptions: '数组末尾有空字符，图中记作 ∅。非空输入在中间放一个句点，其余字符都是 x。两版均把 x 改成 X。每次求长按从头逐字节查到第一个空字符计数。',
    inputs: [
      range('原字符串长度', 0, 12, 6, 'B'),
      choice('遇到句点', ['改为下划线', '改为空字符']),
    ],
    compute: ([length, shorten]) => {
      const middle = Math.floor((length - 1) / 2);
      const start = Array.from({ length }, (_, i) => i === middle ? '.' : 'x');
      const input = [...start, '∅'];
      function run(cache: boolean) {
        const bytes = [...input];
        let calls = 0, probes = 0, i = 0;
        const strlen = () => {
          calls++;
          const n = bytes.indexOf('∅');
          probes += n + 1;
          return n;
        };
        const cached = cache ? strlen() : 0;
        while (i < (cache ? cached : strlen())) {
          bytes[i] = bytes[i] === '.' ? (shorten ? '∅' : '_') : 'X';
          i++;
        }
        return { bytes, calls, probes, writes: i };
      }
      const before = run(false);
      const after = run(true);
      const differences = input.flatMap((_, i) => before.bytes[i] !== after.bytes[i] ? [i] : []);
      const cells: Cell[] = input.map((_, i) => ({
        label: '下标 ' + i,
        value: before.bytes[i] + ' / ' + after.bytes[i],
        state: differences.includes(i) ? 'warn' : i === middle ? 'active' : 'muted',
      }));
      const row = (label: string, out: ReturnType<typeof run>) =>
        [label, out.calls, out.probes, out.writes, out.bytes.join('')];
      return {
        caption: `初始数组 ${input.join('')}，每格左边是逐轮求长，右边是提前求长`,
        cells,
        table: {
          headers: ['求长时机', '调用次数', '探测字节次数', '循环写入数', '完整数组'],
          rows: [row('每轮条件', before), row('循环前', after)],
        },
        steps: [
          ['原长度', length + ' B', '末尾空字符不计入长度。'],
          ['逐轮探测', before.probes + ' 次', `调用 ${before.calls} 次，含最后一次失败测试。`],
          ['提前探测', after.probes + ' 次', '只在循环前查一次，含结束符。'],
          ['数组差异', differences.length + ' 格', differences.length ? `首个差异在下标 ${differences[0]}。` : '这组输入的完整数组相同。'],
        ],
        note: !length ? '空串也要求长一次，循环体不执行。两种写法都只探测一个结束字节。'
          : !shorten ? `句点改为下划线后长度稳定，提前求长少做 ${before.probes - after.probes} 次字节探测。`
            : differences.length ? '新结束符让逐轮求长版本提前停下。缓存旧长度的版本继续改写后续字节，按字符串打印却看不出这些差异。'
              : '这个输入没有位于句点之后的内容字节。结果恰好相同，可调大长度验证这种改写能否推广。',
        caution: differences.length > 0,
      };
    },
    try: '长度设为 6，让句点变成空字符。找出第一个在两种循环中结果不同的字节。',
  },

  '10.4.2': {
    assumptions: '数组从首项起逐格增加相同数值。两种写法从相同初值单独运行，无 restrict 约定，允许输入与输出重叠。中间位置取下标 ⌊n/2⌋。',
    inputs: [
      range('数组长度', 1, 8, 4, '项'),
      range('首项数值', 1, 8, 2),
      choice('输出指向', ['独立对象', '第一项', '中间项', '最后一项'], 2),
      range('相邻两项之差', 1, 4, 1),
    ],
    compute: ([n, first, sink, difference = 1]) => {
      const dest = [-1, 0, Math.floor(n / 2), n - 1][sink];
      const overlap = dest >= 0;
      const source = Array.from({ length: n }, (_, i) => first + i * difference);
      const live = [...source];
      if (overlap) live[dest] = 0;
      const rows: number[][] = [];
      let direct = 0, saved = 0;
      for (let i = 0; i < n; ++i) {
        const addend = live[i];
        direct += addend;
        if (overlap) live[dest] = direct;
        saved += source[i];
        rows.push([i, addend, direct, source[i], saved]);
      }
      const cells: Cell[] = source.map((v, i) => ({
        label: `a[${i}]` + (i === dest ? ' ← out' : ''),
        value: i === dest ? `${v} → 0` : v,
        state: i === dest ? 'warn' : 'active',
      }));
      const same = direct === saved;
      return {
        caption: '逐次写回先清零输出。下表将它和延迟写回的加数、部分和逐轮并排',
        cells,
        table: {
          headers: ['下标', '逐次读到', '逐次写回', '延迟版读到', '局部部分和'],
          rows, active: overlap ? [dest] : [],
        },
        steps: [
          ['输出位置', overlap ? `a[${dest}]` : '独立对象', overlap ? '清零会改到输入数组。' : '清零不改变输入。'],
          ['逐次写回', direct, overlap ? `到下标 ${dest} 时读到 ${rows[dest][1]}。` : '每次立即更新输出。'],
          ['最后写回', saved, '先读完全部初值再写一次。'],
          ['两版比较', same ? '结果相同' : '结果不同', `逐次写回减去最后写回为 ${direct - saved}。`],
        ],
        note: !overlap ? '输入与输出分开，两版读到完全相同的一串数。'
          : same ? '虽然输出与输入重叠，这组数据的前缀和恰好等于被覆盖的原值。换一个首项或长度，再检查是否仍相同。'
            : `中途写回让第 ${dest + 1} 个加数从 ${source[dest]} 变成 ${rows[dest][1]}，两版行为不同。`,
        caution: !same,
      };
    },
    try: '先对 [1, 2, 3] 把输出放在最后一项，再把首项改为 2。为什么同址时有时也能算对？',
  },
};
