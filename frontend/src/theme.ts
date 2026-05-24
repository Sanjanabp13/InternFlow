import { createTheme } from "@mui/material/styles";

export const HEX_BLUE = "#3F2DD4";
export const HEX_BLUE_DARK = "#2C1FA8";
export const HEX_ACCENT = "#FF4081";

export const theme = createTheme({
  palette: {
    primary: { main: HEX_BLUE, dark: HEX_BLUE_DARK, contrastText: "#fff" },
    secondary: { main: HEX_ACCENT },
    background: { default: "#F5F6FB", paper: "#FFFFFF" },
    text: { primary: "#0F172A", secondary: "#64748B" },
    success: { main: "#16A34A" },
    warning: { main: "#F59E0B" },
    error: { main: "#DC2626" },
    info: { main: "#0EA5E9" },
    divider: "rgba(15,23,42,0.08)",
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: { fontWeight: 800, letterSpacing: -0.5 },
    h2: { fontWeight: 800, letterSpacing: -0.5 },
    h3: { fontWeight: 700, letterSpacing: -0.3 },
    h4: { fontWeight: 700, letterSpacing: -0.3 },
    h5: { fontWeight: 700, letterSpacing: -0.2 },
    h6: { fontWeight: 700 },
    subtitle1: { fontWeight: 600 },
    subtitle2: { fontWeight: 600 },
    body2: { lineHeight: 1.55 },
    button: { textTransform: "none", fontWeight: 600, letterSpacing: 0 },
  },
  shape: { borderRadius: 12 },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          WebkitFontSmoothing: "antialiased",
          MozOsxFontSmoothing: "grayscale",
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          paddingInline: 16,
          paddingTop: 7,
          paddingBottom: 7,
          transition: "background-color .15s ease, box-shadow .15s ease, border-color .15s ease",
        },
        contained: {
          boxShadow: "0 1px 2px rgba(15,23,42,0.08)",
          "&:hover": { boxShadow: "0 4px 12px rgba(63,45,212,0.18)" },
        },
        outlined: {
          borderColor: "rgba(15,23,42,0.12)",
          "&:hover": { borderColor: HEX_BLUE, background: "rgba(63,45,212,0.04)" },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 14,
          boxShadow: "0 1px 2px rgba(15,23,42,0.04), 0 4px 16px rgba(15,23,42,0.04)",
          border: "1px solid rgba(15,23,42,0.05)",
        },
      },
    },
    MuiPaper: { styleOverrides: { root: { backgroundImage: "none" } } },
    MuiChip: {
      styleOverrides: {
        root: { fontWeight: 600, borderRadius: 8 },
        sizeSmall: { height: 22 },
      },
    },
    MuiTableHead: {
      styleOverrides: {
        root: {
          "& .MuiTableCell-head": {
            background: "#F8FAFC",
            color: "#475569",
            fontWeight: 700,
            fontSize: 12,
            textTransform: "uppercase",
            letterSpacing: 0.4,
            borderBottom: "1px solid rgba(15,23,42,0.08)",
          },
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: { borderBottom: "1px solid rgba(15,23,42,0.05)" },
      },
    },
    MuiTextField: {
      defaultProps: { size: "small" },
    },
    MuiAppBar: {
      styleOverrides: {
        root: { boxShadow: "0 1px 0 rgba(15,23,42,0.06)" },
      },
    },
    MuiAlert: {
      styleOverrides: { root: { borderRadius: 10 } },
    },
    MuiDialog: {
      styleOverrides: { paper: { borderRadius: 14 } },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: { fontSize: 12, fontWeight: 600, borderRadius: 6, padding: "6px 10px" },
      },
    },
  },
});
