/**
 * 闸门：布局扫描。
 *
 * 用法：`SCAN_BASE=http://localhost:4173 npx vite-node scripts/layout-scan.ts`
 * 三档视口固定 1440×900 / 1280×720 / 390×844。
 * 抓：整页横向溢出、表格单元格被挤压（文本 ≥ 6 字且列宽 < 60px）、控制台报错、缺 h1。
 */

import { chromium } from '@playwright/test';
import { loadAllUnits, manifest } from '../src/content';
import { loadAllPapers, paperGuideHref } from '../src/content/papers';

const BASE = process.env.SCAN_BASE ?? 'http://localhost:4173';
const VIEWPORTS = [
  { width: 1440, height: 900 },
  { width: 1280, height: 720 },
  { width: 390, height: 844 },
];

async function routes(): Promise<string[]> {
  const units = await loadAllUnits();
  const papers = await loadAllPapers();
  const out = ['#/', '#/examples', '#/sheets', '#/sheets/ia32-registers', '#/sheets/assembly', '#/sheets/c-types', '#/sheets/gcc', '#/sheets/gdb',
    '#/progress', '#/cards', '#/wrong', '#/notes', '#/bookmarks', '#/graph', '#/search', '#/backup', '#/mock', '#/papers'];
  for (const chapter of manifest.chapters) out.push(`#/chapter/${chapter.number}`);
  for (const unit of units) out.push(`#/unit/${unit.unitId}`);
  for (const paper of papers) {
    out.push(`#/papers/${paper.paperId}`);
    if (paper.guide) out.push(paperGuideHref(paper.paperId));
  }
  return out;
}

interface Finding {
  route: string;
  viewport: string;
  message: string;
}

async function main(): Promise<void> {
  const browser = await chromium.launch({ channel: 'chrome' });
  const findings: Finding[] = [];
  const allRoutes = await routes();

  for (const viewport of VIEWPORTS) {
    const context = await browser.newContext({ viewport });
    const page = await context.newPage();
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (error) => consoleErrors.push(error.message));

    for (const route of allRoutes) {
      consoleErrors.length = 0;
      const tag = `${viewport.width}×${viewport.height}`;
      await page.goto(`${BASE}/${route}`, { waitUntil: 'load' });
      if (route.endsWith('/guide')) {
        await page.waitForSelector('.pg-body .pg-heading', { timeout: 10000 }).catch(() => {
          findings.push({ route, viewport: tag, message: '未能加载逐题精讲正文' });
        });
      }
      await page.waitForTimeout(120);

      const result = await page.evaluate(() => {
        const doc = document.documentElement;
        const overflow = doc.scrollWidth - doc.clientWidth;
        const h1 = document.querySelector('h1');
        const squeezed: string[] = [];
        for (const cell of document.querySelectorAll('td, th')) {
          const text = (cell.textContent ?? '').trim();
          if (text.length < 6) continue;
          const rect = cell.getBoundingClientRect();
          if (rect.width > 0 && rect.width < 60) squeezed.push(`${text.slice(0, 12)}（${Math.round(rect.width)}px）`);
        }
        return {
          overflow,
          hasH1: Boolean(h1),
          h1Text: h1?.textContent?.trim() ?? '',
          squeezed,
          unimplemented: document.querySelectorAll('.lab--unimplemented').length,
          mathErrors: document.querySelectorAll('.math--error, .math--inline-error').length,
        };
      });

      if (result.overflow > 1) findings.push({ route, viewport: tag, message: `整页横向溢出 ${result.overflow}px` });
      if (!result.hasH1) findings.push({ route, viewport: tag, message: '页面没有 h1' });
      for (const cell of result.squeezed.slice(0, 5)) {
        findings.push({ route, viewport: tag, message: `单元格被挤压：${cell}` });
      }
      if (result.unimplemented > 0) {
        findings.push({ route, viewport: tag, message: `未注册的实验 kind ${result.unimplemented} 个` });
      }
      if (result.mathErrors > 0) findings.push({ route, viewport: tag, message: `公式渲染失败 ${result.mathErrors} 处` });
      for (const error of consoleErrors) findings.push({ route, viewport: tag, message: `控制台报错：${error}` });
    }

    await context.close();
  }

  await browser.close();

  console.log('=== 布局扫描 ===');
  console.log(`基准 ${BASE} · 路由 ${allRoutes.length} 条 · 视口 ${VIEWPORTS.length} 档`);
  console.log(`问题 ${findings.length}`);
  for (const finding of findings) console.log(`  ✗ [${finding.viewport}] ${finding.route}：${finding.message}`);
  if (findings.length > 0) process.exitCode = 1;
}

void main();
