"""
Convert DOCUMENTATION.md to DOCUMENTATION.docx
Uses python-docx to create a professionally styled Word document.

Usage: python convert_to_docx.py
"""

import re
from docx import Document
from docx.shared import Pt, Inches, Cm, RGBColor, Emu
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.style import WD_STYLE_TYPE
from docx.oxml.ns import qn, nsdecls
from docx.oxml import parse_xml

# ─── CONFIG ────────────────────────────────────────────────────
INPUT_FILE = "DOCUMENTATION.md"
OUTPUT_FILE = "DOCUMENTATION.docx"

COLOR_PRIMARY = RGBColor(0xFF, 0x6B, 0x6B)    # Coral Red
COLOR_SECONDARY = RGBColor(0x4E, 0xCD, 0xC4)  # Teal
COLOR_ACCENT = RGBColor(0xFF, 0xE6, 0x6D)      # Yellow
COLOR_DARK = RGBColor(0x1A, 0x1A, 0x2E)        # Dark blue
COLOR_GREY = RGBColor(0x6B, 0x72, 0x80)        # Grey text
COLOR_WHITE = RGBColor(0xFF, 0xFF, 0xFF)
COLOR_CODE_BG = "F0F0F0"
COLOR_TABLE_HEADER = "2E3A59"
COLOR_TABLE_ALT = "F8F9FE"


def setup_styles(doc):
    """Configure document styles."""
    style = doc.styles["Normal"]
    font = style.font
    font.name = "Arial"
    font.size = Pt(11)
    font.color.rgb = COLOR_DARK
    style.paragraph_format.space_after = Pt(4)
    style.paragraph_format.line_spacing = 1.15

    # Heading styles
    heading_configs = [
        ("Heading 1", Pt(24), COLOR_PRIMARY, True, Pt(24), Pt(12)),
        ("Heading 2", Pt(18), COLOR_DARK, True, Pt(20), Pt(10)),
        ("Heading 3", Pt(14), COLOR_SECONDARY, True, Pt(16), Pt(8)),
        ("Heading 4", Pt(12), COLOR_DARK, True, Pt(12), Pt(6)),
    ]
    for name, size, color, bold, before, after in heading_configs:
        s = doc.styles[name]
        s.font.name = "Arial"
        s.font.size = size
        s.font.color.rgb = color
        s.font.bold = bold
        s.paragraph_format.space_before = before
        s.paragraph_format.space_after = after

    # Code style
    if "Code" not in [s.name for s in doc.styles]:
        code_style = doc.styles.add_style("Code", WD_STYLE_TYPE.PARAGRAPH)
        code_style.font.name = "Consolas"
        code_style.font.size = Pt(9)
        code_style.font.color.rgb = COLOR_DARK
        code_style.paragraph_format.space_before = Pt(2)
        code_style.paragraph_format.space_after = Pt(2)
        code_style.paragraph_format.line_spacing = 1.0

    # Code Char style for inline code
    if "Code Char" not in [s.name for s in doc.styles]:
        code_char = doc.styles.add_style("Code Char", WD_STYLE_TYPE.CHARACTER)
        code_char.font.name = "Consolas"
        code_char.font.size = Pt(9)
        code_char.font.color.rgb = RGBColor(0xC0, 0x39, 0x2B)


def set_cell_shading(cell, color_hex):
    """Set cell background color."""
    shading_elm = parse_xml(f'<w:shd {nsdecls("w")} w:fill="{color_hex}" w:val="clear"/>')
    cell._tc.get_or_add_tcPr().append(shading_elm)


