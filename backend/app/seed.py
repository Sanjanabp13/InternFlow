from datetime import date, timedelta
from .extensions import db
from .models import User, Referral, Candidate, MentorTask, WeeklyCheckin, Onboarding


SEED_USERS = [
    {"name": "Karan Chourasiya", "email": "karan.c@hexaware.com", "employee_id": "HEX10021", "role": "referrer", "department": "Engineering", "grade": "G3", "mobile": "+91 9000000001"},
    {"name": "Keerthana Velusamy", "email": "keerthana.v@hexaware.com", "employee_id": "HEX10022", "role": "referrer", "department": "Data Science", "grade": "G3", "mobile": "+91 9000000002"},
    {"name": "Aishwarya S", "email": "aishwarya.s@hexaware.com", "employee_id": "HEX10023", "role": "referrer", "department": "AI Practice", "grade": "G3", "mobile": "+91 9000000003"},

    {"name": "Sowmiya Ramamoorthy", "email": "sowmiya.r@hexaware.com", "employee_id": "HEX20001", "role": "hr", "department": "Hexavarsity - Mavericks", "grade": "G6", "mobile": "+91 9100000001"},
    {"name": "Antara Chatterjee", "email": "antara.c@hexaware.com", "employee_id": "HEX20002", "role": "hr", "department": "HR COE", "grade": "G5", "mobile": "+91 9100000002"},

    {"name": "Krishna Balagurunathan", "email": "krishna.b@hexaware.com", "employee_id": "HEX30001", "role": "mentor", "department": "AI / ML Engineering", "grade": "G7", "mobile": "+91 9200000001"},
    {"name": "ShyamalaLakshmi I", "email": "shyamala.i@hexaware.com", "employee_id": "HEX30002", "role": "mentor", "department": "Data Engineering", "grade": "G6", "mobile": "+91 9200000002"},
    {"name": "Babu Duraiswamy", "email": "babu.d@hexaware.com", "employee_id": "HEX30003", "role": "mentor", "department": "Cloud Solutions", "grade": "G5", "mobile": "+91 9200000003"},
    {"name": "Tony Mohanty", "email": "tony.m@hexaware.com", "employee_id": "HEX30004", "role": "mentor", "department": "Hexavarsity", "grade": "G4", "mobile": "+91 9200000004"},
    {"name": "Nishanth S", "email": "nishanth.s@hexaware.com", "employee_id": "HEX30005", "role": "mentor", "department": "Hexavarsity", "grade": "G3", "mobile": "+91 9200000005"},  # below G4, won't appear in mentor list
]


def seed_if_empty():
    if User.query.count() > 0:
        return
    for u in SEED_USERS:
        db.session.add(User(**u))
    db.session.commit()


