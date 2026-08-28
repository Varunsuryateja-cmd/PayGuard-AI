from typing import List, Optional, Literal, Dict
from pydantic import BaseModel, Field


class FlagDetail(BaseModel):
    rule_type: Literal["DUPLICATE", "SALARY_ANOMALY", "INACTIVE_EMPLOYEE", "DATA_ISSUE"]
    severity: Literal["HIGH", "MEDIUM", "LOW"] = "HIGH"
    message: str


class PaymentRecord(BaseModel):
    id: str
    row_number: int
    employee_id: str
    employee_name: str
    department: str
    employment_status: str
    pay_period: str
    normal_salary: float
    payment_amount: float
    payment_date: Optional[str] = ""
    status: Literal["SAFE", "NEEDS_REVIEW"]
    flags: List[str] = Field(default_factory=list)
    flag_details: List[FlagDetail] = Field(default_factory=list)
    variance_amount: float = 0.0
    variance_percentage: float = 0.0


class FlagSummary(BaseModel):
    duplicates: int = 0
    salary_anomalies: int = 0
    inactive_employees: int = 0


class AuditSummary(BaseModel):
    total_payments: int
    safe_payments: int
    flagged_payments: int
    total_amount: float
    safe_amount: float
    flagged_amount: float
    flag_breakdown: FlagSummary


class AuditResponse(BaseModel):
    success: bool
    filename: str
    summary: AuditSummary
    records: List[PaymentRecord]
    errors: List[str] = Field(default_factory=list)
