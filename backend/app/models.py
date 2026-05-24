from datetime import datetime
from .extensions import db


class User(db.Model):
    __tablename__ = "users"
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    employee_id = db.Column(db.String(50), unique=True)
    role = db.Column(db.String(20), nullable=False)  # referrer | hr | mentor
    department = db.Column(db.String(120))
    grade = db.Column(db.String(10))  # G1..G10 (mentor must be G4+)
    mobile = db.Column(db.String(20))

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "email": self.email,
            "employee_id": self.employee_id,
            "role": self.role,
            "department": self.department,
            "grade": self.grade,
            "mobile": self.mobile,
        }


class Candidate(db.Model):
    __tablename__ = "candidates"
    id = db.Column(db.Integer, primary_key=True)
    full_name = db.Column(db.String(160), nullable=False)
    email = db.Column(db.String(160), nullable=False)
    mobile = db.Column(db.String(30))
    college_name = db.Column(db.String(200))
    degree = db.Column(db.String(80))
    specialization = db.Column(db.String(120))
    year_of_pursuing = db.Column(db.String(40))
    percentage_or_cgpa = db.Column(db.String(20))
    current_location = db.Column(db.String(120))
    skills = db.Column(db.Text)  # comma-separated
    resume_s3_key = db.Column(db.String(300))
    parsed_payload_json = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "full_name": self.full_name,
            "email": self.email,
            "mobile": self.mobile,
            "college_name": self.college_name,
            "degree": self.degree,
            "specialization": self.specialization,
            "year_of_pursuing": self.year_of_pursuing,
            "percentage_or_cgpa": self.percentage_or_cgpa,
            "current_location": self.current_location,
            "skills": self.skills,
            "resume_s3_key": self.resume_s3_key,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }


class Referral(db.Model):
    __tablename__ = "referrals"
    id = db.Column(db.Integer, primary_key=True)
    candidate_id = db.Column(db.Integer, db.ForeignKey("candidates.id"), nullable=False)
    referrer_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    mentor_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)

    ready_unpaid = db.Column(db.Boolean, default=False)
    ready_inperson = db.Column(db.Boolean, default=False)
    expected_joining_location = db.Column(db.String(80))  # Chennai/Mumbai/Pune/Noida
    resume_attached = db.Column(db.Boolean, default=False)
    college_permission_cert = db.Column(db.Boolean, default=False)

    relationship_with_candidate = db.Column(db.String(80))
    relationship_note = db.Column(db.String(500))

    duration_months = db.Column(db.Integer)
    tentative_start_date = db.Column(db.Date)
    tentative_end_date = db.Column(db.Date)
    extension_date = db.Column(db.Date, nullable=True)
    project_details = db.Column(db.Text)
    additional_comments = db.Column(db.Text)

    referrer_signature = db.Column(db.String(160))
    declaration_date = db.Column(db.Date)

    requires_hex_network = db.Column(db.Boolean, default=False)

    status = db.Column(db.String(40), default="DRAFT")
    # DRAFT, SUBMITTED, AI_PARSED, HR_REVIEW, REJECTED, JOINING_PENDING,
    # NWID_PENDING, NWID_CREATED, ASK_GENE_RAISED, EMAIL_PROVISIONED,
    # NDA_PENDING, NDA_SIGNED, ACK_PENDING, READY, ACTIVE,
    # EXTENSION_REQUESTED, DISCONTINUED, COMPLETED, CERT_REQUESTED, CERT_ISSUED

    ai_eligibility_status = db.Column(db.String(30))  # PASS / WARN / FAIL
    ai_eligibility_reasons = db.Column(db.Text)
    ai_duplicate_score = db.Column(db.Float)

    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    candidate = db.relationship("Candidate", backref="referrals")
    referrer = db.relationship("User", foreign_keys=[referrer_id])
    mentor = db.relationship("User", foreign_keys=[mentor_id])

    def to_dict(self):
        return {
            "id": self.id,
            "candidate": self.candidate.to_dict() if self.candidate else None,
            "referrer": self.referrer.to_dict() if self.referrer else None,
            "mentor": self.mentor.to_dict() if self.mentor else None,
            "ready_unpaid": self.ready_unpaid,
            "ready_inperson": self.ready_inperson,
            "expected_joining_location": self.expected_joining_location,
            "resume_attached": self.resume_attached,
            "college_permission_cert": self.college_permission_cert,
            "relationship_with_candidate": self.relationship_with_candidate,
            "relationship_note": self.relationship_note,
            "duration_months": self.duration_months,
            "tentative_start_date": self.tentative_start_date.isoformat() if self.tentative_start_date else None,
            "tentative_end_date": self.tentative_end_date.isoformat() if self.tentative_end_date else None,
            "extension_date": self.extension_date.isoformat() if self.extension_date else None,
            "project_details": self.project_details,
            "additional_comments": self.additional_comments,
            "referrer_signature": self.referrer_signature,
            "declaration_date": self.declaration_date.isoformat() if self.declaration_date else None,
            "requires_hex_network": self.requires_hex_network,
            "status": self.status,
            "ai_eligibility_status": self.ai_eligibility_status,
            "ai_eligibility_reasons": self.ai_eligibility_reasons,
            "ai_duplicate_score": self.ai_duplicate_score,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }


