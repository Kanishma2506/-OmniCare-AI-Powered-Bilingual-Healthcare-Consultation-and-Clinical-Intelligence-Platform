"""Supabase database client for OmniCare"""
from supabase import create_client, Client
from app.config import settings
from typing import Optional
import json


_client: Optional[Client] = None


def get_supabase() -> Client:
    """Get or create Supabase client singleton."""
    global _client
    if _client is None:
        if not settings.supabase_url or not settings.supabase_key:
            raise RuntimeError(
                "Supabase credentials not configured. "
                "Set SUPABASE_URL and SUPABASE_KEY in .env"
            )
        _client = create_client(settings.supabase_url, settings.supabase_key)
    return _client


# ── Patient Operations ────────────────────────────────

def create_patient(data: dict) -> dict:
    client = get_supabase()
    result = client.table("patients").insert(data).execute()
    return result.data[0] if result.data else {}


def get_patient(patient_id: str) -> dict:
    client = get_supabase()
    result = client.table("patients").select("*").eq("id", patient_id).execute()
    return result.data[0] if result.data else {}


def get_all_patients() -> list:
    client = get_supabase()
    result = client.table("patients").select("*").order("created_at", desc=True).execute()
    return result.data or []


def update_patient(patient_id: str, data: dict) -> dict:
    client = get_supabase()
    result = client.table("patients").update(data).eq("id", patient_id).execute()
    return result.data[0] if result.data else {}


# ── Consultation Operations ───────────────────────────

def create_consultation(data: dict) -> dict:
    client = get_supabase()
    result = client.table("consultations").insert(data).execute()
    return result.data[0] if result.data else {}


def get_consultation(consultation_id: str) -> dict:
    client = get_supabase()
    result = client.table("consultations").select("*, patients(*)").eq("id", consultation_id).execute()
    return result.data[0] if result.data else {}


def get_patient_consultations(patient_id: str) -> list:
    client = get_supabase()
    result = (
        client.table("consultations")
        .select("*")
        .eq("patient_id", patient_id)
        .order("created_at", desc=True)
        .execute()
    )
    return result.data or []


def get_all_consultations(limit: int = 50) -> list:
    client = get_supabase()
    result = (
        client.table("consultations")
        .select("*, patients(*)")
        .order("created_at", desc=True)
        .limit(limit)
        .execute()
    )
    return result.data or []


def update_consultation(consultation_id: str, data: dict) -> dict:
    client = get_supabase()
    result = client.table("consultations").update(data).eq("id", consultation_id).execute()
    return result.data[0] if result.data else {}


def get_consultations_by_urgency(urgency: str) -> list:
    client = get_supabase()
    result = (
        client.table("consultations")
        .select("*, patients(*)")
        .eq("urgency_level", urgency)
        .order("created_at", desc=True)
        .execute()
    )
    return result.data or []


# ── Appointment Operations ────────────────────────────

def create_appointment(data: dict) -> dict:
    client = get_supabase()
    result = client.table("appointments").insert(data).execute()
    return result.data[0] if result.data else {}


def get_appointment(appointment_id: str) -> dict:
    client = get_supabase()
    result = client.table("appointments").select("*, patients(*)").eq("id", appointment_id).execute()
    return result.data[0] if result.data else {}


def get_patient_appointments(patient_id: str) -> list:
    client = get_supabase()
    result = (
        client.table("appointments")
        .select("*")
        .eq("patient_id", patient_id)
        .order("date", desc=True)
        .execute()
    )
    return result.data or []


def get_doctor_appointments(doctor_id: str, date: str = None) -> list:
    client = get_supabase()
    query = client.table("appointments").select("*, patients(*)").eq("doctor_id", doctor_id)
    if date:
        query = query.gte("date", f"{date}T00:00:00").lte("date", f"{date}T23:59:59")
    result = query.order("date").execute()
    return result.data or []


def get_all_appointments() -> list:
    client = get_supabase()
    result = (
        client.table("appointments")
        .select("*, patients(*)")
        .order("date", desc=True)
        .execute()
    )
    return result.data or []


def update_appointment(appointment_id: str, data: dict) -> dict:
    client = get_supabase()
    result = client.table("appointments").update(data).eq("id", appointment_id).execute()
    return result.data[0] if result.data else {}


# ── Prescription Operations ──────────────────────────

def create_prescription(data: dict) -> dict:
    client = get_supabase()
    if isinstance(data.get("structured_data"), dict):
        data["structured_data"] = json.dumps(data["structured_data"])
    result = client.table("prescriptions").insert(data).execute()
    return result.data[0] if result.data else {}


def get_patient_prescriptions(patient_id: str) -> list:
    client = get_supabase()
    result = (
        client.table("prescriptions")
        .select("*")
        .eq("patient_id", patient_id)
        .order("created_at", desc=True)
        .execute()
    )
    return result.data or []


# ── Analytics Operations ─────────────────────────────

def get_analytics() -> dict:
    client = get_supabase()

    patients = client.table("patients").select("id", count="exact").execute()
    consultations = client.table("consultations").select("id, urgency_level, symptoms, created_at", count="exact").execute()
    appointments = client.table("appointments").select("id", count="exact").execute()

    # Urgency breakdown
    urgency_counts = {"low": 0, "medium": 0, "emergency": 0}
    symptom_counts = {}

    for c in (consultations.data or []):
        level = c.get("urgency_level", "low")
        urgency_counts[level] = urgency_counts.get(level, 0) + 1

        symptoms_text = c.get("symptoms", "")
        if symptoms_text:
            for symptom in symptoms_text.lower().split(","):
                s = symptom.strip()
                if s:
                    symptom_counts[s] = symptom_counts.get(s, 0) + 1

    common_symptoms = sorted(
        [{"symptom": k, "count": v} for k, v in symptom_counts.items()],
        key=lambda x: x["count"],
        reverse=True,
    )[:10]

    return {
        "total_patients": patients.count or 0,
        "total_consultations": consultations.count or 0,
        "total_appointments": appointments.count or 0,
        "urgency_breakdown": urgency_counts,
        "common_symptoms": common_symptoms,
        "recent_consultations": (consultations.data or [])[:10],
        "daily_stats": [],
    }
