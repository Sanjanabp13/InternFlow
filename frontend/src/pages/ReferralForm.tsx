import { useEffect, useState } from "react";
import {
  Box, Card, CardContent, Typography, Stack, Grid, TextField, MenuItem,
  Button, Alert, FormControlLabel, Switch, Divider, Chip, LinearProgress, Paper
} from "@mui/material";
import UploadFileIcon from "@mui/icons-material/UploadFile";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import { useNavigate, useParams } from "react-router-dom";
import { api } from "../api/client";
import { User } from "../types";

const LOCATIONS = ["Chennai", "Mumbai", "Pune", "Noida"];

export function ReferralForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [mentors, setMentors] = useState<User[]>([]);
  const [referrers, setReferrers] = useState<User[]>([]);
  const [referralId, setReferralId] = useState<number | null>(id ? Number(id) : null);
  const [parsing, setParsing] = useState(false);
  const [aiParsed, setAiParsed] = useState<any>(null);
  const [resumeKey, setResumeKey] = useState<string>("");
  const [errors, setErrors] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const [cand, setCand] = useState({
    full_name: "", email: "", mobile: "", college_name: "",
    degree: "", specialization: "", year_of_pursuing: "",
    percentage_or_cgpa: "", current_location: "", skills: "",
  });
  const [ref, setRef] = useState<any>({
    ready_unpaid: false, ready_inperson: false,
    expected_joining_location: "Chennai",
    resume_attached: false, college_permission_cert: false,
    relationship_with_candidate: "", relationship_note: "",
    duration_months: 3,
    tentative_start_date: "", tentative_end_date: "",
    project_details: "", additional_comments: "",
    referrer_signature: "", declaration_date: "",
    requires_hex_network: false,
    referrer_id: 0, mentor_id: 0,
  });

  useEffect(() => {
    api.get("/directory/mentors").then((r) => setMentors(r.data));
    api.get("/directory/referrers").then((r) => setReferrers(r.data));
    if (id) {
      api.get(`/referrals/${id}`).then((r) => {
        const d = r.data;
        setCand({
          full_name: d.candidate?.full_name || "",
          email: d.candidate?.email || "",
          mobile: d.candidate?.mobile || "",
          college_name: d.candidate?.college_name || "",
          degree: d.candidate?.degree || "",
          specialization: d.candidate?.specialization || "",
          year_of_pursuing: d.candidate?.year_of_pursuing || "",
          percentage_or_cgpa: d.candidate?.percentage_or_cgpa || "",
          current_location: d.candidate?.current_location || "",
          skills: d.candidate?.skills || "",
        });
        setRef({ ...d, referrer_id: d.referrer?.id, mentor_id: d.mentor?.id });
      });
    }
  }, [id]);

  async function uploadResume(file: File) {
    setParsing(true);
    const fd = new FormData();
    fd.append("resume", file);
    try {
      const r = await api.post("/referrals/parse-resume", fd);
      setResumeKey(r.data.resume_s3_key);
      setAiParsed(r.data.parsed);
      const p = r.data.parsed || {};
      setCand((c) => ({
        ...c,
        full_name: p.full_name || c.full_name,
        email: p.email || c.email,
        mobile: p.mobile || c.mobile,
        college_name: p.college_name || c.college_name,
        degree: p.degree || c.degree,
        specialization: p.specialization || c.specialization,
        year_of_pursuing: p.year_of_pursuing || c.year_of_pursuing,
        percentage_or_cgpa: p.percentage_or_cgpa || c.percentage_or_cgpa,
        current_location: p.current_location || c.current_location,
        skills: (p.skills || []).join(", ") || c.skills,
      }));
      setRef((r2: any) => ({ ...r2, resume_attached: true }));
    } catch (e: any) {
      setErrors([`Resume parse failed: ${e?.response?.data?.error || e.message}`]);
    } finally {
      setParsing(false);
    }
  }

  async function save() {
    const payload = { ...ref, id: referralId, candidate: { ...cand, resume_s3_key: resumeKey || undefined, parsed_payload_json: aiParsed ? JSON.stringify(aiParsed) : undefined } };
    const r = await api.post("/referrals", payload);
    setReferralId(r.data.id);
    return r.data.id;
  }

  async function submit() {
    setSubmitting(true);
    setErrors([]);
    try {
      const rid = await save();
      await api.post(`/referrals/${rid}/submit`);
      navigate(`/referrals/${rid}`);
    } catch (e: any) {
      const data = e?.response?.data;
      if (data?.errors) setErrors(data.errors);
      else setErrors([data?.error || e.message]);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Box>
      <Typography variant="h4" sx={{ fontWeight: 800, mb: 0.5 }}>Internship Referral Form</Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        Mandatory: candidate consent for unpaid + in-person internship · mentor G4+ · duration 1-6 months · PAN required at joining
      </Typography>

      {errors.length > 0 && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {errors.map((e, i) => <div key={i}>• {e}</div>)}
        </Alert>
      )}

      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Stack direction="row" alignItems="center" gap={1.5} mb={2}>
            <AutoAwesomeIcon color="primary" />
            <Typography variant="h6">AI Resume Parser</Typography>
            <Chip label="Bedrock · Claude" size="small" color="primary" variant="outlined" />
          </Stack>
          <Stack direction="row" gap={1.5} alignItems="center">
            <Button component="label" variant="contained" startIcon={<UploadFileIcon />} disabled={parsing}>
              Upload Resume (PDF)
              <input hidden type="file" accept=".pdf,.txt" onChange={(e) => e.target.files && uploadResume(e.target.files[0])} />
            </Button>
            {parsing && <LinearProgress sx={{ width: 200 }} />}
            {resumeKey && <Chip label="Resume on S3" color="success" size="small" />}
            {aiParsed?.full_name && <Chip label={`Parsed: ${aiParsed.full_name}`} size="small" />}
          </Stack>
          {aiParsed?.summary && (
            <Paper variant="outlined" sx={{ p: 1.5, mt: 2, bgcolor: "rgba(63,45,212,0.04)" }}>
              <Typography variant="caption" color="text.secondary">AI Summary</Typography>
              <Typography variant="body2">{aiParsed.summary}</Typography>
            </Paper>
          )}
        </CardContent>
      </Card>

      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Typography variant="h6" sx={{ mb: 2 }}>Candidate Details</Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}><TextField fullWidth required label="Candidate Full Name" value={cand.full_name} onChange={(e) => setCand({ ...cand, full_name: e.target.value })} /></Grid>
            <Grid item xs={12} sm={6}><TextField fullWidth required type="email" label="Candidate Email" value={cand.email} onChange={(e) => setCand({ ...cand, email: e.target.value })} /></Grid>
            <Grid item xs={12} sm={6}><TextField fullWidth required label="Candidate Mobile" value={cand.mobile} onChange={(e) => setCand({ ...cand, mobile: e.target.value })} /></Grid>
            <Grid item xs={12} sm={6}><TextField fullWidth label="Current Location" value={cand.current_location} onChange={(e) => setCand({ ...cand, current_location: e.target.value })} /></Grid>
            <Grid item xs={12} sm={6}><TextField fullWidth label="College Name" value={cand.college_name} onChange={(e) => setCand({ ...cand, college_name: e.target.value })} /></Grid>
            <Grid item xs={12} sm={3}><TextField fullWidth label="Degree" value={cand.degree} onChange={(e) => setCand({ ...cand, degree: e.target.value })} placeholder="B.E / B.Tech / MCA / MBA" /></Grid>
            <Grid item xs={12} sm={3}><TextField fullWidth label="Specialization" value={cand.specialization} onChange={(e) => setCand({ ...cand, specialization: e.target.value })} /></Grid>
            <Grid item xs={12} sm={4}><TextField fullWidth label="Year of Pursuing" value={cand.year_of_pursuing} onChange={(e) => setCand({ ...cand, year_of_pursuing: e.target.value })} placeholder="3rd Year / Final Year" /></Grid>
            <Grid item xs={12} sm={4}><TextField fullWidth label="Percentage / CGPA" value={cand.percentage_or_cgpa} onChange={(e) => setCand({ ...cand, percentage_or_cgpa: e.target.value })} placeholder=">= 75% or >= 7.5" /></Grid>
            <Grid item xs={12} sm={4}><TextField fullWidth label="Skills (comma separated)" value={cand.skills} onChange={(e) => setCand({ ...cand, skills: e.target.value })} /></Grid>
          </Grid>
        </CardContent>
      </Card>

      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Typography variant="h6" sx={{ mb: 2 }}>Eligibility & Consent</Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <FormControlLabel control={<Switch checked={ref.ready_unpaid} onChange={(e) => setRef({ ...ref, ready_unpaid: e.target.checked })} />} label="Candidate ready for UNPAID internship" />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControlLabel control={<Switch checked={ref.ready_inperson} onChange={(e) => setRef({ ...ref, ready_inperson: e.target.checked })} />} label="Candidate ready for IN-PERSON internship (5 days/week)" />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControlLabel control={<Switch checked={ref.resume_attached} onChange={(e) => setRef({ ...ref, resume_attached: e.target.checked })} />} label="Resume attached" />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControlLabel control={<Switch checked={ref.college_permission_cert} onChange={(e) => setRef({ ...ref, college_permission_cert: e.target.checked })} />} label="College permission certificate available" />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControlLabel control={<Switch checked={ref.requires_hex_network} onChange={(e) => setRef({ ...ref, requires_hex_network: e.target.checked })} />} label="Requires Hexaware network access (laptop will be issued)" />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField select fullWidth label="Expected Joining Location" value={ref.expected_joining_location || "Chennai"} onChange={(e) => setRef({ ...ref, expected_joining_location: e.target.value })}>
                {LOCATIONS.map((l) => <MenuItem key={l} value={l}>{l}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={4}><TextField fullWidth label="Relationship with Candidate" value={ref.relationship_with_candidate || ""} onChange={(e) => setRef({ ...ref, relationship_with_candidate: e.target.value })} placeholder="Son/Daughter/friend/college/former colleague" /></Grid>
            <Grid item xs={12} sm={8}><TextField fullWidth label="Brief note (1-2 lines)" value={ref.relationship_note || ""} onChange={(e) => setRef({ ...ref, relationship_note: e.target.value })} /></Grid>
          </Grid>
        </CardContent>
      </Card>

      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Typography variant="h6" sx={{ mb: 2 }}>Referrer, Mentor & Internship Plan</Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <TextField select fullWidth required label="Referrer" value={ref.referrer_id || 0} onChange={(e) => setRef({ ...ref, referrer_id: +e.target.value })}>
                <MenuItem value={0} disabled>Select referrer</MenuItem>
                {referrers.map((u) => <MenuItem key={u.id} value={u.id}>{u.name} · {u.employee_id} · {u.department}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField select fullWidth required label="Mentor (must be G4+)" value={ref.mentor_id || 0} onChange={(e) => setRef({ ...ref, mentor_id: +e.target.value })}
                helperText="Only G4-level employees and above are listed">
                <MenuItem value={0} disabled>Select mentor</MenuItem>
                {mentors.map((u) => <MenuItem key={u.id} value={u.id}>{u.name} · {u.employee_id} · {u.grade} · {u.department}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField fullWidth required type="number" label="Duration (months)" value={ref.duration_months || 3}
                inputProps={{ min: 1, max: 6 }}
                helperText="Min 1, Max 6 months (Mavericks Policy)"
                onChange={(e) => setRef({ ...ref, duration_months: +e.target.value })} />
            </Grid>
            <Grid item xs={12} sm={4}><TextField fullWidth required type="date" label="Tentative Start Date" InputLabelProps={{ shrink: true }} value={ref.tentative_start_date || ""} onChange={(e) => setRef({ ...ref, tentative_start_date: e.target.value })} /></Grid>
            <Grid item xs={12} sm={4}><TextField fullWidth required type="date" label="Tentative End Date" InputLabelProps={{ shrink: true }} value={ref.tentative_end_date || ""} onChange={(e) => setRef({ ...ref, tentative_end_date: e.target.value })} /></Grid>
            <Grid item xs={12}><TextField fullWidth multiline minRows={3} label="Internship Project Details" value={ref.project_details || ""} onChange={(e) => setRef({ ...ref, project_details: e.target.value })} /></Grid>
            <Grid item xs={12}><TextField fullWidth multiline minRows={2} label="Additional Comments (if any)" value={ref.additional_comments || ""} onChange={(e) => setRef({ ...ref, additional_comments: e.target.value })} /></Grid>
          </Grid>
          <Divider sx={{ my: 3 }} />
          <Typography variant="subtitle2" sx={{ mb: 1.5, fontWeight: 700 }}>Declaration</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            I confirm that the information provided above is accurate to the best of my knowledge and that the candidate has consented to share their details for recruitment purposes.
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={8}><TextField fullWidth label="Referrer Signature / Typed Name" value={ref.referrer_signature || ""} onChange={(e) => setRef({ ...ref, referrer_signature: e.target.value })} /></Grid>
            <Grid item xs={12} sm={4}><TextField fullWidth type="date" label="Date" InputLabelProps={{ shrink: true }} value={ref.declaration_date || ""} onChange={(e) => setRef({ ...ref, declaration_date: e.target.value })} /></Grid>
          </Grid>
        </CardContent>
      </Card>

      <Stack direction="row" gap={1.5} justifyContent="flex-end">
        <Button variant="outlined" onClick={save}>Save Draft</Button>
        <Button variant="contained" disabled={submitting} onClick={submit}>Submit for HR Review</Button>
      </Stack>
    </Box>
  );
}
