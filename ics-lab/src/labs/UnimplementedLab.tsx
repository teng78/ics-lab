import type { LabProps } from './algoRegistry';

export function UnimplementedLab({ spec }: LabProps) {
  return (
    <section className="lab lab--unimplemented" data-lab-kind={spec.kind}>
      <h4>{spec.title}</h4>
      <p className="lab__question">{spec.question}</p>
      <p className="lab__missing" role="alert">
        尚未实现：实验类型「{spec.kind}」还没有对应组件。请在 <code>src/labs/algoRegistry.ts</code> 注册后再用。
      </p>
    </section>
  );
}
