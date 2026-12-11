# FocusFlow Backend (FastAPI + MySQL)

Production-ready REST API powering authentication, 8-stage onboarding persistence, centralized student profiles, and rule-based dashboard personalization for FocusFlow.

## Setup

1. Create a Python virtual environment and install dependencies:
   ```bash
   cd backend
   python -m venv .venv
   .venv\Scripts\activate
   pip install -r requirements.txt
   ```

2. Configure environment variables:
   ```bash
   copy .env.example .env
   ```
   Update `DATABASE_URL` and `SECRET_KEY` in `.env` for your local MySQL 8+ instance:
   ```sql
   CREATE DATABASE IF NOT EXISTS focus_flow_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   CREATE USER IF NOT EXISTS 'focusflow_user'@'localhost' IDENTIFIED BY 'change_me_strong_password';
   GRANT ALL PRIVILEGES ON focus_flow_db.* TO 'focusflow_user'@'localhost';
   FLUSH PRIVILEGES;
   ```

3. Run database migrations:
   ```bash
   alembic upgrade head
   ```

4. Start the API server:
   ```bash
   uvicorn app.main:app --reload --port 8000
   ```

5. Run tests (uses an isolated SQLite in-memory database):
   ```bash
   pytest
   ```
