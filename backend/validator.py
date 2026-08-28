import csv
import io
from collections import Counter
from typing import List, Tuple, Dict, Any
from models import PaymentRecord, FlagDetail, AuditSummary, FlagSummary, AuditResponse


INACTIVE_STATUSES = {
    "INACTIVE",
    "TERMINATED",
    "RESIGNED",
    "SUSPENDED",
    "OFFBOARDED",
    "SEPARATED",
    "DISCHARGED",
    "LEFT",
}

# High/Low deviation thresholds (30% above or below standard salary)
HIGH_SALARY_RATIO_THRESHOLD = 1.30
LOW_SALARY_RATIO_THRESHOLD = 0.70


def normalize_header(header: str) -> str:
    """Normalize CSV header by stripping whitespace and converting to lowercase snake_case."""
    return header.strip().lower().replace(" ", "_").replace("-", "_")


def resolve_column_mappings(fieldnames: List[str]) -> Dict[str, str]:
    """Map flexible CSV header names to standard model fields."""
    normalized_to_original = {normalize_header(f): f for f in fieldnames if f}

    aliases = {
        "employee_id": ["employee_id", "emp_id", "empid", "id", "employeeid", "staff_id"],
        "employee_name": ["employee_name", "name", "emp_name", "full_name", "employeename"],
        "department": ["department", "dept", "team", "division"],
        "employment_status": ["employment_status", "status", "emp_status", "state"],
        "pay_period": ["pay_period", "period", "month", "pay_month", "payperiod"],
        "normal_salary": ["normal_salary", "base_salary", "salary", "expected_salary", "base_pay", "standard_salary"],
        "payment_amount": ["payment_amount", "amount", "pay_amount", "gross_pay", "net_pay", "total_pay", "payment"],
        "payment_date": ["payment_date", "date", "pay_date", "disbursement_date"],
    }

    resolved = {}
    for standard_name, possible_aliases in aliases.items():
        for alias in possible_aliases:
            if alias in normalized_to_original:
                resolved[standard_name] = normalized_to_original[alias]
                break

    return resolved


def parse_currency_or_float(val: Any) -> float:
    """Parse string or numeric value into float, handling $, commas, etc."""
    if val is None:
        raise ValueError("Empty value")
    if isinstance(val, (int, float)):
        return float(val)
    
    clean_str = str(val).strip().replace("$", "").replace(",", "").replace("€", "").replace("£", "").replace("₹", "")
    if not clean_str:
        raise ValueError("Empty value")
    return float(clean_str)


