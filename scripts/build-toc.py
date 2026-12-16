"""从教材 PDF 生成原始目录（编号 / 标题 / 星标 / 首个正文副本的 PDF 页）。

用法：
    python scripts/build-toc.py

输入：
    materials/textbook.pdf           教材（仅本地，不上传）
    materials/textbook-text/pNNNN.txt  逐页文字层（由 extract_textbook_text.py 生成）
    materials/brief-units.json       任务书明细表（125 个单元 + 起始页 + 节阅读页序）

输出：
    materials/textbook-toc.json      原始目录全量节点（含被排除的星标子树）
    materials/toc-verify.txt         与任务书明细表的逐项比对结果
"""
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TEXT_DIR = os.path.join(ROOT, 'materials', 'textbook-text')
TOC_PAGES = range(2, 11)  # PDF 第 2–10 页为印刷目录
BODY_START = 11           # PDF 第 11 页起为正文

CH_RE = re.compile(r'^(?P<star>[*★]?)\s*第(?P<num>\d+)章\s*(?P<title>.*)$')
NUM_RE = re.compile(r'^(?P<star>[*★]?)\s*(?P<num>\d+(?:\.\d+)+)\s+(?P<title>.+)$')
PLAIN_RE = re.compile(r'^(?P<title>习题|本章小结|附录[A-Z]\s*.*|参考文献)$')


def read_page(p: int) -> str:
    path = os.path.join(TEXT_DIR, f'p{p:04d}.txt')
    if not os.path.exists(path):
        return ''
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
    """页码 -> 该页所有行（去首尾空白）。"""
    index = {}
    for p in range(BODY_START, 2469):
        text = read_page(p)
        index[p] = [ln.strip() for ln in text.splitlines()]
    return index


def find_first_page(number: str, title: str, lines_by_page):
    """返回正文里第一次出现该标题的 PDF 页（1 基）；找不到返回 None。"""
    needle = re.sub(r'\s+', '', f'{number}{title}')
    for p in sorted(lines_by_page):
        for ln in lines_by_page[p]:
            if re.sub(r'\s+', '', ln.lstrip('*★ ')) == needle:
                return p
    return None


def main() -> int:
    sys.stdout.reconfigure(encoding='utf-8')
    nodes = parse_printed_toc()
    lines_by_page = build_line_index()

    for n in nodes:
        if n['kind'] in ('section', 'subsection'):
            n['firstPage'] = find_first_page(n['number'], n['title'], lines_by_page)
        elif n['kind'] == 'chapter':
            n['firstPage'] = None
        else:
            n['firstPage'] = None

    os.makedirs(os.path.join(ROOT, 'materials'), exist_ok=True)
    out = os.path.join(ROOT, 'materials', 'textbook-toc.json')
    with open(out, 'w', encoding='utf-8') as f:
        json.dump(nodes, f, ensure_ascii=False, indent=1)

    brief_path = os.path.join(ROOT, 'materials', 'brief-units.json')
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
        # 被排除节点必须存在于原始目录且带星（含祖先）
        for ex in brief.get('excluded', []):
            n = by_number.get(ex)
            report.append(f'EXCLUDED {ex} present={"yes" if n else "no"} starred={"yes" if n and n["starred"] else "no"}')
    with open(os.path.join(ROOT, 'materials', 'toc-verify.txt'), 'w', encoding='utf-8') as f:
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
