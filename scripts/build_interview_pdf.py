"""Build the printable guide from the same questions shown on the website.

Requires reportlab and Noto Sans fonts. Set NOTO_FONT_DIR if needed.
"""
import json
import os
from pathlib import Path
from xml.sax.saxutils import escape

from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, KeepTogether, CondPageBreak, PageBreak

ROOT = Path(__file__).resolve().parents[1]
font_dir = Path(os.environ.get("NOTO_FONT_DIR", "/usr/share/fonts/truetype/noto"))
for name, file in [("Noto", "NotoSans-Regular.ttf"), ("NotoBold", "NotoSans-Bold.ttf"),
                   ("NotoSerif", "NotoSerif-Regular.ttf")]:
    pdfmetrics.registerFont(TTFont(name, str(font_dir / file)))

source = (ROOT / "interview.js").read_text()
section_json, pitch_json = source.split("const interviewSections = ", 1)[1].split(";\nconst interviewPitch = ", 1)
sections = json.loads(section_json)
pitch = json.loads(pitch_json.strip().removesuffix(";"))
green = colors.HexColor("#254337")
muted = colors.HexColor("#52685a")
accent = colors.HexColor("#39765a")
styles = {
    "title": ParagraphStyle("title", fontName="NotoSerif", fontSize=30, leading=37, textColor=green, spaceAfter=9),
    "intro": ParagraphStyle("intro", fontName="Noto", fontSize=10, leading=15, textColor=muted, spaceAfter=18),
    "section": ParagraphStyle("section", fontName="NotoSerif", fontSize=17, leading=22, textColor=accent, spaceBefore=12, spaceAfter=9, keepWithNext=True),
    "question": ParagraphStyle("question", fontName="NotoBold", fontSize=11, leading=15, textColor=green, spaceAfter=4),
    "answer": ParagraphStyle("answer", fontName="Noto", fontSize=9.5, leading=14, textColor=green, spaceAfter=5),
    "example": ParagraphStyle("example", fontName="Noto", fontSize=9, leading=13, textColor=muted, backColor=colors.HexColor("#edf5e8"), borderPadding=5, spaceBefore=3, spaceAfter=6),
}
out = ROOT / "output/pdf/nextgen-interview-guide.pdf"
out.parent.mkdir(parents=True, exist_ok=True)
doc = SimpleDocTemplate(str(out), pagesize=A4, rightMargin=22*mm, leftMargin=22*mm,
                        topMargin=23*mm, bottomMargin=20*mm,
                        title="NextGen Interview Guide", author="NextGen")
story = [
    Paragraph("NextGen interview guide", styles["title"]),
    Paragraph("42 questions and suggested answers across seven sections. Examples and figures are illustrative. Adapt answers about personal experience and results to what you can verify.", styles["intro"]),
]
story.append(Paragraph("Opening pitch", styles["section"]))
for paragraph in pitch:
    story.append(Paragraph(escape(paragraph), styles["answer"]))
    story.append(Spacer(1, 10))
story.append(PageBreak())
number = 0
for section_index, (title, items) in enumerate(sections, 1):
    story.append(CondPageBreak(165))
    story.append(Paragraph(f"{section_index}. {escape(title)}", styles["section"]))
    for question, answer, example in items:
        number += 1
        story.append(KeepTogether([
            Paragraph(f"{number}. {escape(question)}", styles["question"]),
            Paragraph(escape(answer), styles["answer"]),
            Paragraph("<b>Illustrative example</b> " + escape(example), styles["example"]),
            Spacer(1, 8),
        ]))

def page_frame(canvas, document):
    width, height = A4
    canvas.setStrokeColor(colors.HexColor("#cbd9ca"))
    canvas.line(22*mm, height-16*mm, width-22*mm, height-16*mm)
    canvas.line(22*mm, 15*mm, width-22*mm, 15*mm)
    canvas.setFont("NotoBold", 8)
    canvas.setFillColor(accent)
    canvas.drawString(22*mm, height-13*mm, "NEXTGEN  /  INTERVIEW PREPARATION")
    canvas.setFont("Noto", 8)
    canvas.setFillColor(muted)
    canvas.drawString(22*mm, 10*mm, "Synthetic demo | Illustrative examples")
    canvas.drawRightString(width-22*mm, 10*mm, f"Page {document.page}")

doc.build(story, onFirstPage=page_frame, onLaterPages=page_frame)
print(out)