DEMO_INTERNS = [
    {
        "name": "Rahul Sharma", "email": "rahul.sharma@university.edu", "mobile": "+91-99853-43210",
        "college": "VIT University", "degree": "B.E", "spec": "CSE", "year": "3rd Year",
        "cgpa": "8.5", "location": "Mumbai",
        "skills": "Python,React,AWS,SQL",
        "project": "AI Workflow Automation - Building Lambda + Step Functions pipeline for invoice ingestion.",
        "status": "ACTIVE", "duration": 4, "start_offset": -90, "end_offset": 30,
        "tasks": [
            ("Setup CI/CD pipeline", "COMPLETED", "Medium"),
            ("JWT Authentication Module", "IN_PROGRESS", "High"),
            ("UI Mockups for invoice viewer", "REVIEW", "Medium"),
            ("Project Kickoff", "COMPLETED", "High"),
            ("API Integration", "COMPLETED", "Medium"),
            ("Database Design", "COMPLETED", "Low"),
            ("Write Unit Tests", "TO_DO", "Medium"),
            ("Requirement Analysis", "COMPLETED", "High"),
            ("Environment Setup", "COMPLETED", "Medium"),
        ],
        "checkins": [
            (1, "Completed REST APIs and JWT module", "Excellent progress. Picks up new tech quickly.", 5, "Approved"),
            (2, "Worked on database schema design", "Need to improve unit testing coverage.", 4, "Approved"),
            (3, "Sat with mentor on environment", "Have a stable environment. Keep it up.", 4, "Approved"),
            (4, "PoC for orchestration done", "Initial orchestration complete.", 5, "Approved"),
        ],
    },
    {
        "name": "Priya Nair", "email": "priya.nair@university.edu", "mobile": "+91-99853-44211",
        "college": "Anna University", "degree": "B.Tech", "spec": "IT", "year": "Final Year",
        "cgpa": "8.0", "location": "Chennai",
        "skills": "Python,Pandas,Tableau,SQL",
        "project": "Data Analytics Dashboard - Sales pipeline visualization on Athena + QuickSight.",
        "status": "JOINING_PENDING", "duration": 5, "start_offset": 14, "end_offset": 150,
        "tasks": [
            ("Reading Athena docs", "COMPLETED", "Low"),
            ("Connect to staging DB", "TO_DO", "Medium"),
        ],
        "checkins": [],
    },
    {
        "name": "Jeet Verma", "email": "jeet.verma@university.edu", "mobile": "+91-99853-45212",
        "college": "BITS Pilani", "degree": "B.Tech", "spec": "AI", "year": "3rd Year",
        "cgpa": "8.7", "location": "Pune",
        "skills": "Python,PyTorch,Transformers",
        "project": "API Development - Async FastAPI service for embedding generation.",
        "status": "ACTIVE", "duration": 3, "start_offset": -50, "end_offset": 40,
        "tasks": [
            ("Build embedding service", "IN_PROGRESS", "High"),
            ("Add Redis cache layer", "TO_DO", "Medium"),
            ("Profile latency", "COMPLETED", "Medium"),
            ("Add OpenAPI spec", "COMPLETED", "Low"),
            ("Write integration tests", "REVIEW", "Medium"),
        ],
        "checkins": [
            (1, "Got prototype running", "Good. Watch out for cold-starts.", 4, "Approved"),
            (2, "Latency improved 40%", "Excellent.", 5, "Approved"),
        ],
    },
    {
        "name": "Sneha Iyer", "email": "sneha.iyer@university.edu", "mobile": "+91-99853-46213",
        "college": "SRM University", "degree": "MCA", "spec": "Computer Science", "year": "Final Year",
        "cgpa": "7.9", "location": "Chennai",
        "skills": "Java,Spring Boot,Kafka",
        "project": "HR Process Automation - Workflow engine integrated with Ask Gene.",
        "status": "NDA_PENDING", "duration": 4, "start_offset": -10, "end_offset": 110,
        "tasks": [
            ("Read NDA Hex 2755", "TO_DO", "High"),
        ],
        "checkins": [],
    },
    {
        "name": "Karan Patel", "email": "karan.patel@university.edu", "mobile": "+91-99853-47214",
        "college": "NIT Trichy", "degree": "B.Tech", "spec": "Computer Science", "year": "3rd Year",
        "cgpa": "8.2", "location": "Noida",
        "skills": "AWS,Terraform,Python",
        "project": "Cloud Migration Tool - VM-to-EKS migration helper scripts.",
        "status": "ACTIVE", "duration": 4, "start_offset": -25, "end_offset": 90,
        "tasks": [
            ("Spike on EKS upgrade path", "COMPLETED", "Medium"),
            ("Terraform module for IAM", "IN_PROGRESS", "High"),
            ("Document migration runbook", "TO_DO", "Medium"),
        ],
        "checkins": [
            (1, "Drafted runbook outline", "On track.", 4, "Approved"),
        ],
    },
    {
        "name": "Megha Kulkarni", "email": "megha.kulkarni@university.edu", "mobile": "+91-99853-48215",
        "college": "COEP", "degree": "B.E", "spec": "IT", "year": "Final Year",
        "cgpa": "8.4", "location": "Pune",
        "skills": "React,TypeScript,UX",
        "project": "Marketing Analytics - Campaign attribution dashboard.",
        "status": "COMPLETED", "duration": 3, "start_offset": -100, "end_offset": -10,
        "tasks": [
            ("Ship v1 dashboard", "COMPLETED", "High"),
            ("Stakeholder demo", "COMPLETED", "High"),
            ("Final report", "COMPLETED", "Medium"),
        ],
        "checkins": [
            (1, "Built v0", "Solid foundation.", 5, "Approved"),
            (2, "Stakeholder feedback incorporated", "Great responsiveness.", 5, "Approved"),
            (3, "Final demo done", "Outstanding internship.", 5, "Approved"),
        ],
    },
]


