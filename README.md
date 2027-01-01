# LumiLand – The Learning Universe

**Live Frontend (GitHub Pages):** https://sakshipatil208.github.io/gamified-learning-app/

A full-stack, AI-powered, gamified educational platform for **Nursery to 10th Standard** supporting **Maharashtra State Board**, **CBSE**, and extensible curricula.

## Architecture

- **Backend**: Java 21 / Spring Boot 3.4 / Spring Security (JWT + Refresh Tokens + RBAC) / Spring Data JPA / OpenAPI Swagger (`/swagger-ui.html`)
- **Frontend**: React 18 / Vite / TypeScript / Tailwind CSS / Framer Motion / Recharts / Multilingual (`en`, `mr`, `hi`)
- **Database**: Normalized MySQL 8+ schema (`database/V1__init_schema.sql`) with `dev` H2 MySQL-mode profile for zero-setup local runs.

## Curriculum Integrity Policy

Official syllabus entries that have not yet been imported and verified are clearly labeled **`PENDING_VERIFICATION`**. No fake full syllabus is fabricated. Administrators can track missing chapters, lessons, and quizzes via `/api/curriculum/coverage` and bulk-import verified CSVs in the **Admin Console**.

## Non-Production Demo Accounts

Password for all demo accounts: `EduQuest@123`

| Role | Email | Notes |
| --- | --- | --- |
| Student (Class 5, Playful Mode) | `student@eduquest.demo` | Code: `EQ-DEMO05`, Maharashtra Board |
| Student (Class 8, Explorer Mode) | `explorer@eduquest.demo` | Code: `EQ-DEMO08`, CBSE |
| Parent | `parent@eduquest.demo` | Linked to Aarav (`EQ-DEMO05`) |
| Teacher | `teacher@eduquest.demo` | Has `Class 5 Galaxy Batch A` |
| Admin | `admin@eduquest.demo` | Full platform & CSV import console |

## Quick Start (Local Development)

### 1. Backend
```bash
cd eduquest/backend
mvn spring-boot:run
```
API runs at `http://localhost:8080` • Swagger UI at `http://localhost:8080/swagger-ui.html`.

### 2. Frontend
```bash
cd eduquest/frontend
npm install
npm run dev
```
App runs at `http://localhost:5173`.

## Production Deployment (Docker Compose)

1. Copy `.env.example` to `.env` and replace secrets.
2. Run:
```bash
cd eduquest
docker compose up --build -d
```