class Onboarding(db.Model):
    __tablename__ = "onboardings"
    id = db.Column(db.Integer, primary_key=True)
    referral_id = db.Column(db.Integer, db.ForeignKey("referrals.id"), nullable=False, unique=True)

    first_name = db.Column(db.String(80))
    last_name = db.Column(db.String(80))
    blood_group = db.Column(db.String(10))
    date_of_birth = db.Column(db.Date)
    marital_status = db.Column(db.String(20))
    marriage_date = db.Column(db.Date, nullable=True)
    place_of_birth = db.Column(db.String(120))
    father_name = db.Column(db.String(120))
    gender = db.Column(db.String(20))
    physical_disablement = db.Column(db.String(120))

    permanent_address = db.Column(db.Text)
    correspondence_address = db.Column(db.Text)

    emergency_contact_name = db.Column(db.String(120))
    emergency_contact_relation = db.Column(db.String(80))
    emergency_contact_address = db.Column(db.Text)
    emergency_contact_phone = db.Column(db.String(40))

    qualifications_json = db.Column(db.Text)  # [{qual, board, college, year, spec, percent, fpc}]
    employment_history_json = db.Column(db.Text)

    pan_card_no = db.Column(db.String(20))  # MANDATORY per policy
    passport_no = db.Column(db.String(30))
    passport_city = db.Column(db.String(80))
    passport_state = db.Column(db.String(80))
    passport_issue_date = db.Column(db.Date, nullable=True)
    passport_exp_date = db.Column(db.Date, nullable=True)

    other_information = db.Column(db.Text)
    candidate_signature = db.Column(db.String(160))
    candidate_signed_date = db.Column(db.Date)

    joining_form_locked = db.Column(db.Boolean, default=False)

    non_worker_id = db.Column(db.String(60))
    hexaware_email = db.Column(db.String(160))
    ask_gene_ticket_id = db.Column(db.String(60))
    email_created = db.Column(db.Boolean, default=False)
    laptop_issued = db.Column(db.Boolean, default=False)
    email_deactivation_date = db.Column(db.Date, nullable=True)
    deactivation_status = db.Column(db.Boolean, default=False)

    # Acceptance gates
    nda_accepted_at = db.Column(db.DateTime, nullable=True)
    nda_signature_name = db.Column(db.String(160))
    nda_signature_ip = db.Column(db.String(60))
    nda_pdf_s3_key = db.Column(db.String(300))

    coc_accepted_at = db.Column(db.DateTime, nullable=True)
    aup_accepted_at = db.Column(db.DateTime, nullable=True)
    privacy_accepted_at = db.Column(db.DateTime, nullable=True)

    documentation_complete_at = db.Column(db.DateTime, nullable=True)

    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def to_dict(self):
        import json
        return {
            "id": self.id,
            "referral_id": self.referral_id,
            "first_name": self.first_name,
            "last_name": self.last_name,
            "blood_group": self.blood_group,
            "date_of_birth": self.date_of_birth.isoformat() if self.date_of_birth else None,
            "marital_status": self.marital_status,
            "marriage_date": self.marriage_date.isoformat() if self.marriage_date else None,
            "place_of_birth": self.place_of_birth,
            "father_name": self.father_name,
            "gender": self.gender,
            "physical_disablement": self.physical_disablement,
            "permanent_address": self.permanent_address,
            "correspondence_address": self.correspondence_address,
            "emergency_contact_name": self.emergency_contact_name,
            "emergency_contact_relation": self.emergency_contact_relation,
            "emergency_contact_address": self.emergency_contact_address,
            "emergency_contact_phone": self.emergency_contact_phone,
            "qualifications": json.loads(self.qualifications_json) if self.qualifications_json else [],
            "employment_history": json.loads(self.employment_history_json) if self.employment_history_json else [],
            "pan_card_no": self.pan_card_no,
            "passport_no": self.passport_no,
            "passport_city": self.passport_city,
            "passport_state": self.passport_state,
            "passport_issue_date": self.passport_issue_date.isoformat() if self.passport_issue_date else None,
            "passport_exp_date": self.passport_exp_date.isoformat() if self.passport_exp_date else None,
            "other_information": self.other_information,
            "candidate_signature": self.candidate_signature,
            "candidate_signed_date": self.candidate_signed_date.isoformat() if self.candidate_signed_date else None,
            "joining_form_locked": self.joining_form_locked,
            "non_worker_id": self.non_worker_id,
            "hexaware_email": self.hexaware_email,
            "ask_gene_ticket_id": self.ask_gene_ticket_id,
            "email_created": self.email_created,
            "laptop_issued": self.laptop_issued,
            "email_deactivation_date": self.email_deactivation_date.isoformat() if self.email_deactivation_date else None,
            "deactivation_status": self.deactivation_status,
            "nda_accepted_at": self.nda_accepted_at.isoformat() if self.nda_accepted_at else None,
            "nda_signature_name": self.nda_signature_name,
            "coc_accepted_at": self.coc_accepted_at.isoformat() if self.coc_accepted_at else None,
            "aup_accepted_at": self.aup_accepted_at.isoformat() if self.aup_accepted_at else None,
            "privacy_accepted_at": self.privacy_accepted_at.isoformat() if self.privacy_accepted_at else None,
            "documentation_complete_at": self.documentation_complete_at.isoformat() if self.documentation_complete_at else None,
        }


