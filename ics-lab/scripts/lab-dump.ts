/* 把每个单元的实验在真实浏览器里跑一遍，导出算法实际算出来的界面文本，供内容复核对照。 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from '@playwright/test';
import { loadAllUnits } from '../src/content';

const BASE = (process.env.SCAN_BASE ?? 'http://localhost:4173').replace(/\/$/, '');
const OUT_DIR = process.env.DUMP_DIR ?? '../materials/audit-dump';
const MAX_CLICKS = 30;
const MAX_TEXT = 5000;

const STEP_RE = /下一步|执行|单步|运行|继续|播放|step/i;

/** 只保留相对上一帧新增或变化的行，避免每帧重复整块静态文本 */
function diffLines(prev: string, next: string): string {
  const prevLines = new Set(prev.split('\n'));
  const changed = next
    .split('\n')
    .map((line, i) => ({ line, i }))
    .filter(({ line, i }) => !prevLines.has(line) || next.split('\n')[i] !== prev.split('\n')[i]);
  const kept = changed.map(({ line }) => line).filter((line) => line.trim() !== '');
  if (kept.length === 0) return '（无变化）';
  return kept.join('\n').slice(0, MAX_TEXT);
}

interface LabDump {
  index: number;
  kind: string;
  title: string;
  invalid: boolean;
  snapshots: string[];
}

async function main(): Promise<void> {
  mkdirSync(OUT_DIR, { recursive: true });
  const units = await loadAllUnits();
  const browser = await chromium.launch({ channel: 'chrome' });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  const problems: string[] = [];
  const summary: string[] = [];

  for (const unit of units) {
    const consoleErrors: string[] = [];
    const onConsole = (msg: { type: () => string; text: () => string }) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    };
    page.on('console', onConsole);

    await page.goto(`${BASE}/#/unit/${unit.unitId}`, { waitUntil: 'load' });
    await page.waitForSelector('h1', { timeout: 15000 }).catch(() => undefined);
    await page.waitForTimeout(200);

    const labCount = await page.locator('section.lab').count();
    const dumps: LabDump[] = [];

    for (let i = 0; i < labCount; i++) {
      const lab = page.locator('section.lab').nth(i);
      const kind = (await lab.getAttribute('data-lab-kind')) ?? '?';
      const title = (await lab.locator('h4').first().innerText().catch(() => '')) ?? '';
      const invalid = (await lab.getAttribute('class'))?.includes('lab--invalid') ?? false;
      const snapshots: string[] = [];
      let lastText = '';
      const snap = async (label: string) => {
        const text = (await lab.innerText().catch(() => '')) ?? '';
        const body = snapshots.length === 0 ? text.slice(0, MAX_TEXT) : diffLines(lastText, text);
        snapshots.push(`--- ${label} ---\n${body}`);
        lastText = text;
      };

      await snap('初始');
      let clicks = 0;
      let stagnant = 0;
      const dead = new Set<string>();
      while (clicks < MAX_CLICKS && stagnant < 3) {
        const buttons = lab.locator('button:not([disabled])');
        const n = await buttons.count();
        let clicked = false;
        for (let b = 0; b < n; b++) {
          const button = buttons.nth(b);
          const label = ((await button.innerText().catch(() => '')) ?? '').trim();
          if (!STEP_RE.test(label) || dead.has(label)) continue;
          const before = snapshots[snapshots.length - 1];
          await button.click({ timeout: 2000 }).catch(() => undefined);
          await page.waitForTimeout(80);
          await snap(`点击「${label}」#${clicks + 1}`);
          clicks += 1;
          clicked = true;
          if (snapshots[snapshots.length - 1] === before) {
            stagnant += 1;
            dead.add(label);
          } else {
            stagnant = 0;
          }
          break;
        }
        if (!clicked) break;
      }

      dumps.push({ index: i, kind, title, invalid, snapshots });
      if (invalid) problems.push(`${unit.unitId}：实验「${title}」（${kind}）参数无效（.lab--invalid）`);
    }

    const unimplemented = await page.locator('.lab--unimplemented').count();
    if (unimplemented > 0) problems.push(`${unit.unitId}：未注册实验 ${unimplemented} 个`);
    for (const e of consoleErrors) problems.push(`${unit.unitId}：控制台报错 ${e}`);

    const lines: string[] = [];
    lines.push(`# ${unit.unitId} · ${unit.bookNumber} ${unit.title}`);
    lines.push(`教材页 p${unit.page} · 实验 ${dumps.length} 个`);
    lines.push('');
    for (const d of dumps) {
      lines.push(`## 实验 ${d.index + 1}：${d.title}（kind=${d.kind}${d.invalid ? '，参数无效' : ''}）`);
      lines.push('');
      for (const s of d.snapshots) {
        lines.push('```text');
        lines.push(s);
        lines.push('```');
        lines.push('');
      }
    }
    writeFileSync(join(OUT_DIR, `${unit.unitId}.md`), lines.join('\n'), 'utf8');
    summary.push(`${unit.unitId}：${dumps.length} 个实验 · 快照 ${dumps.reduce((s, d) => s + d.snapshots.length, 0)}`);

    page.off('console', onConsole);
  }

  await browser.close();

  console.log('=== 实验导出 ===');
  console.log(`单元 ${units.length} · 输出目录 ${OUT_DIR}`);
  console.log(`问题 ${problems.length}`);
  for (const p of problems) console.log(`  ✗ ${p}`);
  if (problems.length > 0) process.exitCode = 1;
}

void main();
