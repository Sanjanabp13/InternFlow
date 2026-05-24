import { useEffect, useState } from "react";
import {
  Box, Card, CardContent, Typography, Stack, Grid, TextField, MenuItem,
  Button, IconButton, Alert, Paper
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import { useParams, useNavigate } from "react-router-dom";
import { api } from "../api/client";
import { useAuth } from "../store/auth";

const FPC = ["F", "P", "C"];

export function JoiningForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [form, setForm] = useState<any>({
    qualifications: [{ qualification: "BSc", board: "", college: "", year: "", spec: "", percent: "", fpc: "F" }],
    employment_history: [],
  });
  const [error, setError] = useState("");

  useEffect(() => {
    api.get(`/onboarding/${id}`).then((r) => {
      if (r.data) {
        setForm({
          ...r.data,
          qualifications: r.data.qualifications?.length ? r.data.qualifications : [{ qualification: "BSc", board: "", college: "", year: "", spec: "", percent: "", fpc: "F" }],
          employment_history: r.data.employment_history || [],
        });
      }
    });
  }, [id]);

  function set(field: string, val: any) { setForm({ ...form, [field]: val }); }

  function setQual(idx: number, field: string, val: any) {
    const q = [...form.qualifications];
    q[idx] = { ...q[idx], [field]: val };
    set("qualifications", q);
  }
  function addQual() { set("qualifications", [...form.qualifications, { qualification: "", board: "", college: "", year: "", spec: "", percent: "", fpc: "F" }]); }
  function delQual(i: number) { set("qualifications", form.qualifications.filter((_: any, k: number) => k !== i)); }

  function setEmp(idx: number, field: string, val: any) {
    const e = [...form.employment_history];
    e[idx] = { ...e[idx], [field]: val };
    set("employment_history", e);
  }
  function addEmp() { set("employment_history", [...form.employment_history, { organization: "", designation: "", from: "", to: "", responsibilities: "", ctc: "" }]); }
  function delEmp(i: number) { set("employment_history", form.employment_history.filter((_: any, k: number) => k !== i)); }

  async function save() {
    setError("");
    try {
      await api.post(`/onboarding/${id}`, form);
      alert("Saved");
    } catch (e: any) { setError(e?.response?.data?.error || e.message); }
  }
  async function lock() {
    setError("");
    try {
      await api.post(`/onboarding/${id}`, form);
      await api.post(`/onboarding/${id}/lock`);
      navigate(`/referrals/${id}`);
    } catch (e: any) { setError(e?.response?.data?.error || e.message); }
  }

  return (
    <Box>
      <Typography variant="h4" sx={{ fontWeight: 800, mb: 0.5 }}>Joining Form (PIF)</Typography>
      <Typography color="text.secondary" sx={{ mb: 2 }}>
        Complete personal details, qualifications, employment history & government IDs. PAN is mandatory before HR locks the form.
      </Typography>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {form.joining_form_locked && <Alert severity="info" sx={{ mb: 2 }}>This form has been locked by HR. Contact HR for changes.</Alert>}

      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Typography variant="h6" sx={{ mb: 2 }}>Personal Details</Typography>
          <Grid container spacing={2}>
            <Grid item xs={6} sm={3}><TextField fullWidth label="First Name" value={form.first_name || ""} onChange={(e) => set("first_name", e.target.value)} /></Grid>
            <Grid item xs={6} sm={3}><TextField fullWidth label="Last Name" value={form.last_name || ""} onChange={(e) => set("last_name", e.target.value)} /></Grid>
            <Grid item xs={6} sm={2}><TextField fullWidth label="Blood Group" value={form.blood_group || ""} onChange={(e) => set("blood_group", e.target.value)} /></Grid>
            <Grid item xs={6} sm={2}><TextField fullWidth type="date" InputLabelProps={{ shrink: true }} label="Date of Birth" value={form.date_of_birth || ""} onChange={(e) => set("date_of_birth", e.target.value)} /></Grid>
            <Grid item xs={6} sm={2}><TextField select fullWidth label="Gender" value={form.gender || ""} onChange={(e) => set("gender", e.target.value)}>
              {["Male", "Female", "Other"].map(x => <MenuItem key={x} value={x}>{x}</MenuItem>)}
            </TextField></Grid>
            <Grid item xs={6} sm={3}><TextField select fullWidth label="Marital Status" value={form.marital_status || ""} onChange={(e) => set("marital_status", e.target.value)}>
              {["Single", "Married"].map(x => <MenuItem key={x} value={x}>{x}</MenuItem>)}
            </TextField></Grid>
            <Grid item xs={6} sm={3}><TextField fullWidth type="date" InputLabelProps={{ shrink: true }} label="Marriage Date" value={form.marriage_date || ""} onChange={(e) => set("marriage_date", e.target.value)} /></Grid>
            <Grid item xs={6} sm={3}><TextField fullWidth label="Place of Birth (incl. State)" value={form.place_of_birth || ""} onChange={(e) => set("place_of_birth", e.target.value)} /></Grid>
            <Grid item xs={6} sm={3}><TextField fullWidth label="Father's Name" value={form.father_name || ""} onChange={(e) => set("father_name", e.target.value)} /></Grid>
            <Grid item xs={12}><TextField fullWidth label="Physical Disablement (if any)" value={form.physical_disablement || ""} onChange={(e) => set("physical_disablement", e.target.value)} /></Grid>
          </Grid>
        </CardContent>
      </Card>

      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Typography variant="h6" sx={{ mb: 2 }}>Addresses</Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}><TextField fullWidth multiline minRows={3} label="Permanent Address (with State, Pin, Phone, Email)" value={form.permanent_address || ""} onChange={(e) => set("permanent_address", e.target.value)} /></Grid>
            <Grid item xs={12} sm={6}><TextField fullWidth multiline minRows={3} label="Correspondence/Local Address" value={form.correspondence_address || ""} onChange={(e) => set("correspondence_address", e.target.value)} /></Grid>
          </Grid>
        </CardContent>
      </Card>

      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Typography variant="h6" sx={{ mb: 2 }}>Emergency Contact</Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={4}><TextField fullWidth label="Contact Name" value={form.emergency_contact_name || ""} onChange={(e) => set("emergency_contact_name", e.target.value)} /></Grid>
            <Grid item xs={12} sm={4}><TextField fullWidth label="Relationship" value={form.emergency_contact_relation || ""} onChange={(e) => set("emergency_contact_relation", e.target.value)} /></Grid>
            <Grid item xs={12} sm={4}><TextField fullWidth label="Cell Phone" value={form.emergency_contact_phone || ""} onChange={(e) => set("emergency_contact_phone", e.target.value)} /></Grid>
            <Grid item xs={12}><TextField fullWidth label="Address" value={form.emergency_contact_address || ""} onChange={(e) => set("emergency_contact_address", e.target.value)} /></Grid>
          </Grid>
        </CardContent>
      </Card>

      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
            <Typography variant="h6">Qualification Details (Matriculation Onwards, Reverse Chronological)</Typography>
            <Button startIcon={<AddIcon />} onClick={addQual}>Add Row</Button>
          </Stack>
          {form.qualifications.map((q: any, i: number) => (
            <Paper key={i} variant="outlined" sx={{ p: 1.5, mb: 1 }}>
              <Grid container spacing={1.5} alignItems="center">
                <Grid item xs={6} sm={2}><TextField fullWidth size="small" label="Qualification" value={q.qualification || ""} onChange={(e) => setQual(i, "qualification", e.target.value)} /></Grid>
                <Grid item xs={6} sm={2}><TextField fullWidth size="small" label="University/Board" value={q.board || ""} onChange={(e) => setQual(i, "board", e.target.value)} /></Grid>
                <Grid item xs={12} sm={2}><TextField fullWidth size="small" label="College/Institute" value={q.college || ""} onChange={(e) => setQual(i, "college", e.target.value)} /></Grid>
                <Grid item xs={6} sm={1}><TextField fullWidth size="small" label="Year" value={q.year || ""} onChange={(e) => setQual(i, "year", e.target.value)} /></Grid>
                <Grid item xs={6} sm={2}><TextField fullWidth size="small" label="Specialization" value={q.spec || ""} onChange={(e) => setQual(i, "spec", e.target.value)} /></Grid>
                <Grid item xs={6} sm={1}><TextField fullWidth size="small" label="%" value={q.percent || ""} onChange={(e) => setQual(i, "percent", e.target.value)} /></Grid>
                <Grid item xs={6} sm={1}><TextField select fullWidth size="small" label="F/P/C" value={q.fpc || "F"} onChange={(e) => setQual(i, "fpc", e.target.value)}>{FPC.map(x => <MenuItem key={x} value={x}>{x}</MenuItem>)}</TextField></Grid>
                <Grid item xs={12} sm={1}><IconButton onClick={() => delQual(i)}><DeleteIcon /></IconButton></Grid>
              </Grid>
            </Paper>
          ))}
        </CardContent>
      </Card>

      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
            <Typography variant="h6">Previous Employment History (Reverse Chronological)</Typography>
            <Button startIcon={<AddIcon />} onClick={addEmp}>Add Row</Button>
          </Stack>
          {form.employment_history.length === 0 && <Typography variant="body2" color="text.secondary">No prior employment.</Typography>}
          {form.employment_history.map((emp: any, i: number) => (
            <Paper key={i} variant="outlined" sx={{ p: 1.5, mb: 1 }}>
              <Grid container spacing={1.5}>
                <Grid item xs={12} sm={3}><TextField fullWidth size="small" label="Organization & City" value={emp.organization || ""} onChange={(e) => setEmp(i, "organization", e.target.value)} /></Grid>
                <Grid item xs={6} sm={2}><TextField fullWidth size="small" label="Designation" value={emp.designation || ""} onChange={(e) => setEmp(i, "designation", e.target.value)} /></Grid>
                <Grid item xs={6} sm={2}><TextField fullWidth size="small" type="date" InputLabelProps={{ shrink: true }} label="From" value={emp.from || ""} onChange={(e) => setEmp(i, "from", e.target.value)} /></Grid>
                <Grid item xs={6} sm={2}><TextField fullWidth size="small" type="date" InputLabelProps={{ shrink: true }} label="To" value={emp.to || ""} onChange={(e) => setEmp(i, "to", e.target.value)} /></Grid>
                <Grid item xs={6} sm={2}><TextField fullWidth size="small" label="Responsibilities" value={emp.responsibilities || ""} onChange={(e) => setEmp(i, "responsibilities", e.target.value)} /></Grid>
                <Grid item xs={6} sm={1}><IconButton onClick={() => delEmp(i)}><DeleteIcon /></IconButton></Grid>
              </Grid>
            </Paper>
          ))}
        </CardContent>
      </Card>

      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Typography variant="h6" sx={{ mb: 2 }}>Government IDs</Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={4}><TextField fullWidth required label="PAN Card No (Mandatory)" value={form.pan_card_no || ""} onChange={(e) => set("pan_card_no", e.target.value)} /></Grid>
            <Grid item xs={12} sm={4}><TextField fullWidth label="Passport No" value={form.passport_no || ""} onChange={(e) => set("passport_no", e.target.value)} /></Grid>
            <Grid item xs={6} sm={2}><TextField fullWidth label="Passport City" value={form.passport_city || ""} onChange={(e) => set("passport_city", e.target.value)} /></Grid>
            <Grid item xs={6} sm={2}><TextField fullWidth label="Passport State" value={form.passport_state || ""} onChange={(e) => set("passport_state", e.target.value)} /></Grid>
            <Grid item xs={6} sm={3}><TextField fullWidth type="date" InputLabelProps={{ shrink: true }} label="Passport Issue Date" value={form.passport_issue_date || ""} onChange={(e) => set("passport_issue_date", e.target.value)} /></Grid>
            <Grid item xs={6} sm={3}><TextField fullWidth type="date" InputLabelProps={{ shrink: true }} label="Passport Expiry Date" value={form.passport_exp_date || ""} onChange={(e) => set("passport_exp_date", e.target.value)} /></Grid>
          </Grid>
        </CardContent>
      </Card>

      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Typography variant="h6" sx={{ mb: 2 }}>Declaration</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            I hereby declare that the above information provided by me is true and accurate to the best of my knowledge. Any falsification of this information will hold me liable for an appropriate action to be taken by Hexaware.
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={8}><TextField fullWidth label="Candidate Signature / Typed Name" value={form.candidate_signature || ""} onChange={(e) => set("candidate_signature", e.target.value)} /></Grid>
            <Grid item xs={12} sm={4}><TextField fullWidth type="date" InputLabelProps={{ shrink: true }} label="Date" value={form.candidate_signed_date || ""} onChange={(e) => set("candidate_signed_date", e.target.value)} /></Grid>
            <Grid item xs={12}><TextField fullWidth multiline minRows={2} label="Any other relevant information" value={form.other_information || ""} onChange={(e) => set("other_information", e.target.value)} /></Grid>
          </Grid>
        </CardContent>
      </Card>

      <Stack direction="row" gap={1.5} justifyContent="flex-end">
        <Button variant="outlined" onClick={save}>Save</Button>
        {user?.role === "hr" && !form.joining_form_locked && (
          <Button variant="contained" color="primary" onClick={lock}>Save & Lock → Request NWID</Button>
        )}
      </Stack>
    </Box>
  );
}
