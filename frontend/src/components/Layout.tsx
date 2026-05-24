import { AppBar, Toolbar, Typography, Box, IconButton, Avatar, Menu, MenuItem, Drawer, List, ListItemButton, ListItemIcon, ListItemText, Divider, Chip } from "@mui/material";
import LogoutIcon from "@mui/icons-material/Logout";
import DashboardIcon from "@mui/icons-material/Dashboard";
import AssignmentIcon from "@mui/icons-material/Assignment";
import AddCircleIcon from "@mui/icons-material/AddCircleOutline";
import GroupsIcon from "@mui/icons-material/Groups";
import SmartToyIcon from "@mui/icons-material/SmartToy";
import EmailIcon from "@mui/icons-material/Email";
import SchoolIcon from "@mui/icons-material/School";
import PeopleIcon from "@mui/icons-material/People";
import { useState, ReactNode } from "react";
import { useAuth } from "../store/auth";
import { useNavigate, useLocation } from "react-router-dom";
import { HEX_BLUE } from "../theme";

const DRAWER_WIDTH = 240;

export function Layout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const navigate = useNavigate();
  const loc = useLocation();

  const nav = (path: string) => navigate(path);

  const navItems = [
    { label: "Dashboard", icon: <DashboardIcon />, path: "/dashboard", show: true },
    { label: "Referrals", icon: <AssignmentIcon />, path: "/referrals", show: user?.role !== "mentor" },
    { label: "New Referral", icon: <AddCircleIcon />, path: "/referrals/new", show: user?.role === "referrer" },
    { label: "HR Console", icon: <GroupsIcon />, path: "/hr", show: user?.role === "hr" },
    { label: "Mentor Hub", icon: <SchoolIcon />, path: "/mentor", show: user?.role === "mentor" },
    { label: "My Interns", icon: <PeopleIcon />, path: "/mentor/interns", show: user?.role === "mentor" },
    { label: "AI Assistant", icon: <SmartToyIcon />, path: "/assistant", show: true },
    { label: "Email Logs", icon: <EmailIcon />, path: "/emails", show: user?.role === "hr" },
  ];

  const activePath = navItems
    .filter(i => i.show)
    .map(i => i.path)
    .filter(p => loc.pathname === p || loc.pathname.startsWith(p + "/"))
    .sort((a, b) => b.length - a.length)[0];
  const isActive = (path: string) => path === activePath;

  const roleLabel = user?.role ? user.role.charAt(0).toUpperCase() + user.role.slice(1) : "";

  return (
    <Box sx={{ display: "flex", minHeight: "100vh" }}>
      <AppBar position="fixed" sx={{
        zIndex: (t) => t.zIndex.drawer + 1,
        background: "rgba(255,255,255,0.85)",
        backdropFilter: "saturate(180%) blur(10px)",
        color: "text.primary",
        borderBottom: "1px solid rgba(15,23,42,0.06)",
      }}>
        <Toolbar sx={{ minHeight: 64 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <Box sx={{
              width: 32, height: 32, borderRadius: 1.5,
              background: `linear-gradient(135deg, ${HEX_BLUE} 0%, #6E5DF6 100%)`,
              display: "flex", alignItems: "center", justifyContent: "center",
              boxShadow: "0 4px 12px rgba(63,45,212,0.25)",
            }}>
              <Typography sx={{ color: "#fff", fontWeight: 900, fontSize: 18, lineHeight: 1 }}>H</Typography>
            </Box>
            <Box>
              <Typography variant="body1" sx={{ fontWeight: 800, color: HEX_BLUE, letterSpacing: -0.2, lineHeight: 1 }}>HEXAWARE</Typography>
              <Typography variant="caption" sx={{ color: "text.secondary", fontWeight: 600 }}>Intern Flow</Typography>
            </Box>
          </Box>
          <Box sx={{ flexGrow: 1 }} />
          {user && (
            <>
              <Chip
                label={roleLabel}
                size="small"
                sx={{
                  mr: 2,
                  bgcolor: "rgba(63,45,212,0.10)",
                  color: HEX_BLUE,
                  fontWeight: 700,
                  border: "1px solid rgba(63,45,212,0.20)",
                }}
              />
              <Box sx={{ textAlign: "right", mr: 1, display: { xs: "none", sm: "block" } }}>
                <Typography variant="body2" sx={{ fontWeight: 700, lineHeight: 1.1 }}>{user.name}</Typography>
                <Typography variant="caption" color="text.secondary">{user.email}</Typography>
              </Box>
              <IconButton onClick={(e) => setAnchor(e.currentTarget)} sx={{ p: 0.5 }}>
                <Avatar sx={{
                  bgcolor: HEX_BLUE, width: 36, height: 36, fontWeight: 700,
                  boxShadow: "0 2px 8px rgba(63,45,212,0.25)",
                }}>
                  {user.name?.[0]}
                </Avatar>
              </IconButton>
              <Menu open={!!anchor} anchorEl={anchor} onClose={() => setAnchor(null)}
                PaperProps={{ sx: { mt: 1, minWidth: 200, borderRadius: 2 } }}>
                <Box sx={{ px: 2, py: 1.2 }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>{user.name}</Typography>
                  <Typography variant="caption" color="text.secondary">{user.email}</Typography>
                </Box>
                <Divider />
                <MenuItem onClick={() => { logout(); navigate("/login"); }} sx={{ py: 1 }}>
                  <LogoutIcon fontSize="small" sx={{ mr: 1.5, color: "text.secondary" }} />
                  <Typography variant="body2">Sign out</Typography>
                </MenuItem>
              </Menu>
            </>
          )}
        </Toolbar>
      </AppBar>

      {user && (
        <Drawer variant="permanent" sx={{
          width: DRAWER_WIDTH,
          "& .MuiDrawer-paper": {
            width: DRAWER_WIDTH, boxSizing: "border-box",
            borderRight: "1px solid rgba(15,23,42,0.06)",
            background: "#FBFBFE",
          },
        }}>
          <Toolbar />
          <Box sx={{ px: 2.5, py: 2.5 }}>
            <Typography variant="caption" sx={{ color: "text.secondary", fontWeight: 700, letterSpacing: 1.2, textTransform: "uppercase" }}>
              Mavericks Program
            </Typography>
          </Box>
          <List sx={{ px: 1 }}>
            {navItems.filter(i => i.show).map((item) => (
              <ListItemButton
                key={item.path}
                selected={isActive(item.path)}
                onClick={() => nav(item.path)}
                sx={{
                  mx: 0.5, my: 0.25, py: 1, borderRadius: 2,
                  transition: "background-color .15s ease",
                  "& .MuiListItemIcon-root": { color: "text.secondary" },
                  "&:hover": { background: "rgba(63,45,212,0.05)" },
                  "&.Mui-selected": {
                    background: "rgba(63,45,212,0.10)",
                    color: HEX_BLUE,
                    "& .MuiListItemIcon-root": { color: HEX_BLUE },
                    "& .MuiListItemText-primary": { fontWeight: 700 },
                  },
                  "&.Mui-selected:hover": { background: "rgba(63,45,212,0.15)" },
                }}
              >
                <ListItemIcon sx={{ minWidth: 36 }}>{item.icon}</ListItemIcon>
                <ListItemText primary={item.label} primaryTypographyProps={{ fontWeight: 600, fontSize: 14 }} />
              </ListItemButton>
            ))}
          </List>
          <Box sx={{ flex: 1 }} />
          <Divider />
          <Box sx={{ p: 2.5 }}>
            <Typography variant="caption" sx={{ color: "text.secondary", display: "block", lineHeight: 1.5 }}>
              Built for Hexavarsity Mavericks Internship Program.
            </Typography>
            <Typography variant="caption" sx={{ color: "text.secondary", display: "block", lineHeight: 1.5, mt: 0.5 }}>
              AI by Amazon Bedrock
            </Typography>
          </Box>
        </Drawer>
      )}

      <Box component="main" sx={{
        flexGrow: 1, p: { xs: 2, md: 3.5 }, mt: 8,
        background: "#F5F6FB",
        minHeight: "calc(100vh - 64px)",
      }}>
        {children}
      </Box>
    </Box>
  );
}
