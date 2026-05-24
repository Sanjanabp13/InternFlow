import { useEffect, useState } from "react";
import {
  Box, Card, CardContent, Typography, Stack, Button, Grid, Chip, Divider,
  TextField, Alert, Paper, Dialog, DialogTitle, DialogContent, DialogActions, MenuItem,
  Avatar, IconButton, Tooltip,
} from "@mui/material";
import { useNavigate, useParams } from "react-router-dom";
import { api } from "../api/client";
import { useAuth } from "../store/auth";
import { StatusChip } from "../components/StatusChip";
import { WorkflowTimeline } from "../components/WorkflowTimeline";
import { HEX_BLUE } from "../theme";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import MailOutlineIcon from "@mui/icons-material/MailOutline";
import PhoneIcon from "@mui/icons-material/Phone";
import SchoolIcon from "@mui/icons-material/School";

export function ReferralDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [r, setR] = useState<any>(null);
  const [ob, setOb] = useState<any>(null);
  const [timeline, setTimeline] = useState<any>({ events: [], emails: [] });
  const [hrOpen, setHrOpen] = useState(false);
  const [nwidOpen, setNwidOpen] = useState(false);
  const [emailOpen, setEmailOpen] = useState(false);
  const [extOpen, setExtOpen] = useState(false);
  const [nwid, setNwid] = useState("");
  const [hexEmail, setHexEmail] = useState("");
  const [laptopIssued, setLaptopIssued] = useState(false);
  const [hrNote, setHrNote] = useState("");
  const [extDate, setExtDate] = useState("");
  const [error, setError] = useState<string>("");

  async function reload() {
    const a = await api.get(`/referrals/${id}`);
    setR(a.data);
    const b = await api.get(`/onboarding/${id}`);
    setOb(b.data);
    const t = await api.get(`/workflow/timeline/${id}`);
    setTimeline(t.data);
  }

  useEffect(() => { reload(); }, [id]);

  if (!r) return <Typography>Loading…</Typography>;

  const aiPayload = r.ai_eligibility_reasons ? JSON.parse(r.ai_eligibility_reasons) : null;

  async function hrDecision(decision: "approve" | "reject") {
    setError("");
    try {
      await api.post(`/referrals/${id}/hr-decision`, { decision, note: hrNote });
      setHrOpen(false);
      await reload();
    } catch (e: any) { setError(e?.response?.data?.error || e.message); }
  }
  async function createNwid() {
    setError("");
    try {
      await api.post(`/onboarding/${id}/nwid`, { non_worker_id: nwid });
      setNwidOpen(false); setNwid(""); await reload();
    } catch (e: any) { setError(e?.response?.data?.error || e.message); }
  }
  async function raiseAskGene() {
    await api.post(`/onboarding/${id}/ask-gene`, {});
    await reload();
  }
  async function provisionEmail() {
    setError("");
    try {
      await api.post(`/onboarding/${id}/email-provisioned`, { hexaware_email: hexEmail, laptop_issued: laptopIssued });
      setEmailOpen(false); setHexEmail(""); setLaptopIssued(false); await reload();
    } catch (e: any) { setError(e?.response?.data?.error || e.message); }
  }
  async function lockJoining() { await api.post(`/onboarding/${id}/lock`); await reload(); }
  async function startActive() { await api.post(`/onboarding/${id}/start`); await reload(); }
  async function complete() { await api.post(`/onboarding/${id}/complete`); await reload(); }
  async function deactivate() { await api.post(`/onboarding/${id}/deactivate`, { date: new Date().toISOString().slice(0, 10) }); await reload(); }
  async function openPdfWithAuth(url: string) {
    try {
      const resp = await api.get(url, { responseType: "blob" });
      const blobUrl = window.URL.createObjectURL(new Blob([resp.data], { type: "application/pdf" }));
      window.open(blobUrl, "_blank");
      setTimeout(() => window.URL.revokeObjectURL(blobUrl), 60_000);
    } catch (e: any) {
      setError(e?.response?.data?.error || "Could not load certificate PDF.");
    }
  }

  async function requestExtension() {
    setError("");
    try {
      await api.post(`/referrals/${id}/extension`, { new_end_date: extDate });
      setExtOpen(false); setExtDate(""); await reload();
    } catch (e: any) { setError(e?.response?.data?.error || e.message); }
  }

  type Action = { label: string; onClick: () => void; variant?: "contained" | "outlined"; color?: "primary" | "success" | "error" | "warning" };
  const actions: Action[] = [];
  if (user?.role === "hr" && r.status === "HR_REVIEW") actions.push({ label: "HR Decision", onClick: () => setHrOpen(true), variant: "contained" });
  if (user?.role === "hr" && r.status === "JOINING_PENDING") actions.push({ label: "Open Joining Form", onClick: () => navigate(`/referrals/${id}/joining`), variant: "contained" });
  if (user?.role === "hr" && r.status === "NWID_PENDING") actions.push({ label: "Create Non-Worker ID", onClick: () => setNwidOpen(true), variant: "contained" });
  if (user?.role === "hr" && r.status === "NWID_CREATED") actions.push({ label: "Raise Ask Gene Ticket", onClick: raiseAskGene, variant: "contained" });
  if (user?.role === "hr" && r.status === "ASK_GENE_RAISED") actions.push({ label: "Mark Email Provisioned", onClick: () => setEmailOpen(true), variant: "contained" });
  if ((r.status === "NDA_PENDING" || r.status === "ACK_PENDING") && user?.role !== "mentor") actions.push({ label: "Open Acceptance Gates", onClick: () => navigate(`/referrals/${id}/acknowledge`), variant: "contained" });
  if ((user?.role === "hr" || user?.role === "mentor") && r.status === "READY") actions.push({ label: "Start Internship", onClick: startActive, variant: "contained", color: "success" });
  if ((user?.role === "hr" || user?.role === "mentor") && r.status === "ACTIVE") actions.push({ label: "Request Extension", onClick: () => setExtOpen(true), variant: "outlined" });
  if ((user?.role === "hr" || user?.role === "mentor") && r.status === "ACTIVE") actions.push({ label: "Mark Complete", onClick: complete, variant: "contained" });
  if (r.status === "COMPLETED") actions.push({ label: "Request Certificate", onClick: () => navigate(`/referrals/${id}/certificate`), variant: "contained" });
  if (r.status === "CERT_REQUESTED" && user?.role === "hr") actions.push({ label: "Review & Issue Certificate", onClick: () => navigate(`/referrals/${id}/certificate`), variant: "contained", color: "success" });
  if (r.status === "CERT_REQUESTED" && user?.role !== "hr") actions.push({ label: "View Certificate Request", onClick: () => navigate(`/referrals/${id}/certificate`), variant: "outlined" });
  if (r.status === "CERT_ISSUED") actions.push({ label: "Download Certificate PDF", onClick: () => openPdfWithAuth(`/certificates/${id}/pdf`), variant: "outlined" });
  if (user?.role === "hr" && r.status === "CERT_ISSUED" && ob?.email_deactivation_date == null) actions.push({ label: "Deactivate Access", onClick: deactivate, variant: "outlined", color: "error" });

  return (
    <Box>
      <Stack direction="row" alignItems="center" gap={1} mb={2}>
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate(-1)} size="small">Back</Button>
        <Typography variant="caption" color="text.secondary">
          {user?.role === "hr" ? "HR Console" : "Referrals"} / REF-{String(r.id).padStart(6, "0")}
        </Typography>
      </Stack>

      {/* Hero card */}
      <Card sx={{ mb: 2, overflow: "visible" }}>
        <CardContent sx={{ p: 3 }}>
          <Stack direction={{ xs: "column", md: "row" }} gap={3} alignItems={{ md: "center" }}>
            <Avatar
              sx={{
                width: 72, height: 72, fontSize: 28, fontWeight: 800,
                bgcolor: HEX_BLUE,
                boxShadow: "0 4px 14px rgba(63,45,212,0.25)",
              }}
            >
              {r.candidate?.full_name?.[0]}
            </Avatar>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Stack direction="row" gap={1} alignItems="center" flexWrap="wrap" mb={0.5}>
                <Typography variant="h5" sx={{ fontWeight: 800, mr: 0.5 }}>
                  {r.candidate?.full_name}
                </Typography>
                <StatusChip status={r.status} />
                {r.ai_eligibility_status && (
                  <Chip
                    label={`AI: ${r.ai_eligibility_status}`}
                    size="small"
                    color={r.ai_eligibility_status === "PASS" ? "success" : r.ai_eligibility_status === "FAIL" ? "error" : "warning"}
                    sx={{ fontWeight: 700 }}
                  />
                )}
              </Stack>
              <Stack direction="row" gap={2} flexWrap="wrap" color="text.secondary" sx={{ "& > *": { display: "flex", alignItems: "center", gap: 0.5 } }}>
                <Box><MailOutlineIcon fontSize="inherit" /> <Typography variant="body2" color="text.secondary">{r.candidate?.email}</Typography></Box>
                <Box><PhoneIcon fontSize="inherit" /> <Typography variant="body2" color="text.secondary">{r.candidate?.mobile}</Typography></Box>
                <Box><SchoolIcon fontSize="inherit" /> <Typography variant="body2" color="text.secondary">{r.candidate?.college_name}</Typography></Box>
              </Stack>
            </Box>
          </Stack>

          {actions.length > 0 && (
            <>
              <Divider sx={{ my: 2 }} />
              <Stack direction="row" gap={1} flexWrap="wrap" justifyContent="flex-end">
                {actions.map((a, i) => (
                  <Button
                    key={i}
                    variant={a.variant || "outlined"}
                    color={a.color || "primary"}
                    onClick={a.onClick}
                    sx={{ whiteSpace: "nowrap" }}
                  >
                    {a.label}
                  </Button>
                ))}
              </Stack>
            </>
          )}
        </CardContent>
      </Card>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Grid container spacing={2}>
        <Grid item xs={12} md={8}>
          <Card sx={{ mb: 2 }}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2 }}>Referral Snapshot</Typography>
              <Grid container spacing={2}>
                <Info label="Mentor" value={`${r.mentor?.name} (${r.mentor?.grade}) · ${r.mentor?.department}`} />
                <Info label="Referrer" value={`${r.referrer?.name} · ${r.referrer?.department}`} />
                <Info label="Duration" value={`${r.duration_months} months`} />
                <Info label="Joining Location" value={r.expected_joining_location} />
                <Info label="Start Date" value={r.tentative_start_date} />
                <Info label="End Date" value={r.tentative_end_date} />
                {r.extension_date && <Info label="Extension Date" value={r.extension_date} />}
                <Info label="Unpaid Consent" value={r.ready_unpaid ? "Yes" : "No"} />
                <Info label="In-Person Consent" value={r.ready_inperson ? "Yes" : "No"} />
                <Info label="Resume" value={r.resume_attached ? "Attached" : "Missing"} />
                <Info label="College Permission" value={r.college_permission_cert ? "Yes" : "No"} />
                <Info label="Requires Hex Network" value={r.requires_hex_network ? "Yes (laptop required)" : "No"} />
                <Info label="Relationship" value={r.relationship_with_candidate} />
              </Grid>
              <Divider sx={{ my: 2 }} />
              <Typography variant="subtitle2">Project</Typography>
              <Typography variant="body2" color="text.secondary">{r.project_details || "—"}</Typography>
            </CardContent>
          </Card>

          {aiPayload && (
            <Card sx={{ mb: 2 }}>
              <CardContent>
                <Stack direction="row" gap={1} alignItems="center" mb={1}>
                  <Typography variant="h6">AI Eligibility Decision</Typography>
                  <StatusChip status={aiPayload.status} />
                  <Chip label={`Track: ${aiPayload.track || "unknown"}`} size="small" variant="outlined" />
                </Stack>
                <Typography variant="subtitle2">Reasons</Typography>
                <ul style={{ marginTop: 4 }}>{(aiPayload.reasons || []).map((x: string, i: number) => <li key={i}><Typography variant="body2">{x}</Typography></li>)}</ul>
                {aiPayload.recommendations?.length > 0 && (
                  <>
                    <Typography variant="subtitle2">Recommendations</Typography>
                    <ul>{aiPayload.recommendations.map((x: string, i: number) => <li key={i}><Typography variant="body2">{x}</Typography></li>)}</ul>
                  </>
                )}
              </CardContent>
            </Card>
          )}

          {ob && (
            <Card sx={{ mb: 2 }}>
              <CardContent>
                <Typography variant="h6" sx={{ mb: 2 }}>Onboarding Tracker</Typography>
                <Grid container spacing={2}>
                  <Info label="Joining Form Locked" value={ob.joining_form_locked ? "Yes" : "No"} />
                  <Info label="PAN Card" value={ob.pan_card_no || "—"} />
                  <Info label="Non-Worker ID" value={ob.non_worker_id || "—"} />
                  <Info label="Ask Gene Ticket" value={ob.ask_gene_ticket_id || "—"} />
                  <Info label="Hexaware Email" value={ob.hexaware_email || "—"} />
                  <Info label="Email Created" value={ob.email_created ? "Yes" : "No"} />
                  <Info label="Laptop Issued" value={ob.laptop_issued ? "Yes" : "No"} />
                  <Info label="NDA Accepted" value={ob.nda_accepted_at ? "Yes" : "No"} />
                  <Info label="CoC Accepted" value={ob.coc_accepted_at ? "Yes" : "No"} />
                  <Info label="AUP Accepted" value={ob.aup_accepted_at ? "Yes" : "No"} />
                  <Info label="Privacy Accepted" value={ob.privacy_accepted_at ? "Yes" : "No"} />
                  <Info label="Email Deactivation Date" value={ob.email_deactivation_date || "—"} />
                </Grid>
                {ob.joining_form_locked === false && user?.role === "hr" && r.status === "JOINING_PENDING" && (
                  <Button sx={{ mt: 2 }} variant="outlined" onClick={lockJoining}>Lock Joining Form & Trigger NWID Request</Button>
                )}
              </CardContent>
            </Card>
          )}
        </Grid>

        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 1.5 }}>Workflow Timeline</Typography>
              <WorkflowTimeline events={timeline.events} />
              <Divider sx={{ my: 2 }} />
              <Typography variant="subtitle2" sx={{ mb: 1 }}>Triggered Emails ({timeline.emails.length})</Typography>
              <Stack spacing={1}>
                {timeline.emails.map((e: any) => (
                  <Paper key={e.id} variant="outlined" sx={{ p: 1 }}>
                    <Typography variant="caption" color="text.secondary">T{e.template_id} · {e.triggered_event}</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>{e.subject}</Typography>
                    <Typography variant="caption" color="text.secondary">to: {e.recipients.join(", ")}</Typography>
                  </Paper>
                ))}
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Dialog open={hrOpen} onClose={() => setHrOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>HR Decision</DialogTitle>
        <DialogContent>
          <TextField fullWidth multiline minRows={3} label="Note" value={hrNote} onChange={(e) => setHrNote(e.target.value)} sx={{ mt: 1 }} />
        </DialogContent>
        <DialogActions>
          <Button color="error" onClick={() => hrDecision("reject")}>Reject</Button>
          <Button variant="contained" color="success" onClick={() => hrDecision("approve")}>Approve & Send Joining Form</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={nwidOpen} onClose={() => setNwidOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Create Non-Worker ID</DialogTitle>
        <DialogContent>
          <TextField fullWidth label="Non-Worker ID" value={nwid} onChange={(e) => setNwid(e.target.value)} sx={{ mt: 1 }} placeholder="e.g. NW-2025-00123" />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setNwidOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={createNwid}>Create</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={emailOpen} onClose={() => setEmailOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Mark Email Provisioned</DialogTitle>
        <DialogContent>
          <TextField fullWidth label="Hexaware Email ID" value={hexEmail} onChange={(e) => setHexEmail(e.target.value)} sx={{ mt: 1 }} placeholder="firstname.l@hexaware.com" />
          <TextField select fullWidth label="Laptop Issued?" value={laptopIssued ? "yes" : "no"} onChange={(e) => setLaptopIssued(e.target.value === "yes")} sx={{ mt: 2 }}>
            <MenuItem value="yes">Yes</MenuItem>
            <MenuItem value="no">No (personal laptop)</MenuItem>
          </TextField>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEmailOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={provisionEmail}>Provision</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={extOpen} onClose={() => setExtOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Request Extension</DialogTitle>
        <DialogContent>
          <TextField fullWidth type="date" label="New End Date" InputLabelProps={{ shrink: true }} value={extDate} onChange={(e) => setExtDate(e.target.value)} sx={{ mt: 1 }} />
          <Typography variant="caption" color="text.secondary">Total internship duration cannot exceed 6 months.</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setExtOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={requestExtension}>Submit</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

function Info({ label, value }: { label: string; value: any }) {
  return (
    <Grid item xs={12} sm={6}>
      <Typography variant="caption" color="text.secondary">{label}</Typography>
      <Typography variant="body2" sx={{ fontWeight: 600 }}>{value ?? "—"}</Typography>
    </Grid>
  );
}
