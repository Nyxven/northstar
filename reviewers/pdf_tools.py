"""Helpers for build.mjs (needs pypdf: pip install pypdf).

  python pdf_tools.py pages <pdf>
      Prints {"marker-id": page_number} for the hidden QQMK<id>QQ markers.
  python pdf_tools.py finish <in.pdf> <out.pdf> <outline.json> <title> <subject>
      Adds bookmarks for parts and chapters, sets metadata, writes out.pdf.
  python pdf_tools.py count <pdf>
      Prints the number of pages.
"""
import json
import re
import sys

from pypdf import PdfReader, PdfWriter

MARK = re.compile(r"QQMK([a-z0-9-]+)QQ")


def pages(path):
    found = {}
    for index, page in enumerate(PdfReader(path).pages):
        text = (page.extract_text() or "").replace("\n", "").replace(" ", "")
        for marker in MARK.findall(text):
            found.setdefault(marker, index + 1)
    print(json.dumps(found))


def finish(src, dst, outline_path, title, subject):
    reader = PdfReader(src)
    writer = PdfWriter(clone_from=reader)
    with open(outline_path, encoding="utf8") as f:
        outline = json.load(f)
    parent = None
    count = len(writer.pages)
    for item in outline:
        page = max(0, min(count - 1, int(item["page"]) - 1))
        if item["depth"] == 1:
            parent = writer.add_outline_item(title=item["title"], page_number=page)
        else:
            writer.add_outline_item(title=item["title"], page_number=page, parent=parent)
    writer.add_metadata({
        "/Title": title,
        "/Author": "Northstar",
        "/Subject": subject,
        "/Creator": "Northstar reviewer builder",
    })
    writer.page_mode = "/UseOutlines"
    with open(dst, "wb") as f:
        writer.write(f)
    print(f"{count} pages")


if __name__ == "__main__":
    command = sys.argv[1]
    if command == "pages":
        pages(sys.argv[2])
    elif command == "finish":
        finish(*sys.argv[2:7])
    elif command == "count":
        print(len(PdfReader(sys.argv[2]).pages))
    else:
        raise SystemExit(f"Unknown command {command}")
