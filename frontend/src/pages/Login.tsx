import { Box, Card, CardContent, Typography, Button, Stack, Chip, Avatar, Divider } from "@mui/material";
import { useEffect, useState } from "react";
import { api } from "../api/client";
import { useAuth, AppUser } from "../store/auth";
import { useNavigate } from "react-router-dom";
import { HEX_BLUE } from "../theme";
import BadgeIcon from "@mui/icons-material/Badge";
import GroupsIcon from "@mui/icons-material/Groups";
import SchoolIcon from "@mui/icons-material/School";

const ROLE_META: Record<string, { icon: JSX.Element; tagline: string; color: string }> = {
  referrer: { icon: <BadgeIcon />, tagline: "Submit candidate referrals & track progress", color: "#3F2DD4" },
  hr: { icon: <GroupsIcon />, tagline: "Govern the program: NWID, NDA, email, certificates", color: "#FF4081" },
  mentor: { icon: <SchoolIcon />, tagline: "Guide interns; approve start, completion & extensions", color: "#16A34A" },
};

export function Login() {
  const [users, setUsers] = useState<AppUser[]>([]);
  const login = useAuth((s) => s.login);
  const navigate = useNavigate();

  useEffect(() => {
    api.get<AppUser[]>("/auth/users").then((r) => setUsers(r.data));
  }, []);

  async function loginAs(u: AppUser) {
    const r = await api.post("/auth/sso", { user_id: u.id });
    login(r.data.token, r.data.user);
    navigate("/dashboard");
  }

  const grouped: Record<string, AppUser[]> = {};
  users.forEach((u) => { (grouped[u.role] ||= []).push(u); });

  return (
    <Box sx={{
      minHeight: "100vh",
      display: "flex", alignItems: "center", justifyContent: "center",
      background: "linear-gradient(135deg, #F5F6FB 0%, #E8E5FA 100%)",
      p: 3,
    }}>
      <Box sx={{ maxWidth: 1100, width: "100%" }}>
        <Stack direction="row" alignItems="center" gap={2} mb={4}>
          <Typography variant="h2" sx={{ color: HEX_BLUE, fontWeight: 900, letterSpacing: -1 }}>HEXAWARE</Typography>
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 800 }}>Intern Flow</Typography>
            <Typography variant="body2" color="text.secondary">Mavericks Internship Program · AI-Powered Workflow</Typography>
          </Box>
        </Stack>

        <Card>
          <CardContent sx={{ p: 4 }}>
            <Typography variant="h6" sx={{ mb: 0.5 }}>Sign in with mock SSO</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Choose any seeded persona to walk through the full internship lifecycle.
            </Typography>

            {(["referrer", "hr", "mentor"] as const).map((role) => (
              <Box key={role} sx={{ mb: 3 }}>
                <Stack direction="row" alignItems="center" gap={1} mb={1}>
                  <Avatar sx={{ bgcolor: ROLE_META[role].color, width: 28, height: 28 }}>{ROLE_META[role].icon}</Avatar>
                  <Typography variant="subtitle1" sx={{ fontWeight: 700, textTransform: "capitalize" }}>{role}</Typography>
                  <Chip size="small" label={ROLE_META[role].tagline} sx={{ bgcolor: "rgba(63,45,212,0.06)" }} />
                </Stack>
                <Stack direction="row" gap={1.5} flexWrap="wrap">
                  {(grouped[role] || []).map((u) => (
                    <Button
                      key={u.id}
                      onClick={() => loginAs(u)}
                      variant="outlined"
                      sx={{
                        borderColor: "rgba(63,45,212,0.2)",
                        color: "text.primary",
                        textTransform: "none",
                        py: 1.2, px: 2,
                        display: "flex", flexDirection: "column", alignItems: "flex-start",
                        "&:hover": { borderColor: HEX_BLUE, background: "rgba(63,45,212,0.04)" },
                      }}
                    >
                      <Typography variant="body2" sx={{ fontWeight: 700 }}>{u.name}</Typography>
                      <Typography variant="caption" color="text.secondary">{u.department} · {u.grade}</Typography>
                    </Button>
                  ))}
                </Stack>
                <Divider sx={{ mt: 2 }} />
              </Box>
            ))}
          </CardContent>
        </Card>
      </Box>
    </Box>
  );
}
