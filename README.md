# 🏥 OmniCare AI — AI-Powered Doctor Consultant Assistant

> Bilingual (Tamil + English) AI healthcare assistant with chat, voice, image processing, and doctor dashboard.

## 🌟 Features

### Patient Interface
- 💬 ChatGPT-like AI consultation interface
- 🎤 Voice input (Tamil + English speech-to-text)
- 📸 Prescription/tablet image upload with OCR
- 📅 Appointment booking with time slot selection
- 📋 Visual health timeline

### Doctor Dashboard
- 📊 Real-time overview dashboard
- 🔴 Emergency case alerts with triage system
- 🩺 AI-generated case summaries
- 📈 Analytics (symptom trends, urgency breakdown)
- 👥 Patient management

### AI System
- 🤖 Local LLM via Ollama (Gemma 4B)
- 🎯 Smart Triage: 🟢 Safe / 🟡 Needs Doctor / 🔴 Emergency
- 🌐 Bilingual: English + Tamil
- 🔒 Offline-first architecture

---

## 🏗️ Architecture

```
Frontend (Next.js 14)  →  Backend (FastAPI)  →  Ollama (Gemma 4B)
                                              →  Supabase (PostgreSQL)
                                              →  Whisper (STT)
                                              →  Tesseract (OCR)
```

## 📁 Folder Structure

```
omnicare/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py              # FastAPI app entry
│   │   ├── config.py            # Settings / env vars
│   │   ├── database.py          # Supabase client & queries
│   │   ├── schemas.py           # Pydantic models
│   │   ├── routes/
│   │   │   ├── auth.py          # JWT auth routes
│   │   │   ├── chat.py          # Chat & consultation routes
│   │   │   ├── patients.py      # Patient CRUD
│   │   │   ├── appointments.py  # Appointment booking
│   │   │   ├── upload.py        # Image & voice upload
│   │   │   └── doctor.py        # Doctor dashboard routes
│   │   └── services/
│   │       ├── auth.py          # JWT service
│   │       ├── llm.py           # Ollama LLM integration
│   │       ├── ocr.py           # Tesseract OCR
│   │       ├── voice.py         # Whisper STT
│   │       └── email.py         # SMTP email service
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   └── src/
│       ├── app/
│       │   ├── layout.tsx
│       │   ├── page.tsx         # Main page with views
│       │   └── globals.css      # Design system
│       ├── components/
│       │   ├── Sidebar.tsx
│       │   ├── ChatWindow.tsx
│       │   ├── DoctorDashboard.tsx
│       │   ├── AppointmentBooking.tsx
│       │   ├── ImageUpload.tsx
│       │   ├── AnalyticsDashboard.tsx
│       │   ├── HealthTimeline.tsx
│       │   └── PatientList.tsx
│       └── lib/
│           ├── api.ts           # API client
│           └── useVoice.ts      # Voice hook
└── supabase/
    └── schema.sql               # Database schema
```

---

## 🚀 Setup Instructions

### Prerequisites
- **Node.js 18+** and npm
- **Python 3.10+**
- **Ollama** (for local LLM)
- **Tesseract OCR** (for image processing)
- **Supabase** account (free tier works)

### Step 1: Install Ollama & Pull Model
```bash
# Install Ollama from https://ollama.com
ollama pull gemma3:4b
ollama serve
```

### Step 2: Install Tesseract (Windows)
```bash
# Download from: https://github.com/UB-Mannheim/tesseract/wiki
# Add to PATH after installation
```

### Step 3: Setup Supabase
1. Create a project at https://supabase.com
2. Go to SQL Editor and run `supabase/schema.sql`
3. Copy your project URL and anon key

### Step 4: Backend Setup
```bash
cd backend

# Create virtual environment
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # Mac/Linux

# Install dependencies
pip install -r requirements.txt

# Configure environment
copy .env.example .env
# Edit .env with your Supabase and SMTP credentials

# Run backend
uvicorn app.main:app --reload --port 8000
```

### Step 5: Frontend Setup
```bash
cd frontend

# Install dependencies
npm install

# Run development server
npm run dev
```

### Step 6: Open the Application
- Frontend: http://localhost:3000
- Backend API docs: http://localhost:8000/docs
- Backend health: http://localhost:8000/api/health

---

## 📦 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register user |
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/demo-login` | Quick demo login |
| POST | `/api/chat/` | Send AI message |
| POST | `/api/chat/triage` | Quick triage |
| GET  | `/api/chat/history/{id}` | Chat history |
| POST | `/api/chat/summary/{id}` | Generate summary |
| POST | `/api/patients/` | Register patient |
| GET  | `/api/patients/` | List patients |
| POST | `/api/appointments/` | Book appointment |
| GET  | `/api/appointments/slots` | Available slots |
| POST | `/api/upload/image` | Upload & OCR |
| POST | `/api/upload/voice` | Voice transcription |
| GET  | `/api/doctor/dashboard` | Doctor dashboard |
| GET  | `/api/doctor/analytics` | Analytics data |

---

## ⚠️ Disclaimer

This AI does not replace professional medical advice, diagnosis, or treatment. Always seek the advice of a qualified healthcare provider.

---

Built with ❤️ for better healthcare accessibility.
