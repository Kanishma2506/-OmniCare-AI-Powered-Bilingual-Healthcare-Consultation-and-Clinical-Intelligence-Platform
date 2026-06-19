"""OCR Service — Extract text from medical images using Tesseract"""
import pytesseract
from PIL import Image
import io
import re
import json
from typing import Optional


# Common medicine name patterns
MEDICINE_PATTERNS = [
    r'\b(?:tab|tablet|cap|capsule|syrup|injection|inj|ointment|cream|drops)\b[.\s]*\w+',
    r'\b\d+\s*(?:mg|ml|mcg|g|iu)\b',
    r'\b(?:once|twice|thrice)\s+(?:daily|a day)\b',
    r'\b\d+\s*(?:x|times)\s*(?:daily|a day|per day)\b',
    r'\b(?:morning|afternoon|evening|night|bedtime)\b',
    r'\b(?:before|after)\s+(?:food|meals|breakfast|lunch|dinner)\b',
]

DOSAGE_PATTERNS = [
    r'\b\d+\s*(?:mg|ml|mcg|g|iu)\b',
    r'\b\d+\s*(?:tablet|tab|capsule|cap)s?\b',
    r'\b(?:\d+-\d+-\d+)\b',  # dosage like 1-0-1
]

DATE_PATTERNS = [
    r'\b\d{1,2}[/-]\d{1,2}[/-]\d{2,4}\b',
    r'\b\d{1,2}\s+(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\w*\s+\d{2,4}\b',
]


async def extract_text_from_image(image_bytes: bytes) -> str:
    """Extract raw text from an image using Tesseract OCR."""
    try:
        image = Image.open(io.BytesIO(image_bytes))

        # Preprocess for better OCR
        if image.mode != "RGB":
            image = image.convert("RGB")

        # Run OCR
        text = pytesseract.image_to_string(image, lang="eng+tam")
        return text.strip()
    except Exception as e:
        return f"OCR Error: {str(e)}"


async def process_prescription_image(image_bytes: bytes) -> dict:
    """Process a prescription image: extract text and structured data."""
    raw_text = await extract_text_from_image(image_bytes)

    if raw_text.startswith("OCR Error"):
        return {
            "extracted_text": raw_text,
            "structured_data": {"error": "Could not process image"},
        }

    structured = extract_structured_data(raw_text)

    return {
        "extracted_text": raw_text,
        "structured_data": structured,
    }


def extract_structured_data(text: str) -> dict:
    """Extract medicines, dosages, and dates from OCR text."""
    medicines = []
    dosages = []
    dates = []

    lines = text.split("\n")
    for line in lines:
        line = line.strip()
        if not line:
            continue

        # Extract medicines
        for pattern in MEDICINE_PATTERNS[:2]:
            matches = re.findall(pattern, line, re.IGNORECASE)
            medicines.extend(matches)

        # Extract dosages
        for pattern in DOSAGE_PATTERNS:
            matches = re.findall(pattern, line, re.IGNORECASE)
            dosages.extend(matches)

        # Extract dates
        for pattern in DATE_PATTERNS:
            matches = re.findall(pattern, line, re.IGNORECASE)
            dates.extend(matches)

    # Parse medicine entries from text lines
    parsed_medicines = []
    for line in lines:
        line = line.strip()
        if any(keyword in line.lower() for keyword in ["tab", "cap", "syrup", "mg", "ml"]):
            parsed_medicines.append({
                "raw": line,
                "dosage": _extract_inline_dosage(line),
                "frequency": _extract_frequency(line),
            })

    return {
        "medicines": parsed_medicines or [{"raw": m} for m in medicines],
        "dosages": list(set(dosages)),
        "dates": list(set(dates)),
        "total_items_found": len(parsed_medicines) or len(medicines),
    }


def _extract_inline_dosage(line: str) -> Optional[str]:
    """Extract dosage from a single line."""
    match = re.search(r'\d+\s*(?:mg|ml|mcg|g)\b', line, re.IGNORECASE)
    return match.group() if match else None


def _extract_frequency(line: str) -> Optional[str]:
    """Extract frequency from a single line."""
    patterns = [
        r'\b(?:once|twice|thrice)\s+(?:daily|a day)\b',
        r'\b\d[-]\d[-]\d\b',
        r'\b(?:bd|tds|od|qid|sos)\b',
    ]
    for p in patterns:
        match = re.search(p, line, re.IGNORECASE)
        if match:
            return match.group()
    return None
