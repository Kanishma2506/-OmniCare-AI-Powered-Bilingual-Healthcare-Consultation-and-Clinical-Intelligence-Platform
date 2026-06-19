"""Appointment API routes"""
from fastapi import APIRouter, HTTPException
from app.schemas import AppointmentCreate, AppointmentResponse, AppointmentUpdate
from app.database import (
    create_appointment,
    get_appointment,
    get_patient_appointments,
    get_doctor_appointments,
    get_all_appointments,
    update_appointment,
)
from app.services.email import send_appointment_confirmation
from datetime import datetime, timedelta
import uuid

router = APIRouter(prefix="/appointments", tags=["Appointments"])


# Available time slots
AVAILABLE_SLOTS = [
    "09:00", "09:30", "10:00", "10:30", "11:00", "11:30",
    "14:00", "14:30", "15:00", "15:30", "16:00", "16:30",
]


@router.post("/", response_model=dict)
async def book_appointment(appointment: AppointmentCreate):
    """Book a new appointment."""
    try:
        data = {
            "patient_id": appointment.patient_id,
            "doctor_id": appointment.doctor_id,
            "date": appointment.date,
            "status": "pending",
            "notes": appointment.notes,
        }
        result = create_appointment(data)

        # Try to send confirmation email (non-blocking)
        try:
            await send_appointment_confirmation(
                patient_email="patient@example.com",
                patient_name="Patient",
                appointment_date=appointment.date,
            )
        except Exception:
            pass

        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/slots")
async def get_available_slots(date: str = None):
    """Get available appointment slots for a given date."""
    if not date:
        date = datetime.now().strftime("%Y-%m-%d")

    # In a real app, check existing appointments and filter
    slots = []
    for slot in AVAILABLE_SLOTS:
        slots.append({
            "time": slot,
            "datetime": f"{date}T{slot}:00",
            "available": True,
        })

    return {"date": date, "slots": slots}


@router.get("/")
async def list_appointments():
    """List all appointments."""
    try:
        return get_all_appointments()
    except Exception:
        return []


@router.get("/patient/{patient_id}")
async def patient_appointments(patient_id: str):
    """Get appointments for a patient."""
    try:
        return get_patient_appointments(patient_id)
    except Exception:
        return []


@router.get("/doctor/{doctor_id}")
async def doctor_appointments(doctor_id: str, date: str = None):
    """Get appointments for a doctor."""
    try:
        return get_doctor_appointments(doctor_id, date)
    except Exception:
        return []


@router.get("/{appointment_id}")
async def get_appointment_details(appointment_id: str):
    """Get specific appointment details."""
    try:
        result = get_appointment(appointment_id)
        if not result:
            raise HTTPException(status_code=404, detail="Appointment not found")
        return result
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.put("/{appointment_id}")
async def update_appointment_details(appointment_id: str, update: AppointmentUpdate):
    """Update appointment (status, notes, etc.)."""
    try:
        data = update.model_dump(exclude_none=True)
        result = update_appointment(appointment_id, data)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
