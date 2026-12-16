"""把扫描版 PDF 的单页渲染成 PNG（可选按比例裁剪放大）。

用法（零基索引）：
    python render_pdf_page.py PDF OUT --index 35 --dpi 170
用法（印刷页码 + 校准偏移）：
    python render_pdf_page.py PDF OUT --printed 17 --offset 18 --dpi 170
用法（裁剪：x0 y0 x1 y1 为页面宽高的比例 0~1）：
    python render_pdf_page.py PDF OUT --index 35 --crop 0.0 0.0 1.0 0.5 --dpi 220

依赖 PyMuPDF（import fitz）。只做本地渲染，不联网、不调用任何 OCR。
"""
import argparse
import sys

try:
    import fitz
except ImportError:
    print("error: PyMuPDF is required (pip install pymupdf)")
    sys.exit(1)


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("pdf")
    ap.add_argument("out")
    ap.add_argument("--index", type=int, help="零基页索引")
    ap.add_argument("--printed", type=int, help="印刷页码")
    ap.add_argument("--offset", type=int, default=0, help="印刷页码 + offset = 零基索引")
    ap.add_argument("--dpi", type=int, default=170)
    ap.add_argument("--crop", nargs=4, type=float, metavar=("X0", "Y0", "X1", "Y1"))
    args = ap.parse_args()

    if args.index is None and args.printed is None:
        print("error: pass --index or --printed")
        return 1
    index = args.index if args.index is not None else args.printed + args.offset

    try:
        doc = fitz.open(args.pdf)
    except Exception as exc:  # noqa: BLE001
        print(f"error: cannot open {args.pdf}: {exc!r}")
        return 1

    if not 0 <= index < doc.page_count:
        print(f"error: page index {index} out of range (pages={doc.page_count}, valid 0..{doc.page_count - 1})")
        return 1

    page = doc[index]
    clip = None
    if args.crop:
        x0, y0, x1, y1 = args.crop
        r = page.rect
        clip = fitz.Rect(r.x0 + r.width * x0, r.y0 + r.height * y0, r.x0 + r.width * x1, r.y0 + r.height * y1)
    try:
        page.get_pixmap(dpi=args.dpi, clip=clip).save(args.out)
    except Exception as exc:  # noqa: BLE001
        print(f"error: render failed: {exc!r}")
        return 1

    print(
        f"saved {args.out} index={index} printed={args.printed} offset={args.offset} "
        f"dpi={args.dpi} cropped={clip is not None}"
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