class Certificate(db.Model):
    __tablename__ = "certificates"
    id = db.Column(db.Integer, primary_key=True)
    referral_id = db.Column(db.Integer, db.ForeignKey("referrals.id"), nullable=False)
    requested_by_user_id = db.Column(db.Integer, db.ForeignKey("users.id"))

    full_name = db.Column(db.String(160))
    year_of_pursuing = db.Column(db.String(40))
    degree = db.Column(db.String(80))
    specialization = db.Column(db.String(120))
    college = db.Column(db.String(200))
    college_location = db.Column(db.String(120))
    certificate_type = db.Column(db.String(40))  # Project / In-Plant Training
    project_name = db.Column(db.String(200))
    project_duration = db.Column(db.String(40))
    project_start_date = db.Column(db.Date)
    project_end_date = db.Column(db.Date)
    registration_no = db.Column(db.String(80))
    phone_no = db.Column(db.String(30))
    project_guide_mentor = db.Column(db.String(160))
    mentor_designation = db.Column(db.String(120))

    pdf_s3_key = db.Column(db.String(300))
    shared = db.Column(db.Boolean, default=False)
    issued_at = db.Column(db.DateTime, nullable=True)
    requested_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "referral_id": self.referral_id,
            "full_name": self.full_name,
            "year_of_pursuing": self.year_of_pursuing,
            "degree": self.degree,
            "specialization": self.specialization,
            "college": self.college,
            "college_location": self.college_location,
            "certificate_type": self.certificate_type,
            "project_name": self.project_name,
            "project_duration": self.project_duration,
            "project_start_date": self.project_start_date.isoformat() if self.project_start_date else None,
            "project_end_date": self.project_end_date.isoformat() if self.project_end_date else None,
            "registration_no": self.registration_no,
            "phone_no": self.phone_no,
            "project_guide_mentor": self.project_guide_mentor,
            "mentor_designation": self.mentor_designation,
            "pdf_s3_key": self.pdf_s3_key,
            "shared": self.shared,
            "issued_at": self.issued_at.isoformat() if self.issued_at else None,
            "requested_at": self.requested_at.isoformat() if self.requested_at else None,
        }


