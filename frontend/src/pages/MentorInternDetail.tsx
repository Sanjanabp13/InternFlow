import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Box, Card, CardContent, Typography, Stack, Chip, Grid, Avatar, Paper,
  LinearProgress, Divider, Button, Table, TableHead, TableRow, TableCell, TableBody,
} from "@mui/material";
import { api } from "../api/client";
import { StatusChip } from "../components/StatusChip";
import { HEX_BLUE } from "../theme";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";

interface ScoreBand { score: number; label: string; color: "success" | "warning" | "error" }
interface DetailResponse {
  referral: any;
  onboarding: any;
  certificate: any;
  scores: {
    components: {
      attendance: number; task_completion: number; mentor_feedback: number;
      sla_adherence: number; communication: number;
    };
    engagement: ScoreBand;
    readiness: ScoreBand;
    risk: ScoreBand;
    overall_health: number;
  };
  tasks: any[];
  checkins: any[];
}

const COMPONENT_LABELS: Record<string, string> = {
  attendance: "Attendance",
  task_completion: "Task Completion",
  mentor_feedback: "Mentor Feedback",
  sla_adherence: "SLA Adherence",
  communication: "Communication",
};

export function MentorInternDetail() {
  const { rid } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState<DetailResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/mentor/interns/${rid}`).then(r => setData(r.data)).finally(() => setLoading(false));
  }, [rid]);

  if (loading) return <LinearProgress />;
  if (!data) return <Typography>Intern not found.</Typography>;

  const ref = data.referral;
  const cand = ref.candidate;
  const ob = data.onboarding;
  const s = data.scores;

  return (
    <Box>
      <Stack direction="row" alignItems="center" justifyContent="space-between" mb={2}>
        <Stack direction="row" alignItems="center" gap={1}>
          <Button startIcon={<ArrowBackIcon />} onClick={() => navigate("/mentor/interns")}>Back</Button>
          <Typography variant="caption" color="text.secondary">My Interns / Intern Details</Typography>
        </Stack>
        <Button variant="contained" onClick={() => navigate(`/referrals/${ref.id}`)}>Open Full Referral</Button>
      </Stack>

      {/* Hero panel */}
      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={5}>
              <Stack direction="row" alignItems="center" gap={2}>
                <Avatar sx={{ width: 64, height: 64, bgcolor: HEX_BLUE, fontSize: 24, fontWeight: 800 }}>
                  {cand?.full_name?.[0]}
                </Avatar>
                <Box>
                  <Stack direction="row" alignItems="center" gap={1}>
                    <Typography variant="h5" sx={{ fontWeight: 800 }}>{cand?.full_name}</Typography>
                    <StatusChip status={ref.status} />
                  </Stack>
                  <Typography color="text.secondary">{(cand?.skills || "").split(",").slice(0, 3).join(" - ")} Intern</Typography>
                  <Typography variant="caption" color="text.secondary">{cand?.email} - {cand?.mobile}</Typography>
                </Box>
              </Stack>
            </Grid>
            <Grid item xs={12} md={7}>
              <Grid container spacing={1}>
                <KVCell label="Referral ID" value={`REF-${String(ref.id).padStart(6, "0")}`} />
                <KVCell label="Internship Duration" value={`${ref.tentative_start_date || "-"} to ${(ref.extension_date || ref.tentative_end_date) || "-"} (${ref.duration_months || "-"} months)`} />
                <KVCell label="Mentor" value={ref.mentor?.name} />
                <KVCell label="Project" value={(ref.project_details || "").slice(0, 60) + ((ref.project_details || "").length > 60 ? "..." : "")} />
                <KVCell label="Work Location" value={`${ref.expected_joining_location || "-"} - In Office`} />
                <KVCell label="College" value={cand?.college_name} />
              </Grid>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Readiness / Engagement / Risk indicator panel */}
      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Stack direction="row" alignItems="center" justifyContent="space-between" mb={2}>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>Intern Readiness & Engagement</Typography>
            <Chip
              label={`Overall Health: ${s.overall_health}`}
              color={s.overall_health >= 75 ? "success" : s.overall_health >= 50 ? "warning" : "error"}
              sx={{ fontWeight: 700 }}
            />
          </Stack>

          <Grid container spacing={2} mb={2}>
            <IndicatorTile title="Engagement" band={s.engagement} hint="Attendance + communication + feedback" />
            <IndicatorTile title="Readiness" band={s.readiness} hint="Task completion + feedback + attendance" />
            <IndicatorTile title="Risk" band={s.risk} hint="Inverse of SLA + engagement issues" />
          </Grid>

          <Divider sx={{ my: 2 }} />

          <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>Indicator breakdown</Typography>
          <Stack spacing={1.2}>
            {Object.entries(s.components).map(([k, v]) => (
              <Box key={k}>
                <Stack direction="row" justifyContent="space-between" mb={0.4}>
                  <Typography variant="caption" sx={{ fontWeight: 600 }}>{COMPONENT_LABELS[k] || k}</Typography>
                  <Typography variant="caption" sx={{ fontWeight: 700 }}>{v}</Typography>
                </Stack>
                <LinearProgress
                  variant="determinate" value={Math.min(100, v)}
                  sx={{
                    height: 8, borderRadius: 4,
                    "& .MuiLinearProgress-bar": {
                      bgcolor: v >= 75 ? "#16A34A" : v >= 50 ? "#F59E0B" : "#DC2626",
                    },
                  }}
                />
              </Box>
            ))}
          </Stack>
        </CardContent>
      </Card>

      {/* Acceptance gates summary */}
      <Grid container spacing={2}>
        <Grid item xs={12} md={6}>
          <Card sx={{ height: "100%" }}>
            <CardContent>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>Acceptance Gates</Typography>
              <Stack spacing={1}>
                <GateRow label="NDA" accepted={!!ob?.nda_accepted_at} />
                <GateRow label="Code of Conduct" accepted={!!ob?.coc_accepted_at} />
                <GateRow label="Acceptable Usage" accepted={!!ob?.aup_accepted_at} />
                <GateRow label="Privacy Notice" accepted={!!ob?.privacy_accepted_at} />
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card sx={{ height: "100%" }}>
            <CardContent>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>Tasks Summary</Typography>
              {data.tasks.length === 0 && <Typography variant="body2" color="text.secondary">No tasks yet.</Typography>}
              <Stack spacing={0.5}>
                {(["TO_DO", "IN_PROGRESS", "REVIEW", "COMPLETED"] as const).map(s => {
                  const items = data.tasks.filter(t => t.status === s);
                  return (
                    <Stack key={s} direction="row" justifyContent="space-between">
                      <Typography variant="body2">{s.replace("_", " ")}</Typography>
                      <Chip size="small" label={items.length} />
                    </Stack>
                  );
                })}
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Weekly check-ins */}
      <Card sx={{ mt: 2 }}>
        <CardContent>
          <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>Weekly Check-ins</Typography>
          {data.checkins.length === 0 && <Typography variant="body2" color="text.secondary">No check-ins recorded yet.</Typography>}
          {data.checkins.length > 0 && (
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Week</TableCell>
                  <TableCell>Date Range</TableCell>
                  <TableCell>Intern Update</TableCell>
                  <TableCell>Mentor Feedback</TableCell>
                  <TableCell>Rating</TableCell>
                  <TableCell>Status</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {data.checkins.map(c => (
                  <TableRow key={c.id}>
                    <TableCell>Week {c.week_no}</TableCell>
                    <TableCell>{c.date_range_start} to {c.date_range_end}</TableCell>
                    <TableCell sx={{ maxWidth: 240 }}>{c.intern_update}</TableCell>
                    <TableCell sx={{ maxWidth: 240 }}>{c.mentor_feedback}</TableCell>
                    <TableCell>{c.rating ? `${c.rating}/5` : "-"}</TableCell>
                    <TableCell>
                      <Chip size="small" label={c.status} color={c.status === "Approved" ? "success" : "default"} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </Box>
  );
}


function KVCell({ label, value }: { label: string; value?: string | number | null }) {
  return (
    <Grid item xs={12} sm={6}>
      <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>{label}</Typography>
      <Typography variant="body2" sx={{ fontWeight: 700 }}>{value || "-"}</Typography>
    </Grid>
  );
}


function IndicatorTile({ title, band, hint }: { title: string; band: ScoreBand; hint: string }) {
  return (
    <Grid item xs={12} md={4}>
      <Paper variant="outlined" sx={{ p: 2 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
          <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>{title}</Typography>
          <Chip label={band.label} color={band.color} size="small" sx={{ fontWeight: 700 }} />
        </Stack>
        <Typography variant="h4" sx={{ fontWeight: 800 }}>{band.score}</Typography>
        <Typography variant="caption" color="text.secondary">{hint}</Typography>
      </Paper>
    </Grid>
  );
}


function GateRow({ label, accepted }: { label: string; accepted: boolean }) {
  return (
    <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ py: 0.5 }}>
      <Typography variant="body2">{label}</Typography>
      {accepted
        ? <Chip size="small" icon={<CheckCircleIcon />} label="Accepted" color="success" sx={{ fontWeight: 700 }} />
        : <Chip size="small" icon={<CancelIcon />} label="Pending" color="warning" sx={{ fontWeight: 700 }} />}
    </Stack>
  );
}
