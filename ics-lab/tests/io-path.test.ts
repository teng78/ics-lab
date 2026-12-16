import { describe, expect, it } from 'vitest';
import {
  PathParamError,
  UNASSIGNED,
  assignLayer,
  buildPathTrace,
  checkKindPrediction,
  checkLayerPrediction,
  directionLabel,
  kindLabel,
  layerKeywords,
  parsePathParams,
  type PathParams,
} from '../src/core/algorithms/io/path';

const LAYERS = [
  { name: '用户程序', role: '发起 read / write 请求' },
  { name: '设备无关软件层', role: '统一文件接口、缓冲与阻塞调度' },
  { name: '设备驱动程序', role: '把通用请求翻译成设备命令并读写设备寄存器' },
  { name: '设备接口', role: '控制器寄存器与数据缓冲，命令完成后发出中断' },
  { name: '中断服务程序', role: '响应中断、搬运数据并唤醒等待进程' },
];

const EVENTS = [
  { t: 1, kind: 'software' as const, text: '用户程序调用 read(fd, buf, n) 请求读数据' },
  { t: 2, kind: 'software' as const, text: '设备无关软件层把请求排队，进程阻塞' },
  { t: 3, kind: 'software' as const, text: '设备驱动程序把通用请求翻译成设备命令，写寄存器' },
  { t: 4, kind: 'hardware' as const, text: '设备接口完成数据传输，向 CPU 发出中断请求' },
  { t: 5, kind: 'software' as const, text: '中断服务程序响应中断，把数据搬到内核缓冲' },
  { t: 6, kind: 'software' as const, text: '设备无关软件层把数据拷给用户程序，read 返回' },
];

function traceOf(params: PathParams) {
  return buildPathTrace(parsePathParams(params as unknown as Record<string, unknown>));
}

describe('9.3 / 9.4 路径追踪：事件归属到层', () => {
  it('按关键词把事件归属到正确的层', () => {
    const trace = traceOf({ layers: LAYERS, events: EVENTS });
    expect(trace.steps.map((s) => s.layerIndex)).toEqual([0, 1, 2, 3, 4, 1]);
    expect(trace.steps.map((s) => s.layerName)).toEqual([
      '用户程序',
      '设备无关软件层',
      '设备驱动程序',
      '设备接口',
      '中断服务程序',
      '设备无关软件层',
    ]);
    expect(trace.unassigned).toEqual([]);
  });

  it('软件调用与硬件事件分别统计，并给出连续分段', () => {
    const trace = traceOf({ layers: LAYERS, events: EVENTS });
    expect(trace.softwareCount).toBe(5);
    expect(trace.hardwareCount).toBe(1);
    expect(trace.segments).toEqual([
      { kind: 'software', from: 0, to: 2, count: 3 },
      { kind: 'hardware', from: 3, to: 3, count: 1 },
      { kind: 'software', from: 4, to: 5, count: 2 },
    ]);
    expect(kindLabel('software')).toBe('软件调用');
    expect(kindLabel('hardware')).toBe('硬件事件');
  });

  it('层号递增记为下行、递减记为上行，并统计层切换次数', () => {
    const trace = traceOf({ layers: LAYERS, events: EVENTS });
    expect(trace.steps.map((s) => s.direction)).toEqual(['start', 'down', 'down', 'down', 'down', 'up']);
    expect(trace.steps[5].layerDelta).toBe(-3);
    expect(trace.transitions).toBe(5);
    expect(trace.layerHits).toEqual([1, 2, 1, 1, 1]);
    expect(directionLabel('down')).toMatch(/下行/);
    expect(directionLabel('up')).toMatch(/上行/);
  });

  it('事件里显式写的 layer 优先于关键词推断', () => {
    const trace = traceOf({
      layers: LAYERS,
      events: [{ t: 1, kind: 'software', text: '用户程序调用 read', layer: '中断服务程序' }],
    });
    expect(trace.steps[0].layerIndex).toBe(4);
    expect(trace.steps[0].explicit).toBe(true);
    expect(trace.steps[0].direction).toBe('start');
  });

  it('一个关键词都匹配不上时标为未归属，不随便挑一层', () => {
    const trace = traceOf({
      layers: LAYERS,
      events: [
        { t: 1, kind: 'software', text: '用户程序发起读请求' },
        { t: 2, kind: 'hardware', text: '某一步骤' },
      ],
    });
    expect(trace.steps[1].layerIndex).toBeNull();
    expect(trace.steps[1].direction).toBe('unknown');
    expect(trace.unassigned).toEqual([1]);
    expect(trace.steps[1].notes.join('')).toMatch(/未归属/);
  });

  it('层关键词来自层名与角色描述', () => {
    const kws = layerKeywords(LAYERS[1]);
    expect(kws).toContain('设备无关软件层');
    expect(kws).toContain('缓冲');
    expect(kws).toContain('阻塞');
  });

  it('assignLayer 对未知层名报错', () => {
    expect(() => assignLayer({ t: 1, kind: 'software', text: 'x', layer: '不存在' }, LAYERS)).toThrow(
      PathParamError,
    );
  });
});

