import os
from pathlib import Path
from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, FileResponse

from validator import audit_payroll_csv
from models import AuditResponse

app = FastAPI(
    title="PayGuard AI API",
    description="Intelligent pre-payment payroll auditing engine",
    version="1.0.0"
)

# Enable CORS for frontend development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows Vite dev server on any localhost port
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

SAMPLE_CSV_PATH = Path(__file__).resolve().parent.parent / "sample_payroll.csv"


@app.get("/api/health")
def health_check():
    """Health check endpoint."""
    return {"status": "ok", "service": "PayGuard AI Backend", "version": "1.0.0"}


@app.post("/api/audit", response_model=AuditResponse)
async def audit_payroll(file: UploadFile = File(...)):
    """
    Accepts a CSV payroll file, parses records, applies audit rules, and returns flagged anomalies.
    """
    if not file.filename.lower().endswith((".csv", ".txt")):
        raise HTTPException(
            status_code=400,
            detail="Invalid file type. Please upload a valid CSV file (.csv)."
        )

    try:
        content_bytes = await file.read()
        csv_content = content_bytes.decode("utf-8-sig")  # Handles UTF-8 and BOM
    except UnicodeDecodeError:
        try:
            csv_content = content_bytes.decode("latin-1")
        except Exception as e:
            raise HTTPException(
                status_code=400,
                detail=f"Could not decode file encoding: {str(e)}"
            )
    except Exception as e:
        raise HTTPException(
            status_code=400,
            detail=f"Failed to read uploaded file: {str(e)}"
        )

    try:
        result = audit_payroll_csv(csv_content, filename=file.filename)
        return result
    except ValueError as ve:
        raise HTTPException(status_code=422, detail=str(ve))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Unexpected error during payroll audit: {str(e)}")


@app.get("/api/sample-csv")
def get_sample_csv():
    """Returns the pre-built sample CSV file for demo testing."""
    if not SAMPLE_CSV_PATH.exists():
        raise HTTPException(status_code=404, detail="Sample CSV file not found on server.")
    return FileResponse(
        path=str(SAMPLE_CSV_PATH),
        media_type="text/csv",
        filename="sample_payroll.csv"
    )


@app.post("/api/audit-demo", response_model=AuditResponse)
def audit_sample_data():
    """Audits the built-in sample payroll dataset directly without requiring manual upload."""
    if not SAMPLE_CSV_PATH.exists():
        raise HTTPException(status_code=404, detail="Sample CSV file not found on server.")
    
    with open(SAMPLE_CSV_PATH, "r", encoding="utf-8") as f:
        csv_content = f.read()

    try:
        return audit_payroll_csv(csv_content, filename="sample_payroll.csv")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
