#!/bin/bash

# Test script for complaints API
HOST="http://localhost:5000"

echo "=== Testing Complaints API ==="
echo

echo "1. Testing echo endpoint (dev only):"
curl -i -X POST $HOST/api/dev/echo \
  -H "Content-Type: application/json" \
  -d '{"test": "data", "title": "Test Title", "description": "Test Description"}'
echo
echo

echo "2. Testing valid complaint submission:"
curl -i -X POST $HOST/api/complaints \
  -H "Content-Type: application/json" \
  -H "x-user-id: patient-1" \
  -d '{"title": "Demam tinggi", "description": "Saya mengalami demam tinggi sejak 3 hari yang lalu, disertai batuk kering dan sesak napas. Mohon bantuan dokter."}'
echo
echo

echo "3. Testing invalid complaint (title too short):"
curl -i -X POST $HOST/api/complaints \
  -H "Content-Type: application/json" \
  -H "x-user-id: patient-1" \
  -d '{"title": "Ab", "description": "Description yang cukup panjang untuk memenuhi syarat minimal"}'
echo
echo

echo "4. Testing invalid complaint (description too short):"
curl -i -X POST $HOST/api/complaints \
  -H "Content-Type: application/json" \
  -H "x-user-id: patient-1" \
  -d '{"title": "Title yang valid", "description": "Pendek"}'
echo
echo

echo "5. Testing complaints list:"
curl -i -X GET $HOST/api/complaints \
  -H "x-user-id: patient-1"
echo
echo

echo "=== Test completed ==="