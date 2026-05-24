import io
from datetime import datetime
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import cm
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor


HEX_BLUE = HexColor("#3F2DD4")
DARK = HexColor("#1A1A2E")
GRAY = HexColor("#666666")


def _draw_letterhead(c, width, height):
    c.setFillColor(HEX_BLUE)
    c.setFont("Helvetica-Bold", 32)
    c.drawString(2.5 * cm, height - 2.5 * cm, "HEXAWARE")
    c.setStrokeColor(HEX_BLUE)
    c.setLineWidth(2)
    c.line(2.5 * cm, height - 2.8 * cm, width - 2.5 * cm, height - 2.8 * cm)
    c.setFillColor(GRAY)
    c.setFont("Helvetica", 8)
    c.drawRightString(width - 2.5 * cm, height - 2.5 * cm, "Hexavarsity - Mavericks Internship Program")


def _draw_footer(c, width):
    c.setStrokeColor(HEX_BLUE)
    c.setLineWidth(1)
    c.line(2.5 * cm, 2 * cm, width - 2.5 * cm, 2 * cm)
    c.setFillColor(GRAY)
    c.setFont("Helvetica", 7)
    c.drawString(2.5 * cm, 1.6 * cm, "Hexaware Technologies Limited | Confidential")
    c.drawRightString(width - 2.5 * cm, 1.6 * cm, f"Generated: {datetime.utcnow().strftime('%d-%b-%Y')}")


def generate_completion_certificate(payload: dict) -> bytes:
    buf = io.BytesIO()
    c = canvas.Canvas(buf, pagesize=A4)
    width, height = A4
    _draw_letterhead(c, width, height)

    c.setFillColor(DARK)
    c.setFont("Helvetica-Bold", 22)
    c.drawCentredString(width / 2, height - 5 * cm, "INTERNSHIP COMPLETION CERTIFICATE")

    c.setFillColor(GRAY)
    c.setFont("Helvetica", 10)
    c.drawCentredString(width / 2, height - 5.7 * cm, f"Certificate No: HEX-INT-{payload.get('certificate_id', '000')}")

    c.setFillColor(DARK)
    c.setFont("Helvetica", 12)
    txt = c.beginText(2.8 * cm, height - 7.5 * cm)
    txt.setLeading(18)
    txt.textLine("This is to certify that")
    txt.textLine("")
    c.drawText(txt)

    c.setFont("Helvetica-Bold", 18)
    c.setFillColor(HEX_BLUE)
    c.drawCentredString(width / 2, height - 9.5 * cm, payload.get("full_name", "").upper())

    c.setFillColor(DARK)
    c.setFont("Helvetica", 11)
    body_lines = [
        f"of {payload.get('college', '')}, {payload.get('college_location', '')}",
        f"pursuing {payload.get('degree', '')} in {payload.get('specialization', '')} ({payload.get('year_of_pursuing', '')})",
        "",
        f"has successfully completed a {payload.get('certificate_type', 'Project')} Internship at Hexaware Technologies",
        f"on the project titled \"{payload.get('project_name', '')}\"",
        f"from {payload.get('project_start_date', '')} to {payload.get('project_end_date', '')}",
        f"under the guidance of {payload.get('project_guide_mentor', '')}, {payload.get('mentor_designation', '')}.",
        "",
        "The intern demonstrated commendable enthusiasm, professionalism, and technical aptitude",
        "during the period of the engagement.",
        "",
        "We wish them continued success in all their future endeavors.",
    ]
    text = c.beginText(2.5 * cm, height - 11 * cm)
    text.setLeading(16)
    for line in body_lines:
        text.textLine(line)
    c.drawText(text)

    c.setFont("Helvetica-Bold", 10)
    c.setFillColor(DARK)
    c.drawString(2.5 * cm, 4 * cm, "Hexavarsity - Mavericks Team")
    c.drawString(2.5 * cm, 3.6 * cm, "Hexaware Technologies Limited")
    c.drawString(2.5 * cm, 3.2 * cm, f"Issue Date: {payload.get('issue_date', datetime.utcnow().strftime('%d-%b-%Y'))}")

    _draw_footer(c, width)
    c.showPage()
    c.save()
    return buf.getvalue()


def generate_nda_pdf(payload: dict) -> bytes:
    buf = io.BytesIO()
    c = canvas.Canvas(buf, pagesize=A4)
    width, height = A4
    _draw_letterhead(c, width, height)

    c.setFillColor(DARK)
    c.setFont("Helvetica-Bold", 16)
    c.drawCentredString(width / 2, height - 5 * cm, "NON-DISCLOSURE & CONFIDENTIALITY AGREEMENT")
    c.setFont("Helvetica", 9)
    c.setFillColor(GRAY)
    c.drawCentredString(width / 2, height - 5.5 * cm, "Hex 2755 | Assignment of Inventions, Covenant Against Disclosure & Non-Compete")

    c.setFillColor(DARK)
    c.setFont("Helvetica", 9)
    body = c.beginText(2.5 * cm, height - 7 * cm)
    body.setLeading(13)
    paragraphs = [
        "Property Rights: During and after my engagement with Hexaware, I will not disclose or misuse any",
        "unpublished, confidential, proprietary, or trade secret information acquired during my tenure.",
        "All concepts, designs, inventions and improvements conceived during this engagement shall be the",
        "absolute property of Hexaware.",
        "",
        "Obligations: I will keep all such knowledge and information strictly confidential.",
        "",
        "Disclosure: I agree to promptly disclose all such concepts, designs, inventions and improvements.",
        "",
        "Return of Documents: At the conclusion of my engagement, I will immediately return all materials",
        "containing or disclosing Hexaware's confidential information.",
        "",
        "Covenant Against Disclosure: I shall not disclose or reveal such data or information to others,",
        "and refrain from using such data for purposes other than those authorized by Hexaware.",
        "",
        "Agreement Not to Compete: For a period of two (2) years after termination of my engagement,",
        "I will not contact, communicate with, or have any business dealings with any customer of",
        "Hexaware as defined in this agreement.",
        "",
        "Governing Law: This Agreement is governed by and construed under the laws of India.",
        "",
        "BY ACCEPTING THIS DOCUMENT, I AGREE TO ABIDE BY THE ABOVE TERMS AND CONDITIONS. NON-COMPLIANCE",
        "SHALL AMOUNT TO SEVERE DISCIPLINARY AND LEGAL PROCEEDINGS.",
    ]
    for line in paragraphs:
        body.textLine(line)
    c.drawText(body)

    c.setFont("Helvetica-Bold", 10)
    c.setFillColor(HEX_BLUE)
    c.drawString(2.5 * cm, 4.5 * cm, "ELECTRONICALLY ACCEPTED")
    c.setFillColor(DARK)
    c.setFont("Helvetica", 10)
    c.drawString(2.5 * cm, 4.0 * cm, f"Signed by:  {payload.get('signature_name', '')}")
    c.drawString(2.5 * cm, 3.6 * cm, f"Timestamp:  {payload.get('signed_at', '')}")
    c.drawString(2.5 * cm, 3.2 * cm, f"IP Address: {payload.get('signature_ip', '')}")

    _draw_footer(c, width)
    c.showPage()
    c.save()
    return buf.getvalue()
