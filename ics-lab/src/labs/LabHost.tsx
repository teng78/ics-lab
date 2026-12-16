import { resolveLab, type LabProps } from './algoRegistry';
import { UnimplementedLab } from './UnimplementedLab';

/** 按 kind 分发实验组件；未注册时明确显示「尚未实现」 */
export function LabHost(props: LabProps) {
  const Component = resolveLab(props.spec.kind);
  if (!Component) return <UnimplementedLab {...props} />;
  return <Component {...props} />;
}
