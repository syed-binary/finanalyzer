"""
Sample workbook generator for the "Download sample template" link.

Produces a clean, neutral financial workbook whose sheet shapes extract cleanly
through liteparse + the agent. It is illustrative — users can replace the numbers
with their own, or upload an entirely different financial workbook (no fixed
format is required). Built in-memory with openpyxl.
"""
from __future__ import annotations

import io

from openpyxl import Workbook
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.utils import get_column_letter

RIGHT = Alignment(horizontal="right")
BOLD = Font(bold=True)
HEAD_FILL = PatternFill("solid", fgColor="1F4030")
HEAD_FONT = Font(color="FFFFFF", bold=True)

PL = [
    ("Revenue", 48.23, 46.40, 42.80),
    ("   Product revenue", 38.10, 36.50, 33.20),
    ("   Services revenue", 10.13, 9.90, 9.60),
    ("Operating expenses", 35.84, 35.26, 33.18),
    ("   Cost of sales", 18.20, 18.00, 17.10),
    ("   Sales & marketing", 9.42, 9.10, 8.40),
    ("   R&D", 5.10, 5.20, 4.90),
    ("   General & admin", 3.12, 2.96, 2.78),
    ("Operating income", 12.39, 11.14, 9.62),
]
KPIS = [
    ("Total revenue", 48.2, 45.1, "$M"),
    ("Operating income", 12.4, 11.1, "$M"),
    ("Gross margin", 62.3, 60.8, "%"),
    ("Operating margin", 25.7, 24.1, "%"),
    ("Cash & equivalents", 84.6, 87.8, "$M"),
]
TREND = [
    ("Q2 '24", 38.2, 30.4, 7.8), ("Q3 '24", 39.6, 31.2, 8.4),
    ("Q4 '24", 41.1, 32.0, 9.1), ("Q1 '25", 42.8, 33.2, 9.6),
    ("Q2 '25", 43.9, 33.9, 10.0), ("Q3 '25", 45.2, 34.5, 10.7),
    ("Q4 '25", 46.4, 35.3, 11.1), ("Q1 '26", 48.2, 35.8, 12.4),
]
CASH = [
    ("Oct 2025", 8.2, -2.4, -3.1, 88.4), ("Nov 2025", 7.9, -1.8, -2.7, 91.8),
    ("Dec 2025", 9.1, -3.2, -2.9, 92.8), ("Jan 2026", 6.8, -2.1, -3.4, 94.1),
    ("Feb 2026", 7.2, -2.6, -2.8, 89.7), ("Mar 2026", 8.9, -4.4, -3.6, 84.6),
]
SEGMENTS = [("North America", 22.4), ("Europe", 12.8), ("APAC", 7.9), ("LATAM", 3.6), ("Other", 1.5)]
AGING = [("0-30 days", 38.2), ("31-60 days", 18.1), ("61-90 days", 8.6), ("> 90 days", 4.4), ("Doubtful", 1.9)]
COSTS = [
    ("Sales & marketing", 9.42, 26, 3.6), ("Cost of sales", 18.20, 51, 1.1),
    ("R&D", 5.10, 14, -1.9), ("General & admin", 3.12, 9, 5.4),
]


def _header(ws, row, headers):
    for i, h in enumerate(headers, start=1):
        c = ws.cell(row=row, column=i, value=h)
        c.font = HEAD_FONT
        c.fill = HEAD_FILL
        if i > 1:
            c.alignment = RIGHT
    for i, w in enumerate([28, 14, 14, 14, 16][: len(headers)], start=1):
        ws.column_dimensions[get_column_letter(i)].width = w


def _rows(ws, start, rows):
    for r, row in enumerate(rows, start=start):
        for c, val in enumerate(row, start=1):
            cell = ws.cell(row=r, column=c, value=val)
            if c > 1:
                cell.alignment = RIGHT


def build_sample_xlsx() -> bytes:
    wb = Workbook()

    pl = wb.active
    pl.title = "P&L"
    _header(pl, 1, ["Line item", "Actual", "Budget", "Prior year"])
    _rows(pl, 2, PL)

    kp = wb.create_sheet("KPIs")
    _header(kp, 1, ["Metric", "This period", "Prior period", "Unit"])
    _rows(kp, 2, KPIS)

    tr = wb.create_sheet("Revenue Trend")
    _header(tr, 1, ["Quarter", "Revenue", "OpEx", "Profit"])
    _rows(tr, 2, TREND)

    cf = wb.create_sheet("Cash Flow")
    _header(cf, 1, ["Month", "Operating", "Investing", "Financing", "Closing cash"])
    _rows(cf, 2, CASH)

    sg = wb.create_sheet("Segment Revenue")
    _header(sg, 1, ["Segment", "Revenue ($M)", "Share (%)"])
    total = sum(v for _, v in SEGMENTS)
    _rows(sg, 2, [(n, v, round(v / total * 100, 1)) for n, v in SEGMENTS])

    ar = wb.create_sheet("AR Aging")
    _header(ar, 1, ["Bucket", "Amount ($M)", "Share (%)"])
    art = sum(v for _, v in AGING)
    _rows(ar, 2, [(n, v, round(v / art * 100, 1)) for n, v in AGING])

    cc = wb.create_sheet("Cost Centres")
    _header(cc, 1, ["Cost centre", "Spend ($M)", "Share (%)", "QoQ change (%)"])
    _rows(cc, 2, COSTS)

    buf = io.BytesIO()
    wb.save(buf)
    return buf.getvalue()