describe('9.3 / 9.4 预测判定由追踪结果给出', () => {
  const trace = traceOf({ layers: LAYERS, events: EVENTS });

  it('软件 / 硬件的预测按事件 kind 判定', () => {
    const hardwareStep = trace.steps[3];
    expect(checkKindPrediction(hardwareStep, 'hardware').correct).toBe(true);
    expect(checkKindPrediction(hardwareStep, 'software').correct).toBe(false);
    expect(checkKindPrediction(hardwareStep, 'software').message).toMatch(/硬件事件/);
    expect(checkKindPrediction(trace.steps[0], 'software').correct).toBe(true);
  });

  it('所在层的预测按归属结果判定，未归属步骤只有选「未归属」才对', () => {
    expect(checkLayerPrediction(trace.steps[2], 2, LAYERS).correct).toBe(true);
    expect(checkLayerPrediction(trace.steps[2], 3, LAYERS).correct).toBe(false);
    expect(checkLayerPrediction(trace.steps[2], 3, LAYERS).message).toMatch(/设备驱动程序/);

    const unassigned = traceOf({
      layers: LAYERS,
      events: [{ t: 1, kind: 'hardware', text: '某一步骤' }],
    });
    expect(checkLayerPrediction(unassigned.steps[0], UNASSIGNED, LAYERS).correct).toBe(true);
    expect(checkLayerPrediction(unassigned.steps[0], 0, LAYERS).correct).toBe(false);
  });
});

describe('9.3 / 9.4 参数不合法必须报错', () => {
  it('layers / events 必须是非空数组', () => {
    expect(() => parsePathParams({ layers: [], events: EVENTS })).toThrow(/非空数组/);
    expect(() => parsePathParams({ layers: LAYERS, events: [] })).toThrow(/非空数组/);
  });

  it('层必须有 name 与 role，且层名唯一', () => {
    expect(() => parsePathParams({ layers: [{ name: 'A' }], events: EVENTS })).toThrow(/role/);
    expect(() => parsePathParams({ layers: [{ role: '做点事' }], events: EVENTS })).toThrow(/name/);
    expect(() =>
      parsePathParams({ layers: [{ name: 'A', role: 'x' }, { name: 'A', role: 'y' }], events: EVENTS }),
    ).toThrow(/重复/);
  });

  it('事件的 t 必须是有限数值，kind 只能是 software / hardware', () => {
    expect(() =>
      parsePathParams({ layers: LAYERS, events: [{ t: '1', kind: 'software', text: 'x' }] }),
    ).toThrow(/有限的数值/);
    expect(() =>
      parsePathParams({ layers: LAYERS, events: [{ t: 1, kind: 'interrupt', text: 'x' }] }),
    ).toThrow(/kind/);
    expect(() => parsePathParams({ layers: LAYERS, events: [{ t: 1, kind: 'software', text: '  ' }] })).toThrow(
      /text/,
    );
  });

  it('事件时刻必须严格递增：顺序有歧义时报错，不做静默排序', () => {
    expect(() =>
      parsePathParams({
        layers: LAYERS,
        events: [
          { t: 2, kind: 'software', text: '先' },
          { t: 2, kind: 'hardware', text: '后' },
        ],
      }),
    ).toThrow(/严格递增/);
    expect(() =>
      parsePathParams({
        layers: LAYERS,
        events: [
          { t: 3, kind: 'software', text: '先' },
          { t: 1, kind: 'hardware', text: '后' },
        ],
      }),
    ).toThrow(/严格递增/);
  });

  it('事件里写的 layer 必须存在于 layers', () => {
    expect(() =>
      parsePathParams({
        layers: LAYERS,
        events: [{ t: 1, kind: 'software', text: 'x', layer: '不存在的层' }],
      }),
    ).toThrow(/不在 params\.layers/);
  });
});
