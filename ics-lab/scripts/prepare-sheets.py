"""从已发布的三份复习资料生成矢量预览和可检索的文字位置，原文件保持不变。"""
import json
from pathlib import Path
import fitz  # PyMuPDF

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / 'public' / 'sheets'
DEST = ROOT / 'src' / 'content' / 'sheet-pages.json'
PAGES = ('ia32-registers', 'assembly', 'c-types')


def render(slug):
    pdf = PUBLIC / (slug + '.pdf')
    with fitz.open(pdf) as doc:
        if len(doc) != 1 or doc.needs_pass:
            raise ValueError(f'{slug} 必须为可读取的单页 PDF')
        page = doc[0]
        box = page.rect
        lines = []
        for block in page.get_text('dict', flags=fitz.TEXTFLAGS_TEXT)['blocks']:
            for line in block.get('lines', []):
                text = ''.join(span['text'] for span in line['spans'])
                if not text.strip():
                    continue
                x, y, right, bottom = line['bbox']
                baseline = line['spans'][0]['origin'][1]
                lines.append(dict(text=text, x=round(x, 2), y=round(y, 2),
                                  w=round(right-x, 2), h=round(bottom-y, 2),
                                  baseline=round(baseline, 2)))
        if not lines:
            raise ValueError(f'{slug} 缺少文字层')
        height = box.height
        if slug == 'c-types':
            # A4 手抄版下半页留白，预览只展示有字的部分，不裁切 PDF。
            height /= 2
            if any(line['y'] + line['h'] > height for line in lines):
                raise ValueError('有内容超过了上半页')
        svg = page.get_svg_image(text_as_path=True)
        (PUBLIC / (slug + '.svg')).write_text(svg, encoding='utf-8', newline='\n')
        return dict(width=round(box.width, 3), height=round(height, 3),
                    paperHeight=round(box.height, 3), bytes=pdf.stat().st_size, lines=lines)


if __name__ == '__main__':
    assets = {slug: render(slug) for slug in PAGES}
    DEST.write_text(json.dumps(assets, ensure_ascii=False, indent=2) + '\n',
                    encoding='utf-8', newline='\n')
