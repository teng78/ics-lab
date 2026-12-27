import type { Model, Models } from './model';

// There is one named collection per chapter. Avoid a second hand-maintained unit list.
const parts = import.meta.glob<Record<string, Models>>('./ch[0-9]*.ts', { eager:true });
const registry = new Map<string, Model>();
for (const [path,module] of Object.entries(parts)) {
  const key=path.slice(2,-3);
  const models=module[key];
  if (!models) throw Error(path+' 缺少本章实验');
  for(const [number,model] of Object.entries(models)) {
    if (registry.has(number)) throw Error('实验编号重复 '+number);
    registry.set(number,model);
  }
}
export const workbenchFor=(number:string)=>registry.get(number);
export const workbenchNumbers=()=>[...registry.keys()];
