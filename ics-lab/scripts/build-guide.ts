/** Build an offline edition using just the published guides, definitions, terms and working labs. */
import { build, normalizePath } from 'vite';
import { resolve } from 'node:path';
import { writeFile } from 'node:fs/promises';
import { loadAllUnits, manifest, type UnitContent } from '../src/content';

const units = await loadAllUnits();
if (units.length !== manifest.counts.units) throw Error('离线单元数与发布清单不符');
const byPath = new Map(units.map(unit => {
  const content: UnitContent = {
    ...unit.content,
    blocks: unit.content.blocks.flatMap((block): UnitContent['blocks'] => {
      if (block.kind === 'lab') return [block];
      if (block.kind === 'definition') return [{...block, figure:undefined}];
      return [];
    }),
  };
  return [normalizePath(resolve('src/content/units/', unit.unitId + '.ts')), content];
}));
const unitPath = normalizePath(resolve('src/content/units')) + '/';
const included = new Set<string>();
const bundle = await build({
  configFile:false, publicDir:false, envFile:false, logLevel:'error',
  define:{'process.env.NODE_ENV':JSON.stringify('production')},
  esbuild:{jsx:'automatic', jsxDev:false},
  plugins:[{
    name:'published-guide-units',
    enforce:'pre',
    load(id) {
      if (!id.startsWith(unitPath) || !id.endsWith('.ts')) return;
      const value = byPath.get(id);
      if (!value) throw Error('离线版不能包含发布清单外的单元');
      included.add(id);
      return 'export default ' + JSON.stringify(value);
    },
  }],
  build:{
    write:false, cssCodeSplit:false, minify:true, target:'es2022',
    lib:{entry:resolve('src/portable.tsx'), formats:['iife'], name:'ICSGuide'},
    rollupOptions:{output:{inlineDynamicImports:true}},
  },
});
if (included.size !== units.length) throw Error('离线版漏掉单元');
const result = Array.isArray(bundle) ? bundle[0] : bundle;
if (!('output' in result)) throw Error('离线版需要一次性构建');
const { output } = result;
const scripts = output.filter(o => o.type === 'chunk');
const styles = output.filter(o => o.type === 'asset' && o.fileName.endsWith('.css'));
if (scripts.length !== 1 || styles.length !== 1 || output.length !== 2) throw Error('离线版仍有外部依赖');
const js=scripts[0].code.replace(/<\/script/gi, '<\\/script');
const css=String(styles[0].type === 'asset' ? styles[0].source : '').replace(/<\/style/gi, '<\\/style');
if (!css || /url\(\s*["']?(?:https?:|\/|\.\/)/i.test(css)) throw Error('样式仍包含外部依赖');
const html = `<!doctype html><html lang="zh-CN" data-guide="portable">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>ICS Lab · 九章互动速记</title><style>${css}</style></head>
<body><div id="root">正在打开九章互动速记，请用支持 JavaScript 的浏览器打开本文件。</div>
<script>${js}</script></body></html>`;
await writeFile(resolve('dist/ics-guide.html'),html,'utf8');
console.log('离线互动速记 · ' + included.size + ' 个单元 · ' + Buffer.byteLength(html) + ' 字节');
