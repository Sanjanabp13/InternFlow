import { useEffect, useState } from "react";
import { Box, Card, CardContent, Typography, Grid, TextField, MenuItem, Button, Stack, Paper, Alert, Chip } from "@mui/material";
import { useNavigate, useParams } from "react-router-dom";
import { api } from "../api/client";
import { useAuth } from "../store/auth";

const CERT_TYPES = ["Project", "In-Plant Training"];

export function CertificateRequest() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState<any>({
    certificate_type: "Project",
  });
  const [issued, setIssued] = useState<any>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get(`/certificates/${id}`).then((r) => {
      if (r.data) setForm(r.data);
    });
    api.get(`/referrals/${id}`).then((r) => {
      const d = r.data;
      setForm((f: any) => ({
        ...f,
        full_name: f.full_name || d.candidate?.full_name,
        degree: f.degree || d.candidate?.degree,
        specialization: f.specialization || d.candidate?.specialization,
        college: f.college || d.candidate?.college_name,
        phone_no: f.phone_no || d.candidate?.mobile,
        project_guide_mentor: f.project_guide_mentor || d.mentor?.name,
        project_start_date: f.project_start_date || d.tentative_start_date,
        project_end_date: f.project_end_date || d.extension_date || d.tentative_end_date,
        project_duration: f.project_duration || `${d.duration_months} months`,
        project_name: f.project_name || (d.project_details || "").slice(0, 200),
      }));
    });
  }, [id]);

  function set(k: string, v: any) { setForm({ ...form, [k]: v }); }

  async function request() {
    setError("");
    try {
      const r = await api.post(`/certificates/${id}/request`, form);
      setForm(r.data);
    } catch (e: any) { setError(e?.response?.data?.error || e.message); }
  }
  async function issue() {
    setError("");
    try {
      const r = await api.post(`/certificates/${id}/issue`);
      setForm(r.data); setIssued(r.data);
    } catch (e: any) { setError(e?.response?.data?.error || e.message); }
  }

  async function openPdfWithAuth() {
    try {
      const resp = await api.get(`/certificates/${id}/pdf`, { responseType: "blob" });
      const blobUrl = window.URL.createObjectURL(new Blob([resp.data], { type: "application/pdf" }));
      window.open(blobUrl, "_blank");
      setTimeout(() => window.URL.revokeObjectURL(blobUrl), 60_000);
    } catch (e: any) {
      setError(e?.response?.data?.error || "Could not load certificate PDF.");
    }
  }

  return (
    <Box>
      <Typography variant="h4" sx={{ fontWeight: 800, mb: 0.5 }}>Completion Certificate</Typography>
      <Typography color="text.secondary" sx={{ mb: 2 }}>
        Capture certificate application details (per Hexaware template) → generate PDF on Hexaware letterhead → archive to S3.
      </Typography>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {form.pdf_s3_key && <Alert severity="success" sx={{ mb: 2 }}>Certificate issued on {form.issued_at}. <Button size="small" onClick={openPdfWithAuth}>Open PDF</Button></Alert>}

      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}><TextField fullWidth label="Full Name" value={form.full_name || ""} onChange={(e) => set("full_name", e.target.value)} /></Grid>
            <Grid item xs={12} sm={3}><TextField fullWidth label="Year of Pursuing" value={form.year_of_pursuing || ""} onChange={(e) => set("year_of_pursuing", e.target.value)} /></Grid>
            <Grid item xs={12} sm={3}><TextField select fullWidth label="Certificate Type" value={form.certificate_type || "Project"} onChange={(e) => set("certificate_type", e.target.value)}>
              {CERT_TYPES.map(x => <MenuItem key={x} value={x}>{x}</MenuItem>)}
            </TextField></Grid>
            <Grid item xs={12} sm={4}><TextField fullWidth label="Degree" value={form.degree || ""} onChange={(e) => set("degree", e.target.value)} /></Grid>
            <Grid item xs={12} sm={4}><TextField fullWidth label="Specialization" value={form.specialization || ""} onChange={(e) => set("specialization", e.target.value)} /></Grid>
            <Grid item xs={12} sm={4}><TextField fullWidth label="Registration No" value={form.registration_no || ""} onChange={(e) => set("registration_no", e.target.value)} /></Grid>
            <Grid item xs={12} sm={6}><TextField fullWidth label="College" value={form.college || ""} onChange={(e) => set("college", e.target.value)} /></Grid>
            <Grid item xs={12} sm={6}><TextField fullWidth label="Location of College" value={form.college_location || ""} onChange={(e) => set("college_location", e.target.value)} /></Grid>
            <Grid item xs={12} sm={6}><TextField fullWidth label="Project Name" value={form.project_name || ""} onChange={(e) => set("project_name", e.target.value)} /></Grid>
            <Grid item xs={12} sm={3}><TextField fullWidth label="Project Duration" value={form.project_duration || ""} onChange={(e) => set("project_duration", e.target.value)} /></Grid>
            <Grid item xs={12} sm={3}><TextField fullWidth label="Phone No" value={form.phone_no || ""} onChange={(e) => set("phone_no", e.target.value)} /></Grid>
            <Grid item xs={12} sm={3}><TextField fullWidth type="date" InputLabelProps={{ shrink: true }} label="Project Start Date" value={form.project_start_date || ""} onChange={(e) => set("project_start_date", e.target.value)} /></Grid>
            <Grid item xs={12} sm={3}><TextField fullWidth type="date" InputLabelProps={{ shrink: true }} label="Project End Date" value={form.project_end_date || ""} onChange={(e) => set("project_end_date", e.target.value)} /></Grid>
            <Grid item xs={12} sm={3}><TextField fullWidth label="Project Guide/Mentor" value={form.project_guide_mentor || ""} onChange={(e) => set("project_guide_mentor", e.target.value)} /></Grid>
            <Grid item xs={12} sm={3}><TextField fullWidth label="Mentor Designation" value={form.mentor_designation || ""} onChange={(e) => set("mentor_designation", e.target.value)} /></Grid>
          </Grid>
        </CardContent>
      </Card>

      <Stack direction="row" gap={1.5} justifyContent="flex-end">
        <Button variant="outlined" onClick={request}>Save Request</Button>
        {user?.role === "hr" && <Button variant="contained" onClick={issue}>Generate Certificate PDF & Send</Button>}
      </Stack>
    </Box>
  );
}
