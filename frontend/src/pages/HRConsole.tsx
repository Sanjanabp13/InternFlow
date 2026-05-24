import { useEffect, useState } from "react";
import { Box, Card, CardContent, Typography, Paper, Stack, Button, Chip } from "@mui/material";
import { DataGrid, GridColDef } from "@mui/x-data-grid";
import { api } from "../api/client";
import { useNavigate } from "react-router-dom";
import { StatusChip } from "../components/StatusChip";

export function HRConsole() {
  const [rows, setRows] = useState<any[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    api.get("/dashboard/tracker").then((r) => setRows(r.data));
  }, []);

  const cols: GridColDef[] = [
    { field: "s_no", headerName: "S.No", width: 60 },
    { field: "name", headerName: "Name", width: 160 },
    { field: "personal_email", headerName: "Personal Email", width: 200 },
    { field: "college_name", headerName: "College", width: 180 },
    { field: "phone_no", headerName: "Phone", width: 130 },
    { field: "start_date", headerName: "Start", width: 110 },
    { field: "end_date", headerName: "End", width: 110 },
    { field: "extension_date", headerName: "Extension", width: 110 },
    { field: "mentor_name", headerName: "Mentor", width: 160 },
    { field: "non_worker_id", headerName: "NWID", width: 120 },
    { field: "email_id_created", headerName: "Email Created", width: 120 },
    { field: "hexaware_email", headerName: "Hexaware Email", width: 200 },
    { field: "email_deactivation_date", headerName: "Deact. Date", width: 120 },
    { field: "email_deactivation_status", headerName: "Deact.", width: 90 },
    { field: "laptop_issued", headerName: "Laptop", width: 80 },
    { field: "certificate_shared", headerName: "Cert. Shared", width: 110 },
    { field: "referral_name", headerName: "Referral", width: 160 },
    { field: "status", headerName: "Status", width: 150, renderCell: (p) => <StatusChip status={p.value as string} /> },
  ];

  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2.5}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800 }}>HR Console</Typography>
          <Typography color="text.secondary">
            Master Tracker — mirrors the Internship Sample Tracker. Click any row to open the candidate dossier.
          </Typography>
        </Box>
        <Chip label={`${rows.length} referrals`} sx={{ bgcolor: "rgba(63,45,212,0.08)", color: "primary.main", fontWeight: 700 }} />
      </Stack>

      <Card>
        <CardContent sx={{ p: 0, "&:last-child": { pb: 0 } }}>
          <Paper sx={{ width: "100%", height: 650, boxShadow: "none" }}>
            <DataGrid
              rows={rows.map((r) => ({ ...r, id: r.referral_id }))}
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
                  fontWeight: 700,
                  fontSize: 12,
                  textTransform: "uppercase",
                  letterSpacing: 0.4,
                  color: "#475569",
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
