import { useEffect, useState } from "react";
import { Box, Card, CardContent, Typography, Stack, Button, Paper, TextField, MenuItem } from "@mui/material";
import { DataGrid, GridColDef } from "@mui/x-data-grid";
import { api } from "../api/client";
import { useNavigate } from "react-router-dom";
import { StatusChip } from "../components/StatusChip";
import { useAuth } from "../store/auth";

const ALL_STATUSES = ["", "DRAFT", "SUBMITTED", "AI_PARSED", "HR_REVIEW", "JOINING_PENDING",
  "NWID_PENDING", "NWID_CREATED", "ASK_GENE_RAISED", "EMAIL_PROVISIONED",
  "NDA_PENDING", "NDA_SIGNED", "ACK_PENDING", "READY", "ACTIVE",
  "EXTENSION_REQUESTED", "DISCONTINUED", "COMPLETED", "CERT_REQUESTED", "CERT_ISSUED", "REJECTED"];

export function ReferralList() {
  const [rows, setRows] = useState<any[]>([]);
  const [filter, setFilter] = useState<string>("");
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const q = filter ? `?status=${filter}` : "";
    api.get(`/referrals${q}`).then((r) => setRows(r.data.map((d: any) => ({ ...d, candidate_name: d.candidate?.full_name, mentor_name: d.mentor?.name, referrer_name: d.referrer?.name }))));
  }, [filter]);

  const cols: GridColDef[] = [
    { field: "id", headerName: "#", width: 60 },
    { field: "candidate_name", headerName: "Candidate", width: 180 },
    { field: "mentor_name", headerName: "Mentor", width: 160 },
    { field: "referrer_name", headerName: "Referrer", width: 160 },
    { field: "duration_months", headerName: "Months", width: 90 },
    { field: "expected_joining_location", headerName: "Location", width: 110 },
    { field: "tentative_start_date", headerName: "Start", width: 110 },
    { field: "status", headerName: "Status", width: 160, renderCell: (p) => <StatusChip status={p.value as string} /> },
    {
      field: "ai_eligibility_status", headerName: "AI Check", width: 110,
      renderCell: (p) => p.value ? <StatusChip status={p.value as string} /> : <span style={{ color: "#999" }}>—</span>,
    },
  ];

  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2.5}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800 }}>Referrals</Typography>
          <Typography color="text.secondary">
            {user?.role === "hr" ? "All referrals across the program" : "Your referrals and tracked status"}
          </Typography>
        </Box>
        {user?.role === "referrer" && (
          <Button variant="contained" size="large" onClick={() => navigate("/referrals/new")}>
            + New Referral
          </Button>
        )}
      </Stack>

      <Card>
        <CardContent>
          <Stack direction="row" gap={2} mb={2}>
            <TextField select label="Status filter" sx={{ minWidth: 240 }} value={filter} onChange={(e) => setFilter(e.target.value)}>
              {ALL_STATUSES.map((s) => <MenuItem key={s || "all"} value={s}>{s || "All statuses"}</MenuItem>)}
            </TextField>
          </Stack>
          <Paper sx={{ width: "100%", height: 600, boxShadow: "none" }}>
            <DataGrid
              rows={rows}
              columns={cols}
              disableRowSelectionOnClick
              onRowClick={(p) => navigate(`/referrals/${p.id}`)}
              sx={{
                border: 0,
                "& .MuiDataGrid-columnHeaders": {
                  background: "#F8FAFC",
                  borderBottom: "1px solid rgba(15,23,42,0.08)",
                },
                "& .MuiDataGrid-columnHeaderTitle": {
                  fontWeight: 700, fontSize: 12, textTransform: "uppercase",
                  letterSpacing: 0.4, color: "#475569",
                },
                "& .MuiDataGrid-row": { cursor: "pointer" },
                "& .MuiDataGrid-row:hover": { background: "rgba(63,45,212,0.04)" },
                "& .MuiDataGrid-cell": { borderBottom: "1px solid rgba(15,23,42,0.05)" },
                "& .MuiDataGrid-footerContainer": { borderTop: "1px solid rgba(15,23,42,0.08)" },
              }}
            />
          </Paper>
        </CardContent>
      </Card>
    </Box>
  );
}
