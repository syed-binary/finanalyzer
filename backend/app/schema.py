"""
FinAlyzer data contract.

These Pydantic models are the single source of truth shared by the Vertex agent
(structured output), the API responses, and — mirrored as TS types — the
frontend. The shapes match the dashboard's recovered data structures exactly.
All monetary values are USD millions unless the field is a ratio/percentage.
"""
from __future__ import annotations

from typing import List, Literal, Optional

from pydantic import BaseModel, EmailStr, Field


class Kpi(BaseModel):
    label: str = Field(description="KPI name, e.g. 'Net interest income'")
    val: str = Field(description="Display value, e.g. '$48.2M' or '42.1%'")
    delta: str = Field(description="Change vs prior period, e.g. '+6.8%' or '−180 bps'")
    deltaSub: str = Field(default="vs Q4", description="Comparison label")
    positive: bool = Field(description="True if the movement is favourable")
    spark: List[float] = Field(
        default_factory=list,
        description="6-8 point sparkline trend, oldest first",
    )
    full: Optional[str] = Field(default=None, description="Full precision value")


class TrendPoint(BaseModel):
    p: str = Field(description="Period label, e.g. \"Q1 '26\"")
    revenue: float
    opex: float
    profit: float


class CashFlowPoint(BaseModel):
    m: str = Field(description="Month label, e.g. 'Mar'")
    op: float = Field(description="Operating cash flow")
    inv: float = Field(description="Investing cash flow (usually negative)")
    fin: float = Field(description="Financing cash flow (usually negative)")
    end: float = Field(description="Closing cash balance")


class NamedValue(BaseModel):
    name: str
    val: float


class AgingBucket(BaseModel):
    bucket: str
    val: float


class CostCenter(BaseModel):
    name: str
    val: float
    share: int = Field(description="Percent share of total OpEx")
    delta: str = Field(description="QoQ change, e.g. '+8.4%'")
    positive: bool = Field(description="True if the change is favourable")


class VarianceLine(BaseModel):
    name: str
    actual: float
    budget: float
    py: float = Field(description="Prior year actual")
    level: int = Field(description="0 = header/total line, 1 = detail line")
    kind: Literal["header", "total", "line"] = "line"
    neg: bool = Field(
        default=False,
        description="True for cost/expense lines where lower actual is favourable",
    )


class Anomaly(BaseModel):
    sev: Literal["info", "warning", "danger"]
    title: str
    detail: str
    refs: List[str] = Field(
        default_factory=list, description="Source file/sheet names cited"
    )


class Analysis(BaseModel):
    """The complete dashboard payload returned by /api/analyze."""

    entity: str = Field(default="", description="Entity / tenant name")
    period: str = Field(default="", description="Reporting period, e.g. 'Q1 2026'")
    currency: str = Field(
        default="$",
        description="Display symbol for the workbook's reporting currency, "
                    "e.g. '$', '€', 'E£', '₹', 'AED '. Used verbatim as a prefix.",
    )
    headline: str = Field(
        default="",
        description="One-sentence executive summary of the period.",
    )
    kpis: List[Kpi] = Field(default_factory=list)
    revenueTrend: List[TrendPoint] = Field(default_factory=list)
    cashFlow: List[CashFlowPoint] = Field(default_factory=list)
    segmentMix: List[NamedValue] = Field(default_factory=list)
    agingAr: List[AgingBucket] = Field(default_factory=list)
    costCenters: List[CostCenter] = Field(default_factory=list)
    variancePl: List[VarianceLine] = Field(default_factory=list)
    anomalies: List[Anomaly] = Field(default_factory=list)


# ---- API envelopes -------------------------------------------------------
class AnalyzeResponse(BaseModel):
    datasetId: str
    fileName: str
    source: Literal["vertex", "heuristic"]
    model: Optional[str] = None
    analysis: Analysis


class ChatRequest(BaseModel):
    datasetId: Optional[str] = None
    question: str
    # The data currently shown on the dashboard (serialized by the frontend).
    # Used as grounding when no uploaded dataset matches — so the assistant
    # always answers about what the user is actually looking at.
    context: Optional[str] = None


class ChatResponse(BaseModel):
    answer: str
    source: Literal["vertex", "heuristic"]
    refs: List[str] = Field(default_factory=list)


# ---- auth / RBAC ---------------------------------------------------------
Role = Literal["admin", "cfo"]


class User(BaseModel):
    """A user as returned to the client (never includes the password hash)."""

    uid: str
    email: EmailStr
    role: Role
    status: Literal["active", "disabled"] = "active"
    mustChangePassword: bool = False
    createdAt: Optional[str] = None
    invitedBy: Optional[str] = None


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    token: str
    user: User


class CreateUserRequest(BaseModel):
    email: EmailStr
    role: Role = "cfo"


class UpdateUserRequest(BaseModel):
    role: Optional[Role] = None
    status: Optional[Literal["active", "disabled"]] = None


class ChangePasswordRequest(BaseModel):
    currentPassword: str
    newPassword: str = Field(min_length=8)


class TempPasswordResponse(BaseModel):
    """Returned once when an admin creates a user or resets a password."""

    user: User
    tempPassword: str
