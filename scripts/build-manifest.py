"""生成应用内的原始教材目录（结构元数据，不含教材正文）。

用法：
    python scripts/build-manifest.py

输入：
    materials/textbook-toc.json   build-toc.py 的产物（全量节点 + 星标 + 首个副本页）
    materials/brief-units.json    任务书明细表（章节页 / 节阅读页序 / 同页截断）

输出：
    ics-lab/src/content/manifest/textbook-toc.json

只写结构元数据（编号、标题、星标、页码），不含任何教材正文，可进版本库。
"""
import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'ics-lab', 'src', 'content', 'manifest', 'textbook-toc.json')

REVIEW_TITLES = {'本章小结'}


def main() -> int:
    sys.stdout.reconfigure(encoding='utf-8')
    toc = json.load(open(os.path.join(ROOT, 'materials', 'textbook-toc.json'), encoding='utf-8'))
    brief = json.load(open(os.path.join(ROOT, 'materials', 'brief-units.json'), encoding='utf-8'))

    section_range = {s['number']: (s['start'], s['end']) for s in brief['sections']}
    truncate = {t['section']: {'page': t['page'], 'before': t['stopBefore']} for t in brief['truncation']}
    chapter_pages = {c['number']: c for c in brief['chapters']}

    nodes = []
    for n in toc:
        node = {
            'kind': n['kind'],
            'number': n['number'],
            'title': n['title'],
            'starred': bool(n['starred']),
            'firstPage': n.get('firstPage'),
        }
        if n['kind'] == 'section':
            rng = section_range.get(n['number'])
            if rng:
                node['startPage'] = rng[0]
                node['endPage'] = rng[1]
            if n['number'] in truncate:
                node['truncateBefore'] = truncate[n['number']]
        if n['kind'] == 'chapter':
            cp = chapter_pages.get(int(n['number']))
            if cp:
                node['introPage'] = cp['introPage']
                node['summaryPage'] = cp['summaryPage']
                node['exercisePages'] = cp['exercisePages']
        if n['kind'] == 'exercises':
            node['number'] = n['number']
        nodes.append(node)

    data = {
        'generatedFrom': 'materials/textbook.pdf',
        'pdf': brief['pdf'],
        'reviewTitles': sorted(REVIEW_TITLES),
        'nodes': nodes,
    }
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=1)
        f.write('\n')

    print(f'写出 {OUT}')
    print(f'节点 {len(nodes)}，章 {sum(1 for n in nodes if n["kind"]=="chapter")}，'
          f'节 {sum(1 for n in nodes if n["kind"]=="section")}，'
          f'小节 {sum(1 for n in nodes if n["kind"]=="subsection")}，'
          f'习题 {sum(1 for n in nodes if n["kind"]=="exercises")}')
    print(f'带节页序 {sum(1 for n in nodes if "endPage" in n)}，带截断 {sum(1 for n in nodes if "truncateBefore" in n)}')
    return 0


if __name__ == '__main__':
    sys.exit(main())
