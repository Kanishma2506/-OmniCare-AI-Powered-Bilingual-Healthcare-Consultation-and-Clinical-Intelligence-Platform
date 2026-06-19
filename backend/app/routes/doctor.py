"""Doctor Dashboard API routes"""
from fastapi import APIRouter, Depends
from app.database import (
    get_all_consultations,
    get_consultations_by_urgency,
    get_all_appointments,
    get_all_patients,
    get_analytics,
    get_patient_prescriptions,
    get_patient_consultations,
)
from datetime import datetime

router = APIRouter(prefix="/doctor", tags=["Doctor Dashboard"])


@router.get("/dashboard")
async def get_dashboard():
    """Get the full doctor dashboard data."""
    try:
        consultations = get_all_consultations(limit=20)
        appointments = get_all_appointments()
        emergency_cases = get_consultations_by_urgency("emergency")

        today = datetime.now().strftime("%Y-%m-%d")
        todays_appointments = [
            a for a in appointments
            if a.get("date", "").startswith(today)
        ]

        return {
            "pending_cases": [
                c for c in consultations
                if c.get("urgency_level") in ("medium", "emergency")
            ],
            "todays_appointments": todays_appointments,
            "emergency_cases": emergency_cases,
            "recent_consultations": consultations[:10],
            "stats": {
                "total_consultations": len(consultations),
                "total_appointments": len(appointments),
                "emergency_count": len(emergency_cases),
                "todays_appointments": len(todays_appointments),
            },
        }
    except Exception as e:
        return {
            "pending_cases": [],
            "todays_appointments": [],
            "emergency_cases": [],
            "recent_consultations": [],
            "stats": {
                "total_consultations": 0,
                "total_appointments": 0,
                "emergency_count": 0,
                "todays_appointments": 0,
            },
            "error": str(e),
        }


@router.get("/analytics")
async def get_analytics_data():
    """Get analytics data for the dashboard."""
    try:
        return get_analytics()
    except Exception as e:
        return {
            "total_patients": 0,
            "total_consultations": 0,
            "total_appointments": 0,
            "urgency_breakdown": {"low": 0, "medium": 0, "emergency": 0},
            "common_symptoms": [],
            "recent_consultations": [],
            "daily_stats": [],
            "error": str(e),
        }


@router.get("/patient/{patient_id}/timeline")
async def get_patient_timeline(patient_id: str):
    """Get full health timeline for a patient."""
    try:
        consultations = get_patient_consultations(patient_id)
        prescriptions = get_patient_prescriptions(patient_id)

        timeline = []

        for c in consultations:
            timeline.append({
                "type": "consultation",
                "date": c.get("created_at"),
                "title": "Medical Consultation",
                "description": c.get("symptoms", ""),
                "urgency": c.get("urgency_level"),
                "ai_response": c.get("ai_response"),
                "data": c,
            })

        for p in prescriptions:
            timeline.append({
                "type": "prescription",
                "date": p.get("created_at"),
                "title": "Prescription Uploaded",
                "description": p.get("extracted_text", "")[:100],
                "data": p,
            })

        # Sort by date
        timeline.sort(key=lambda x: x.get("date", ""), reverse=True)

        return {"patient_id": patient_id, "timeline": timeline}
    except Exception as e:
        return {"patient_id": patient_id, "timeline": [], "error": str(e)}
