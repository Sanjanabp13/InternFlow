import { Box, Typography, Paper, Stack, Chip } from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ErrorIcon from "@mui/icons-material/Error";
import RadioButtonUncheckedIcon from "@mui/icons-material/RadioButtonUnchecked";
import dayjs from "dayjs";
import { WorkflowEvent } from "../types";

export function WorkflowTimeline({ events }: { events: WorkflowEvent[] }) {
  if (!events?.length) return <Typography color="text.secondary">No workflow events yet.</Typography>;
  return (
    <Stack spacing={2}>
      {events.map((e) => (
        <Paper key={e.id} variant="outlined" sx={{ p: 2, display: "flex", gap: 2, alignItems: "flex-start" }}>
          {e.sla_breached ? <ErrorIcon color="error" /> : <CheckCircleIcon color="success" />}
          <Box sx={{ flex: 1 }}>
            <Stack direction="row" gap={1} alignItems="center">
              <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                {e.state_from} → {e.state_to}
              </Typography>
              <Chip size="small" label={e.actor_role.toUpperCase()} variant="outlined" />
              {e.sla_breached && <Chip size="small" color="error" label="SLA Breached" />}
            </Stack>
            <Typography variant="body2" color="text.secondary">{e.note}</Typography>
            <Typography variant="caption" color="text.disabled">
              {dayjs(e.created_at).format("DD MMM YYYY HH:mm")}
              {e.sla_due_at && ` · SLA due ${dayjs(e.sla_due_at).format("DD MMM HH:mm")}`}
            </Typography>
          </Box>
        </Paper>
      ))}
    </Stack>
  );
}