def add_table(doc, headers, rows):
    """Add a styled table to the document."""
    if not headers:
        return
    col_count = len(headers)
    table = doc.add_table(rows=1 + len(rows), cols=col_count)
    table.alignment = WD_TABLE_ALIGNMENT.LEFT
    table.style = "Table Grid"

    # Header row
    for i, header in enumerate(headers):
        cell = table.rows[0].cells[i]
        cell.text = ""
        p = cell.paragraphs[0]
        run = p.add_run(header.strip())
        run.bold = True
        run.font.color.rgb = COLOR_WHITE
        run.font.size = Pt(10)
        run.font.name = "Arial"
        set_cell_shading(cell, COLOR_TABLE_HEADER)

    # Data rows
    for r_idx, row in enumerate(rows):
        for c_idx, cell_text in enumerate(row):
            if c_idx >= col_count:
                break
            cell = table.rows[r_idx + 1].cells[c_idx]
            cell.text = ""
            p = cell.paragraphs[0]
            # Handle inline code and bold in cells
            add_formatted_runs(p, cell_text.strip())
            for run in p.runs:
                run.font.size = Pt(10)
                run.font.name = "Arial"
            if r_idx % 2 == 1:
                set_cell_shading(cell, COLOR_TABLE_ALT)

    # Set table width
    tbl = table._tbl
    tbl_pr = tbl.tblPr if tbl.tblPr is not None else parse_xml(f'<w:tblPr {nsdecls("w")}/>')
    tbl_width = parse_xml(f'<w:tblW {nsdecls("w")} w:type="pct" w:w="5000"/>')
    tbl_pr.append(tbl_width)

    doc.add_paragraph()  # spacing after table


def add_formatted_runs(paragraph, text):
    """Add text with inline formatting: **bold**, `code`, normal."""
    # Pattern: **bold**, `code`, or normal text
    pattern = r'(\*\*.*?\*\*|`[^`]+`|[^*`]+)'
    parts = re.findall(pattern, text)
    if not parts:
        paragraph.add_run(text)
        return
    for part in parts:
        if part.startswith("**") and part.endswith("**"):
            run = paragraph.add_run(part[2:-2])
            run.bold = True
        elif part.startswith("`") and part.endswith("`"):
            run = paragraph.add_run(part[1:-1])
            run.font.name = "Consolas"
            run.font.size = Pt(9)
            run.font.color.rgb = RGBColor(0xC0, 0x39, 0x2B)
        else:
            paragraph.add_run(part)


def add_code_block(doc, code_lines):
    """Add a code block with grey background."""
    # Add a single paragraph with all code lines
    p = doc.add_paragraph(style="Code")
    for i, line in enumerate(code_lines):
        if i > 0:
            p.add_run("\n")
        run = p.add_run(line)
        run.font.name = "Consolas"
        run.font.size = Pt(9)

    # Add shading to the paragraph
    pPr = p._p.get_or_add_pPr()
    shading = parse_xml(f'<w:shd {nsdecls("w")} w:fill="{COLOR_CODE_BG}" w:val="clear"/>')
    pPr.append(shading)

    # Add border
    borders = parse_xml(
        f'<w:pBdr {nsdecls("w")}>'
        f'  <w:top w:val="single" w:sz="4" w:space="4" w:color="CCCCCC"/>'
        f'  <w:left w:val="single" w:sz="4" w:space="4" w:color="CCCCCC"/>'
        f'  <w:bottom w:val="single" w:sz="4" w:space="4" w:color="CCCCCC"/>'
        f'  <w:right w:val="single" w:sz="4" w:space="4" w:color="CCCCCC"/>'
        f'</w:pBdr>'
    )
    pPr.append(borders)

    # Indentation
    indent = parse_xml(f'<w:ind {nsdecls("w")} w:left="360" w:right="360"/>')
    pPr.append(indent)


def parse_table_row(line):
    """Parse a markdown table row into cells."""
    cells = line.strip().strip("|").split("|")
    return [c.strip() for c in cells]


def is_separator_row(line):
    """Check if a table row is a separator (|---|---|)."""
    return bool(re.match(r'^\|[\s\-:]+\|', line.strip()))


