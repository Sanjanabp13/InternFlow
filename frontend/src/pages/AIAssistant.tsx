import { useEffect, useRef, useState } from "react";
import { Box, Card, CardContent, Typography, Stack, TextField, Button, Paper, Chip, Divider, MenuItem } from "@mui/material";
import SendIcon from "@mui/icons-material/Send";
import SmartToyIcon from "@mui/icons-material/SmartToy";
import { api } from "../api/client";
import { HEX_BLUE } from "../theme";

const SUGGESTIONS = [
  "What is the eligibility for the Mavericks internship?",
  "Who can be a mentor for an intern?",
  "How long does Non-Worker ID creation take?",
  "What documents do I sign before starting?",
  "What is the maximum duration of the internship?",
  "Tell me about the NDA",
];

export function AIAssistant() {
  const [messages, setMessages] = useState<{ role: string; text: string }[]>([
    { role: "ai", text: "Hi! I'm the Intern Flow assistant powered by Amazon Bedrock. Ask me anything about the Mavericks Internship Program - eligibility, onboarding, NDA, certificates and more." },
  ]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  // Email drafter
  const [templates, setTemplates] = useState<any[]>([]);
  const [selectedTpl, setSelectedTpl] = useState<number>(1);
  const [draftEvent, setDraftEvent] = useState<string>("Send a delay notice for an internship");
  const [draftOut, setDraftOut] = useState<string>("");
  const [drafting, setDrafting] = useState(false);

  useEffect(() => { api.get("/ai/templates").then((r) => setTemplates(r.data)); }, []);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  async function send(q?: string) {
    const text = q ?? input;
    if (!text.trim()) return;
    setSending(true);
    setMessages((m) => [...m, { role: "user", text }]);
    setInput("");
    try {
      const r = await api.post("/ai/chat", { question: text });
      setMessages((m) => [...m, { role: "ai", text: r.data.answer }]);
    } catch (e: any) {
      setMessages((m) => [...m, { role: "ai", text: "Something went wrong reaching the AI." }]);
    } finally { setSending(false); }
  }

  async function draftEmail() {
    setDrafting(true);
    try {
      const r = await api.post("/ai/email-draft", { event: draftEvent, context: {} });
      setDraftOut(r.data.draft);
    } finally { setDrafting(false); }
  }

  return (
    <Box>
      <Typography variant="h4" sx={{ fontWeight: 800, mb: 0.5 }}>AI Assistant</Typography>
      <Typography color="text.secondary" sx={{ mb: 2 }}>Chatbot + email drafter powered by Amazon Bedrock (Claude).</Typography>

      <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
        <Card sx={{ flex: 1.4 }}>
          <CardContent>
            <Stack direction="row" gap={1} alignItems="center" mb={1}>
              <SmartToyIcon sx={{ color: HEX_BLUE }} />
              <Typography variant="h6">Program Knowledge Chatbot</Typography>
              <Chip label="Bedrock" size="small" color="primary" variant="outlined" />
            </Stack>
            <Paper variant="outlined" sx={{ p: 1.5, height: 360, overflow: "auto", bgcolor: "#FAFAFC" }}>
              {messages.map((m, i) => (
                <Box key={i} sx={{ display: "flex", justifyContent: m.role === "user" ? "flex-end" : "flex-start", mb: 1 }}>
                  <Paper sx={{
                    p: 1.2, maxWidth: "78%",
                    bgcolor: m.role === "user" ? HEX_BLUE : "#fff",
                    color: m.role === "user" ? "#fff" : "text.primary",
                    border: m.role === "user" ? "none" : "1px solid rgba(0,0,0,0.08)",
                  }}>
                    <Typography variant="body2" sx={{ whiteSpace: "pre-wrap" }}>{m.text}</Typography>
                  </Paper>
                </Box>
              ))}
              <div ref={endRef} />
            </Paper>
            <Stack direction="row" gap={1} mt={1} flexWrap="wrap">
              {SUGGESTIONS.map((s) => (
                <Chip key={s} label={s} size="small" onClick={() => send(s)} variant="outlined" sx={{ cursor: "pointer" }} />
              ))}
            </Stack>
            <Stack direction="row" gap={1} mt={1.5}>
              <TextField fullWidth placeholder="Ask anything about the program…" value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} />
              <Button variant="contained" onClick={() => send()} disabled={sending} endIcon={<SendIcon />}>Send</Button>
            </Stack>
          </CardContent>
        </Card>

        <Card sx={{ flex: 1 }}>
          <CardContent>
            <Typography variant="h6" sx={{ mb: 1.5 }}>Email Drafter</Typography>
            <TextField select fullWidth label="Reference Template" size="small" value={selectedTpl} onChange={(e) => setSelectedTpl(+e.target.value)} sx={{ mb: 1.5 }}>
              {templates.map((t) => <MenuItem key={t.id} value={t.id}>{t.id}. {t.name}</MenuItem>)}
            </TextField>
            <TextField fullWidth multiline minRows={3} label="Describe the email you need" value={draftEvent} onChange={(e) => setDraftEvent(e.target.value)} />
            <Button sx={{ mt: 1 }} fullWidth variant="outlined" onClick={draftEmail} disabled={drafting}>{drafting ? "Drafting…" : "Generate Draft"}</Button>
            {draftOut && (
              <Paper variant="outlined" sx={{ p: 1.5, mt: 2, whiteSpace: "pre-wrap", bgcolor: "#FAFAFC" }}>
                <Typography variant="caption" color="text.secondary">AI Draft</Typography>
                <Typography variant="body2">{draftOut}</Typography>
              </Paper>
            )}
            <Divider sx={{ my: 2 }} />
            <Typography variant="subtitle2">All 16 System Templates</Typography>
            <Stack spacing={0.5} mt={1}>
              {templates.map((t) => (
                <Typography key={t.id} variant="caption" color="text.secondary">T{t.id}. {t.name}</Typography>
              ))}
            </Stack>
          </CardContent>
        </Card>
      </Stack>
    </Box>
  );
}
