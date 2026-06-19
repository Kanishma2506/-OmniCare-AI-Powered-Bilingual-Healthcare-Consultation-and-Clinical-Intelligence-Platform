"""Chat / Consultation API routes"""
from fastapi import APIRouter, HTTPException, Depends
from app.schemas import ChatMessage, ChatResponse, ConsultationResponse
from app.services.llm import chat_with_llm, generate_summary, assess_triage
from app.services.voice import detect_language
from app.services.auth import get_current_user
from app.database import (
    create_consultation,
    get_consultation,
    update_consultation,
    get_patient_consultations,
    get_all_consultations,
)
import uuid

router = APIRouter(prefix="/chat", tags=["Chat & Consultation"])

# In-memory conversation history (use Redis in production)
_conversation_histories: dict = {}


@router.post("/", response_model=ChatResponse)
async def chat(message: ChatMessage):
    """Send a message to the AI healthcare assistant."""
    # Auto-detect language
    language = message.language
    if language == "auto" or not language:
        language = detect_language(message.message)

    # Get or create consultation
    consultation_id = message.consultation_id or str(uuid.uuid4())

    # Retrieve conversation history
    history = _conversation_histories.get(consultation_id, [])

    # Send to LLM
    result = await chat_with_llm(
        message=message.message,
        conversation_history=history,
        language=language,
    )

    # Update conversation history
    history.append({"role": "user", "content": message.message})
    history.append({"role": "assistant", "content": result["response"]})
    _conversation_histories[consultation_id] = history

    # Store consultation in database if patient_id is provided
    if message.patient_id:
        try:
            existing = get_consultation(consultation_id)
            if existing and existing.get("id"):
                update_consultation(consultation_id, {
                    "symptoms": message.message,
                    "ai_response": result["response"],
                    "urgency_level": result.get("urgency_level", "low"),
                })
            else:
                create_consultation({
                    "id": consultation_id,
                    "patient_id": message.patient_id,
                    "symptoms": message.message,
                    "ai_response": result["response"],
                    "urgency_level": result.get("urgency_level", "low"),
                })
        except Exception as e:
            print(f"[DB] Could not save consultation: {e}")

    return ChatResponse(
        response=result["response"],
        urgency_level=result.get("urgency_level"),
        consultation_id=consultation_id,
        suggested_actions=result.get("recommended_actions"),
    )


@router.post("/triage")
async def triage_assessment(message: ChatMessage):
    """Quick triage assessment without full conversation."""
    result = await assess_triage(
        symptoms=message.message,
        patient_info=f"Patient ID: {message.patient_id}" if message.patient_id else "",
    )
    return result


@router.get("/history/{consultation_id}")
async def get_chat_history(consultation_id: str):
    """Get conversation history for a consultation."""
    history = _conversation_histories.get(consultation_id, [])
    return {"consultation_id": consultation_id, "messages": history}


@router.post("/summary/{consultation_id}")
async def generate_consultation_summary(consultation_id: str):
    """Generate an AI summary of a consultation for the doctor."""
    history = _conversation_histories.get(consultation_id, [])
    if not history:
        raise HTTPException(status_code=404, detail="No conversation history found")

    conversation_text = "\n".join(
        f"{msg['role'].upper()}: {msg['content']}" for msg in history
    )

    summary = await generate_summary(conversation_text)

    # Update consultation with summary
    try:
        update_consultation(consultation_id, {"summary": summary})
    except Exception:
        pass

    return {"consultation_id": consultation_id, "summary": summary}


@router.get("/consultations", response_model=list)
async def list_consultations(limit: int = 50):
    """List all consultations (for doctor dashboard)."""
    try:
        return get_all_consultations(limit=limit)
    except Exception:
        return []


@router.get("/consultations/patient/{patient_id}")
async def patient_consultations(patient_id: str):
    """Get all consultations for a patient."""
    try:
        return get_patient_consultations(patient_id)
    except Exception:
        return []
