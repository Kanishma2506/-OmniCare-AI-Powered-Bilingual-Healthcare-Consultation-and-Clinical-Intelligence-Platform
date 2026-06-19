"""Patient API routes"""
from fastapi import APIRouter, HTTPException
from app.schemas import PatientCreate, PatientResponse
from app.database import create_patient, get_patient, get_all_patients, update_patient

router = APIRouter(prefix="/patients", tags=["Patients"])


@router.post("/", response_model=PatientResponse)
async def register_patient(patient: PatientCreate):
    """Register a new patient."""
    try:
        data = patient.model_dump()
        result = create_patient(data)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/", response_model=list)
async def list_patients():
    """Get all patients."""
    try:
        return get_all_patients()
    except Exception:
        return []


@router.get("/{patient_id}", response_model=PatientResponse)
async def get_patient_details(patient_id: str):
    """Get a specific patient."""
    try:
        result = get_patient(patient_id)
        if not result:
            raise HTTPException(status_code=404, detail="Patient not found")
        return result
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.put("/{patient_id}")
async def update_patient_details(patient_id: str, patient: PatientCreate):
    """Update patient information."""
    try:
        data = patient.model_dump()
        result = update_patient(patient_id, data)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
