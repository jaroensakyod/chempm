from __future__ import annotations

import argparse
from pathlib import Path

from PIL import Image, ImageDraw


def main() -> int:
    parser = argparse.ArgumentParser(description="Create readable 2x2 contact sheets from rendered PDF pages.")
    parser.add_argument("render_dir", type=Path)
    parser.add_argument("prefix")
    parser.add_argument("output_dir", type=Path)
    args = parser.parse_args()

    pages = sorted(args.render_dir.glob(f"{args.prefix}-*.png"))
    if not pages:
        raise SystemExit("no rendered pages found")
    args.output_dir.mkdir(parents=True, exist_ok=True)

    for sheet_index in range(0, len(pages), 4):
        group = pages[sheet_index : sheet_index + 4]
        images = [Image.open(page).convert("RGB") for page in group]
        page_width = max(image.width for image in images)
        page_height = max(image.height for image in images)
        gap = 32
        label_height = 34
        canvas = Image.new("RGB", (page_width * 2 + gap * 3, (page_height + label_height) * 2 + gap * 3), "#c9c6bf")
        draw = ImageDraw.Draw(canvas)
        for offset, (page_path, image) in enumerate(zip(group, images)):
            column = offset % 2
            row = offset // 2
            x = gap + column * (page_width + gap)
            y = gap + row * (page_height + label_height + gap)
            canvas.paste(image, (x, y + label_height))
            draw.text((x, y + 6), page_path.stem.rsplit("-", 1)[-1], fill="#202b33")
        first_page = sheet_index + 1
        last_page = sheet_index + len(group)
        output = args.output_dir / f"contact-{first_page:02d}-{last_page:02d}.jpg"
        canvas.save(output, quality=88, optimize=True)

    print(f"created {(len(pages) + 3) // 4} contact sheets from {len(pages)} pages")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
