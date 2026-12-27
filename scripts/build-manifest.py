"""将本版印刷目录和本地文字层转换成全书页码。先运行 scripts/build-toc.py。

同节只取第一份正文。相邻小节共用一页时，两个页码区间都包含这一页。
只发布元数据，不发布教材或逐页文字。可传 --check 验证已提交目录。
"""
from hashlib import sha256
import json
from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
BASE = ROOT / 'materials'
if not (BASE / 'textbook.pdf').is_file():
    BASE = ROOT / 'ics-lab' / 'materials'
OUT = ROOT / 'ics-lab/src/content/manifest/textbook-toc.json'
DIGEST = '4a4d31856213a10e4e822f5804551e7689580aa4133064ca78a84519738be83e'


def compact(text: str) -> str:
    return re.sub(r'\s+', '', text).lstrip('*★')


def page(p: int) -> str:
    return compact((BASE / f'textbook-text/p{p:04d}.txt').read_text(encoding='utf-8'))


def heading(n: dict) -> str:
    return compact(n['number'] + n['title'])


def build() -> dict:
    with (BASE / 'textbook.pdf').open('rb') as f:
        digest = sha256()
        for block in iter(lambda: f.read(1 << 20), b''):
            digest.update(block)
    if digest.hexdigest() != DIGEST:
        raise ValueError('请核对教材版本，当前 PDF 与页码基准不同')
    raw = json.loads((BASE / 'textbook-toc.json').read_text(encoding='utf-8'))
    nodes = [{k: n[k] for k in ('kind', 'number', 'title', 'starred', 'firstPage')} for n in raw]
    chapters = [n for n in nodes if n['kind'] == 'chapter']
    sections = [n for n in nodes if n['kind'] == 'section']
    if (len(nodes), len(chapters), len(sections)) != (282, 12, 68):
        raise ValueError('目录结构与当前版本不符')
    for c in chapters:
        group = [s for s in sections if s['number'].startswith(c['number'] + '.')]
        intro, summary = group[0]['firstPage'] - 1, group[-1]['firstPage']
        if (not page(intro).startswith('第' + c['number'] + '章') or
                group[-1]['title'] != '本章小结' or not page(summary + 1).startswith('习题')):
            raise ValueError('章导言或习题页定位失败 ' + c['number'])
        c.update(introPage=intro, summaryPage=summary)
    for c, stop in zip(chapters, [v['introPage'] for v in chapters[1:]] + [2461]):
        c['exercisePages'] = [c['summaryPage'] + 1, stop - 1]
        next(n for n in nodes if n['number'] == c['number'] + '.习题')['firstPage'] = c['exercisePages'][0]
    for s, following in zip(sections, sections[1:]):
        if s['title'] == '本章小结':
            continue
        start = s['firstPage']
        # 本版电子书在下一节开始前可能又印了若干份相同的正文。
        stop = next((p for p in range(start + 1, following['firstPage'])
                     if page(p).startswith(heading(s))), following['firstPage'])
        s.update(startPage=start, endPage=stop - 1)
        children = [n for n in nodes if n['number'].startswith(s['number'] + '.')]
        for i, item in enumerate(children):
            item['endPage'] = s['endPage']
            if i + 1 < len(children):
                nxt = children[i + 1]
                p = nxt['firstPage']
                pos = page(p).find(heading(nxt))
                if pos < 0:
                    raise ValueError('小节定位失败 ' + nxt['number'])
                item['endPage'] = p if pos else p - 1
                if pos:
                    item['truncateBefore'] = {'page': p, 'before': nxt['number']}
            if not start <= item['firstPage'] <= item['endPage'] <= s['endPage']:
                raise ValueError('小节页码越界 ' + item['number'])
    return {'generatedFrom': 'materials/textbook.pdf',
            'pdf': {'pages': 2468, 'sha256': DIGEST, 'tocPages': [2, 10]},
            'reviewTitles': ['本章小结'], 'nodes': nodes}


def main() -> int:
    sys.stdout.reconfigure(encoding='utf-8')
    data = build()
    if '--check' in sys.argv:
        if data != json.loads(OUT.read_text(encoding='utf-8')):
            print('已提交目录与重新提取的目录不同')
            return 1
    else:
        OUT.write_text(json.dumps(data, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    print('全书页码已核对。共用页的相邻小节', sum('truncateBefore' in n for n in data['nodes']))
    return 0


if __name__ == '__main__':
    sys.exit(main())
