"""Write each resolved document as a Word file, then convert the set to PDF."""
import json, re, subprocess, sys
from pathlib import Path
from docx import Document
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_TAB_ALIGNMENT
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor
from modelio import ROOT

INK, BLUE = RGBColor(0x11, 0x18, 0x27), RGBColor(0x12, 0x40, 0xE0)
WIDTH = 6.9
DOCS = json.load(open(ROOT / "data/documents_resolved.json"))


def shade(cell, c):
    e = OxmlElement("w:shd"); e.set(qn("w:val"), "clear"); e.set(qn("w:color"), "auto"); e.set(qn("w:fill"), c); cell._tc.get_or_add_tcPr().append(e)


def field(p, code):
    r = p.add_run()
    for t, x in (("begin", None), (None, code), ("end", None)):
        e = OxmlElement("w:fldChar" if t else "w:instrText")
        if t: e.set(qn("w:fldCharType"), t)
        else: e.set(qn("xml:space"), "preserve"); e.text = x
        r._r.append(e)
    r.font.size = Pt(8.5)


def inline(p, text, size=None, bold=False):
    for part in re.split(r"(\*\*.+?\*\*|`.+?`|(?<!\*)\*[^*]+?\*(?!\*))", text):
        if not part: continue
        if part.startswith("**"): r = p.add_run(part[2:-2]); r.bold = True
        elif part.startswith("`"): r = p.add_run(part[1:-1]); r.font.name = "Consolas"
        elif part.startswith("*") and part.endswith("*") and len(part) > 2: r = p.add_run(part[1:-1]); r.italic = True
        else: r = p.add_run(part)
        if size: r.font.size = Pt(size)
        if bold: r.bold = True


def table(d, rows, head=True, size=9):
    n = len(rows[0])
    strip = lambda s: re.sub(r"[*`]", "", s)
    word = [max([len(w) for r in rows for w in re.split(r"[ ]", strip(r[c]))] + [3]) for c in range(n)]
    avg = [max(4, min(60, sum(len(strip(r[c])) for r in rows) / len(rows))) for c in range(n)]
    lo = [min(2.4, w * size * .0083 + .16) for w in word]
    spare = max(0, WIDTH - sum(lo)); w = [a + spare * b / sum(avg) for a, b in zip(lo, avg)]
    k = WIDTH / sum(w); w = [x * k for x in w]
    t = d.add_table(rows=len(rows), cols=n); t.style = "Table Grid"; t.alignment = WD_TABLE_ALIGNMENT.CENTER; t.autofit = False
    b = t._tbl.tblPr.find(qn("w:tblBorders"))
    if b is None: b = OxmlElement("w:tblBorders"); t._tbl.tblPr.append(b)
    for s in ("top", "left", "bottom", "right", "insideH", "insideV"):
        e = OxmlElement(f"w:{s}"); e.set(qn("w:val"), "single" if s not in ("left", "right", "insideV") else "nil"); e.set(qn("w:sz"), "4"); e.set(qn("w:color"), "B8C0CC"); b.append(e)
    for c, x in enumerate(w): t.columns[c].width = Inches(x)
    for i, r in enumerate(rows):
        tr = t.rows[i]._tr.get_or_add_trPr(); e = OxmlElement("w:cantSplit"); tr.append(e)
        for c in range(n):
            cell = t.cell(i, c); cell.width = Inches(w[c]); p = cell.paragraphs[0]; p.paragraph_format.space_after = Pt(2); p.paragraph_format.space_before = Pt(2); p.paragraph_format.line_spacing = 1.0
            h = head and i == 0
            inline(p, r[c], size, h)
            if h: shade(cell, "E3E9FD")
        if head and i == 0: e = OxmlElement("w:tblHeader"); tr.append(e)
    q = d.add_paragraph(); q.paragraph_format.space_after = Pt(4); q.paragraph_format.line_spacing = 0.7


