"""Pydantic schemas for API."""
from datetime import datetime, date
from typing import Optional
from pydantic import BaseModel, Field


class EmployeeCreate(BaseModel):
    employee_id: str
    full_name: str
    email: str
    department: str


class EmployeeResponse(BaseModel):
    id: int
    employee_id: str
    full_name: str
    email: str
    department: str
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class AttendanceCreate(BaseModel):
    employee: int
    date: str = Field(..., pattern=r"^\d{4}-\d{2}-\d{2}$")
    status: str = Field(..., pattern="^(present|absent)$")


class AttendanceResponse(BaseModel):
    id: int
    employee: int
    employee_id: Optional[str] = None
    employee_name: Optional[str] = None
    date: str
    status: str
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class AttendanceSummaryItem(BaseModel):
    id: int
    employee_id: str
    full_name: str
    department: str
    present_days: int
