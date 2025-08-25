Smart QR Code-Based Student Attendance System

Stack: HTML/CSS/JS frontend, Node.js/Express backend, MongoDB, JWT, QR codes.

Setup
- Requirements: Node 18+, MongoDB running
- Server:
  - cd server
  - cp .env.example .env
  - npm install
  - npm run dev
- Frontend is served statically by the server at http://localhost:4000

Features
- Teacher: manage classes, add students, start session to generate QR, CSV/PDF export
- Student: login, scan QR with camera, view attendance history

API (base /api)
- Auth: POST /auth/register, POST /auth/login
- Teacher: POST /teacher/classes, GET /teacher/classes, POST /teacher/classes/:classId/students, POST /teacher/classes/:classId/sessions, POST /teacher/sessions/:sessionId/end
- Student: POST /student/scan, GET /student/history
- Reports: GET /reports/class/:classId/csv, GET /reports/class/:classId/pdf

