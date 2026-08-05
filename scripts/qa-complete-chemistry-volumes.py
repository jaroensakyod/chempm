import json
import re
from pathlib import Path

from PIL import Image, ImageDraw
from pypdf import PdfReader


ROOT = Path(__file__).resolve().parent.parent
PDF_DIR = ROOT / "output" / "pdf"
TMP = ROOT / "tmp" / "pdfs"
CONTACT_DIR = TMP / "final-contact-sheets"
REPORT = ROOT / "content" / "unified" / "complete-pdf-publication-audit.json"
CONTACT_DIR.mkdir(parents=True, exist_ok=True)


def numeric_page(path: Path) -> int:
    match = re.search(r"-(\d+)\.png$", path.name)
    return int(match.group(1)) if match else 0


def image_metrics(path: Path) -> dict:
    with Image.open(path).convert("L") as image:
        width, height = image.size
        side_total = max(1, (height - 80) * 24 * 2)
        total = width * height
        dark = sum(image.histogram()[:242])
        left = image.crop((0, 40, 24, height - 40))
        right = image.crop((width - 24, 40, width, height - 40))
        side_dark = sum(left.histogram()[:225]) + sum(right.histogram()[:225])
        return {
            "width": width,
            "height": height,
            "ink_ratio": round(dark / total, 5),
            "outer_side_ink_ratio": round(side_dark / side_total, 7),
        }


def make_contact(paths: list[Path], target: Path) -> None:
    columns, rows = 3, 4
    cell_w, cell_h = 650, 920
    canvas = Image.new("RGB", (columns * cell_w, rows * cell_h), "#d6d2cb")
    draw = ImageDraw.Draw(canvas)
    for index, path in enumerate(paths[: columns * rows]):
        with Image.open(path).convert("RGB") as source:
            source.thumbnail((cell_w - 30, cell_h - 42))
            x = (index % columns) * cell_w + (cell_w - source.width) // 2
            y = (index // columns) * cell_h + 24
            canvas.paste(source, (x, y))
            draw.text((index % columns * cell_w + 8, index // columns * cell_h + 5), f"p.{numeric_page(path)}", fill="#202b33")
    canvas.save(target, quality=91)


reports = []
errors = []
warnings = []

for volume in range(1, 5):
    pair = {}
    for edition in ("Student", "Tutor"):
        pdf = PDF_DIR / f"CHEM-PM-High-School-Chemistry-Vol-{volume}-{edition}.pdf"
        render_dir = TMP / f"publication-render-v{volume}-{edition.lower()}"
        images = sorted(render_dir.glob(f"{pdf.stem}-*.png"), key=numeric_page)
        reader = PdfReader(pdf)
        text_lengths = [len((page.extract_text() or "").strip()) for page in reader.pages]
        if len(images) != len(reader.pages):
            errors.append(f"{pdf.name}: rendered {len(images)} != pages {len(reader.pages)}")
        if any(length == 0 for length in text_lengths):
            errors.append(f"{pdf.name}: empty text pages {[i + 1 for i, length in enumerate(text_lengths) if length == 0]}")

        metrics = [image_metrics(path) for path in images]
        near_blank = [i + 1 for i, item in enumerate(metrics) if item["ink_ratio"] < 0.002]
        dense = [i + 1 for i, item in enumerate(metrics) if item["ink_ratio"] > 0.58]
        edge = [i + 1 for i, item in enumerate(metrics) if item["outer_side_ink_ratio"] > 0.0004]
        if near_blank:
            errors.append(f"{pdf.name}: visually near-blank pages {near_blank}")
        if dense:
            warnings.append(f"{pdf.name}: unusually dense pages {dense}")
        if edge:
            warnings.append(f"{pdf.name}: ink near outer image edge {edge}")

        count = len(images)
        sample_numbers = sorted(set([1, 2, 3, count, *[round(1 + i * (count - 1) / 9) for i in range(10)]]))
        samples = [images[number - 1] for number in sample_numbers if 1 <= number <= count]
        contact = CONTACT_DIR / f"volume-{volume}-{edition.lower()}-sample.jpg"
        make_contact(samples, contact)
        pair[edition] = {
            "pdf": str(pdf),
            "pages": len(reader.pages),
            "bytes": pdf.stat().st_size,
            "rendered": len(images),
            "empty_text_pages": [],
            "near_blank_pages": near_blank,
            "dense_pages": dense,
            "outer_edge_pages": edge,
            "ink_ratio_min": min(item["ink_ratio"] for item in metrics),
            "ink_ratio_max": max(item["ink_ratio"] for item in metrics),
            "sample_pages": sample_numbers,
            "contact_sheet": str(contact),
        }
    if pair["Student"]["pages"] != pair["Tutor"]["pages"]:
        errors.append(f"volume {volume}: Student/Tutor page count mismatch")
    reports.append({"volume": volume, "student_tutor_geometry_match": pair["Student"]["pages"] == pair["Tutor"]["pages"], "editions": pair})

result = {
    "schema_version": 1,
    "pass": not errors,
    "summary": {
        "pdfs": 8,
        "student_pages": sum(row["editions"]["Student"]["pages"] for row in reports),
        "tutor_pages": sum(row["editions"]["Tutor"]["pages"] for row in reports),
        "rendered_pages": sum(row["editions"][edition]["rendered"] for row in reports for edition in ("Student", "Tutor")),
        "paired_volumes_with_matching_geometry": sum(row["student_tutor_geometry_match"] for row in reports),
        "near_blank_pages": sum(len(row["editions"][edition]["near_blank_pages"]) for row in reports for edition in ("Student", "Tutor")),
    },
    "reports": reports,
    "warnings": warnings,
    "errors": errors,
}
REPORT.write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print(json.dumps({"pass": result["pass"], **result["summary"], "warnings": len(warnings), "errors": len(errors)}, ensure_ascii=False, indent=2))
if errors:
    raise SystemExit(1)
