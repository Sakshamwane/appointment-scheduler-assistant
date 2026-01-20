# API EXAMPLES & TESTING

## Base URL
```
http://localhost:3000
```

---

## 1. Health Check

**Request:**
```bash
curl -X GET http://localhost:3000/api/appointment/health
```

**Response:**
```json
{
  "status": "ok",
  "service": "Appointment Scheduler Assistant",
  "timestamp": "2026-01-20T09:14:10.235Z"
}
```

---

## 2. Process Text Appointment (Full Pipeline)

### Success Case

**Request:**
```bash
curl -X POST http://localhost:3000/api/appointment/process \
  -H "Content-Type: application/json" \
  -d '{"text": "Book dentist next Friday at 3pm"}'
```

**Response:**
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
    "entities_confidence": 0.75
  },
  "step3_normalized": {
    "normalized": {
      "date": "2026-01-30",
      "time": "15:00",
      "tz": "Asia/Kolkata",
      "department": "Dentistry"
    },
    "normalization_confidence": 0.93
  },
  "step4_appointment": {
    "appointment": {
      "department": "Dentistry",
      "date": "2026-01-30",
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

### Guardrail Case (Ambiguous Input)

**Request:**
```bash
curl -X POST http://localhost:3000/api/appointment/process \
  -H "Content-Type: application/json" \
  -d '{"text": "Book appointment sometime"}'
```

**Response:**
```json
{
  "step1_ocr": {
    "raw_text": "Book appointment sometime",
    "confidence": 1.0
  },
  "step2_entities": {
    "entities": {
      "date_phrase": null,
      "time_phrase": null,
      "department": null
    },
    "entities_confidence": 0.55
  },
  "step3_normalized": null,
  "step4_appointment": null,
  "guardrail": {
    "valid": false,
    "status": "needs_clarification",
    "message": "Missing or ambiguous information: date, time, department. Please provide complete appointment details.",
    "missing_fields": ["date", "time", "department"]
  }
}
```

---

## 3. Process Image Appointment

**Request:**
```bash
curl -X POST http://localhost:3000/api/appointment/process-image \
  -F "image=@sample_appointment_note.png"
```

**Response:** (Similar structure to text processing with OCR confidence)

---

## 4. Individual Step Testing

### Step 1: OCR/Text Extraction Only

**Request:**
```bash
curl -X POST http://localhost:3000/api/appointment/step1 \
  -H "Content-Type: application/json" \
  -d '{"text": "Book dentist next Friday at 3pm"}'
```

**Response:**
```json
{
  "raw_text": "Book dentist next Friday at 3pm",
  "confidence": 1.0
}
```

### Step 2: Entity Extraction Only

**Request:**
```bash
curl -X POST http://localhost:3000/api/appointment/step2 \
  -H "Content-Type: application/json" \
  -d '{"text": "Book dentist next Friday at 3pm"}'
```

**Response:**
```json
{
  "entities": {
    "date_phrase": "next Friday",
    "time_phrase": "3pm",
    "department": "dentist"
  },
  "entities_confidence": 0.75
}
```

### Step 3: Normalization Only

**Request:**
```bash
curl -X POST http://localhost:3000/api/appointment/step3 \
  -H "Content-Type: application/json" \
  -d '{
    "entities": {
      "date_phrase": "next Friday",
      "time_phrase": "3pm",
      "department": "dentist"
    }
  }'
```

**Response:**
```json
{
  "normalized": {
    "date": "2026-01-30",
    "time": "15:00",
    "tz": "Asia/Kolkata",
    "department": "Dentistry"
  },
  "normalization_confidence": 0.93
}
```

---

## 5. More Test Cases

### Cardiology Appointment

**Request:**
```bash
curl -X POST http://localhost:3000/api/appointment/process \
  -H "Content-Type: application/json" \
  -d '{"text": "Schedule cardiology appointment tomorrow at 10am"}'
```

### Orthopedic with 24-hour Time

**Request:**
```bash
curl -X POST http://localhost:3000/api/appointment/process \
  -H "Content-Type: application/json" \
  -d '{"text": "Orthopedic consultation next Monday at 14:30"}'
```

### Eye Checkup

**Request:**
```bash
curl -X POST http://localhost:3000/api/appointment/process \
  -H "Content-Type: application/json" \
  -d '{"text": "Eye checkup on Jan 25 at 11am"}'
```

---

## 6. Postman Collection

Import the following into Postman:

```json
{
  "info": {
    "name": "Appointment Scheduler API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Health Check",
      "request": {
        "method": "GET",
        "url": "http://localhost:3000/api/appointment/health"
      }
    },
    {
      "name": "Process Text - Success",
      "request": {
        "method": "POST",
        "header": [{"key": "Content-Type", "value": "application/json"}],
        "body": {
          "mode": "raw",
          "raw": "{\"text\": \"Book dentist next Friday at 3pm\"}"
        },
        "url": "http://localhost:3000/api/appointment/process"
      }
    },
    {
      "name": "Process Text - Guardrail",
      "request": {
        "method": "POST",
        "header": [{"key": "Content-Type", "value": "application/json"}],
        "body": {
          "mode": "raw",
          "raw": "{\"text\": \"Book appointment sometime\"}"
        },
        "url": "http://localhost:3000/api/appointment/process"
      }
    },
    {
      "name": "Step 1 - OCR",
      "request": {
        "method": "POST",
        "header": [{"key": "Content-Type", "value": "application/json"}],
        "body": {
          "mode": "raw",
          "raw": "{\"text\": \"Book dentist next Friday at 3pm\"}"
        },
        "url": "http://localhost:3000/api/appointment/step1"
      }
    },
    {
      "name": "Step 2 - Entities",
      "request": {
        "method": "POST",
        "header": [{"key": "Content-Type", "value": "application/json"}],
        "body": {
          "mode": "raw",
          "raw": "{\"text\": \"Book dentist next Friday at 3pm\"}"
        },
        "url": "http://localhost:3000/api/appointment/step2"
      }
    },
    {
      "name": "Step 3 - Normalization",
      "request": {
        "method": "POST",
        "header": [{"key": "Content-Type", "value": "application/json"}],
        "body": {
          "mode": "raw",
          "raw": "{\"entities\": {\"date_phrase\": \"next Friday\", \"time_phrase\": \"3pm\", \"department\": \"dentist\"}}"
        },
        "url": "http://localhost:3000/api/appointment/step3"
      }
    }
  ]
}
```

---

## 7. Expected Outputs by Step

### Step 1: OCR/Text Extraction
```json
{
  "raw_text": "Book dentist next Friday at 3pm",
  "confidence": 0.90
}
```

### Step 2: Entity Extraction
```json
{
  "entities": {
    "date_phrase": "next Friday",
    "time_phrase": "3pm",
    "department": "dentist"
  },
  "entities_confidence": 0.85
}
```

### Step 3: Normalization
```json
{
  "normalized": {
    "date": "2026-01-30",
    "time": "15:00",
    "tz": "Asia/Kolkata",
    "department": "Dentistry"
  },
  "normalization_confidence": 0.90
}
```

### Step 4: Final Appointment
```json
{
  "appointment": {
    "department": "Dentistry",
    "date": "2026-01-30",
    "time": "15:00",
    "tz": "Asia/Kolkata"
  },
  "status": "ok"
}
```

### Guardrail Response
```json
{
  "status": "needs_clarification",
  "message": "Ambiguous date/time or department"
}
```

---

## 8. Supported Departments

- Dentistry (dentist, dental, teeth)
- Cardiology (cardio, heart)
- Orthopedics (ortho, bone)
- Neurology (neuro, brain)
- General Medicine (general, physician, GP)
- Ophthalmology (eye, vision)
- Dermatology (skin, derma)
- Pediatrics (pediatric, child)
- Gynecology (gynec)
- ENT (ear, nose, throat)

---

## 9. Date/Time Formats Supported

**Dates:**
- Relative: "tomorrow", "next Friday", "next Monday"
- Absolute: "Jan 25", "25th January", "January 25"

**Times:**
- 12-hour: "3pm", "3:30 PM", "3 o'clock"
- 24-hour: "15:00", "15:30"

---

## 10. Error Responses

### Missing Fields
```json
{
  "guardrail": {
    "status": "needs_clarification",
    "message": "Missing or ambiguous information: time, department. Please provide complete appointment details.",
    "missing_fields": ["time", "department"]
  }
}
```

### Low Confidence
```json
{
  "guardrail": {
    "status": "needs_clarification",
    "message": "Unable to extract appointment details with sufficient confidence. Please rephrase your request."
  }
}
```

### Past Date
```json
{
  "guardrail": {
    "status": "needs_clarification",
    "message": "Appointment date/time is in the past. Please provide a future date and time."
  }
}
```
