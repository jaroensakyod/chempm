"""Aggregate POSN exam data without copying question text or scanned pages."""

from __future__ import annotations

import argparse
import csv
import hashlib
import json
import re
from collections import Counter
from pathlib import Path


def read_rows(path: Path) -> list[dict[str, str]]:
    with path.open(encoding="utf-8-sig", newline="") as stream:
        return list(csv.DictReader(stream))


def parse_year(value: str) -> int:
    match = re.search(r"\d{2,4}", value or "")
    if not match:
        raise ValueError(f"อ่านปีไม่ได้: {value!r}")
    year = int(match.group())
    return year - 2500 if year >= 2400 else year


def sha256(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--source", type=Path, required=True, help="โฟลเดอร์ C:\\...\\posn")
    parser.add_argument(
        "--output",
        type=Path,
        default=Path(__file__).resolve().parents[1] / "content" / "unified" / "past-exam-blueprint.json",
    )
    args = parser.parse_args()

    objective_path = args.source / "เฉลยข้อสอบเคมี-ปรนัย.csv"
    subjective_path = args.source / "เฉลยข้อสอบเคมี-อัตนัย.csv"
    objective = read_rows(objective_path)
    subjective = read_rows(subjective_path)

    years: dict[int, dict] = {}
    for row in objective:
        year = parse_year(row.get("ปี", ""))
        entry = years.setdefault(year, {"year": year, "objective": 0, "subjective_rows": 0, "topics": Counter()})
        entry["objective"] += 1
        entry["topics"][row.get("หมวดหมู่", "ไม่ระบุ") or "ไม่ระบุ"] += 1
    for row in subjective:
        year = parse_year(row.get("ปี", ""))
        entry = years.setdefault(year, {"year": year, "objective": 0, "subjective_rows": 0, "topics": Counter()})
        entry["subjective_rows"] += 1
        entry["topics"][row.get("หมวดหมู่", "ไม่ระบุ") or "ไม่ระบุ"] += 1

    year_rows = []
    overall = Counter()
    for year in sorted(years):
        entry = years[year]
        topics = dict(entry["topics"].most_common())
        overall.update(entry["topics"])
        year_rows.append({
            "year": year,
            "buddhist_year": year + 2500,
            "objective_questions": entry["objective"],
            "subjective_rows": entry["subjective_rows"],
            "topics": topics,
        })

    payload = {
        "schema_version": 1,
        "purpose": "skill_and_difficulty_blueprint_only",
        "rights_status": "internal_analysis_only",
        "copyright_policy": "No question stem, answer choice, scanned page, or old exam image is copied into this file.",
        "source_provenance": [
            {"file": objective_path.name, "sha256": sha256(objective_path)},
            {"file": subjective_path.name, "sha256": sha256(subjective_path)},
        ],
        "totals": {
            "years": len(year_rows),
            "objective_questions": len(objective),
            "subjective_rows": len(subjective),
        },
        "overall_topics": dict(overall.most_common()),
        "years": year_rows,
    }
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(payload["totals"], ensure_ascii=False))


if __name__ == "__main__":
    main()
