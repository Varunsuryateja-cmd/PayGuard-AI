# PayGuard AI 🛡️

**PayGuard AI** is a pre-payment payroll auditing and anomaly detection tool built to catch payroll errors (duplicate payments, abnormal pay amounts vs normal salary, and payments to inactive/terminated employees) before funds are disbursed.

---

## Features

1. **CSV File Upload**: Drag-and-drop or select any payroll CSV file.
2. **Built-in Sample Payroll Dataset**: Includes a 20-employee dataset with realistic intentional test anomalies.
3. **Core Anomaly & Risk Detection Rules**:
   - **Duplicate Detection**: Multiple payment records for the same employee within the same pay period.
   - **Salary Variance Check**: Discrepancies where the payment amount is unusually high (> +30%) or low (< -30%) compared to the employee's standard salary.
   - **Inactive/Terminated Employee Check**: Payments addressed to inactive, terminated, or offboarded staff.
4. **Payment Status Classification**:
   - `SAFE`: Passed all checks.
   - `NEEDS_REVIEW`: Flagged for review with explicit human-readable reasons.
5. **Pre-Payment Dashboard**:
   - Total payments count and dollar volume.
   - Safe payments count and percentage.
   - Payments needing review count.
   - Total dollar amount at risk needing review.
   - Anomaly breakdown tags (duplicates, salary variance, inactive staff).
6. **Interactive Payroll Table**:
   - Filter by status (`All`, `Needs Review`, `Safe`).
   - Live search by employee name, employee ID, or department.
   - Colored status badges and variance percentages.
7. **Inspection Details Modal**:
   - In-depth employee risk profile.
   - Expected base salary vs actual payment comparison.
   - Exact rule checkpoint breakdown.
   - One-click copy of audit reports.

---

## Tech Stack

- **Frontend**: React 18, Vite, Tailwind CSS, Lucide React
- **Backend**: Python 3.10+, FastAPI, Uvicorn, Pydantic
- **Storage**: In-memory CSV validation (no external database required)

---

## How to Run Locally

### Prerequisites
- Python 3.10+
- Node.js 18+ and npm

---

### Step 1: Start the Backend (FastAPI)

1. Open a terminal and navigate to the `backend/` directory:
   ```bash
   cd backend
   ```
2. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Start the FastAPI backend server:
   ```bash
   python -m uvicorn main:app --host 127.0.0.1 --port 8000 --reload
   ```
   The backend API will be running at `http://127.0.0.1:8000`.

---

### Step 2: Start the Frontend (React + Vite)

1. Open a second terminal and navigate to the `frontend/` directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
4. Open your browser and visit:
   ```
   http://localhost:5173
   ```

---

## Running Backend Tests

To run the backend validation rules unit test suite:
```bash
cd backend
python test_validator.py
```

---

## Sample CSV Format

You can use the provided [sample_payroll.csv](file:///c:/Users/varun/Documents/PayGuard/sample_payroll.csv) or upload your own CSV with the following columns:

```csv
employee_id,employee_name,department,employment_status,pay_period,normal_salary,payment_amount,payment_date
EMP001,Alice Johnson,Engineering,ACTIVE,2026-08,8500.00,8500.00,2026-08-30
EMP003,Charlie Davis,Engineering,ACTIVE,2026-08,7800.00,7800.00,2026-08-30
EMP003,Charlie Davis,Engineering,ACTIVE,2026-08,7800.00,7800.00,2026-08-30
EMP007,George Clark,Finance,ACTIVE,2026-08,6500.00,65000.00,2026-08-30
EMP011,Kevin Bacon,Sales,TERMINATED,2026-08,5200.00,5200.00,2026-08-30
```
