# Intern Flow — Hexaware Mavericks Internship Automation

AI-assisted, workflow-driven prototype that digitises the end-to-end Hexaware Mavericks Internship Program — from referral intake to certificate issuance — replacing email/chat coordination with a secure, auditable, role-scoped portal.

Built for the ForgeNova Agentic AI hackathon on the stack:

- Backend: **Python · Flask · SQLAlchemy · SQLite**
- Frontend: **React 18 · TypeScript · Vite · Material-UI (MUI v6)**
- AI: **AWS Bedrock — Amazon Nova Lite** (via Converse API)
- Storage: **AWS S3** (regional endpoint `s3.us-east-1.amazonaws.com`)
- Observability: **AWS CloudWatch Logs**

## What's inside

### 3 mock-SSO roles (per the host's transcript)
- **Referrer** — Submit candidate referrals, track status, request certificate.
- **HR** — Master tracker, NWID creation, Ask Gene ticket simulation, email provisioning, deactivation.
- **Mentor** — Confirm start/end, request extension, request certificate.

### End-to-end workflow with 21 states
```
DRAFT → SUBMITTED → AI_PARSED → HR_REVIEW → JOINING_PENDING →
NWID_PENDING → NWID_CREATED → ASK_GENE_RAISED → EMAIL_PROVISIONED →
NDA_PENDING → NDA_SIGNED → ACK_PENDING → READY → ACTIVE →
EXTENSION_REQUESTED | DISCONTINUED | COMPLETED → CERT_REQUESTED → CERT_ISSUED
```

### AI-enabled features (Bedrock)
- Resume parsing & form prefill (Claude)
- Mavericks Policy eligibility checker (engineering 3rd-year+ ≥75%/7.5 CGPA, non-engineering MBA/MSW/PGDM, mentor G4+, in-person, unpaid, 1–6 months)
- Duplicate detection (email-based)
- Email drafter (uses any of 16 system templates as reference)
- FAQ Chatbot scoped to the program policies

### Policy-enforced validations
- Mentor must be **G4 or above** (G3 mentors are filtered out of selection)
- Internship duration **1–6 months** (date constraints + server validation)
- **In-person** and **unpaid consent** mandatory at submission
- **PAN card** mandatory before HR can lock the joining form
- Extension cannot exceed total 6-month cap

### 4 mandatory acceptance gates
1. **NDA** — Hex 2755 (Confidentiality + Inventions Assignment + 2-yr Non-Compete) — full text, click-accept, IP + timestamp captured, PDF archived to S3
2. **Code of Conduct** — Hex 5733-A Annexure 1 Statement of Compliance
3. **Acceptable Usage Policy** — Hex 2764 §21 Declaration
4. **Privacy Notice** — Hex 5552-A acknowledgement

### 16 email templates wired to workflow events
All templates from the program's Email Templates document are pre-loaded and triggered automatically on the right state transitions. View them in the **Email Logs** screen (HR view).

### PDF generation on Hexaware letterhead
- NDA PDF (signed, IP/timestamp stamped)
- Internship Completion Certificate (on Hexaware-branded letterhead, archived to S3)

### Dashboards & audit
- KPIs (active, completed, SLA breaches, pending NWID, pending email provisioning)
- Pipeline breakdown by status
- HR Master Tracker (mirrors the original Excel: S.No, Name, Personal Email, College, Phone, Start, End, Extension, Mentor, NWID, Email Created, Hexaware Email, Deactivation Date/Status, Laptop Issued, Cert Shared, Referral Name)
- Full workflow timeline + audit log per referral
- SLA timers (NWID ≤ 1 business day · Email provisioning ≤ 14 days · NDA ≥ 1 day pre-start · Deactivation ≤ 24 hrs post end)

---

## Project structure

```
ForgeNova-designathon/
├── backend/                Flask API
│   ├── app/
│   │   ├── models.py             SQLAlchemy models
│   │   ├── routes/               Blueprints: auth, referrals, onboarding, workflow, certificates, ai, dashboard, directory
│   │   ├── services/             Bedrock, S3, CloudWatch, workflow engine, PDF gen, email service
│   │   ├── templates/emails.py   All 16 email templates
│   │   └── seed.py               Demo users (referrers, HR, mentors with varying grades)
│   ├── requirements.txt
│   ├── .env.example
│   └── run.py
└── frontend/               React + TypeScript + Vite + MUI
    ├── src/
    │   ├── pages/                Login, Dashboard, ReferralForm, ReferralDetail, JoiningForm, AcceptanceGates, HRConsole, MentorConsole, AIAssistant, EmailLogs, CertificateRequest
    │   ├── components/           Layout, StatusChip, WorkflowTimeline
    │   ├── store/auth.ts         Zustand store
    │   ├── api/client.ts         Axios + JWT
    │   └── theme.ts              Hexaware brand palette
    └── vite.config.ts
```

## Run locally

### 1. Configure AWS credentials
```bash
cd backend
cp .env.example .env
# Edit .env: set AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, S3_BUCKET, S3_ENDPOINT_URL, BEDROCK_MODEL_ID
```
> Default model: `amazon.nova-lite-v1:0` via the Bedrock Converse API. To switch back to Anthropic Claude (requires use-case approval), set `BEDROCK_MODEL_ID` to `us.anthropic.claude-haiku-4-5-20251001-v1:0` and adapt `bedrock_service.py` to use `invoke_model` (older code path).

> The app gracefully degrades if AWS is unreachable — S3 uploads fall back to local `_localstore/`, Bedrock calls return a friendly error, and CloudWatch falls back to Flask logger.

### 2. Backend
```powershell
cd backend
python -m venv venv
.\venv\Scripts\python.exe -m pip install -r requirements.txt
.\venv\Scripts\python.exe run.py
# → http://localhost:5001
```

### 3. Frontend
```powershell
cd frontend
npm install
npm run dev
# → http://localhost:5173
```
Vite proxies `/api/*` to the backend on port 5001.

### 4. Demo flow
1. **Login** as a Referrer (e.g. Karan Chourasiya).
2. Click **+ New Referral**. Upload a PDF resume → Bedrock parses and prefills the form. Pick a G4+ mentor. Submit.
3. Switch to **HR** (Sowmiya Ramamoorthy). Open the referral → Review AI eligibility → Approve.
4. Open Joining Form → fill PAN card + minimum personal details → Save & Lock.
5. Create Non-Worker ID → Raise Ask Gene ticket → Mark Email Provisioned.
6. Click **Open Acceptance Gates** → sign NDA + acknowledge CoC, AUP, Privacy.
7. Click **Start Internship** → state becomes ACTIVE.
8. Mark Complete → Request Certificate → Issue PDF → view the Hexaware-letterhead certificate.
9. Visit **Email Logs** to see all 16 templates fired in real time.
10. Visit **AI Assistant** to ask the chatbot or generate email drafts via Bedrock.

## Compliance with the source BRD & policies
- Mavericks Internship Policy v1.0 (eligibility, duration, mentor G4+, in-person rule, PAN mandatory)
- Hex 2755 (Confidentiality Agreement)
- Hex 5733-A (Global Code of Conduct - Contractors)
- Hex 2764 (Acceptable Usage Policy)
- Hex 5552-A (Privacy Notice)
- Email Templates document (all 16 templates verbatim)
- Internship Sample Tracker (Excel mirrored as HR Console master view)

## License
Internal hackathon prototype — Hexaware confidential.
