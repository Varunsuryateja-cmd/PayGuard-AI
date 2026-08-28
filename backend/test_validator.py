import unittest
from pathlib import Path
from validator import audit_payroll_csv


class TestPayrollValidator(unittest.TestCase):
    def setUp(self):
        sample_path = Path(__file__).resolve().parent.parent / "sample_payroll.csv"
        with open(sample_path, "r", encoding="utf-8") as f:
            self.sample_csv = f.read()

    def test_sample_payroll_audit(self):
        res = audit_payroll_csv(self.sample_csv, "sample_payroll.csv")
        self.assertTrue(res.success)
        self.assertEqual(res.summary.total_payments, 21)
        
        # We expect:
        # - EMP003 duplicated (2 rows)
        # - EMP007 high salary (65,000 vs 6,500)
        # - EMP009 low salary (1,200 vs 7,000)
        # - EMP011 terminated employee
        # - EMP014 high salary (9,800 vs 6,000)
        # - EMP017 inactive employee
        # Total flagged = 2 (dups) + 1 (EMP007) + 1 (EMP009) + 1 (EMP011) + 1 (EMP014) + 1 (EMP017) = 7
        self.assertEqual(res.summary.flagged_payments, 7)
        self.assertEqual(res.summary.safe_payments, 14)
        self.assertEqual(res.summary.flag_breakdown.duplicates, 2)
        self.assertEqual(res.summary.flag_breakdown.salary_anomalies, 3)
        self.assertEqual(res.summary.flag_breakdown.inactive_employees, 2)

    def test_empty_csv_error(self):
        with self.assertRaises(ValueError):
            audit_payroll_csv("")

    def test_missing_column_error(self):
        bad_csv = "emp_id,name\n1,Alice"
        with self.assertRaises(ValueError) as ctx:
            audit_payroll_csv(bad_csv)
        self.assertIn("Missing required columns", str(ctx.exception))

    def test_duplicate_detection(self):
        csv_data = """employee_id,employee_name,pay_period,normal_salary,payment_amount,employment_status
EMP01,John Doe,2026-08,5000,5000,ACTIVE
EMP01,John Doe,2026-08,5000,5000,ACTIVE
"""
        res = audit_payroll_csv(csv_data)
        self.assertEqual(res.summary.flagged_payments, 2)
        self.assertEqual(res.summary.safe_payments, 0)
        self.assertIn("Duplicate Payment", res.records[0].flags[0])

    def test_inactive_employee(self):
        csv_data = """employee_id,employee_name,pay_period,normal_salary,payment_amount,employment_status
EMP02,Jane Smith,2026-08,5000,5000,TERMINATED
"""
        res = audit_payroll_csv(csv_data)
        self.assertEqual(res.summary.flagged_payments, 1)
        self.assertEqual(res.records[0].status, "NEEDS_REVIEW")
        self.assertIn("Inactive/Terminated", res.records[0].flags[0])


if __name__ == "__main__":
    unittest.main()
