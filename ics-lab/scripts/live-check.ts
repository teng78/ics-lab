/**
 * 闸门：线上冒烟。
 *
 * 用法：`LIVE_BASE=https://teng78.github.io/ics-lab/ npx vite-node scripts/live-check.ts`
 * 可选 `DIST_DIR=dist` 用于核对线上资源指纹与本地构建产物一致。
 *
 * 抓：缺 h1、公式渲染失败、出现「尚未实现」、坏引用（指向不存在的单元 / 试卷）、
 *     整页横向溢出、控制台报错、线上资源与本地 dist 指纹不一致。
 *
 * 指纹核验方式：线上首页引用的资源必须在本地 dist 里存在；本地 dist 的每个 js/css
 * 都必须能在线上取到（200）。懒加载分片不出现在首页 HTML 里，所以逐个请求核对，
 * 而不是只比对首页文本。
 */

import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from '@playwright/test';
import { loadAllUnits, manifest } from '../src/content';
import { loadAllPapers, paperGuideHref } from '../src/content/papers';

const BASE = (process.env.LIVE_BASE ?? 'http://localhost:4173').replace(/\/$/, '');
const DIST_DIR = process.env.DIST_DIR;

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

function localAssetNames(): Set<string> {
  if (!DIST_DIR) return new Set();
  const names = new Set<string>();
  const walk = (dir: string) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else names.add(entry.name);
    }
  };
  walk(DIST_DIR);
  return names;
}

async function main(): Promise<void> {
  const problems: string[] = [];
  const localAssets = localAssetNames();

  const browser = await chromium.launch({ channel: 'chrome' });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  const consoleErrors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('pageerror', (error) => consoleErrors.push(error.message));

  const allRoutes = await routes();
  for (const route of allRoutes) {
    consoleErrors.length = 0;
    const response = await page.goto(`${BASE}/${route}`, { waitUntil: 'load' });
    if (response && response.status() >= 400) {
      problems.push(`${route}：HTTP ${response.status()}`);
      continue;
    }
    if (route.endsWith('/guide')) {
      await page.waitForSelector('.pg-body .pg-heading', { timeout: 10000 }).catch(() => {
        problems.push(`${route}：未能加载逐题精讲正文`);
      });
    } else {
      await page.waitForSelector('h1', { timeout: 10000 }).catch(() => undefined);
    }

    const result = await page.evaluate(() => {
      const doc = document.documentElement;
      return {
        h1: document.querySelector('h1')?.textContent?.trim() ?? '',
        overflow: doc.scrollWidth - doc.clientWidth,
        unimplemented: document.querySelectorAll('.lab--unimplemented').length,
        mathErrors: document.querySelectorAll('.math--error, .math--inline-error').length,
        badRefs: Array.from(document.querySelectorAll('a[href^="#/unit/"], a[href^="#/papers/"]'))
          .map((a) => (a as HTMLAnchorElement).getAttribute('href') ?? '')
          .filter((href) => href.includes('不在发布清单')),
      };
    });

    if (!result.h1) problems.push(`${route}：没有 h1`);
    if (result.overflow > 1) problems.push(`${route}：整页横向溢出 ${result.overflow}px`);
    if (result.unimplemented > 0) problems.push(`${route}：未注册的实验 kind ${result.unimplemented} 个`);
    if (result.mathErrors > 0) problems.push(`${route}：公式渲染失败 ${result.mathErrors} 处`);
    for (const ref of result.badRefs) problems.push(`${route}：坏引用 ${ref}`);
    for (const error of consoleErrors) problems.push(`${route}：控制台报错 ${error}`);
  }

  if (localAssets.size > 0) {
    const stamp = Date.now();
    const html = await context.request
      .get(`${BASE}/?v=${stamp}`, { headers: { 'Cache-Control': 'no-cache' } })
      .then((r) => r.text());
    const online = new Set<string>();
    for (const match of html.matchAll(/(?:src|href)="\.?\/?(assets\/[^"]+)"/g)) {
      online.add(match[1].replace(/^assets\//, ''));
    }
    for (const name of online) {
      if (!localAssets.has(name)) problems.push(`线上资源 ${name} 在本地 dist 里找不到（指纹不一致或缓存未刷新）`);
    }

    let checked = 0;
    for (const name of localAssets) {
      if (!name.endsWith('.js') && !name.endsWith('.css')) continue;
      const response = await context.request.get(`${BASE}/assets/${name}?v=${stamp}`, {
        headers: { 'Cache-Control': 'no-cache' },
      });
      checked += 1;
      if (response.status() !== 200) {
        problems.push(`本地 dist 资源 ${name} 线上取不到（HTTP ${response.status()}）`);
      }
      await response.dispose();
    }
    console.log(`指纹核验：首页引用 ${online.size} 个 · 逐个请求 ${checked} 个 js/css`);
  }

  await browser.close();

  console.log('=== 线上冒烟 ===');
  console.log(`基准 ${BASE} · 路由 ${allRoutes.length} 条`);
  console.log(`问题 ${problems.length}`);
  for (const line of problems) console.log(`  ✗ ${line}`);
  if (problems.length > 0) process.exitCode = 1;
}

void main();