class EmailLog(db.Model):
    __tablename__ = "email_logs"
    id = db.Column(db.Integer, primary_key=True)
    template_id = db.Column(db.Integer, nullable=False)
    template_name = db.Column(db.String(200))
    recipients = db.Column(db.Text)  # JSON list
    cc = db.Column(db.Text)
    subject = db.Column(db.String(300))
    body = db.Column(db.Text)
    referral_id = db.Column(db.Integer, db.ForeignKey("referrals.id"))
    triggered_event = db.Column(db.String(120))
    sent_at = db.Column(db.DateTime, default=datetime.utcnow)
    status = db.Column(db.String(40), default="SENT")

    def to_dict(self):
        import json
        return {
            "id": self.id,
            "template_id": self.template_id,
            "template_name": self.template_name,
            "recipients": json.loads(self.recipients) if self.recipients else [],
            "cc": json.loads(self.cc) if self.cc else [],
            "subject": self.subject,
            "body": self.body,
            "referral_id": self.referral_id,
            "triggered_event": self.triggered_event,
            "sent_at": self.sent_at.isoformat() if self.sent_at else None,
            "status": self.status,
        }


class AuditLog(db.Model):
    __tablename__ = "audit_logs"
    id = db.Column(db.Integer, primary_key=True)
    actor_id = db.Column(db.Integer, db.ForeignKey("users.id"))
    actor_role = db.Column(db.String(20))
    action = db.Column(db.String(120))
    entity_type = db.Column(db.String(60))
    entity_id = db.Column(db.Integer)
    details = db.Column(db.Text)
    timestamp = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "actor_id": self.actor_id,
            "actor_role": self.actor_role,
            "action": self.action,
            "entity_type": self.entity_type,
            "entity_id": self.entity_id,
            "details": self.details,
            "timestamp": self.timestamp.isoformat() if self.timestamp else None,
        }


class WeeklyCheckin(db.Model):
    __tablename__ = "weekly_checkins"
    id = db.Column(db.Integer, primary_key=True)
    referral_id = db.Column(db.Integer, db.ForeignKey("referrals.id"), nullable=False)
    week_no = db.Column(db.Integer, nullable=False)
    date_range_start = db.Column(db.Date)
    date_range_end = db.Column(db.Date)
    intern_update = db.Column(db.Text)
    mentor_feedback = db.Column(db.Text)
    rating = db.Column(db.Integer)  # 1..5
    status = db.Column(db.String(20), default="Pending")  # Pending | Approved | Needs Review
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "referral_id": self.referral_id,
            "week_no": self.week_no,
            "date_range_start": self.date_range_start.isoformat() if self.date_range_start else None,
            "date_range_end": self.date_range_end.isoformat() if self.date_range_end else None,
            "intern_update": self.intern_update,
            "mentor_feedback": self.mentor_feedback,
            "rating": self.rating,
            "status": self.status,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }


class MentorTask(db.Model):
    __tablename__ = "mentor_tasks"
    id = db.Column(db.Integer, primary_key=True)
    referral_id = db.Column(db.Integer, db.ForeignKey("referrals.id"), nullable=False)
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text)
    status = db.Column(db.String(20), default="TO_DO")  # TO_DO | IN_PROGRESS | REVIEW | COMPLETED
    priority = db.Column(db.String(10), default="Medium")  # Low | Medium | High
    due_date = db.Column(db.Date)
    completed_at = db.Column(db.DateTime, nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "referral_id": self.referral_id,
            "title": self.title,
            "description": self.description,
            "status": self.status,
            "priority": self.priority,
            "due_date": self.due_date.isoformat() if self.due_date else None,
            "completed_at": self.completed_at.isoformat() if self.completed_at else None,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }


class WorkflowEvent(db.Model):
    __tablename__ = "workflow_events"
    id = db.Column(db.Integer, primary_key=True)
    referral_id = db.Column(db.Integer, db.ForeignKey("referrals.id"), nullable=False)
    state_from = db.Column(db.String(40))
    state_to = db.Column(db.String(40))
    actor_id = db.Column(db.Integer, db.ForeignKey("users.id"))
    actor_role = db.Column(db.String(20))
    sla_due_at = db.Column(db.DateTime, nullable=True)
    sla_breached = db.Column(db.Boolean, default=False)
    note = db.Column(db.String(500))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "referral_id": self.referral_id,
            "state_from": self.state_from,
            "state_to": self.state_to,
            "actor_id": self.actor_id,
            "actor_role": self.actor_role,
            "sla_due_at": self.sla_due_at.isoformat() if self.sla_due_at else None,
            "sla_breached": self.sla_breached,
            "note": self.note,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }
