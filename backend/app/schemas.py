"""Pydantic models / schemas for OmniCare API"""
from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
from enum import Enum


# ── Enums ──────────────────────────────────────────────
class UrgencyLevel(str, Enum):
    LOW = "low"
    MEDIUM = "medium"
    EMERGENCY = "emergency"


class AppointmentStatus(str, Enum):
    PENDING = "pending"
    CONFIRMED = "confirmed"
    COMPLETED = "completed"
    CANCELLED = "cancelled"


class Gender(str, Enum):
    MALE = "male"
    FEMALE = "female"
    OTHER = "other"


# ── Auth ───────────────────────────────────────────────
class UserRegister(BaseModel):
    email: str
    password: str
    full_name: str
    role: str = "patient"  # patient | doctor | admin


class UserLogin(BaseModel):
    email: str
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: dict


# ── Patient ───────────────────────────────────────────
class PatientCreate(BaseModel):
    name: str
    age: int = Field(ge=0, le=150)
    gender: Gender
    contact: str
    email: Optional[str] = None
    medical_history: Optional[str] = None


class PatientResponse(BaseModel):
    id: str
    name: str
    age: int
    gender: str
    contact: str
    email: Optional[str] = None
    medical_history: Optional[str] = None
    created_at: Optional[str] = None


# ── Chat / Consultation ──────────────────────────────
class ChatMessage(BaseModel):
    message: str
    patient_id: Optional[str] = None
    language: str = "en"  # en | ta
    consultation_id: Optional[str] = None


class ChatResponse(BaseModel):
    response: str
    urgency_level: Optional[UrgencyLevel] = None
    consultation_id: str
    suggested_actions: Optional[List[str]] = None
    disclaimer: str = "⚠️ This AI does not replace professional medical advice. Please consult a qualified doctor for proper diagnosis and treatment."


class ConsultationCreate(BaseModel):
    patient_id: str
    symptoms: str
    ai_response: Optional[str] = None
    urgency_level: Optional[UrgencyLevel] = UrgencyLevel.LOW
    language: str = "en"


class ConsultationResponse(BaseModel):
    id: str
    patient_id: str
    symptoms: str
    ai_response: Optional[str] = None
    urgency_level: Optional[str] = None
    summary: Optional[str] = None
    created_at: Optional[str] = None
    patient: Optional[dict] = None


# ── Appointment ──────────────────────────────────────
class AppointmentCreate(BaseModel):
    patient_id: str
    doctor_id: Optional[str] = None
    date: str  # ISO format
    notes: Optional[str] = None


class AppointmentResponse(BaseModel):
    id: str
    patient_id: str
    doctor_id: Optional[str] = None
    date: str
    status: str
    notes: Optional[str] = None
    created_at: Optional[str] = None


class AppointmentUpdate(BaseModel):
    status: Optional[AppointmentStatus] = None
    notes: Optional[str] = None
    doctor_id: Optional[str] = None


# ── Prescription / OCR ───────────────────────────────
class PrescriptionResponse(BaseModel):
    id: str
    patient_id: str
    extracted_text: str
    structured_data: Optional[dict] = None
    image_url: Optional[str] = None
    created_at: Optional[str] = None


# ── Analytics ────────────────────────────────────────
class AnalyticsResponse(BaseModel):
    total_patients: int
    total_consultations: int
    total_appointments: int
    urgency_breakdown: dict
    common_symptoms: List[dict]
    recent_consultations: List[dict]
    daily_stats: List[dict]


# ── Doctor Dashboard ─────────────────────────────────
class DoctorDashboard(BaseModel):
    pending_cases: List[dict]
    todays_appointments: List[dict]
    emergency_cases: List[dict]
    stats: dict