def process_markdown(doc, md_text):
    """Parse markdown and add content to document."""
    lines = md_text.split("\n")
    i = 0
    in_code_block = False
    code_lines = []
    in_table = False
    table_headers = []
    table_rows = []

    while i < len(lines):
        line = lines[i]

        # ─── Code blocks ───
        if line.strip().startswith("```"):
            if in_code_block:
                # End code block
                add_code_block(doc, code_lines)
                code_lines = []
                in_code_block = False
            else:
                # Flush any pending table
                if in_table:
                    add_table(doc, table_headers, table_rows)
                    table_headers, table_rows = [], []
                    in_table = False
                in_code_block = True
            i += 1
            continue

        if in_code_block:
            code_lines.append(line)
            i += 1
            continue

        # ─── Tables ───
        if line.strip().startswith("|") and "|" in line.strip()[1:]:
            if is_separator_row(line):
                i += 1
                continue
            cells = parse_table_row(line)
            if not in_table:
                table_headers = cells
                in_table = True
            else:
                table_rows.append(cells)
            i += 1
            continue
        else:
            if in_table:
                add_table(doc, table_headers, table_rows)
                table_headers, table_rows = [], []
                in_table = False

        stripped = line.strip()

        # ─── Empty lines ───
        if not stripped:
            i += 1
            continue

        # ─── Horizontal rules ───
        if stripped in ("---", "***", "___"):
            p = doc.add_paragraph()
            pPr = p._p.get_or_add_pPr()
            borders = parse_xml(
                f'<w:pBdr {nsdecls("w")}>'
                f'  <w:bottom w:val="single" w:sz="6" w:space="1" w:color="CCCCCC"/>'
                f'</w:pBdr>'
            )
            pPr.append(borders)
            i += 1
            continue

        # ─── Headings ───
        heading_match = re.match(r'^(#{1,4})\s+(.+)', stripped)
        if heading_match:
            level = len(heading_match.group(1))
            text = heading_match.group(2).strip()
            p = doc.add_heading(level=level)
            add_formatted_runs(p, text)
            i += 1
            continue

        # ─── Blockquotes ───
        if stripped.startswith(">"):
            text = stripped.lstrip("> ").strip()
            p = doc.add_paragraph()
            pPr = p._p.get_or_add_pPr()
            # Left border
            borders = parse_xml(
                f'<w:pBdr {nsdecls("w")}>'
                f'  <w:left w:val="single" w:sz="18" w:space="8" w:color="FF6B6B"/>'
                f'</w:pBdr>'
            )
            pPr.append(borders)
            # Indentation
            indent = parse_xml(f'<w:ind {nsdecls("w")} w:left="480"/>')
            pPr.append(indent)
            # Background
            shading = parse_xml(f'<w:shd {nsdecls("w")} w:fill="FFF5F5" w:val="clear"/>')
            pPr.append(shading)

            add_formatted_runs(p, text)
            for run in p.runs:
                run.italic = True
                run.font.color.rgb = COLOR_GREY
            i += 1
            continue

        # ─── Bullet points ───
        bullet_match = re.match(r'^(\s*)[-*]\s+(.+)', line)
        if bullet_match:
            indent_level = len(bullet_match.group(1)) // 2
            text = bullet_match.group(2).strip()
            p = doc.add_paragraph(style="List Bullet")
            p.clear()
            add_formatted_runs(p, text)
            if indent_level > 0:
                pPr = p._p.get_or_add_pPr()
                indent_val = 720 + (indent_level * 360)
                ind = parse_xml(f'<w:ind {nsdecls("w")} w:left="{indent_val}" w:hanging="360"/>')
                pPr.append(ind)
            i += 1
            continue

        # ─── Numbered lists ───
        num_match = re.match(r'^(\s*)\d+\.\s+(.+)', line)
        if num_match:
            text = num_match.group(2).strip()
            p = doc.add_paragraph(style="List Number")
            p.clear()
            add_formatted_runs(p, text)
            i += 1
            continue

        # ─── Regular paragraph ───
        p = doc.add_paragraph()
        add_formatted_runs(p, stripped)
        i += 1

    # Flush remaining
    if in_table:
        add_table(doc, table_headers, table_rows)
    if in_code_block and code_lines:
        add_code_block(doc, code_lines)


