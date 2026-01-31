"""
HRMS Lite - FastAPI + MySQL Backend
Set MYSQL_* in backend/.env
"""
import re
from datetime import datetime, date
from typing import Optional, List

from fastapi import FastAPI, HTTPException, Depends, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy import func

from database import get_db, init_db
from models import Employee, Attendance
from schemas import (
    EmployeeCreate,
    EmployeeResponse,
    AttendanceCreate,
    AttendanceResponse,
    AttendanceSummaryItem,
)

app = FastAPI(title="HRMS Lite API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def validate_email(value: str) -> None:
    if not re.match(r"^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$", value):
        raise HTTPException(status_code=400, detail="Please enter a valid email address.")


@app.on_event("startup")
def startup():
    init_db()


# --- Employees ---


@app.get("/api/employees/", response_model=List[EmployeeResponse])
def list_employees(db: Session = Depends(get_db)):
    employees = db.query(Employee).order_by(Employee.created_at.desc()).all()
    return employees


@app.post("/api/employees/", status_code=201, response_model=EmployeeResponse)
def create_employee(data: EmployeeCreate, db: Session = Depends(get_db)):
    employee_id = (data.employee_id or "").strip().upper()
    full_name = (data.full_name or "").strip()
    email = (data.email or "").strip().lower()
    department = (data.department or "").strip()

    if not employee_id:
        raise HTTPException(status_code=400, detail="Employee ID is required.")
    if not full_name:
        raise HTTPException(status_code=400, detail="Full name is required.")
    if not email:
        raise HTTPException(status_code=400, detail="Email is required.")
    if not department:
        raise HTTPException(status_code=400, detail="Department is required.")

    validate_email(email)

    if db.query(Employee).filter(Employee.employee_id == employee_id).first():
        raise HTTPException(status_code=400, detail="An employee with this Employee ID already exists.")
    if db.query(Employee).filter(Employee.email == email).first():
        raise HTTPException(status_code=400, detail="An employee with this email already exists.")

    emp = Employee(
        employee_id=employee_id,
        full_name=full_name,
        email=email,
        department=department,
    )
    db.add(emp)
    db.commit()
    db.refresh(emp)
    return emp


@app.get("/api/employees/{emp_id}/", response_model=EmployeeResponse)
def get_employee(emp_id: int, db: Session = Depends(get_db)):
    emp = db.query(Employee).filter(Employee.id == emp_id).first()
    if not emp:
        raise HTTPException(status_code=404, detail="Employee not found.")
    return emp


@app.delete("/api/employees/{emp_id}/", status_code=204)
def delete_employee(emp_id: int, db: Session = Depends(get_db)):
    emp = db.query(Employee).filter(Employee.id == emp_id).first()
    if not emp:
        raise HTTPException(status_code=404, detail="Employee not found.")
    db.delete(emp)
    db.commit()
    return None


# --- Attendance ---


@app.get("/api/attendance/", response_model=List[AttendanceResponse])
def list_attendance(
    db: Session = Depends(get_db),
    date_from: Optional[str] = Query(None),
    date_to: Optional[str] = Query(None),
    employee: Optional[int] = Query(None),
):
    q = db.query(Attendance).join(Employee)
    if date_from:
        q = q.filter(Attendance.date >= date_from)
    if date_to:
        q = q.filter(Attendance.date <= date_to)
    if employee is not None:
        q = q.filter(Attendance.employee_id == employee)

    records = q.order_by(Attendance.date.desc()).all()
    return [
        AttendanceResponse(
            id=r.id,
            employee=r.employee_id,
            employee_id=r.employee.employee_id,
            employee_name=r.employee.full_name,
            date=str(r.date),
            status=r.status,
            created_at=r.created_at,
        )
        for r in records
    ]


@app.post("/api/attendance/", status_code=201, response_model=AttendanceResponse)
def create_attendance(data: AttendanceCreate, db: Session = Depends(get_db)):
    emp = db.query(Employee).filter(Employee.id == data.employee).first()
    if not emp:
        raise HTTPException(status_code=400, detail="Employee not found.")

    existing = db.query(Attendance).filter(
        Attendance.employee_id == data.employee,
        Attendance.date == data.date,
    ).first()
    if existing:
        raise HTTPException(
            status_code=400,
            detail="Attendance for this employee on this date already exists.",
        )

    att = Attendance(
        employee_id=data.employee,
        date=date.fromisoformat(data.date),
        status=data.status,
    )
    db.add(att)
    db.commit()
    db.refresh(att)
    return AttendanceResponse(
        id=att.id,
        employee=att.employee_id,
        employee_id=emp.employee_id,
        employee_name=emp.full_name,
        date=str(att.date),
        status=att.status,
        created_at=att.created_at,
    )


@app.get("/api/attendance/summary/", response_model=List[AttendanceSummaryItem])
def attendance_summary(db: Session = Depends(get_db)):
    employees = db.query(Employee).all()
    result = []
    for emp in employees:
        count = (
            db.query(func.count(Attendance.id))
            .filter(Attendance.employee_id == emp.id, Attendance.status == "present")
            .scalar()
        )
        result.append(
            AttendanceSummaryItem(
                id=emp.id,
                employee_id=emp.employee_id,
                full_name=emp.full_name,
                department=emp.department,
                present_days=count or 0,
            )
        )
    return result


@app.get("/")
def root():
    return {"message": "HRMS Lite API", "docs": "/docs", "health": "ok"}
