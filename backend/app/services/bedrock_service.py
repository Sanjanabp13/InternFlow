import json
import re
from flask import current_app
from .aws_clients import get_bedrock_runtime


SYSTEM_PARSER = """You are an expert resume parser. Extract structured candidate information from the provided resume text. Return STRICT JSON only, no commentary, no markdown fences.

Required JSON shape:
{
  "full_name": "string",
  "email": "string",
  "mobile": "string",
  "college_name": "string",
  "degree": "string",
  "specialization": "string",
  "year_of_pursuing": "string (e.g. 3rd Year, Final Year, Graduated)",
  "percentage_or_cgpa": "string",
  "current_location": "string",
  "skills": ["skill1", "skill2"],
  "summary": "1-2 line professional summary",
  "graduated": true
}
If a field cannot be inferred, return an empty string or empty list. Output ONLY the JSON object."""


SYSTEM_ELIGIBILITY = """You are an internship eligibility checker for Hexaware's Mavericks Internship Program. Apply the policy and return STRICT JSON only.

Engineering track rules:
- Degree in {B.E, B.Tech, MCA}
- Specialization in {CSE, IT, AI, Data Science, Computer Science / IT-allied}
- Academic year >= 3rd year (NOT 1st/2nd year, NOT graduated)
- Min 75% aggregate OR 7.5 CGPA, maintained from 10th onwards

Non-engineering track rules:
- Degree in {MBA, MSW, PGDM, equivalent}
- Background in {HR, Finance, Marketing, Operations}

Hard rules:
- In-person commitment required
- Unpaid internship consent required
- Duration 1-6 months
- Mentor must be G4 or above grade
- PAN card required for joining (note only)
- Graduated candidates cannot be processed
- 1st/2nd year students not recommended

Return JSON:
{
  "status": "PASS",
  "track": "engineering",
  "reasons": ["reason 1"],
  "recommendations": ["rec 1"]
}
Use status PASS | WARN | FAIL and track engineering | non_engineering | unknown. Output ONLY the JSON object."""


SYSTEM_EMAIL_DRAFTER = """You are a professional HR communications assistant at Hexaware. Draft a clear, courteous, branded email body (no subject line) for the given event. Use placeholders like <Candidate Name>, <Mentor Name>, <Start Date> where appropriate. Keep it under 180 words. Output ONLY the email body."""


SYSTEM_CHATBOT = """You are the Intern Flow assistant for Hexaware's Mavericks Internship Program. Answer ONLY questions about: referrals, eligibility, onboarding steps, NDA, Non-Worker ID, certificates, mentor responsibilities, code of conduct, acceptable usage, privacy notice. Be concise (under 120 words). If asked outside these topics, politely decline and redirect to the program guidelines."""


def _invoke(system_prompt: str, user_prompt: str, max_tokens: int = 1500, temperature: float = 0.2) -> str:
    model_id = current_app.config["BEDROCK_MODEL_ID"]
    client = get_bedrock_runtime()
    resp = client.converse(
        modelId=model_id,
        system=[{"text": system_prompt}],
        messages=[{"role": "user", "content": [{"text": user_prompt}]}],
        inferenceConfig={"maxTokens": max_tokens, "temperature": temperature},
    )
    return resp["output"]["message"]["content"][0]["text"]


def _extract_json(text: str):
    if not text:
        return {}
    # Strip code fences if any
    text = re.sub(r"```(?:json)?\s*", "", text)
    text = text.replace("```", "")
    m = re.search(r"\{.*\}", text, re.S)
    if not m:
        return {}
    try:
        return json.loads(m.group(0))
    except Exception:
        return {}


def parse_resume(resume_text: str) -> dict:
    try:
        out = _invoke(SYSTEM_PARSER, f"Resume text:\n\n{resume_text[:8000]}", max_tokens=1200)
        parsed = _extract_json(out)
        if not parsed:
            return {"error": "Could not parse AI output", "raw": out[:400]}
        return parsed
    except Exception as e:
        current_app.logger.exception("Bedrock parse_resume failed")
        return {"error": str(e)}


def check_eligibility(candidate_payload: dict, mentor_grade: str, duration: int) -> dict:
    user_msg = json.dumps({
        "candidate": candidate_payload,
        "mentor_grade": mentor_grade,
        "duration_months": duration,
    })
    try:
        out = _invoke(SYSTEM_ELIGIBILITY, user_msg, max_tokens=800)
        parsed = _extract_json(out)
        if not parsed:
            return {"status": "WARN", "track": "unknown", "reasons": ["AI returned unparseable output"], "recommendations": []}
        return parsed
    except Exception as e:
        current_app.logger.exception("Bedrock eligibility failed")
        return {"status": "WARN", "reasons": [f"AI unavailable: {e}"], "track": "unknown", "recommendations": []}


def draft_email(event: str, context: dict) -> str:
    prompt = f"Event: {event}\nContext: {json.dumps(context)}\n\nDraft the email body now."
    try:
        return _invoke(SYSTEM_EMAIL_DRAFTER, prompt, max_tokens=600, temperature=0.4)
    except Exception as e:
        return f"(AI unavailable: {e})"


def chatbot_reply(question: str) -> str:
    try:
        return _invoke(SYSTEM_CHATBOT, question, max_tokens=400, temperature=0.3)
    except Exception as e:
        return f"I'm unable to reach the assistant right now ({e}). Please try again."
