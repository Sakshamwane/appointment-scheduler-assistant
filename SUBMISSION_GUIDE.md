# SUBMISSION GUIDE

## Project: AI-Powered Appointment Scheduler Assistant
**Problem Statement:** 1 - OCR → Entity Extraction → Normalization  
**Submission Deadline:** January 20, 2026, 3 PM

---

## ✅ Submission Checklist

- [x] Working backend demo (local with ngrok)
- [x] GitHub repository with code
- [x] README.md with setup instructions
- [x] API usage examples with curl/Postman
- [x] Sample requests to test endpoints
- [ ] Screen recording showing endpoints working

---

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure API Key (Optional)
Edit `.env.example` and add your OpenAI API key, then:
```bash
cp .env.example .env
```

**Note:** System works without OpenAI using rule-based extraction.

### 3. Start Server
```bash
npm start
```

Server runs at: `http://localhost:3000`

### 4. Test with Sample Requests
```bash
./test-api.sh
```

Or use individual curl commands:

```bash
# Test 1: Simple text appointment
curl -X POST http://localhost:3000/api/appointment/process \
  -H "Content-Type: application/json" \
  -d '{"text": "Book dentist next Friday at 3pm"}'

# Test 2: Different department
curl -X POST http://localhost:3000/api/appointment/process \
  -H "Content-Type: application/json" \
  -d '{"text": "Schedule cardiology appointment tomorrow at 10am"}'

# Test 3: Ambiguous input (triggers guardrail)
curl -X POST http://localhost:3000/api/appointment/process \
  -H "Content-Type: application/json" \
  -d '{"text": "Book appointment sometime"}'
```

### 5. Expose with ngrok
```bash
# Install ngrok
brew install ngrok

# In another terminal
ngrok http 3000
```

Copy the ngrok URL (e.g., `https://abc123.ngrok.io`) for demo.

---

## 📊 Test Cases

### Success Cases ✅

**Test 1: Dentist Appointment**
```bash
curl -X POST http://localhost:3000/api/appointment/process \
  -H "Content-Type: application/json" \
  -d '{"text": "Book dentist next Friday at 3pm"}'
```

Expected: `status: "ok"` with complete appointment JSON

**Test 2: Cardiology with Different Time Format**
```bash
curl -X POST http://localhost:3000/api/appointment/process \
  -H "Content-Type: application/json" \
  -d '{"text": "Cardiology appointment tomorrow at 15:00"}'
```

Expected: `status: "ok"` with normalized 24-hour time

**Test 3: Orthopedics with Relative Date**
```bash
curl -X POST http://localhost:3000/api/appointment/process \
  -H "Content-Type: application/json" \
  -d '{"text": "Orthopedic consultation next Monday at 2:30 PM"}'
```

Expected: `status: "ok"` with ISO date format

### Guardrail Cases 🛡️

**Test 4: Missing Time**
```bash
curl -X POST http://localhost:3000/api/appointment/process \
  -H "Content-Type: application/json" \
  -d '{"text": "Book dentist next Friday"}'
```

Expected: `status: "needs_clarification"` with missing fields

**Test 5: Missing Department**
```bash
curl -X POST http://localhost:3000/api/appointment/process \
  -H "Content-Type: application/json" \
  -d '{"text": "Book appointment tomorrow at 3pm"}'
```

Expected: `status: "needs_clarification"`

**Test 6: Completely Ambiguous**
```bash
curl -X POST http://localhost:3000/api/appointment/process \
  -H "Content-Type: application/json" \
  -d '{"text": "Book appointment sometime"}'
```

Expected: `status: "needs_clarification"` with multiple missing fields

### Individual Step Testing 🔬

**Step 1: OCR Only**
```bash
curl -X POST http://localhost:3000/api/appointment/step1 \
  -H "Content-Type: application/json" \
  -d '{"text": "Book dentist next Friday at 3pm"}'
```