def build(x):
    d = Document(); s = d.sections[0]
    s.page_width, s.page_height = Inches(8.5), Inches(11); s.left_margin = s.right_margin = Inches(.8); s.top_margin = Inches(1); s.bottom_margin = Inches(.9)
    st = d.styles["Normal"]; st.font.name = "Arial"; st.font.size = Pt(11); st.font.color.rgb = INK; st.element.rPr.rFonts.set(qn("w:eastAsia"), "Arial"); st.paragraph_format.space_after = Pt(8); st.paragraph_format.line_spacing = 1.15
    for i, z, b, a in ((1, 16, 18, 6), (2, 12.5, 12, 4)):
        h = d.styles[f"Heading {i}"]; h.font.name = "Arial"; h.font.size = Pt(z); h.font.bold = True; h.font.color.rgb = INK; h.element.rPr.rFonts.set(qn("w:asciiTheme"), "") ; h.element.rPr.rFonts.attrib.pop(qn("w:asciiTheme"), None); h.element.rPr.rFonts.attrib.pop(qn("w:hAnsiTheme"), None)
        h.paragraph_format.space_before = Pt(b); h.paragraph_format.space_after = Pt(a); h.paragraph_format.keep_with_next = True
    d.core_properties.title = f"{x['id']} {x['title']}"; d.core_properties.author = "CAIRN program (notional)"; d.core_properties.subject = "Notional system for demonstration"
    for q in (s.header.paragraphs[0], s.footer.paragraphs[0]): q.style = d.styles["Normal"]
    hp = s.header.paragraphs[0]; hp.paragraph_format.tab_stops.add_tab_stop(Inches(6.9), WD_TAB_ALIGNMENT.RIGHT); r = hp.add_run(f"{x['id']}, revision {x['rev']}\t{x['title']}"); r.font.size = Pt(8.5)
    fp = s.footer.paragraphs[0]; fp.paragraph_format.tab_stops.add_tab_stop(Inches(6.9), WD_TAB_ALIGNMENT.RIGHT); r = fp.add_run("Notional system for demonstration. No real program, site or product.\tPage "); r.font.size = Pt(8.5); field(fp, "PAGE"); r = fp.add_run(" of "); r.font.size = Pt(8.5); field(fp, "NUMPAGES")
    p = d.add_paragraph(); p.paragraph_format.space_after = Pt(2); r = p.add_run("Civil Airspace Integrated Radar Network"); r.font.size = Pt(11); r.font.color.rgb = BLUE; r.bold = True
    p = d.add_paragraph(); p.paragraph_format.space_after = Pt(10); p.paragraph_format.line_spacing = 1.0; r = p.add_run(x["title"]); r.font.size = Pt(24); r.bold = True
    table(d, [["Document", x["id"], "Revision", x["rev"]], ["Phase", x["phase"], "Date", x["date"]]], head=False, size=9.5)
    table(d, [["Revision", "Date", "Change"]] + [list(h) for h in x["hist"]])
    lines, i, n = x["md"].split("\n"), 0, [0, 0]
    while i < len(lines):
        l = lines[i]
        if l.startswith("```"):
            j = i + 1
            while not lines[j].startswith("```"): j += 1
            p = d.add_paragraph(); p.paragraph_format.left_indent = Inches(.2); p.paragraph_format.line_spacing = 1.0; r = p.add_run(" ".join(lines[i + 1:j])); r.font.name = "Consolas"; r.font.size = Pt(9); i = j + 1; continue
        if l.startswith("|"):
            j = i
            while j < len(lines) and lines[j].startswith("|"): j += 1
            rows = [[c.strip() for c in re.sub(r"^\||\|$", "", q.strip()).split("|")] for q in lines[i:j]]; table(d, [rows[0]] + rows[2:]); i = j; continue
        if m := re.match(r"(##+) (.*)", l):
            k = len(m[1]) - 2; n[k] += 1
            if k == 0: n[1] = 0
            d.add_heading(f"{n[0]}{'.' + str(n[1]) if k else ''}  {m[2]}", k + 1)
        elif m := re.match(r"!\[(.*)\]\((.*)\)", l):
            p = d.add_paragraph(); p.alignment = WD_ALIGN_PARAGRAPH.CENTER; p.paragraph_format.keep_with_next = True; p.paragraph_format.space_after = Pt(4)
            pic = p.add_run().add_picture(str(ROOT / "docs" / m[2]), width=Inches({"coverage": 4.3, "iso": 4.4}.get(Path(m[2]).stem, 6.4))); pic._inline.docPr.set("descr", m[1])
            q = d.add_paragraph(); q.alignment = WD_ALIGN_PARAGRAPH.CENTER; r = q.add_run(m[1]); r.font.size = Pt(9.5); r.italic = True
        elif m := re.match(r"(- |\d+\. )(.*)", l):
            p = d.add_paragraph(style="List Bullet" if m[1] == "- " else None); p.paragraph_format.space_after = Pt(4)
            if m[1] != "- ": p.paragraph_format.left_indent = Inches(.3); p.paragraph_format.first_line_indent = Inches(-.3); p.paragraph_format.tab_stops.add_tab_stop(Inches(.3)); p.add_run(m[1].strip() + "\t")
            inline(p, m[2])
        elif l.strip():
            inline(d.add_paragraph(), l)
        i += 1
    out = ROOT / "docs/word" / f"{x['id']}.docx"; d.save(out); return out


if __name__ == "__main__":
    (ROOT / "docs/word").mkdir(exist_ok=True); (ROOT / "docs/pdf").mkdir(exist_ok=True)
    fs = [build(x) for x in DOCS]
    subprocess.run(["soffice", "--headless", "--convert-to", "pdf", "--outdir", str(ROOT / "docs/pdf")] + [str(f) for f in fs], check=True, capture_output=True)
    print(len(fs), "Word files,", len(list((ROOT / "docs/pdf").glob("*.pdf"))), "PDF files")
