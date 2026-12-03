<div align="center">

# 🚀 NovaGuard
### *Autonomous Spaceflight Clinical Decision Support System (CDSS)*

**An edge-native, AI-assisted astronaut health monitoring and medical support platform built for the NASA Space Apps Challenge—designed for long-duration Artemis Lunar Base and Mars transit missions.**

![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)
![Ollama](https://img.shields.io/badge/Ollama_Edge_AI-000000?style=for-the-badge&logo=ollama&logoColor=white)

</div>

---

## 🌌 Project Overview

**NovaGuard** is an autonomous, offline-first **Clinical Decision Support System (CDSS)** built for the **NASA Space Apps Challenge** to protect astronaut health during long-duration deep-space missions (such as Artemis Lunar Base operations and Mars transit), where communication delays and blackouts prevent real-time consultation with Earth-based flight surgeons.

Designed around **NASA-STD-3001** human-system standards, NovaGuard acts as an onboard medical co-pilot that brings together continuous physiological monitoring, environmental hazard tracking, and rapid emergency response in a single Mission Control interface:

- **Monitor & Detect:** Tracks core microgravity vitals (heart rate, SpO2, core temperature, sleep, hydration) alongside **solar radiation exposure risk**, flagging anomalies against deterministic NASA thresholds.
- **Assess & Guide:** When an astronaut logs symptoms, the system generates structured **symptom-driven checklists** and queries an **offline local Edge AI (Llama 3.2 / Gemma 2 via Ollama)** to synthesize telemetry into calm, prioritized medical briefings—automatically falling back to deterministic rule cards if the AI engine is unavailable.
- **Respond & Treat:** In urgent scenarios, crew members can immediately pull up **microgravity emergency clinical playbooks** and use the built-in **Dosage Engine & Med-Kit Locator** to calculate appropriate dosing and find the exact onboard compartment where each medication is stored.

Under the hood, it runs on a **React + Tailwind CSS** Mission Control frontend backed by a **Python/FastAPI** rules and AI service layer and a **Supabase PostgreSQL** database protected with JWT authentication and Row Level Security (RLS).

---

## ✨ Key Capabilities

| Module | Functionality |
| :--- | :--- |
| **🩺 Deterministic Aerospace Clinical Engine** | Enforces **NASA-STD-3001 (Vol 1 & 2)** microgravity thresholds: Resting Heart Rate (`50–100 bpm`), SpO2 (`≥ 95%`), Core Body Temp (`36.1–37.2 °C`), Sleep Duration, Hydration, and Space Adaptation Syndrome (SAS) protocols. |
| **📋 Symptom-Driven Checklists** | Tracks astronaut health status and dynamically generates structured, step-by-step clinical checklists tailored to reported symptoms. |
| **☢️ Solar Radiation Risk Monitoring** | Tracks solar radiation exposure risk levels to support timely crew shielding and operational countermeasures. |
| **🚨 Emergency Clinical Playbooks** | Provides rapid-access microgravity emergency protocols for high-stress medical scenarios. |
| **💊 Dosage Engine & Med-Kit Locator** | Calculates medication dosing guidance and maps exact onboard storage locations so crew members immediately know which tablet is kept where. |
| **🤖 Local Edge AI Medical Briefings** | Runs an offline LLM (**Meta Llama 3.2 / Google Gemma 2** via Ollama at `localhost:11434`) to synthesize telemetry into calm, prioritized briefings. Features **Graceful Spaceflight Degradation**—automatically falling back to deterministic rule cards if the AI engine is offline. |
| **🔐 Defense-in-Depth Security** | Cryptographic **JWT** authentication (`sub` claim extraction), **PostgreSQL Row Level Security (RLS)** across all 7 Supabase tables, and strict **Pydantic v2** telemetry validation. |

---

## 🔍 System Architecture

```text
Mission Control UI (React + Tailwind CSS)
                   │
                   ▼  (JWT Authenticated REST API)
         FastAPI Backend (Python)
                   │
      ┌────────────┼────────────┐
      ▼            ▼            ▼
Deterministic   Local Edge    Supabase PostgreSQL
Rules Engine    AI (Ollama)   (7 Tables + RLS)
(NASA-STD-3001, (Llama 3.2 /  (Vitals, Logs,
 Playbooks,      Gemma 2)      Med-Kit Inventory)
 Dosage Engine)      │
      │              ▼
      └─────▶ Graceful Fallback ◀── (If Edge AI is offline)
                     │
                     ▼
      Actionable Crew Briefing & Checklists
```

---

## 📁 Repository Structure

```text
├── backend/
│   ├── alembic/              # Database migration history
│   ├── app/
│   │   ├── api/v1/           # Modular REST API endpoints
│   │   ├── core/             # Security, JWT, settings & configuration
│   │   ├── db/               # SQLAlchemy models & database session
│   │   ├── schemas/          # Pydantic v2 validation schemas
│   │   └── services/         # Business logic (rules engine, dosage & local AI)
│   ├── requirements.txt      # Python dependencies
│   └── alembic.ini           # Alembic configuration
├── frontend/                 # Mission Control UI (React + Tailwind CSS)
└── README.md
```

---

## 🚀 Quickstart Guide

### 1. Clone the Repository
```bash
git clone [https://github.com/atharavamoltambe/AstronautHealthMonitoring-.git](https://github.com/atharavamoltambe/AstronautHealthMonitoring-.git)
cd AstronautHealthMonitoring-
```

### 2. Backend Setup
```bash
cd backend
python -m venv venv
.\venv\Scripts\activate   # Windows (macOS/Linux: source venv/bin/activate)
pip install -r requirements.txt
```

### 3. Configure Environment Variables
Copy `.env.example` to `.env` and add your Supabase PostgreSQL URL and JWT Secret:
```bash
cp .env.example .env
```

### 4. Run Database Migrations & Start FastAPI Server
```bash
alembic upgrade head
python -m uvicorn app.main:app --reload
```
Interactive Swagger API docs will be available at: **`http://127.0.0.1:8000/docs`**

### 5. Start the Local Edge AI Server (Ollama)
Ensure [Ollama](https://ollama.com/) is installed and pull your preferred onboard model:
```bash
ollama run llama3.2:latest
# or
ollama run gemma2:2b
```

### 6. Frontend Setup
```bash
cd ../frontend
npm install
npm run dev
```

---

## 📜 Standards & References

- **NASA-STD-3001 Vol 1:** Space Flight Human-System Standard — Crew Health
- **NASA-STD-3001 Vol 2:** Space Flight Human-System Standard — Human Factors, Habitability, and Environmental Health
- **NASA Human Research Program (HRP):** Evidence Books for Spaceflight Human Risks

---
