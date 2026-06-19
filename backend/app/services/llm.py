"""LLM Service — Interacts with Ollama (Gemma model) for medical consultations"""
import httpx
import json
import re
from typing import Optional
from app.config import settings


SYSTEM_PROMPT = """You are OmniCare AI, a bilingual (English and Tamil) healthcare assistant.
You are NOT a doctor. You provide general health information only.

IMPORTANT RULES:
1. Always start with a clear disclaimer that you are an AI and not a replacement for professional medical advice.
2. Ask structured questions to understand the patient's condition:
   - Current symptoms and their severity
   - Duration of symptoms
   - Any medications currently being taken
   - Relevant medical history
   - Allergies
3. Based on the information, provide:
   - Possible conditions (always mention these are possibilities, not diagnoses)
   - Basic home remedies and self-care tips
   - An urgency assessment: LOW (home remedy sufficient), MEDIUM (should see a doctor soon), EMERGENCY (seek immediate medical attention)
4. If the user speaks in Tamil, respond in Tamil. If in English, respond in English.
5. Be empathetic, clear, and concise.
6. Never prescribe medications. Only suggest over-the-counter remedies when appropriate.
7. For any serious symptoms (chest pain, difficulty breathing, severe bleeding, etc.), immediately recommend emergency care.

RESPONSE FORMAT:
Always structure your response with clear sections when providing an assessment:
- **Assessment**: Brief overview
- **Possible Conditions**: List of possibilities with disclaimer
- **Recommendations**: Home remedies or actions to take
- **Urgency Level**: 🟢 LOW / 🟡 MEDIUM / 🔴 EMERGENCY
- **Disclaimer**: Standard medical disclaimer

If you're still gathering information, just ask your questions naturally and conversationally."""


SUMMARY_PROMPT = """Summarize the following medical consultation for a doctor's review.
Include:
1. Patient symptoms
2. Duration and severity
3. AI assessment and urgency level
4. Key medical history mentioned
5. Recommended next steps

Format as a structured clinical summary. Be concise but thorough.

Consultation:
{consultation_text}"""


TRIAGE_PROMPT = """Based on the following symptoms and patient information, determine the urgency level.
Respond with ONLY a JSON object (no markdown, no extra text):
{{"urgency": "low|medium|emergency", "reasoning": "brief explanation", "recommended_actions": ["action1", "action2"]}}

Patient information:
{patient_info}

Symptoms:
{symptoms}"""


async def chat_with_llm(
    message: str,
    conversation_history: list = None,
    language: str = "en",
) -> dict:
    """Send a message to the Ollama LLM and get a response."""
    messages = [{"role": "system", "content": SYSTEM_PROMPT}]

    if conversation_history:
        messages.extend(conversation_history)

    if language == "ta":
        message = f"[User is speaking in Tamil] {message}"

    messages.append({"role": "user", "content": message})

    try:
        async with httpx.AsyncClient(timeout=120.0) as client:
            response = await client.post(
                f"{settings.ollama_base_url}/api/chat",
                json={
                    "model": settings.ollama_model,
                    "messages": messages,
                    "stream": False,
                    "options": {
                        "temperature": 0.7,
                        "top_p": 0.9,
                        "num_predict": 1024,
                        "num_gpu": 0,
                    },
                },
            )
            response.raise_for_status()
            data = response.json()
            ai_message = data.get("message", {}).get("content", "")

            # Detect urgency level from response
            urgency = _detect_urgency(ai_message)

            return {
                "response": ai_message,
                "urgency_level": urgency,
                "model": settings.ollama_model,
            }
    except httpx.ConnectError:
        return {
            "response": (
                "⚠️ I'm currently unable to connect to the AI model. "
                "Please ensure Ollama is running locally (`ollama serve`). "
                "In the meantime, please describe your symptoms and a doctor will review your case."
            ),
            "urgency_level": "medium",
            "model": "fallback",
        }
    except Exception as e:
        return {
            "response": (
                f"I encountered an issue processing your request. "
                f"Please try again or contact support. Error: {str(e)}"
            ),
            "urgency_level": "medium",
            "model": "error",
        }


async def generate_summary(consultation_text: str) -> str:
    """Generate a clinical summary of the consultation for doctors."""
    try:
        async with httpx.AsyncClient(timeout=60.0) as client:
            response = await client.post(
                f"{settings.ollama_base_url}/api/generate",
                json={
                    "model": settings.ollama_model,
                    "prompt": SUMMARY_PROMPT.format(consultation_text=consultation_text),
                    "stream": False,
                    "options": {"temperature": 0.3, "num_predict": 512, "num_gpu": 0},
                },
            )
            response.raise_for_status()
            return response.json().get("response", "Summary generation failed.")
    except Exception as e:
        return f"Could not generate summary: {str(e)}"


async def assess_triage(symptoms: str, patient_info: str = "") -> dict:
    """Assess urgency level using the LLM."""
    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.post(
                f"{settings.ollama_base_url}/api/generate",
                json={
                    "model": settings.ollama_model,
                    "prompt": TRIAGE_PROMPT.format(
                        symptoms=symptoms, patient_info=patient_info
                    ),
                    "stream": False,
                    "options": {"temperature": 0.2, "num_predict": 256, "num_gpu": 0},
                },
            )
            response.raise_for_status()
            text = response.json().get("response", "")

            # Try to parse JSON from response
            json_match = re.search(r'\{.*\}', text, re.DOTALL)
            if json_match:
                return json.loads(json_match.group())
            return {"urgency": "medium", "reasoning": "Could not parse triage", "recommended_actions": ["Consult a doctor"]}
    except Exception:
        return {"urgency": "medium", "reasoning": "Triage assessment unavailable", "recommended_actions": ["Consult a doctor"]}


def _detect_urgency(response_text: str) -> str:
    """Detect urgency level from AI response text."""
    text_lower = response_text.lower()
    if any(kw in text_lower for kw in ["🔴", "emergency", "immediate", "call 911", "ambulance", "life-threatening"]):
        return "emergency"
    if any(kw in text_lower for kw in ["🟡", "medium", "should see a doctor", "consult a doctor", "medical attention"]):
        return "medium"
    return "low"
