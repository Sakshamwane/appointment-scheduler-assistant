#!/bin/bash

# Test script for Appointment Scheduler API

BASE_URL="http://localhost:3000"

echo "==================================="
echo "Testing Appointment Scheduler API"
echo "==================================="

# Test 1: Health Check
echo -e "\n1. Health Check"
curl -s "${BASE_URL}/api/appointment/health" | jq

# Test 2: Process Text - Success Case
echo -e "\n2. Process Text Appointment (Success)"
curl -s -X POST "${BASE_URL}/api/appointment/process" \
  -H "Content-Type: application/json" \
  -d '{"text": "Book dentist next Friday at 3pm"}' | jq

# Test 3: Process Text - Ambiguous Case
echo -e "\n3. Process Text Appointment (Ambiguous)"
curl -s -X POST "${BASE_URL}/api/appointment/process" \
  -H "Content-Type: application/json" \
  -d '{"text": "Book appointment sometime"}' | jq

# Test 4: Step 1 - OCR Only
echo -e "\n4. Step 1: OCR/Text Extraction"
curl -s -X POST "${BASE_URL}/api/appointment/step1" \
  -H "Content-Type: application/json" \
  -d '{"text": "Book dentist next Friday at 3pm"}' | jq

# Test 5: Step 2 - Entity Extraction Only
echo -e "\n5. Step 2: Entity Extraction"
curl -s -X POST "${BASE_URL}/api/appointment/step2" \
  -H "Content-Type: application/json" \
  -d '{"text": "Book dentist next Friday at 3pm"}' | jq

# Test 6: Step 3 - Normalization Only
echo -e "\n6. Step 3: Normalization"
curl -s -X POST "${BASE_URL}/api/appointment/step3" \
  -H "Content-Type: application/json" \
  -d '{"entities": {"date_phrase": "next Friday", "time_phrase": "3pm", "department": "dentist"}}' | jq

echo -e "\n==================================="
echo "All tests completed!"
echo "==================================="