def seed_mentor_demo():
    """Seed demo interns + tasks + checkins for the first G4+ mentor (John Smith persona via Krishna B.)."""
    mentor = User.query.filter(User.role == "mentor", User.grade.in_(["G4", "G5", "G6", "G7", "G8", "G9", "G10"])).first()
    referrer = User.query.filter_by(role="referrer").first()
    if not mentor or not referrer:
        return
    if Referral.query.filter_by(mentor_id=mentor.id).count() >= len(DEMO_INTERNS):
        return  # already seeded

    today = date.today()
    for di in DEMO_INTERNS:
        existing = (
            db.session.query(Referral)
            .join(Candidate, Candidate.id == Referral.candidate_id)
            .filter(Referral.mentor_id == mentor.id, Candidate.email == di["email"])
            .first()
        )
        if existing:
            continue

        cand = Candidate(
            full_name=di["name"], email=di["email"], mobile=di["mobile"],
            college_name=di["college"], degree=di["degree"], specialization=di["spec"],
            year_of_pursuing=di["year"], percentage_or_cgpa=di["cgpa"],
            current_location=di["location"], skills=di["skills"],
        )
        db.session.add(cand)
        db.session.flush()

        start = today + timedelta(days=di["start_offset"])
        end = today + timedelta(days=di["end_offset"])
        ref = Referral(
            candidate_id=cand.id,
            referrer_id=referrer.id,
            mentor_id=mentor.id,
            ready_unpaid=True,
            ready_inperson=True,
            expected_joining_location=di["location"],
            duration_months=di["duration"],
            tentative_start_date=start,
            tentative_end_date=end,
            project_details=di["project"],
            status=di["status"],
            ai_eligibility_status="PASS",
        )
        db.session.add(ref)
        db.session.flush()

        for title, status, priority in di["tasks"]:
            db.session.add(MentorTask(
                referral_id=ref.id, title=title, status=status, priority=priority,
                due_date=today + timedelta(days=10),
                completed_at=(today - timedelta(days=2)) if status == "COMPLETED" else None,
            ))

        for week_no, intern_update, mentor_feedback, rating, status in di["checkins"]:
            ws = start + timedelta(days=(week_no - 1) * 7)
            we = ws + timedelta(days=6)
            db.session.add(WeeklyCheckin(
                referral_id=ref.id, week_no=week_no,
                date_range_start=ws, date_range_end=we,
                intern_update=intern_update, mentor_feedback=mentor_feedback,
                rating=rating, status=status,
            ))

        # If the referral is past JOINING_PENDING, ensure an Onboarding row exists
        # so downstream pages (joining form, acceptance gates) don't break.
        if di["status"] not in ("DRAFT", "SUBMITTED", "AI_PARSED", "HR_REVIEW", "JOINING_PENDING"):
            if not Onboarding.query.filter_by(referral_id=ref.id).first():
                db.session.add(Onboarding(
                    referral_id=ref.id,
                    first_name=di["name"].split(" ")[0],
                    last_name=" ".join(di["name"].split(" ")[1:]) or None,
                    pan_card_no="ABCDE1234F",
                    joining_form_locked=True,
                ))

    db.session.commit()
