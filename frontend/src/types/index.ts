export interface Candidate {
  id?: number;
  full_name: string;
  email: string;
  mobile?: string;
  college_name?: string;
  degree?: string;
  specialization?: string;
  year_of_pursuing?: string;
  percentage_or_cgpa?: string;
  current_location?: string;
  skills?: string;
  resume_s3_key?: string;
  parsed_payload_json?: string;
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  employee_id?: string;
  department?: string;
  grade?: string;
  mobile?: string;
}

export interface Referral {
  id?: number;
  candidate?: Candidate;
  referrer?: User;
  mentor?: User;
  ready_unpaid?: boolean;
  ready_inperson?: boolean;
  expected_joining_location?: string;
  resume_attached?: boolean;
  college_permission_cert?: boolean;
  relationship_with_candidate?: string;
  relationship_note?: string;
  duration_months?: number;
  tentative_start_date?: string;
  tentative_end_date?: string;
  extension_date?: string;
  project_details?: string;
  additional_comments?: string;
  referrer_signature?: string;
  declaration_date?: string;
  requires_hex_network?: boolean;
  status?: string;
  ai_eligibility_status?: string;
  ai_eligibility_reasons?: string;
  ai_duplicate_score?: number;
  created_at?: string;
  updated_at?: string;
}

export interface WorkflowEvent {
  id: number;
  referral_id: number;
  state_from: string;
  state_to: string;
  actor_role: string;
  sla_due_at?: string;
  sla_breached?: boolean;
  note?: string;
  created_at: string;
}

export interface EmailLog {
  id: number;
  template_id: number;
  template_name: string;
  recipients: string[];
  cc: string[];
  subject: string;
  body: string;
  triggered_event: string;
  sent_at: string;
}
