"""从教材 PDF 生成原始目录（编号 / 标题 / 星标 / 首个正文副本的 PDF 页）。

用法：
    python scripts/build-toc.py

输入：
    materials/textbook.pdf           教材（仅本地，不上传）
    materials/textbook-text/pNNNN.txt  逐页文字层（可选，用本机 PyMuPDF 补齐）
    materials/brief-units.json       初版范围的核对清单（可选）

输出：
    materials/textbook-toc.json      原始目录全量节点（保留教材星标）
    materials/toc-verify.txt         与任务书明细表的逐项比对结果
"""
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MATERIALS = os.path.join(ROOT, 'materials')
if not os.path.isfile(os.path.join(MATERIALS, 'textbook.pdf')):
    MATERIALS = os.path.join(ROOT, 'ics-lab', 'materials')
TEXT_DIR = os.path.join(MATERIALS, 'textbook-text')
TOC_PAGES = range(2, 11)  # PDF 第 2–10 页为印刷目录
BODY_START = 11           # PDF 第 11 页起为正文

CH_RE = re.compile(r'^(?P<star>[*★]?)\s*第(?P<num>\d+)章\s*(?P<title>.*)$')
NUM_RE = re.compile(r'^(?P<star>[*★]?)\s*(?P<num>\d+(?:\.\d+)+)\s+(?P<title>.+)$')
PLAIN_RE = re.compile(r'^(?P<title>习题|本章小结|附录[A-Z]\s*.*|参考文献)$')


def read_page(p: int) -> str:
    path = os.path.join(TEXT_DIR, f'p{p:04d}.txt')
    with open(path, encoding='utf-8') as f:
        return f.read()


def parse_printed_toc():
    nodes = []
    chapter = None
    for p in TOC_PAGES:
        for raw in read_page(p).splitlines():
            line = raw.strip()
            if not line or line == '目    录' or line == '目录':
                continue
            m = CH_RE.match(line)
            if m:
                chapter = int(m.group('num'))
                nodes.append({
                    'kind': 'chapter',
                    'number': str(chapter),
                    'chapter': chapter,
                    'title': m.group('title').strip(),
                    'starred': bool(m.group('star')),
                    'tocPage': p,
                })
                continue
            m = NUM_RE.match(line)
            if m and chapter is not None:
                num = m.group('num')
                if int(num.split('.')[0]) != chapter:
                    continue
                nodes.append({
                    'kind': 'section' if num.count('.') == 1 else 'subsection',
                    'number': num,
                    'chapter': chapter,
                    'title': m.group('title').strip(),
                    'starred': bool(m.group('star')),
                    'tocPage': p,
                })
                continue
            m = PLAIN_RE.match(line)
            if m and chapter is not None:
                title = m.group('title').strip()
                if title == '习题':
                    nodes.append({'kind': 'exercises', 'number': f'{chapter}.习题',
                                  'chapter': chapter, 'title': '习题',
                                  'starred': False, 'tocPage': p})
    return nodes


def build_line_index():
    """只扫描一遍正文，保存每个标题所在的最早一页。"""
    index = {}
    for p in range(BODY_START, 2469):
        for line in read_page(p).splitlines():
            key = re.sub(r'\s+', '', line.lstrip('*★ '))
            if key and key[0].isdigit():
                index.setdefault(key, p)
    return index


def main() -> int:
    sys.stdout.reconfigure(encoding='utf-8')
    if any(not os.path.isfile(os.path.join(TEXT_DIR, f'p{p:04d}.txt')) for p in range(2, 2469)):
        import fitz
        os.makedirs(TEXT_DIR, exist_ok=True)
        with fitz.open(os.path.join(MATERIALS, 'textbook.pdf')) as doc:
            if len(doc) != 2468:
                raise ValueError('教材版本与页码基准不同')
            for page in doc:
                path = os.path.join(TEXT_DIR, f'p{page.number + 1:04d}.txt')
                if not os.path.exists(path):
                    with open(path, 'w', encoding='utf-8') as f:
                        f.write(page.get_text())
    nodes = parse_printed_toc()
    first = build_line_index()

    for n in nodes:
        key = re.sub(r'\s+', '', n['number'] + n['title'])
        n['firstPage'] = first.get(key) if n['kind'] in ('section', 'subsection') else None

    if len(nodes) != 282 or any(not n['firstPage'] for n in nodes if n['kind'] in ('section', 'subsection')):
        raise ValueError('章节未匹配到教材正文，请核对 PDF 版本和文字层')
    out = os.path.join(MATERIALS, 'textbook-toc.json')
    with open(out, 'w', encoding='utf-8') as f:
        json.dump(nodes, f, ensure_ascii=False, indent=1)

    brief_path = os.path.join(MATERIALS, 'brief-units.json')
    report = []
    if os.path.exists(brief_path):
        brief = json.load(open(brief_path, encoding='utf-8'))
        by_number = {n['number']: n for n in nodes}
        ok = miss = diff = 0
        for u in brief['units']:
            n = by_number.get(u['number'])
            if n is None:
                miss += 1
                report.append(f'MISSING  {u["number"]} {u["title"]}')
                continue
            if n['firstPage'] != u['page']:
                diff += 1
                report.append(
                    f'PAGEDIFF {u["number"]} 任务书={u["page"]} 扫描={n["firstPage"]} {u["title"]}')
            else:
                ok += 1
        report.append(f'--- 单元比对：一致 {ok} / 页码差异 {diff} / 目录缺失 {miss} / 任务书单元 {len(brief["units"])}')
        # 节阅读页序核对
        for s in brief['sections']:
            n = by_number.get(s['number'])
            if n is None:
                report.append(f'SECTION-MISSING {s["number"]}')
            elif n['firstPage'] != s['start']:
                report.append(f'SECTION-PAGEDIFF {s["number"]} 任务书={s["start"]} 扫描={n["firstPage"]}')
        # 保留初版范围的核验，发布由 publish-config.json 决定
        for ex in brief.get('excluded', []):
            n = by_number.get(ex)
            report.append(f'EXCLUDED {ex} present={"yes" if n else "no"} starred={"yes" if n and n["starred"] else "no"}')
    with open(os.path.join(MATERIALS, 'toc-verify.txt'), 'w', encoding='utf-8') as f:
        f.write('\n'.join(report) + '\n')

    print(f'节点 {len(nodes)}（章 {sum(1 for n in nodes if n["kind"]=="chapter")}，'
          f'节 {sum(1 for n in nodes if n["kind"]=="section")}，'
          f'小节 {sum(1 for n in nodes if n["kind"]=="subsection")}，'
          f'习题 {sum(1 for n in nodes if n["kind"]=="exercises")}）')
    print(f'带星节点 {sum(1 for n in nodes if n["starred"])}')
    print('\n'.join(report[-40:]))
    return 0


if __name__ == '__main__':
    sys.exit(main())
