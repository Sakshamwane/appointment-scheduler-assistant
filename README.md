# AI-Powered Appointment Scheduler Assistant

A Node.js backend service that parses natural language or document-based appointment requests and converts them into structured scheduling data using OCR, AI-powered entity extraction, and normalization.

## 🎯 Features

- **Step 1: OCR/Text Extraction** - Handle typed requests or photos using Tesseract.js
- **Step 2: Entity Extraction** - Extract date, time, and department using OpenAI GPT
- **Step 3: Normalization** - Convert to ISO format with Asia/Kolkata timezone
- **Step 4: Final Appointment JSON** - Structured output with guardrails

## 🚀 Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
```

Edit `.env` and add your OpenAI API key (optional):

```env
OPENAI_API_KEY=sk-your-key-here
```

### 3. Run Server

```bash
npm start
```

Server runs at `http://localhost:3000`

## 📡 API Endpoints

### Process Text Appointment
```bash
POST /api/appointment/process
Content-Type: application/json

{
  "text": "Book dentist next Friday at 3pm"
}
```

### Process Image Appointment
```bash
POST /api/appointment/process-image
Content-Type: multipart/form-data

image: [file upload]
```

## 📝 Sample curl Requests

```bash
# Text input
curl -X POST http://localhost:3000/api/appointment/process \
  -H "Content-Type: application/json" \
  -d '{"text": "Book dentist next Friday at 3pm"}'

# Image input
curl -X POST http://localhost:3000/api/appointment/process-image \
  -F "image=@appointment.jpg"
```

## 📊 Example Response

```json
{
  "step1_ocr": {
    "raw_text": "Book dentist next Friday at 3pm",
    "confidence": 1.0
  },
  "step2_entities": {
    "entities": {
      "date_phrase": "next Friday",
      "time_phrase": "3pm",
      "department": "dentist"
    },
    "entities_confidence": 0.85
  },
  "step3_normalized": {
    "normalized": {
      "date": "2026-01-24",
      "time": "15:00",
      "tz": "Asia/Kolkata",
      "department": "Dentistry"
    },
    "normalization_confidence": 0.93
  },
  "step4_appointment": {
    "appointment": {
      "department": "Dentistry",
      "date": "2026-01-24",
      "time": "15:00",
      "tz": "Asia/Kolkata"
    },
    "status": "ok"
  },
  "guardrail": {
    "status": "ok"
  }
}
```

## 🛡️ Guardrails

System validates:
- OCR confidence thresholds
- Entity completeness (date, time, department)
- Date/time parsing accuracy
- Past date prevention

## 📁 Project Structure

```
src/
├── config/config.js
├── services/
│   ├── ocrService.js
│   ├── entityExtractionService.js
│   ├── normalizationService.js
│   ├── guardrailService.js
│   └── appointmentService.js
├── routes/appointmentRoutes.js
└── server.js
```

## 🌍 Deployment

Use ngrok for local testing:

```bash
npm start
ngrok http 3000
```

---

**Submission:** PLUM HQ SDE Intern Assignment  
**Date:** January 20, 2026