**Step 2: Entity Extraction Only**
```bash
curl -X POST http://localhost:3000/api/appointment/step2 \
  -H "Content-Type: application/json" \
  -d '{"text": "Book dentist next Friday at 3pm"}'
```

**Step 3: Normalization Only**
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

---

## 📸 Screen Recording Guide

Record a video showing:

1. **Server Startup** (5 sec)
   - Run `npm start`
   - Show server running message

2. **Text Processing - Success** (15 sec)
   - Run curl command for dentist appointment
   - Show complete pipeline output with `status: "ok"`

3. **Text Processing - Guardrail** (15 sec)
   - Run curl command with ambiguous input
   - Show `status: "needs_clarification"` response

4. **Individual Steps** (20 sec)
   - Test Step 1 (OCR)
   - Test Step 2 (Entities)
   - Test Step 3 (Normalization)

5. **Image Processing** (15 sec)
   - Upload sample image
   - Show OCR extraction and processing

6. **ngrok Demo** (10 sec)
   - Show ngrok URL
   - Test from external URL

**Total Duration:** ~80 seconds

---

## 🏗️ Architecture Overview

```
Input (Text/Image)
    ↓
┌─────────────────┐
│  Step 1: OCR    │ → raw_text, confidence
└────────┬────────┘
         ↓ [Guardrail Check]
┌─────────────────┐
│  Step 2:        │ → date_phrase, time_phrase,
│  Entities       │   department, confidence
└────────┬────────┘
         ↓ [Guardrail Check]
┌─────────────────┐
│  Step 3:        │ → ISO date, 24h time,
│  Normalization  │   timezone, confidence
└────────┬────────┘
         ↓ [Guardrail Check]
┌─────────────────┐
│  Step 4:        │ → Final Appointment JSON
│  Output         │   status: ok/needs_clarification
└─────────────────┘
```

---

## 📦 Deliverables

1. **GitHub Repository**
   - All source code
   - README.md with setup instructions
   - .env.example for configuration
   - test-api.sh for testing

2. **Working Demo**
   - Local server running
   - ngrok URL for external access
   - Sample curl requests

3. **Documentation**
   - API endpoints
   - Request/response examples
   - Architecture diagram
   - Guardrail explanations

4. **Screen Recording**
   - Server startup
   - Success cases
   - Guardrail cases
   - Individual step testing

---

## 🎯 Evaluation Criteria Coverage

✅ **Correctness of API responses and adherence to JSON schemas**
- All responses follow exact schema from problem statement
- Step 1: `{raw_text, confidence}`
- Step 2: `{entities: {date_phrase, time_phrase, department}, entities_confidence}`
- Step 3: `{normalized: {date, time, tz}, normalization_confidence}`
- Step 4: `{appointment: {department, date, time, tz}, status}`

✅ **Handling of both text and image inputs with OCR**
- Text input: Direct processing
- Image input: Tesseract.js OCR with confidence scoring
- Both routes available: `/process` and `/process-image`

✅ **Implementation of guardrails and error handling**
- OCR confidence validation
- Entity completeness checks
- Normalization validation
- Past date prevention
- Configurable thresholds

✅ **Code organization, clarity, and reusability**
- Modular service architecture
- Separation of concerns
- Clear naming conventions
- Comprehensive error handling
- Reusable components

✅ **Effective use of AI for chaining and validation**
- OpenAI GPT for entity extraction
- Fallback to rule-based extraction
- Confidence scoring at each step
- Pipeline orchestration with guardrails

---

## 🔗 GitHub Repository Setup

```bash
# Initialize git
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit: AI-Powered Appointment Scheduler"

# Add remote (replace with your repo URL)
git remote add origin https://github.com/yourusername/appointment-scheduler.git

# Push
git push -u origin main
```

---

## 📞 Support

For questions or issues:
- Check README.md
- Review API documentation
- Test with provided curl commands
- Verify .env configuration

---

**Ready for Submission!** 🎉
