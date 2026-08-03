import argparse
import json
import shutil
import subprocess
import sys
from pathlib import Path

from pypdf import PdfReader


A4_WIDTH = 595.28
A4_HEIGHT = 841.89


def render_pdf(pdf_path: Path, output_dir: Path, pdftoppm: str) -> list[str]:
    output_dir.mkdir(parents=True, exist_ok=True)
    prefix = output_dir / pdf_path.stem
    subprocess.run(
        [pdftoppm, "-png", "-r", "150", str(pdf_path), str(prefix)],
        check=True,
        capture_output=True,
        text=True,
    )
    return [str(path) for path in sorted(output_dir.glob(f"{pdf_path.stem}-*.png"))]


def validate(args: argparse.Namespace) -> tuple[dict, list[str]]:
    pdf_path = Path(args.pdf).resolve()
    reader = PdfReader(pdf_path)
    errors: list[str] = []
    pages = []
    all_text = []

    if args.expected_pages and len(reader.pages) != args.expected_pages:
        errors.append(f"expected {args.expected_pages} pages, found {len(reader.pages)}")

    for index, page in enumerate(reader.pages, start=1):
        text = (page.extract_text() or "").strip()
        all_text.append(text)
        width = float(page.mediabox.width)
        height = float(page.mediabox.height)
        if abs(width - A4_WIDTH) > 2 or abs(height - A4_HEIGHT) > 2:
            errors.append(f"page {index} is not A4: {width:.2f} x {height:.2f} pt")
        if not text:
            errors.append(f"page {index} has no extractable text")
        pages.append({"page": index, "width": width, "height": height, "text_chars": len(text)})

    joined = "\n".join(all_text)
    if args.brand not in joined:
        errors.append(f"brand not found: {args.brand}")
    if "CHEM POSN" in joined:
        errors.append("old brand CHEM POSN is still present")

    rendered = []
    if args.render_dir:
        executable = args.pdftoppm or shutil.which("pdftoppm")
        if not executable:
            errors.append("pdftoppm not found; pass --pdftoppm")
        else:
            rendered = render_pdf(pdf_path, Path(args.render_dir).resolve(), executable)
            if len(rendered) != len(reader.pages):
                errors.append(
                    f"rendered {len(rendered)} images for {len(reader.pages)} pages"
                )

    report = {
        "pdf": str(pdf_path),
        "bytes": pdf_path.stat().st_size,
        "page_count": len(reader.pages),
        "pages": pages,
        "rendered": rendered,
        "errors": errors,
    }
    return report, errors


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("pdf")
    parser.add_argument("--expected-pages", type=int)
    parser.add_argument("--brand", default="CHEM P'M")
    parser.add_argument("--render-dir")
    parser.add_argument("--pdftoppm")
    args = parser.parse_args()

    report, errors = validate(args)
    print(json.dumps(report, ensure_ascii=False, indent=2))
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
