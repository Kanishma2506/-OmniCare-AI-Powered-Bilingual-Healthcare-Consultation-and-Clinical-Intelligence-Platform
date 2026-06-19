"""Upload API routes — Image processing, OCR, Voice"""
from fastapi import APIRouter, UploadFile, File, HTTPException, Form
from app.services.ocr import process_prescription_image
from app.services.voice import transcribe_audio
from app.database import create_prescription
from typing import Optional

router = APIRouter(prefix="/upload", tags=["Upload & Processing"])


@router.post("/image")
async def upload_image(
    file: UploadFile = File(...),
    patient_id: Optional[str] = Form(None),
):
    """Upload a medical image (prescription, tablet, report) for OCR processing."""
    # Validate file type
    allowed_types = ["image/jpeg", "image/png", "image/webp", "image/tiff", "image/bmp"]
    if file.content_type not in allowed_types:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid file type: {file.content_type}. Allowed: {allowed_types}",
        )

    # Read file
    image_bytes = await file.read()

    if len(image_bytes) > 10 * 1024 * 1024:  # 10MB limit
        raise HTTPException(status_code=400, detail="File too large. Max 10MB.")

    # Process with OCR
    result = await process_prescription_image(image_bytes)

    # Store in database if patient_id provided
    if patient_id:
        try:
            create_prescription({
                "patient_id": patient_id,
                "extracted_text": result["extracted_text"],
                "structured_data": result["structured_data"],
            })
        except Exception as e:
            print(f"[DB] Could not save prescription: {e}")

    return {
        "filename": file.filename,
        "content_type": file.content_type,
        "extracted_text": result["extracted_text"],
        "structured_data": result["structured_data"],
        "patient_id": patient_id,
    }


@router.post("/voice")
async def upload_voice(
    file: UploadFile = File(...),
):
    """Upload audio for speech-to-text transcription."""
    allowed_types = [
        "audio/wav", "audio/wave", "audio/x-wav",
        "audio/mpeg", "audio/mp3", "audio/mp4",
        "audio/webm", "audio/ogg", "audio/flac",
    ]
    if file.content_type and file.content_type not in allowed_types:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid audio type: {file.content_type}",
        )

    audio_bytes = await file.read()

    if len(audio_bytes) > 25 * 1024 * 1024:  # 25MB limit
        raise HTTPException(status_code=400, detail="Audio file too large. Max 25MB.")

    # Get file extension
    ext = file.filename.rsplit(".", 1)[-1] if "." in file.filename else "wav"

    result = await transcribe_audio(audio_bytes, file_extension=ext)

    return result
