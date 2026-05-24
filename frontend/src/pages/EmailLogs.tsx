import { useEffect, useState } from "react";
import { Box, Card, CardContent, Typography, Stack, Paper, Chip, TextField, Accordion, AccordionSummary, AccordionDetails } from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { api } from "../api/client";
import { useNavigate } from "react-router-dom";

export function EmailLogs() {
  const [refs, setRefs] = useState<any[]>([]);
  const [logsByRef, setLogsByRef] = useState<Record<number, any[]>>({});
  const navigate = useNavigate();

  useEffect(() => {
    api.get("/referrals").then((r) => setRefs(r.data));
  }, []);

  useEffect(() => {
    refs.forEach(async (r) => {
      const res = await api.get(`/workflow/timeline/${r.id}`);
      setLogsByRef((s) => ({ ...s, [r.id]: res.data.emails }));
    });
  }, [refs]);

  const total = Object.values(logsByRef).reduce((acc, v) => acc + v.length, 0);

  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800 }}>Email Logs</Typography>
          <Typography color="text.secondary">All system-triggered emails across the program. Full template library: 16 templates wired to workflow events.</Typography>
        </Box>
        <Chip label={`${total} emails sent`} color="primary" />
      </Stack>

      <Stack spacing={1.5}>
        {refs.map((r) => (
          <Accordion key={r.id}>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Stack direction="row" gap={2} alignItems="center" sx={{ flex: 1 }}>
                <Typography sx={{ fontWeight: 700, minWidth: 200 }}>{r.candidate?.full_name}</Typography>
                <Typography variant="body2" color="text.secondary">{r.status}</Typography>
                <Box sx={{ flex: 1 }} />
                <Chip size="small" label={`${logsByRef[r.id]?.length || 0} emails`} />
              </Stack>
            </AccordionSummary>
            <AccordionDetails>
              <Stack spacing={1}>
                {(logsByRef[r.id] || []).map((e) => (
                  <Paper key={e.id} variant="outlined" sx={{ p: 1.5 }}>
                    <Stack direction="row" gap={1} alignItems="center" mb={0.5}>
                      <Chip size="small" label={`T${e.template_id}`} color="primary" />
                      <Typography variant="caption" color="text.secondary">{e.triggered_event}</Typography>
                      <Box sx={{ flex: 1 }} />
                      <Typography variant="caption" color="text.disabled">{e.sent_at}</Typography>
                    </Stack>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>{e.subject}</Typography>
                    <Typography variant="caption" color="text.secondary">To: {e.recipients.join(", ")}</Typography>
                    <Paper variant="outlined" sx={{ p: 1, mt: 1, bgcolor: "#FAFAFC", whiteSpace: "pre-wrap" }}>
                      <Typography variant="body2">{e.body}</Typography>
                    </Paper>
                  </Paper>
                ))}
              </Stack>
            </AccordionDetails>
          </Accordion>
        ))}
      </Stack>
    </Box>
  );
}
