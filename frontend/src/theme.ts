import { createTheme } from "@mui/material/styles";

const theme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: "#102a61",
      contrastText: "#ffffff"
    },
    secondary: {
      main: "#00b9f1"
    },
    background: {
      default: "#f4f7fb",
      paper: "#ffffff"
    },
    success: {
      main: "#1db954"
    },
    warning: {
      main: "#f7a600"
    },
    error: {
      main: "#e53935"
    }
  },
  typography: {
    fontFamily: "'Inter', 'Segoe UI', system-ui, -apple-system, sans-serif",
    h1: { fontSize: "1.6rem", fontWeight: 700 },
    h2: { fontSize: "1.2rem", fontWeight: 700 },
    h3: { fontSize: "1.05rem", fontWeight: 600 },
    subtitle1: { fontWeight: 600 }
  },
  shape: {
    borderRadius: 12
  },
  components: {
    MuiCard: {
      styleOverrides: {
        root: {
          boxShadow: "0 12px 30px rgba(15, 32, 67, 0.08)"
        }
      }
    }
  }
});

export default theme;
