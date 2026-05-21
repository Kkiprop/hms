# Hospital Management System

Production-oriented Hospital Management System with modular Django apps, DRF APIs, and a React + TypeScript frontend. The codebase is structured for real hospital workflows, including patient registration, appointments, EHR, staff scheduling, billing, pharmacy, laboratory, inventory, and reporting.

## 1. Django Project Structure

```text
backend/
  config/
    settings.py
    urls.py
    wsgi.py
    asgi.py
  apps/
    common/
    accounts/
    patients/
    appointments/
    ehr/
    staff/
    billing/
    pharmacy/
    laboratory/
    inventory/
    reports/
frontend/
  src/
    components/
    features/
    pages/
    lib/
    styles/
```

## 2. Backend Modules

### accounts
- Custom email-first user model
- Role field for Admin, Doctor, Nurse, Pharmacist, Lab Technician, Receptionist
- JWT login, refresh, logout, and me endpoints
- Role-aware DRF permission utilities

### patients
- Full demographic patient profile
- Auto-generated patient ID in `HOSP-YYYY-XXXX` format
- Next-of-kin and emergency contacts
- Duplicate candidate endpoint
- Visit records for longitudinal care episodes

### appointments
- Doctor availability templates
- Appointment booking with queue number generation
- Queue endpoint for front-desk and triage views

### ehr
- Medical history, allergy, diagnosis, clinical notes, prescriptions, documents
- Diagnosis code catalogue for ICD-like usage
- Note revision history
- EHR audit log entries on create, update, delete actions

### staff
- Departments, staff profiles, specialization, and shift scheduling

### billing
- Service catalogue
- Invoices, invoice items, payments, insurance claims
- Totals and payment-state recalculation

### pharmacy
- Drug stock registry
- Expiry and low-stock indicators
- Prescription dispense workflow tied to EHR prescriptions

### laboratory
- Test catalogue, orders, results, attachments, status workflow

### inventory
- Suppliers, equipment/consumables, stock movements, low-stock endpoint

### reports
- Dashboard metrics
- Revenue, patient distribution, disease trends
- CSV revenue export

## 3. DRF Serializers, Views, and Routes

Each app exposes:
- `models.py`
- `serializers.py`
- `views.py`
- `urls.py`

Main API route map:
- `/api/auth/`
- `/api/patients/`
- `/api/appointments/`
- `/api/ehr/`
- `/api/staff/`
- `/api/billing/`
- `/api/pharmacy/`
- `/api/laboratory/`
- `/api/inventory/`
- `/api/reports/`

Swagger/OpenAPI:
- `/api/schema/`
- `/api/docs/`

## 4. React Folder Structure

```text
frontend/src/
  components/
    AppShell.tsx
    DataTable.tsx
    PageHeader.tsx
    StatCard.tsx
    StatusBadge.tsx
  features/
    auth/
    patients/
    appointments/
    ehr/
    billing/
    pharmacy/
    lab/
    inventory/
    staff/
  pages/
    DashboardPage.tsx
    PatientsPage.tsx
    PatientDetailPage.tsx
    AppointmentsPage.tsx
    EhrPage.tsx
    StaffPage.tsx
    BillingPage.tsx
    PharmacyPage.tsx
    LaboratoryPage.tsx
    InventoryPage.tsx
    ReportsPage.tsx
    LoginPage.tsx
```

## 5. Key Components and Pages

- Sidebar shell with role-aware application framing
- Dashboard KPI cards and charts
- Patient registration form with validation
- Patient detail view with visit timeline
- Appointment calendar and queue table
- EHR timeline and clinical note editor
- Shift board for staff scheduling
- Billing, pharmacy, lab, inventory, and reporting pages

## 6. Sample API Calls

Login:

```bash
curl -X POST http://localhost:8000/api/auth/login/ \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@hospital.org","password":"Admin1234"}'
```

Create patient:

```bash
curl -X POST http://localhost:8000/api/patients/ \
  -H "Authorization: Bearer <access-token>" \
  -H "Content-Type: application/json" \
  -d '{
    "first_name":"Ada",
    "last_name":"Nnamdi",
    "date_of_birth":"1991-07-14",
    "gender":"female",
    "phone_number":"+2348001112233",
    "address":"12 Unity Road",
    "city":"Abuja",
    "next_of_kin_name":"Kunle Nnamdi",
    "next_of_kin_relationship":"Brother",
    "next_of_kin_phone":"+2348005556677"
  }'
```

Create appointment:

```bash
curl -X POST http://localhost:8000/api/appointments/ \
  -H "Authorization: Bearer <access-token>" \
  -H "Content-Type: application/json" \
  -d '{
    "patient": 1,
    "doctor": 2,
    "scheduled_date": "2026-03-23",
    "scheduled_time": "09:00:00",
    "reason": "Routine review"
  }'
```

Fetch dashboard report:

```bash
curl -X GET http://localhost:8000/api/reports/dashboard/ \
  -H "Authorization: Bearer <access-token>"
```

## 7. Setup and Run Instructions

### Option A: Docker Compose

```bash
docker compose up --build
```

This starts:
- PostgreSQL on `5432`
- Redis on `6379`
- Django API on `8000`
- React app on `5173`

### Option B: Manual Backend Setup

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
python manage.py makemigrations
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

For a zero-infrastructure local run, edit `.env` before running migrations:

```env
USE_SQLITE=True
USE_REDIS=False
CORS_ALLOWED_ORIGIN_REGEXES=^http://localhost:\d+$,^http://127\.0\.0\.1:\d+$
```

That mode uses `backend/db.sqlite3` and Django's local in-memory cache, so PostgreSQL and Redis are not required.

For manual local setup, `.env.example` uses `localhost` for PostgreSQL and Redis. You need those services running on your machine before `migrate` will work.

If you do not have local PostgreSQL and Redis installed, start them with Docker first and then run Django locally:

```bash
docker compose up db redis -d
cd backend
python manage.py migrate
python manage.py runserver
```

### Option C: Manual Frontend Setup

```bash
cd frontend
npm install
copy .env.example .env
npm run dev
```

## Recommended Next Production Steps

1. Add generated migrations to source control.
2. Seed reference data for services, diagnosis codes, departments, and test catalogues.
3. Harden object-level permissions for per-role record access.
4. Replace local media with S3 in deployment environments.
5. Add Celery or Channels for async notifications and queue updates.
6. Add automated tests for clinical and financial workflows.