def add_title_page(doc):
    """Add a styled title page."""
    # Spacing before title
    for _ in range(6):
        doc.add_paragraph()

    # Title
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = p.add_run("DRAW TOGETHER")
    run.bold = True
    run.font.size = Pt(42)
    run.font.color.rgb = COLOR_PRIMARY
    run.font.name = "Arial"

    # Subtitle
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = p.add_run("Complete Project Documentation")
    run.font.size = Pt(20)
    run.font.color.rgb = COLOR_SECONDARY
    run.font.name = "Arial"

    doc.add_paragraph()

    # Tagline
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = p.add_run("Collaborative Couples Drawing App")
    run.font.size = Pt(14)
    run.font.color.rgb = COLOR_GREY
    run.font.name = "Arial"

    doc.add_paragraph()

    # Tech line
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = p.add_run("React Native CLI  |  Firebase  |  Redux Toolkit  |  Skia Canvas")
    run.font.size = Pt(11)
    run.font.color.rgb = COLOR_GREY
    run.font.name = "Arial"

    # Stats
    doc.add_paragraph()
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = p.add_run("90 Files  |  20 Screens  |  15 Components  |  5 Cloud Functions")
    run.font.size = Pt(11)
    run.font.color.rgb = COLOR_DARK
    run.font.name = "Arial"
    run.bold = True

    # Page break
    doc.add_page_break()


def add_header_footer(doc):
    """Add header and footer to the document."""
    section = doc.sections[0]
    section.top_margin = Cm(2.5)
    section.bottom_margin = Cm(2.5)
    section.left_margin = Cm(2.5)
    section.right_margin = Cm(2.5)

    # Header
    header = section.header
    header.is_linked_to_previous = False
    p = header.paragraphs[0]
    p.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    run = p.add_run("Draw Together - Documentation")
    run.font.size = Pt(8)
    run.font.color.rgb = COLOR_GREY
    run.font.name = "Arial"
    run.italic = True

    # Footer with page number
    footer = section.footer
    footer.is_linked_to_previous = False
    p = footer.paragraphs[0]
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = p.add_run("Page ")
    run.font.size = Pt(8)
    run.font.color.rgb = COLOR_GREY

    # Page number field
    fld_char_begin = parse_xml(f'<w:fldChar {nsdecls("w")} w:fldCharType="begin"/>')
    fld_code = parse_xml(f'<w:instrText {nsdecls("w")} xml:space="preserve"> PAGE </w:instrText>')
    fld_char_end = parse_xml(f'<w:fldChar {nsdecls("w")} w:fldCharType="end"/>')

    run2 = p.add_run()
    run2._r.append(fld_char_begin)
    run3 = p.add_run()
    run3._r.append(fld_code)
    run4 = p.add_run()
    run4._r.append(fld_char_end)

    run5 = p.add_run(" | Draw Together")
    run5.font.size = Pt(8)
    run5.font.color.rgb = COLOR_PRIMARY


def main():
    print("=" * 50)
    print("  DOCUMENTATION.md -> DOCUMENTATION.docx")
    print("=" * 50)

    # Read markdown
    print("\n[1/4] Reading DOCUMENTATION.md...")
    with open(INPUT_FILE, "r", encoding="utf-8") as f:
        md_content = f.read()
    line_count = md_content.count("\n") + 1
    print(f"      Read {line_count} lines")

    # Create document
    print("[2/4] Creating Word document...")
    doc = Document()
    setup_styles(doc)
    add_header_footer(doc)

    # Title page
    print("[3/4] Building content...")
    add_title_page(doc)

    # Process markdown content
    process_markdown(doc, md_content)

    # Save
    print("[4/4] Saving DOCUMENTATION.docx...")
    doc.save(OUTPUT_FILE)
    print(f"\n{'=' * 50}")
    print(f"  SUCCESS! DOCUMENTATION.docx created!")
    print(f"  Lines processed: {line_count}")
    print(f"{'=' * 50}")


if __name__ == "__main__":
    main()
