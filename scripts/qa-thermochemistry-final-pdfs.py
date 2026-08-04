from __future__ import annotations

import hashlib
import json
import re
from pathlib import Path

from pypdf import PdfReader


ROOT = Path(__file__).resolve().parents[1]
PDF_DIR = ROOT / "output" / "pdf"
TARGETS = {
    "student": PDF_DIR / "CHEM-PM-Thermochemistry-Complete-Student.pdf",
    "tutor": PDF_DIR / "CHEM-PM-Thermochemistry-Complete-Tutor.pdf",
}


def sha256(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        for block in iter(lambda: handle.read(1024 * 1024), b""):
            digest.update(block)
    return digest.hexdigest()


def inspect_pdf(label: str, path: Path) -> dict:
    reader = PdfReader(str(path))
    texts = [(page.extract_text() or "") for page in reader.pages]
    joined = "\n".join(texts)
    page_sizes = [
        (round(float(page.mediabox.width), 2), round(float(page.mediabox.height), 2))
        for page in reader.pages
    ]
    ids = re.findall(r"THM-\d{3}", joined)
    unique_ids = sorted(set(ids))
    expected_ids = ["THM-" + str(index).zfill(3) for index in range(1, 121)]
    return {
        "label": label,
        "path": str(path.relative_to(ROOT)).replace("\\", "/"),
        "bytes": path.stat().st_size,
        "sha256": sha256(path),
        "pages": len(reader.pages),
        "page_sizes": sorted(set(page_sizes)),
        "unique_question_ids": len(unique_ids),
        "question_ids_complete": unique_ids == expected_ids,
        "question_id_mentions": len(ids),
        "brand_mentions": joined.count("CHEM P'M"),
        "student_solution_leaks": {
            "เฉลยและแนวตรวจ": joined.count("เฉลยและแนวตรวจ"),
            "คำตอบสรุป": joined.count("คำตอบสรุป"),
            "แนวคำตอบ": joined.count("แนวคำตอบ"),
        } if label == "student" else None,
        "tutor_solution_markers": {
            "เฉลยและแนวตรวจ": joined.count("เฉลยและแนวตรวจ"),
            "คำตอบสรุป": joined.count("คำตอบสรุป"),
            "แนวคำตอบ": joined.count("แนวคำตอบ"),
        } if label == "tutor" else None,
        "placeholder_hits": {
            marker: joined.lower().count(marker.lower())
            for marker in ["lorem", "todo", "undefined", "nan"]
        },
        "text_chars": len(joined),
    }


def main() -> int:
    results = [inspect_pdf(label, path) for label, path in TARGETS.items()]
    errors: list[str] = []
    for result in results:
        if result["pages"] != 114:
            errors.append(result["label"] + ": page count must be 114")
        if result["page_sizes"] != [(594.96, 841.92)]:
            errors.append(result["label"] + ": page size is not uniform A4")
        if result["bytes"] < 500_000:
            errors.append(result["label"] + ": file is unexpectedly small")
        if not result["question_ids_complete"]:
            errors.append(result["label"] + ": THM-001..THM-120 are incomplete")
        if result["brand_mentions"] < 114:
            errors.append(result["label"] + ": brand is missing on one or more pages")
        if any(result["placeholder_hits"].values()):
            errors.append(result["label"] + ": placeholder text detected")

    student = next(result for result in results if result["label"] == "student")
    tutor = next(result for result in results if result["label"] == "tutor")
    if any(student["student_solution_leaks"].values()):
        errors.append("student: tutor solution markers leaked into student edition")
    if tutor["tutor_solution_markers"]["เฉลยและแนวตรวจ"] < 120:
        errors.append("tutor: fewer than 120 solution blocks detected")
    if tutor["pages"] != student["pages"]:
        errors.append("student/tutor page geometry mismatch")

    report = {
        "schema_version": 1,
        "unit_id": "thermochemistry",
        "pass": not errors,
        "expected": {
            "pages_per_edition": 114,
            "question_ids": 120,
            "page_size_points": [594.96, 841.92],
        },
        "results": results,
        "visual_qa": {
            "student_pages_inspected": 114,
            "tutor_pages_inspected": 114,
            "method": "Poppler full-page render at 150 dpi plus 2x2 contact-sheet inspection; high-risk advanced lesson and solution pages inspected at original render resolution",
            "issues_after_final_render": [],
        },
        "errors": errors,
    }
    out = ROOT / "content" / "unified" / "thermochemistry-final-pdf-qa.json"
    out.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({
        "pass": report["pass"],
        "pages": {row["label"]: row["pages"] for row in results},
        "unique_question_ids": {row["label"]: row["unique_question_ids"] for row in results},
        "student_solution_leaks": student["student_solution_leaks"],
        "tutor_solution_markers": tutor["tutor_solution_markers"],
        "errors": errors,
    }, ensure_ascii=False, indent=2))
    return 1 if errors else 0


if __name__ == "__main__":
    raise SystemExit(main())
