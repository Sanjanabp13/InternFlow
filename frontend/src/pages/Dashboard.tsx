import { useEffect, useState } from "react";
import { Box, Grid, Card, CardContent, Typography, Stack, Chip, Button, LinearProgress, Paper } from "@mui/material";
import { api } from "../api/client";
import { useAuth } from "../store/auth";
import { StatusChip } from "../components/StatusChip";
import { useNavigate } from "react-router-dom";
import { HEX_BLUE } from "../theme";
import AssignmentIcon from "@mui/icons-material/Assignment";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import WarningIcon from "@mui/icons-material/Warning";
import HourglassTopIcon from "@mui/icons-material/HourglassTop";

interface Summary {
  total: number;
  by_status: Record<string, number>;
  sla_breaches: number;
  pending_nwid: number;
  pending_email_provisioning: number;
  active: number;
  completed: number;
}

export function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [summary, setSummary] = useState<Summary | null>(null);
  const [referrals, setReferrals] = useState<any[]>([]);

  useEffect(() => {
    api.get("/dashboard/summary").then((r) => setSummary(r.data));
    api.get("/referrals").then((r) => setReferrals(r.data));
  }, []);

  const kpis = [
    { label: "Total Referrals", value: summary?.total ?? 0, icon: <AssignmentIcon />, color: HEX_BLUE },
    { label: "Active Interns", value: summary?.active ?? 0, icon: <CheckCircleIcon />, color: "#16A34A" },
    { label: "Completed", value: summary?.completed ?? 0, icon: <CheckCircleIcon />, color: "#0EA5E9" },
    { label: "SLA Breaches", value: summary?.sla_breaches ?? 0, icon: <WarningIcon />, color: "#DC2626" },
    { label: "Pending NWID", value: summary?.pending_nwid ?? 0, icon: <HourglassTopIcon />, color: "#F59E0B" },
    { label: "Pending Email", value: summary?.pending_email_provisioning ?? 0, icon: <HourglassTopIcon />, color: "#F59E0B" },
  ];

  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800 }}>Welcome, {user?.name?.split(" ")[0]} </Typography>
          <Typography color="text.secondary">Hexavarsity Mavericks Internship Program · {user?.role.toUpperCase()} view</Typography>
        </Box>
        {(user?.role === "referrer" || user?.role === "hr") && (
          <Button variant="contained" size="large" onClick={() => navigate("/referrals/new")}>+ New Referral</Button>
        )}
      </Stack>

      <Grid container spacing={2} mb={3}>
        {kpis.map((k) => (
          <Grid item xs={12} sm={6} md={2} key={k.label}>
            <Card>
              <CardContent>
                <Stack direction="row" alignItems="center" gap={1.5}>
                  <Box sx={{ bgcolor: `${k.color}1A`, color: k.color, p: 1, borderRadius: 2, display: "flex" }}>{k.icon}</Box>
                  <Box>
                    <Typography variant="h5" sx={{ fontWeight: 800 }}>{k.value}</Typography>
                    <Typography variant="caption" color="text.secondary">{k.label}</Typography>
                  </Box>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={2}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 1.5 }}>Pipeline Breakdown</Typography>
              {summary && Object.entries(summary.by_status).length === 0 && (
                <Typography color="text.secondary" variant="body2">No referrals yet.</Typography>
              )}
              <Stack spacing={1.5}>
                {summary && Object.entries(summary.by_status).map(([s, n]) => {
                  const pct = summary.total ? (n / summary.total) * 100 : 0;
                  return (
                    <Box key={s}>
                      <Stack direction="row" justifyContent="space-between" mb={0.3}>
                        <StatusChip status={s} />
                        <Typography variant="body2" sx={{ fontWeight: 700 }}>{n}</Typography>
                      </Stack>
                      <LinearProgress variant="determinate" value={pct} sx={{ height: 6, borderRadius: 3 }} />
                    </Box>
                  );
                })}
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 1.5 }}>Recent Referrals</Typography>
              <Stack spacing={1}>
                {referrals.slice(0, 6).map((r) => (
                  <Paper key={r.id} variant="outlined" sx={{ p: 1.5, cursor: "pointer" }} onClick={() => navigate(`/referrals/${r.id}`)}>
                    <Stack direction="row" justifyContent="space-between" alignItems="center">
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 700 }}>{r.candidate?.full_name}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          {r.candidate?.college_name} · {r.duration_months} months · {r.expected_joining_location}
                        </Typography>
                      </Box>
                      <Stack direction="row" gap={1} alignItems="center">
                        {r.ai_eligibility_status && <Chip size="small" label={`AI: ${r.ai_eligibility_status}`}
                          color={r.ai_eligibility_status === "PASS" ? "success" : r.ai_eligibility_status === "FAIL" ? "error" : "warning"} />}
                        <StatusChip status={r.status} />
                      </Stack>
                    </Stack>
                  </Paper>
                ))}
                {referrals.length === 0 && (
                  <Typography color="text.secondary" variant="body2">No referrals to show.</Typography>
                )}
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
