import { useEffect, useMemo, useState } from "react";
import {
  Box, Card, CardContent, Typography, Stack, Chip, TextField, MenuItem,
  Table, TableHead, TableRow, TableCell, TableBody, Tooltip, LinearProgress,
  Avatar, Paper, Button,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import InputAdornment from "@mui/material/InputAdornment";
import { useNavigate } from "react-router-dom";
import { api } from "../api/client";
import { StatusChip } from "../components/StatusChip";
import { HEX_BLUE } from "../theme";

interface ScoreBand { score: number; label: string; color: "success" | "warning" | "error" }
interface InternRow {
  referral_id: number;
  candidate_name: string;
  candidate_email: string;
  college: string;
  project: string;
  status: string;
  start_date: string | null;
  end_date: string | null;
  engagement: ScoreBand;
  readiness: ScoreBand;
  risk: ScoreBand;
  overall_health: number;
}

export function MentorMyInterns() {
  const navigate = useNavigate();
  const [rows, setRows] = useState<InternRow[]>([]);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/mentor/interns").then(r => setRows(r.data)).finally(() => setLoading(false));
  }, []);

  const statuses = useMemo(() => {
    const s = new Set<string>();
    rows.forEach(r => s.add(r.status));
    return Array.from(s);
  }, [rows]);

  const filtered = rows.filter(r => {
    if (statusFilter !== "ALL" && r.status !== statusFilter) return false;
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      r.candidate_name.toLowerCase().includes(q) ||
      r.candidate_email.toLowerCase().includes(q) ||
      r.college.toLowerCase().includes(q) ||
      r.project.toLowerCase().includes(q) ||
      String(r.referral_id).includes(q)
    );
  });

  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800 }}>My Interns</Typography>
          <Typography color="text.secondary">
            All interns under your mentorship, with live Engagement, Readiness, and Risk scoring.
          </Typography>
        </Box>
        <Button variant="contained" onClick={() => navigate("/mentor")}>Back to Console</Button>
      </Stack>

      <Card>
        <CardContent>
          <Stack direction={{ xs: "column", md: "row" }} gap={2} mb={2}>
            <TextField
              placeholder="Search by name, email, college, referral ID..."
              size="small" fullWidth value={query}
              onChange={(e) => setQuery(e.target.value)}
              InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment> }}
            />
            <TextField
              select size="small" label="Status" value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              sx={{ minWidth: 200 }}
            >
              <MenuItem value="ALL">All Statuses</MenuItem>
              {statuses.map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
            </TextField>
          </Stack>

          {loading && <LinearProgress />}

          <Box sx={{ overflowX: "auto" }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Intern</TableCell>
                  <TableCell>Referral ID</TableCell>
                  <TableCell>Project</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Engagement</TableCell>
                  <TableCell>Readiness</TableCell>
                  <TableCell>Risk</TableCell>
                  <TableCell>Start</TableCell>
                  <TableCell>End</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filtered.map(r => (
                  <TableRow
                    key={r.referral_id} hover
                    sx={{ cursor: "pointer" }}
                    onClick={() => navigate(`/mentor/interns/${r.referral_id}`)}
                  >
                    <TableCell>
                      <Stack direction="row" alignItems="center" gap={1.5}>
                        <Avatar sx={{ bgcolor: HEX_BLUE, width: 32, height: 32 }}>
                          {r.candidate_name?.[0]}
                        </Avatar>
                        <Box>
                          <Typography variant="body2" sx={{ fontWeight: 700 }}>{r.candidate_name}</Typography>
                          <Typography variant="caption" color="text.secondary">{r.college}</Typography>
                        </Box>
                      </Stack>
                    </TableCell>
                    <TableCell>
                      <Typography variant="caption" sx={{ fontFamily: "monospace" }}>
                        REF-{String(r.referral_id).padStart(6, "0")}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Tooltip title={r.project} placement="top-start">
                        <Typography variant="body2" sx={{ maxWidth: 220, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {r.project}
                        </Typography>
                      </Tooltip>
                    </TableCell>
                    <TableCell><StatusChip status={r.status} /></TableCell>
                    <TableCell><ScoreCell band={r.engagement} /></TableCell>
                    <TableCell><ScoreCell band={r.readiness} /></TableCell>
                    <TableCell><ScoreCell band={r.risk} /></TableCell>
                    <TableCell>{r.start_date || "-"}</TableCell>
                    <TableCell>{r.end_date || "-"}</TableCell>
                  </TableRow>
                ))}
                {!loading && filtered.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={9}>
                      <Typography variant="body2" color="text.secondary" textAlign="center" py={3}>
                        No interns match your filters.
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </Box>

          <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 2 }}>
            Showing {filtered.length} of {rows.length} interns
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
}


function ScoreCell({ band }: { band: ScoreBand }) {
  return (
    <Chip
      size="small"
      label={`${band.label} (${band.score})`}
      color={band.color}
      sx={{ fontWeight: 700, minWidth: 110 }}
    />
  );
}
