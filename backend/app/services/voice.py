"""Voice Service — Speech-to-text processing using Whisper"""
import os
import tempfile
from typing import Optional, Dict, Any
from app.config import settings

# Graceful import for Whisper since it requires C++ compilers on Windows
try:
    import whisper
    WHISPER_AVAILABLE = True
    _whisper_model = None
except ImportError:
    WHISPER_AVAILABLE = False
    _whisper_model = None
    print("WARNING: openai-whisper is not installed. Voice transcripts will be mocked.")


def _get_whisper_model():
    """Lazy-load the Whisper model."""
    global _whisper_model
    if not WHISPER_AVAILABLE:
        raise RuntimeError("Whisper is not installed.")
    if _whisper_model is None:
        try:
            import whisper
            from app.config import settings
            _whisper_model = whisper.load_model(settings.whisper_model)
        except ImportError:
            raise RuntimeError(
                "Whisper is not installed. Install with: pip install openai-whisper"
            )
        except Exception as e:
            raise RuntimeError(f"Failed to load Whisper model: {e}")
    return _whisper_model


async def transcribe_audio(audio_bytes: bytes, file_extension: str = "wav") -> dict:
    """Transcribe audio to text using Whisper with auto language detection."""
    try:
        model = _get_whisper_model()

        # Save audio to a temp file
        with tempfile.NamedTemporaryFile(
            suffix=f".{file_extension}", delete=False
        ) as tmp:
            tmp.write(audio_bytes)
            tmp_path = tmp.name

        try:
            # Transcribe with auto language detection
            result = model.transcribe(
                tmp_path,
                fp16=False,  # CPU compatibility
                language=None,  # Auto-detect
            )

            detected_language = result.get("language", "en")

            # Map language codes
            lang_map = {
                "ta": "ta",
                "tamil": "ta",
                "en": "en",
                "english": "en",
            }
            normalized_lang = lang_map.get(detected_language, "en")

            return {
                "text": result["text"].strip(),
                "language": normalized_lang,
                "language_full": detected_language,
                "segments": [
                    {
                        "start": s["start"],
                        "end": s["end"],
                        "text": s["text"],
                    }
                    for s in result.get("segments", [])[:10]
                ],
            }
        finally:
            os.unlink(tmp_path)

    except RuntimeError as e:
        return {
            "text": "",
            "language": "en",
            "error": str(e),
        }
    except Exception as e:
        return {
            "text": "",
            "language": "en",
            "error": f"Transcription failed: {str(e)}",
        }


def detect_language(text: str) -> str:
    """Simple heuristic language detection for Tamil vs English."""
    # Check for Tamil Unicode range (U+0B80 to U+0BFF)
    tamil_chars = sum(1 for c in text if '\u0B80' <= c <= '\u0BFF')
    total_chars = len(text.replace(" ", ""))

    if total_chars == 0:
        return "en"

    tamil_ratio = tamil_chars / total_chars
    return "ta" if tamil_ratio > 0.3 else "en"
