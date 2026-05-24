import { useEffect, useMemo, useState } from "react";
import {
  Box, Card, CardContent, Typography, Stack, Grid, Paper, Chip,
  Avatar, LinearProgress, Divider, Button,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import { api } from "../api/client";
import { useAuth } from "../store/auth";
import { HEX_BLUE } from "../theme";
import GroupsIcon from "@mui/icons-material/Groups";
import TimelineIcon from "@mui/icons-material/Timeline";
import HourglassTopIcon from "@mui/icons-material/HourglassTop";
import FlagIcon from "@mui/icons-material/Flag";
import CardMembershipIcon from "@mui/icons-material/CardMembership";
import EventIcon from "@mui/icons-material/Event";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";

interface DashboardData {
  kpis: {
    total_interns: number;
    active_interns: number;
    pending_acceptance: number;
    near_completion: number;
    certificate_requests: number;
  };
  interns_by_status: Record<string, number>;
  upcoming_milestones: { title: string; subtitle: string; due: string; referral_id: number; type: string }[];
  sla_alerts: { referral_id: number; candidate: string; state_to: string; note: string; level: string }[];
}

const STATUS_COLORS: Record<string, string> = {
  "In Progress": "#3F2DD4",
  "Pending Acceptance": "#F59E0B",
  "On Boarding": "#0EA5E9",
  "Completed": "#16A34A",
};

const MILESTONE_ICON: Record<string, JSX.Element> = {
  start: <EventIcon fontSize="small" />,
  end: <FlagIcon fontSize="small" />,
  acceptance: <HourglassTopIcon fontSize="small" />,
};

export function MentorConsole() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState<DashboardData | null>(null);

  useEffect(() => {
    api.get("/mentor/dashboard").then(r => setData(r.data));
  }, []);

  const kpis = useMemo(() => [
    { label: "Total Interns", value: data?.kpis.total_interns ?? 0, sub: "All assigned to you", color: HEX_BLUE, icon: <GroupsIcon /> },
    { label: "Active Interns", value: data?.kpis.active_interns ?? 0, sub: "Currently in internship", color: "#16A34A", icon: <TimelineIcon /> },
    { label: "Pending Acceptance", value: data?.kpis.pending_acceptance ?? 0, sub: "Waiting for acceptance gates", color: "#F59E0B", icon: <HourglassTopIcon /> },
    { label: "Near Completion", value: data?.kpis.near_completion ?? 0, sub: "Within 14 days", color: "#0EA5E9", icon: <FlagIcon /> },
    { label: "Certificate Requests", value: data?.kpis.certificate_requests ?? 0, sub: "Awaiting your review", color: "#7C3AED", icon: <CardMembershipIcon /> },
  ], [data]);

  const total = data ? Object.values(data.interns_by_status).reduce((a, b) => a + b, 0) : 0;

  return (
    <Box>
      <Stack direction="row" alignItems="center" justifyContent="space-between" mb={2.5}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800 }}>Mentor Console</Typography>
          <Typography color="text.secondary">
            Welcome back, {user?.name?.split(" ")[0] || "Mentor"} - {user?.grade || "G4"} Senior Software Engineer Digital Solutions
          </Typography>
        </Box>
        <Chip label="This Month" variant="outlined" />
      </Stack>

      {/* KPI Row */}
      <Grid container spacing={2} mb={2.5}>
        {kpis.map(k => (
          <Grid item xs={12} sm={6} md={2.4} key={k.label}>
            <Card>
              <CardContent>
                <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                  <Box>
                    <Typography variant="h3" sx={{ fontWeight: 800, color: k.color }}>{k.value}</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>{k.label}</Typography>
                    <Typography variant="caption" color="text.secondary">{k.sub}</Typography>
                  </Box>
                  <Avatar variant="rounded" sx={{ bgcolor: `${k.color}1A`, color: k.color }}>{k.icon}</Avatar>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Interns by Status + Upcoming Milestones + SLA */}
      <Grid container spacing={2}>
        <Grid item xs={12} md={4}>
          <Card sx={{ height: "100%" }}>
            <CardContent>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>Interns by Status</Typography>
              {/* Conic-gradient donut */}
              <Box sx={{ display: "flex", justifyContent: "center", mb: 2 }}>
                <Donut data={data?.interns_by_status || {}} colors={STATUS_COLORS} total={total} />
              </Box>
              <Stack spacing={1}>
                {Object.entries(data?.interns_by_status || {}).map(([label, n]) => (
                  <Stack key={label} direction="row" justifyContent="space-between" alignItems="center">
                    <Stack direction="row" alignItems="center" gap={1}>
                      <Box sx={{ width: 10, height: 10, borderRadius: 5, bgcolor: STATUS_COLORS[label] || "#888" }} />
                      <Typography variant="body2">{label}</Typography>
                    </Stack>
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>
                      {n} ({total ? Math.round((n / total) * 100) : 0}%)
                    </Typography>
                  </Stack>
                ))}
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card sx={{ height: "100%" }}>
            <CardContent>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>Upcoming Milestones</Typography>
              {(!data || data.upcoming_milestones.length === 0) && (
                <Typography variant="body2" color="text.secondary">No milestones in the next 30 days.</Typography>
              )}
              <Stack spacing={1.5}>
                {data?.upcoming_milestones.map((m, i) => (
                  <Paper
                    key={i} variant="outlined"
                    onClick={() => navigate(`/mentor/interns/${m.referral_id}`)}
                    sx={{ p: 1.5, cursor: "pointer", "&:hover": { borderColor: "primary.main" } }}
                  >
                    <Stack direction="row" alignItems="center" gap={1.5}>
                      <Avatar sx={{ bgcolor: `${HEX_BLUE}1A`, color: HEX_BLUE, width: 32, height: 32 }}>
                        {MILESTONE_ICON[m.type] || <EventIcon fontSize="small" />}
                      </Avatar>
                      <Box flex={1}>
                        <Typography variant="body2" sx={{ fontWeight: 700 }}>{m.title}</Typography>
                        <Typography variant="caption" color="text.secondary">{m.subtitle}</Typography>
                      </Box>
                      <Chip size="small" label={m.due} />
                    </Stack>
                  </Paper>
                ))}
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card sx={{ height: "100%" }}>
            <CardContent>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>SLA Alerts</Typography>
              {(!data || data.sla_alerts.length === 0) && (
                <Typography variant="body2" color="text.secondary">No SLA breaches. Nicely done.</Typography>
              )}
              <Stack spacing={1.5}>
                {data?.sla_alerts.map((a, i) => (
                  <Paper
                    key={i} variant="outlined"
                    onClick={() => navigate(`/mentor/interns/${a.referral_id}`)}
                    sx={{ p: 1.5, cursor: "pointer", "&:hover": { borderColor: "warning.main" } }}
                  >
                    <Stack direction="row" alignItems="center" gap={1.5}>
                      <Avatar sx={{
                        bgcolor: a.level === "high" ? "#DC26261A" : "#F59E0B1A",
                        color: a.level === "high" ? "#DC2626" : "#F59E0B",
                        width: 32, height: 32,
                      }}>
                        <WarningAmberIcon fontSize="small" />
                      </Avatar>
                      <Box flex={1}>
                        <Typography variant="body2" sx={{ fontWeight: 700 }}>{a.candidate}</Typography>
                        <Typography variant="caption" color="text.secondary">{a.note}</Typography>
                      </Box>
                      <Chip
                        size="small"
                        label={a.level === "high" ? "High" : "Medium"}
                        color={a.level === "high" ? "error" : "warning"}
                      />
                    </Stack>
                  </Paper>
                ))}
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Box mt={3}>
        <Button variant="contained" size="large" onClick={() => navigate("/mentor/interns")}>
          View My Interns
        </Button>
      </Box>
    </Box>
  );
}


function Donut({ data, colors, total }: { data: Record<string, number>; colors: Record<string, string>; total: number }) {
  const entries = Object.entries(data);
  let acc = 0;
  const segs: string[] = [];
  for (const [label, value] of entries) {
    const from = total ? (acc / total) * 360 : 0;
    acc += value;
    const to = total ? (acc / total) * 360 : 0;
    if (to > from) segs.push(`${colors[label] || "#888"} ${from}deg ${to}deg`);
  }
  const gradient = segs.length ? `conic-gradient(${segs.join(", ")})` : "conic-gradient(#E5E7EB 0deg 360deg)";
  return (
    <Box sx={{
      width: 160, height: 160, borderRadius: "50%", background: gradient,
      display: "flex", alignItems: "center", justifyContent: "center", position: "relative",
    }}>
      <Box sx={{ width: 100, height: 100, borderRadius: "50%", background: "#fff", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        <Typography variant="h4" sx={{ fontWeight: 800 }}>{total}</Typography>
        <Typography variant="caption" color="text.secondary">Total</Typography>
      </Box>
    </Box>
  );
}