def audit_payroll_csv(csv_content: str, filename: str = "payroll.csv") -> AuditResponse:
    """
    Parse and validate payroll CSV data, running anomaly detection rules.
    Returns structured AuditResponse with detailed flags and statistics.
    """
    if not csv_content or not csv_content.strip():
        raise ValueError("The provided CSV file is empty. Please upload a file with payroll records.")

    # Parse CSV stream
    try:
        f = io.StringIO(csv_content.strip())
        reader = csv.DictReader(f)
    except Exception as e:
        raise ValueError(f"Failed to parse CSV format: {str(e)}")

    if not reader.fieldnames:
        raise ValueError("CSV file contains no headers or columns.")

    col_map = resolve_column_mappings(reader.fieldnames)

    # Validate essential columns
    required_fields = ["employee_id", "normal_salary", "payment_amount"]
    missing_fields = [f for f in required_fields if f not in col_map]
    if missing_fields:
        raise ValueError(
            f"Missing required columns in CSV: {', '.join(missing_fields)}. "
            f"Found columns: {', '.join(reader.fieldnames)}"
        )

    parsed_rows: List[Dict[str, Any]] = []
    file_errors: List[str] = []

    for idx, row in enumerate(reader, start=1):  # Start at row 2 (row 1 is header)
        # Skip completely empty rows
        if not any(val.strip() for val in row.values() if val):
            continue

        emp_id = (row.get(col_map.get("employee_id", "")) or "").strip()
        if not emp_id:
            file_errors.append(f"Row {idx}: Skipped because employee_id is missing.")
            continue

        emp_name = (row.get(col_map.get("employee_name", "")) or f"Employee {emp_id}").strip()
        dept = (row.get(col_map.get("department", "")) or "General").strip()
        status = (row.get(col_map.get("employment_status", "")) or "ACTIVE").strip().upper()
        period = (row.get(col_map.get("pay_period", "")) or "Current").strip()
        date_str = (row.get(col_map.get("payment_date", "")) or "").strip()

        # Parse numeric values
        raw_salary = row.get(col_map.get("normal_salary", ""))
        raw_payment = row.get(col_map.get("payment_amount", ""))

        try:
            normal_salary = parse_currency_or_float(raw_salary)
        except Exception:
            file_errors.append(f"Row {idx} ({emp_id}): Invalid normal_salary '{raw_salary}', default to 0.")
            normal_salary = 0.0

        try:
            payment_amount = parse_currency_or_float(raw_payment)
        except Exception:
            file_errors.append(f"Row {idx} ({emp_id}): Invalid payment_amount '{raw_payment}', skipped.")
            continue

        parsed_rows.append({
            "row_number": idx,
            "employee_id": emp_id,
            "employee_name": emp_name,
            "department": dept,
            "employment_status": status,
            "pay_period": period,
            "normal_salary": normal_salary,
            "payment_amount": payment_amount,
            "payment_date": date_str,
        })

    if not parsed_rows:
        raise ValueError("No valid payroll records could be extracted from the file.")

    # 1. Count duplicate employee payments for the same pay period
    duplicate_counter = Counter(
        (r["employee_id"].upper(), r["pay_period"].upper())
        for r in parsed_rows
    )

    records: List[PaymentRecord] = []
    dup_flag_count = 0
    anomaly_flag_count = 0
    inactive_flag_count = 0

    total_amount = 0.0
    safe_amount = 0.0
    flagged_amount = 0.0
    safe_count = 0
    flagged_count = 0

    for idx, r in enumerate(parsed_rows):
        emp_id = r["employee_id"]
        emp_name = r["employee_name"]
        dept = r["department"]
        status = r["employment_status"]
        period = r["pay_period"]
        normal_salary = r["normal_salary"]
        payment_amount = r["payment_amount"]
        payment_date = r["payment_date"]

        flags: List[str] = []
        flag_details: List[FlagDetail] = []
        is_dup = False
        is_anomaly = False
        is_inactive = False

        # Calculate financial variance
        variance_amount = round(payment_amount - normal_salary, 2)
        if normal_salary > 0:
            variance_pct = round(((payment_amount - normal_salary) / normal_salary) * 100, 1)
        else:
            variance_pct = 100.0 if payment_amount > 0 else 0.0

        # --- Rule 1: Duplicate payment for same employee & pay period ---
        dup_key = (emp_id.upper(), period.upper())
        if duplicate_counter[dup_key] > 1:
            is_dup = True
            msg = (
                f"Duplicate Payment Detected: {emp_name} ({emp_id}) appears "
                f"{duplicate_counter[dup_key]} times in pay period '{period}'."
            )
            flags.append(msg)
            flag_details.append(FlagDetail(
                rule_type="DUPLICATE",
                severity="HIGH",
                message=msg
            ))

        # --- Rule 2: Unusually high or low payment compared to normal salary ---
        if payment_amount <= 0:
            is_anomaly = True
            msg = f"Zero or Negative Payment: Payment amount is ${payment_amount:,.2f}."
            flags.append(msg)
            flag_details.append(FlagDetail(
                rule_type="SALARY_ANOMALY",
                severity="HIGH",
                message=msg
            ))
        elif normal_salary > 0:
            ratio = payment_amount / normal_salary
            if ratio >= HIGH_SALARY_RATIO_THRESHOLD:
                is_anomaly = True
                pct_diff = round((ratio - 1.0) * 100, 1)
                msg = (
                    f"Unusually High Payment: Payment of ${payment_amount:,.2f} is "
                    f"{pct_diff}% higher than standard salary (${normal_salary:,.2f}). "
                    f"Variance: +${variance_amount:,.2f}."
                )
                flags.append(msg)
                flag_details.append(FlagDetail(
                    rule_type="SALARY_ANOMALY",
                    severity="HIGH" if ratio > 2.0 else "MEDIUM",
                    message=msg
                ))
            elif ratio <= LOW_SALARY_RATIO_THRESHOLD:
                is_anomaly = True
                pct_diff = round((1.0 - ratio) * 100, 1)
                msg = (
                    f"Unusually Low Payment: Payment of ${payment_amount:,.2f} is "
                    f"{pct_diff}% lower than standard salary (${normal_salary:,.2f}). "
                    f"Variance: -${abs(variance_amount):,.2f}."
                )
                flags.append(msg)
                flag_details.append(FlagDetail(
                    rule_type="SALARY_ANOMALY",
                    severity="MEDIUM",
                    message=msg
                ))

        # --- Rule 3: Payment to inactive or terminated employees ---
        if status in INACTIVE_STATUSES:
            is_inactive = True
            msg = (
                f"Payment to Inactive/Terminated Employee: {emp_name} ({emp_id}) "
                f"is marked as '{status}'. Inactive staff should not be paid in this batch."
            )
            flags.append(msg)
            flag_details.append(FlagDetail(
                rule_type="INACTIVE_EMPLOYEE",
                severity="HIGH",
                message=msg
            ))

        # Determine overall record status
        record_status = "NEEDS_REVIEW" if flags else "SAFE"

        if is_dup:
            dup_flag_count += 1
        if is_anomaly:
            anomaly_flag_count += 1
        if is_inactive:
            inactive_flag_count += 1

        total_amount += payment_amount
        if record_status == "SAFE":
            safe_count += 1
            safe_amount += payment_amount
        else:
            flagged_count += 1
            flagged_amount += payment_amount

        record = PaymentRecord(
            id=f"pay-{idx + 1}-{emp_id}",
            row_number=r["row_number"],
            employee_id=emp_id,
            employee_name=emp_name,
            department=dept,
            employment_status=status,
            pay_period=period,
            normal_salary=normal_salary,
            payment_amount=payment_amount,
            payment_date=payment_date,
            status=record_status,
            flags=flags,
            flag_details=flag_details,
            variance_amount=variance_amount,
            variance_percentage=variance_pct,
        )
        records.append(record)

    summary = AuditSummary(
        total_payments=len(records),
        safe_payments=safe_count,
        flagged_payments=flagged_count,
        total_amount=round(total_amount, 2),
        safe_amount=round(safe_amount, 2),
        flagged_amount=round(flagged_amount, 2),
        flag_breakdown=FlagSummary(
            duplicates=dup_flag_count,
            salary_anomalies=anomaly_flag_count,
            inactive_employees=inactive_flag_count,
        )
    )

    return AuditResponse(
        success=True,
        filename=filename,
        summary=summary,
        records=records,
        errors=file_errors,
    )
