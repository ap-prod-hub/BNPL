import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  AppBar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Collapse,
  Container,
  Divider,
  Drawer,
  FormControl,
  Grid,
  IconButton,
  InputLabel,
  Link,
  List,
  ListItem,
  ListItemText,
  ListItemButton,
  ListItemIcon,
  MenuItem,
  Paper,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Toolbar,
  Tooltip,
  Typography
} from "@mui/material";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker, LocalizationProvider } from "@mui/x-date-pickers";
import dayjs, { Dayjs } from "dayjs";
import {
  AssessmentRounded,
  DashboardRounded,
  ExpandLess,
  ExpandMore,
  PeopleRounded,
  PersonSearchRounded,
  ReportProblemRounded,
  StorageRounded,
  TimelineRounded,
  TrendingDownRounded,
  WarningAmberRounded
} from "@mui/icons-material";
import {
  createUser,
  fetchAlerts,
  fetchDropoffs,
  fetchFunnelMetrics,
  fetchLead,
  fetchLeadsByStage,
  fetchNotifications,
  fetchStages,
  fetchStuckLeads,
  fetchSubstageObservability,
  fetchYesterdayMetrics,
  listUsers,
  login,
  markNotificationRead,
  runAlerts,
  runSQL,
  setToken,
  updateUserRole,
} from "./api";

type PageKey =
  | "overview"
  | "funnel"
  | "substage"
  | "dropoffs"
  | "alerts"
  | "lead"
  | "uploads"
  | "sql"
  | "users";

const pages: {
  key: PageKey;
  label: string;
  icon: React.ReactElement;
  group: "main" | "monitor";
}[] = [
  { key: "overview", label: "Onboarding Overview", icon: <DashboardRounded />, group: "main" },
  { key: "funnel", label: "Funnel Overview", icon: <TimelineRounded />, group: "main" },
  { key: "substage", label: "Sub-Stage Deep Dive", icon: <AssessmentRounded />, group: "main" },
  { key: "dropoffs", label: "Drop-off Hotspots", icon: <TrendingDownRounded />, group: "main" },
  { key: "alerts", label: "Alerts Monitor", icon: <WarningAmberRounded />, group: "monitor" },
  { key: "lead", label: "Lead Deep Dive", icon: <PersonSearchRounded />, group: "monitor" },
  // Data Uploads removed per request.
  { key: "sql", label: "SQL Admin", icon: <StorageRounded />, group: "monitor" },
  { key: "users", label: "Users & Roles", icon: <PeopleRounded />, group: "monitor" }
];

const windowOptions = [
  { key: "intraday", label: "Intraday" },
  { key: "mtd", label: "MTD" },
  { key: "ltd", label: "LTD" }
];

const keyStageConfig = [
  { label: "BASIC_DETAILS_CAPTURED", stage: "BASIC_DETAILS_CAPTURED", substage: "default", groupStage: "BASIC_DETAILS_CAPTURED" },
  { label: "BRE_REQUESTED", stage: "BRE", substage: "REQUESTED", groupStage: "BRE" },
  { label: "BRE_COMPLETED", stage: "BRE", substage: "COMPLETED", groupStage: "BRE" },
  { label: "SELFIE_REQUIRED", stage: "SELFIE", substage: "REQUIRED", groupStage: "SELFIE" },
  { label: "SELFIE_CAPTURED", stage: "SELFIE", substage: "CAPTURED", groupStage: "SELFIE" },
  { label: "KYC_VALIDATION_SUCCESS", stage: "KYC_VALIDATION", substage: "SUCCESS", groupStage: "KYC_VALIDATION" },
  { label: "KYC_PINCODE_SERVICEABILITY_CHECK_SUCCESS", stage: "KYC_PINCODE_SERVICEABILITY_CHECK", substage: "SUCCESS", groupStage: "KYC_PINCODE_SERVICEABILITY_CHECK" },
  { label: "LENDER_BRE_APPROVE_SUCCESS", stage: "LENDER_BRE", substage: "APPROVE_SUCCESS", groupStage: "LENDER_BRE" },
  { label: "LENDER_PENNY_DROP_SUCCESS", stage: "LENDER_PENNY_DROP", substage: "SUCCESS", groupStage: "LENDER_PENNY_DROP" },
  { label: "MANDATE_SUCCESS", stage: "MANDATE", substage: "SUCCESS", groupStage: "MANDATE" },
  { label: "REVIEW_OFFER_ACCEPTED", stage: "REVIEW_OFFER", substage: "ACCEPTED", groupStage: "REVIEW_OFFER" },
  { label: "ESIGN_REQUIRED", stage: "ESIGN", substage: "REQUIRED", groupStage: "ESIGN" },
  { label: "ESIGN_SUCCESS", stage: "ESIGN", substage: "SUCCESS", groupStage: "ESIGN" },
  { label: "LMS_ONBOARDING_COMPLETED", stage: "LMS_ONBOARDING", substage: "COMPLETED", groupStage: "LMS_ONBOARDING" },
  { label: "LEAD_SUCCESSFULLY_CLOSED", stage: "LEAD_SUCCESSFULLY_CLOSED", substage: "default", groupStage: "LEAD_SUCCESSFULLY_CLOSED" },
  { label: "CREDIT_LINE_LINKED", stage: "CREDIT_LINE_LINKED", substage: "default", groupStage: "CREDIT_LINE_LINKED" },
  { label: "MPIN_SET", stage: "MPIN_SET", substage: "default", groupStage: "MPIN_SET" },
  { label: "LINK_FAILURE", stage: "LINK_FAILURE", substage: "default", groupStage: "LINK_FAILURE" }
];

const drawerWidth = 260;
const numberFormatter = new Intl.NumberFormat("en-IN");

function App() {
  const [page, setPage] = useState<PageKey>("overview");
  const [token, setTokenState] = useState<string>(localStorage.getItem("token") || "");
  const [role, setRole] = useState<string>(localStorage.getItem("role") || "");
  const [name, setName] = useState<string>(localStorage.getItem("name") || "");
  const [error, setError] = useState<string>("");
  const [leadFocusId, setLeadFocusId] = useState<string>(
    localStorage.getItem("leadFocusId") || "lead_1001"
  );
  useEffect(() => {
    setToken(token);
  }, [token]);

  useEffect(() => {
    if (!localStorage.getItem("kibanaBase")) {
      localStorage.setItem(
        "kibanaBase",
        "https://kibana.example.com/app/discover#/?_a=(query:(language:kuery,query:'lead_id="
      );
    }
  }, []);

  async function handleLogin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") || "");
    const password = String(form.get("password") || "");
    try {
      const res = await login(email, password);
      setTokenState(res.token);
      setRole(res.role);
      setName(res.name);
      localStorage.setItem("token", res.token);
      localStorage.setItem("role", res.role);
      localStorage.setItem("name", res.name);
    } catch (err) {
      setError((err as Error).message);
    }
  }

  function handleLogout() {
    setTokenState("");
    setRole("");
    setName("");
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("name");
  }

  return (
    <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: "background.default" }}>
      <AppBar position="fixed" sx={{ zIndex: (theme) => theme.zIndex.drawer + 1 }}>
        <Toolbar sx={{ gap: 2 }}>
          <AssessmentRounded />
          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            Paytm Funnel Command Center
          </Typography>
          <Box sx={{ flexGrow: 1 }} />
          {token && (
            <Chip
              label={`${name} • ${role}`}
              color="secondary"
              variant="outlined"
              sx={{ bgcolor: "rgba(255,255,255,0.1)", color: "#fff" }}
            />
          )}
          {token && (
            <Button color="inherit" onClick={handleLogout}>
              Sign out
            </Button>
          )}
        </Toolbar>
      </AppBar>

      <Drawer
        variant="permanent"
        sx={{
          width: drawerWidth,
          flexShrink: 0,
          [`& .MuiDrawer-paper`]: {
            width: drawerWidth,
            boxSizing: "border-box",
            bgcolor: "#0b2150",
            color: "#fff",
            borderRight: 0
          }
        }}
      >
        <Toolbar />
        <Box sx={{ px: 2, py: 1 }}>
          <Typography variant="overline" sx={{ color: "rgba(255,255,255,0.65)" }}>
            Main Dashboards
          </Typography>
        </Box>
        <List>
          {pages
            .filter((item) => item.group === "main")
            .map((item) => (
              <ListItemButton
                key={item.key}
                selected={page === item.key}
                onClick={() => setPage(item.key)}
                sx={{
                  mx: 1,
                  mb: 0.5,
                  borderRadius: 2,
                  color: "#fff",
                  "&.Mui-selected": { bgcolor: "rgba(0,185,241,0.2)" }
                }}
              >
                <ListItemIcon sx={{ color: "inherit" }}>{item.icon}</ListItemIcon>
                <ListItemText primary={item.label} />
              </ListItemButton>
            ))}
        </List>
        <Box sx={{ px: 2, py: 1 }}>
          <Typography variant="overline" sx={{ color: "rgba(255,255,255,0.65)" }}>
            Monitoring & Alerts
          </Typography>
        </Box>
        <List>
          {pages
            .filter((item) => item.group === "monitor")
            .map((item) => (
              <ListItemButton
                key={item.key}
                selected={page === item.key}
                onClick={() => setPage(item.key)}
                sx={{
                  mx: 1,
                  mb: 0.5,
                  borderRadius: 2,
                  color: "#fff",
                  "&.Mui-selected": { bgcolor: "rgba(0,185,241,0.2)" }
                }}
              >
                <ListItemIcon sx={{ color: "inherit" }}>{item.icon}</ListItemIcon>
                <ListItemText primary={item.label} />
              </ListItemButton>
            ))}
        </List>
      </Drawer>

      <Box component="main" sx={{ flexGrow: 1, p: 3 }}>
        <Toolbar />
        {!token ? (
          <Container maxWidth="sm">
            <Paper sx={{ p: 4 }}>
              <Stack spacing={2}>
                <Typography variant="h5" sx={{ fontWeight: 700 }}>
                  Sign in to dashboard
                </Typography>
                <Typography color="text.secondary">
                  Use your Paytm internal credentials to access analytics.
                </Typography>
                <Box component="form" onSubmit={handleLogin}>
                  <Stack spacing={2}>
                    <TextField name="email" label="Email" type="email" fullWidth />
                    <TextField name="password" label="Password" type="password" fullWidth />
                    <Button type="submit" variant="contained" size="large">
                      Login
                    </Button>
                    {error ? <Alert severity="error">{error}</Alert> : null}
                  </Stack>
                </Box>
              </Stack>
            </Paper>
          </Container>
        ) : (
          <Container maxWidth="xl">
            {page === "overview" && <Overview onNavigateAlerts={() => setPage("alerts")} />}
            {page === "funnel" && <FunnelTracker />}
            {page === "substage" && (
              <SubStageDeepDive
                onNavigateLead={(leadId) => {
                  setLeadFocusId(leadId);
                  localStorage.setItem("leadFocusId", leadId);
                  setPage("lead");
                }}
              />
            )}
            {page === "dropoffs" && (
              <Dropoffs
                onNavigateLead={(leadId) => {
                  setLeadFocusId(leadId);
                  localStorage.setItem("leadFocusId", leadId);
                  setPage("lead");
                }}
                onNavigateStuck={(stage, substage, hours) => {
                  localStorage.setItem("substageStage", stage);
                  localStorage.setItem("substageSubstage", substage);
                  localStorage.setItem("substageHours", String(hours));
                  setPage("substage");
                }}
              />
            )}
            {page === "alerts" && (
              <Alerts
                onNavigateLead={(leadId) => {
                  setLeadFocusId(leadId);
                  localStorage.setItem("leadFocusId", leadId);
                  setPage("lead");
                }}
              />
            )}
            {page === "lead" && <LeadDeepDive leadIdOverride={leadFocusId} />}
            {/* Data Uploads page removed */}
            {page === "sql" && <SQLAdmin />}
            {page === "users" && role === "Admin" && <Users />}
            {page === "users" && role !== "Admin" && (
              <Alert severity="warning">You need Admin role to access user management.</Alert>
            )}
          </Container>
        )}
      </Box>
    </Box>
  );
}

function Overview({ onNavigateAlerts }: { onNavigateAlerts: () => void }) {
  const [product, setProduct] = useState("All");
  const [dateFrom, setDateFrom] = useState<Dayjs | null>(dayjs("2026-02-01"));
  const [dateTo, setDateTo] = useState<Dayjs | null>(dayjs("2026-02-26"));
  const [summary, setSummary] = useState<{
    landingViews: number;
    leadsCreated: number;
    bureauSuccess: number;
    offersGenerated: number;
    leadsClosed: number;
    activeAlerts: number;
  }>({
    landingViews: 0,
    leadsCreated: 0,
    bureauSuccess: 0,
    offersGenerated: 0,
    leadsClosed: 0,
    activeAlerts: 0
  });
  const [critical, setCritical] = useState<
    {
      stage: string;
      substage: string;
      daily: number;
      mtdTotal: number;
      deltaPct: number;
      conversion: number;
      deltaYesterday: number;
    }[]
  >([]);
  const [leadCloseRatio, setLeadCloseRatio] = useState<{ intraday: number; mtd: number }>({
    intraday: 0,
    mtd: 0
  });
  const [offerAccepted, setOfferAccepted] = useState<{ intraday: number; mtd: number; changePct: number }>({
    intraday: 0,
    mtd: 0,
    changePct: 0
  });
  const [offersGenerated, setOffersGenerated] = useState<{
    intraday: number;
    mtd: number;
    breApprovalIntraday: number;
    breApprovalMtd: number;
  }>({
    intraday: 0,
    mtd: 0,
    breApprovalIntraday: 0,
    breApprovalMtd: 0
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  function getCount(
    items: { stage: string; substage: string; count: number }[],
    stage: string,
    substages: string[]
  ) {
    for (const substage of substages) {
      const match = items.find((item) => item.stage === stage && item.substage === substage);
      if (match) return match.count;
    }
    return 0;
  }

  useEffect(() => {
    fetchAlerts()
      .then((data) => {
        setSummary((prev) => ({ ...prev, activeAlerts: Array.isArray(data) ? data.length : 0 }));
      })
      .catch(() => {
        setSummary((prev) => ({ ...prev, activeAlerts: 0 }));
      });
  }, []);

  useEffect(() => {
    const threshold = 5;
    const conversionThreshold = 85;
    Promise.all([fetchFunnelMetrics("intraday"), fetchFunnelMetrics("mtd"), fetchYesterdayMetrics()])
      .then(([daily, mtd, yesterday]) => {
        setLoading(false);
        const mtdMap = new Map<string, number>();
        mtd.items.forEach((item) => {
          mtdMap.set(`${item.stage}::${item.substage}`, item.count);
        });
        const yesterdayMap = new Map<string, number>();
        yesterday.items.forEach((item) => {
          yesterdayMap.set(`${item.stage}::${item.substage}`, item.count);
        });
        const alerts = daily.items
          .map((item) => {
            const key = `${item.stage}::${item.substage}`;
            const mtdTotal = mtdMap.get(key) || 0;
            const deltaPct = mtdTotal > 0 ? ((item.count - mtdTotal) / mtdTotal) * 100 : 0;
            const yesterdayTotal = yesterdayMap.get(key) || 0;
            const deltaYesterday = yesterdayTotal > 0 ? ((item.count - yesterdayTotal) / yesterdayTotal) * 100 : 0;
            return {
              stage: item.stage,
              substage: item.substage,
              daily: item.count,
              mtdTotal,
              deltaPct,
              conversion: item.pct_from_prev,
              deltaYesterday
            };
          })
          .filter(
            (item) =>
              (item.mtdTotal > 0 && item.deltaPct <= -threshold) ||
              (item.deltaYesterday <= -threshold) ||
              (item.conversion > 0 && item.conversion < conversionThreshold)
          )
          .sort((a, b) => a.deltaPct - b.deltaPct)
          .slice(0, 6);
        setCritical(alerts);
      })
      .catch(() => {
        setLoading(false);
        setCritical([]);
      });
  }, []);

  useEffect(() => {
    Promise.all([fetchFunnelMetrics("intraday"), fetchFunnelMetrics("mtd")])
      .then(([daily, mtd]) => {
        const landingViews = getCount(mtd.items, "LANDING_PAGE_VIEW", ["default"]);
        const leadsCreated = getCount(mtd.items, "BASIC_DETAILS_CAPTURED", ["default"]);
        const bureauSuccess = getCount(mtd.items, "BUREAU", ["BUREAU_SUCCESS", "SUCCESS", "default"]);
        const offersGeneratedCount = getCount(mtd.items, "CREDIT_LINE_OFFER_ACCEPTED", ["default"]);
        const leadsClosed = getCount(mtd.items, "LEAD_SUCCESSFULLY_CLOSED", ["default"]);
        setSummary((prev) => ({
          ...prev,
          landingViews,
          leadsCreated,
          bureauSuccess,
          offersGenerated: offersGeneratedCount,
          leadsClosed
        }));
        const dailyStart =
          daily.items.find((item) => item.stage === "BASIC_DETAILS_CAPTURED" && item.substage === "default")?.count || 0;
        const dailyClosed =
          daily.items.find((item) => item.stage === "LEAD_SUCCESSFULLY_CLOSED" && item.substage === "default")?.count || 0;
        const mtdStart =
          mtd.items.find((item) => item.stage === "BASIC_DETAILS_CAPTURED" && item.substage === "default")?.count || 0;
        const mtdClosed =
          mtd.items.find((item) => item.stage === "LEAD_SUCCESSFULLY_CLOSED" && item.substage === "default")?.count || 0;
        const dailyOfferAccepted =
          daily.items.find((item) => item.stage === "CREDIT_LINE_OFFER_ACCEPTED" && item.substage === "default")?.count || 0;
        const mtdOfferAccepted =
          mtd.items.find((item) => item.stage === "CREDIT_LINE_OFFER_ACCEPTED" && item.substage === "default")?.count || 0;
        const dailyBreRequested =
          daily.items.find((item) => item.stage === "BRE" && item.substage === "REQUESTED")?.count || 0;
        const mtdBreRequested =
          mtd.items.find((item) => item.stage === "BRE" && item.substage === "REQUESTED")?.count || 0;
        const dailyBreApproved =
          daily.items.find((item) => item.stage === "LENDER_BRE" && item.substage === "APPROVE_SUCCESS")?.count || 0;
        const mtdBreApproved =
          mtd.items.find((item) => item.stage === "LENDER_BRE" && item.substage === "APPROVE_SUCCESS")?.count || 0;

        setLeadCloseRatio({
          intraday: dailyClosed > 0 ? dailyStart / dailyClosed : 0,
          mtd: mtdClosed > 0 ? mtdStart / mtdClosed : 0
        });
        setOfferAccepted({
          intraday: dailyOfferAccepted,
          mtd: mtdOfferAccepted,
          changePct: mtdOfferAccepted > 0 ? ((dailyOfferAccepted - mtdOfferAccepted) / mtdOfferAccepted) * 100 : 0
        });
        setOffersGenerated({
          intraday: dailyOfferAccepted,
          mtd: mtdOfferAccepted,
          breApprovalIntraday: dailyBreRequested > 0 ? (dailyBreApproved / dailyBreRequested) * 100 : 0,
          breApprovalMtd: mtdBreRequested > 0 ? (mtdBreApproved / mtdBreRequested) * 100 : 0
        });
      })
      .catch(() => {
        setSummary((prev) => ({
          ...prev,
          landingViews: 0,
          leadsCreated: 0,
          bureauSuccess: 0,
          offersGenerated: 0,
          leadsClosed: 0
        }));
        setLeadCloseRatio({ intraday: 0, mtd: 0 });
        setOfferAccepted({ intraday: 0, mtd: 0, changePct: 0 });
        setOffersGenerated({
          intraday: 0,
          mtd: 0,
          breApprovalIntraday: 0,
          breApprovalMtd: 0
        });
      });
  }, []);

  if (error) return <Alert severity="error">{error}</Alert>;
  if (loading) return <Typography>Loading metrics...</Typography>;

  return (
    <Box>
      <Stack spacing={2} sx={{ mb: 3 }}>
        <Typography variant="h2">Onboarding Overview</Typography>
        <Typography color="text.secondary">
          Business & leadership metrics for Paytm Post‑Paid funnel.
        </Typography>
        <FilterBar
          product={product}
          onProductChange={setProduct}
          dateFrom={dateFrom}
          onDateFromChange={setDateFrom}
          dateTo={dateTo}
          onDateToChange={setDateTo}
        />
      </Stack>
      <Grid container spacing={2}>
        <Grid item xs={12} md={4}>
          <StatCard title="Landing Page Views" value={summary.landingViews} helper="February 2026 MTD" />
        </Grid>
        <Grid item xs={12} md={4}>
          <StatCard title="Leads Created" value={summary.leadsCreated} helper="MTD conversion rate" />
        </Grid>
        <Grid item xs={12} md={4}>
          <StatCard title="Bureau Success" value={summary.bureauSuccess} helper="MTD success rate" />
        </Grid>
        <Grid item xs={12} md={4}>
          <StatCard
            title="Offers Generated"
            value={summary.offersGenerated}
            helper={`Intraday: ${numberFormatter.format(offersGenerated.intraday)} | BRE Approval: ${offersGenerated.breApprovalMtd.toFixed(1)}%`}
            tone="info"
          />
        </Grid>
        <Grid item xs={12} md={4}>
          <StatCard title="Leads Closed" value={summary.leadsClosed} helper="Overall closure rate" />
        </Grid>
        <Grid item xs={12} md={4}>
          <StatCard title="Active Alerts" value={summary.activeAlerts} helper="Requires attention" tone="error" />
        </Grid>
      </Grid>

      <Card sx={{ mt: 3 }}>
        <CardContent>
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
            <Stack spacing={0.5}>
              <Typography variant="h3">Critical Alerts Summary</Typography>
              <Typography color="text.secondary">Immediate attention required</Typography>
            </Stack>
            <Button size="small" variant="contained" onClick={onNavigateAlerts}>
              View All →
            </Button>
          </Stack>
          {critical.length === 0 ? (
            <Typography color="text.secondary">No critical drops detected today.</Typography>
          ) : (
            <Grid container spacing={2}>
              {critical.map((item) => (
                <Grid item xs={12} md={6} key={`${item.stage}-${item.substage}`}>
                  <Paper
                    variant="outlined"
                    sx={{ p: 2, borderRadius: 2, borderLeft: "4px solid #ef4444", bgcolor: "#fff7f7" }}
                  >
                    <Chip label="CRITICAL" color="error" size="small" sx={{ mb: 1 }} />
                    <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                      {item.stage} · {item.substage}
                    </Typography>
                    <Typography variant="h4" color="error.main" sx={{ fontWeight: 700 }}>
                      {numberFormatter.format(item.daily)}
                    </Typography>
                    <Typography color="text.secondary">
                      Daily vs MTD Total: {item.deltaPct.toFixed(1)}%
                    </Typography>
                  </Paper>
                </Grid>
              ))}
            </Grid>
          )}
        </CardContent>
      </Card>

      <Card sx={{ mt: 3 }}>
        <CardContent>
          <Typography variant="h3" sx={{ mb: 1 }}>
            Business Performance Highlights
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} md={4}>
              <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
                <Chip label="Strong Performance" color="success" size="small" sx={{ mb: 1 }} />
                <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                  Landing to Lead Conversion
                </Typography>
                <Typography variant="h4" color="success.main" sx={{ fontWeight: 700 }}>
                  {summary.landingViews > 0
                    ? ((summary.leadsCreated / summary.landingViews) * 100).toFixed(1)
                    : "0.0"}
                  %
                </Typography>
                <Typography color="text.secondary">MTD conversion rate</Typography>
              </Paper>
            </Grid>
            <Grid item xs={12} md={4}>
              <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
                <Chip label="Stable Ops" color="info" size="small" sx={{ mb: 1 }} />
                <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                  Bureau Success Rate
                </Typography>
                <Typography variant="h4" color="info.main" sx={{ fontWeight: 700 }}>
                  {summary.leadsCreated > 0
                    ? ((summary.bureauSuccess / summary.leadsCreated) * 100).toFixed(1)
                    : "0.0"}
                  %
                </Typography>
                <Typography color="text.secondary">MTD success rate</Typography>
              </Paper>
            </Grid>
            <Grid item xs={12} md={4}>
              <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
                <Chip label="Revenue Opportunity" color="warning" size="small" sx={{ mb: 1 }} />
                <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                  BRE Approval Rate
                </Typography>
                <Typography variant="h4" color="warning.main" sx={{ fontWeight: 700 }}>
                  {offersGenerated.breApprovalMtd.toFixed(1)}%
                </Typography>
                <Typography color="text.secondary">MTD approval rate</Typography>
              </Paper>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

    </Box>
  );
}

function FunnelTracker() {
  const [product, setProduct] = useState("All");
  const [dateFrom, setDateFrom] = useState<Dayjs | null>(dayjs("2026-02-01"));
  const [dateTo, setDateTo] = useState<Dayjs | null>(dayjs("2026-02-26"));
  const [windowKey, setWindowKey] = useState("mtd");
  const [data, setData] = useState<null | {
    window: string;
    items: {
      stage: string;
      substage: string;
      count: number;
      pct_from_prev: number;
      pct_from_start: number;
      dropoff_count: number;
      dropoff_pct: number;
    }[];
  }>(null);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<{ stage: string; substage: string } | null>(null);
  const [leadItems, setLeadItems] = useState<{ lead_id: string; last_seen: string }[]>([]);
  const [expandedStage, setExpandedStage] = useState<string | null>(null);
  const detailsRef = React.useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    fetchFunnelMetrics(windowKey)
      .then(setData)
      .catch((err) => setError((err as Error).message));
  }, [windowKey]);

  async function loadLeads(stage: string, substage: string) {
    const res = await fetchLeadsByStage(stage, substage, windowKey);
    setSelected({ stage, substage });
    setLeadItems(res.items);
  }

  const keyStageWaterfall = useMemo(() => {
    if (!data) return [];
    const counts = new Map<string, number>();
    data.items.forEach((item) => {
      counts.set(`${item.stage}::${item.substage}`, item.count);
    });
    const nodes = keyStageConfig.map((config) => {
      const count = counts.get(`${config.stage}::${config.substage}`) || 0;
      return { ...config, count };
    });
    let start = nodes[0]?.count || 0;
    let prev = start;
    return nodes.map((node, idx) => {
      const pctFromPrev = prev > 0 ? (node.count / prev) * 100 : 0;
      const pctFromStart = start > 0 ? (node.count / start) * 100 : 0;
      prev = node.count;
      return { ...node, pctFromPrev, pctFromStart, index: idx };
    });
  }, [data]);

  const maxStageCount = useMemo(() => {
    return keyStageWaterfall.reduce((max, stage) => Math.max(max, stage.count), 0);
  }, [keyStageWaterfall]);

  if (error) return <Alert severity="error">{error}</Alert>;
  if (!data) return <Typography>Loading funnel metrics...</Typography>;

  return (
    <Box>
      <Stack spacing={2} sx={{ mb: 2 }}>
        <Typography variant="h2">Funnel Overview</Typography>
        <Typography color="text.secondary">
          Complete funnel journey with base values and conversion rates.
        </Typography>
        <FilterBar
          product={product}
          onProductChange={setProduct}
          dateFrom={dateFrom}
          onDateFromChange={setDateFrom}
          dateTo={dateTo}
          onDateToChange={setDateTo}
        />
        <ToggleButtonGroup
          value={windowKey}
          exclusive
          onChange={(_, value) => value && setWindowKey(value)}
          size="small"
        >
          {windowOptions.map((option) => (
            <ToggleButton key={option.key} value={option.key}>
              {option.label}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
      </Stack>

      <Card>
        <CardContent>
          {keyStageWaterfall.length === 0 ? (
            <Typography color="text.secondary">No funnel data available.</Typography>
          ) : (
            <Stack spacing={1.5}>
              <Typography color="text.secondary">
                Double‑click a stage to view substages.
              </Typography>
              <Box
                sx={{
                  display: "flex",
                  flexDirection: { xs: "column", md: "row" },
                  gap: 3,
                  alignItems: "stretch"
                }}
              >
                <Box
                  sx={{
                    flex: 1,
                    minWidth: 320,
                    display: "flex",
                    justifyContent: "center"
                  }}
                >
                  <svg
                    width="560"
                    height={keyStageWaterfall.length * 70 + (keyStageWaterfall.length - 1) * 8}
                    viewBox={`0 0 560 ${keyStageWaterfall.length * 70 + (keyStageWaterfall.length - 1) * 8}`}
                  >
                    <defs>
                      <filter id="funnelShadow" x="-10%" y="-10%" width="120%" height="130%">
                        <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#1c2d5a" floodOpacity="0.18" />
                      </filter>
                    </defs>
                    {keyStageWaterfall.map((stage, index) => {
                      const colors = ["#4fc3f7", "#8bc34a", "#fbc02d", "#ffb74d", "#ff8a65", "#f06292", "#ba68c8"];
                      const maxWidth = 520;
                      const minWidth = 180;
                      const sliceHeight = 70;
                      const gap = 8;
                      const radius = 14;
                      const scale = (count: number) => {
                        if (maxStageCount === 0) return minWidth;
                        return minWidth + (count / maxStageCount) * (maxWidth - minWidth);
                      };
                      const roundedPath = (cx: number, y: number, topW: number, bottomW: number, h: number) => {
                        const topLeft = cx - topW / 2;
                        const topRight = cx + topW / 2;
                        const bottomLeft = cx - bottomW / 2;
                        const bottomRight = cx + bottomW / 2;
                        const r = Math.min(radius, topW / 2 - 2, bottomW / 2 - 2, h / 2 - 2);
                        return [
                          `M ${topLeft + r} ${y}`,
                          `H ${topRight - r}`,
                          `Q ${topRight} ${y} ${topRight} ${y + r}`,
                          `L ${bottomRight} ${y + h - r}`,
                          `Q ${bottomRight} ${y + h} ${bottomRight - r} ${y + h}`,
                          `H ${bottomLeft + r}`,
                          `Q ${bottomLeft} ${y + h} ${bottomLeft} ${y + h - r}`,
                          `L ${topLeft} ${y + r}`,
                          `Q ${topLeft} ${y} ${topLeft + r} ${y}`,
                          "Z"
                        ].join(" ");
                      };
                      const topW = scale(stage.count);
                      const next = keyStageWaterfall[index + 1];
                      const bottomW = next ? scale(next.count) : Math.max(minWidth * 0.6, topW * 0.7);
                      const cx = 280;
                      const y = index * (sliceHeight + gap);
                      const path = roundedPath(cx, y, topW, bottomW, sliceHeight);
                      const dropPct = index === 0 ? 0 : Math.max(0, 100 - stage.pctFromPrev);
                      return (
                        <g
                          key={stage.label}
                          onDoubleClick={() => {
                            const isExpanded = expandedStage === stage.groupStage;
                            setExpandedStage(isExpanded ? null : stage.groupStage);
                            setTimeout(() => {
                              detailsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
                            }, 0);
                          }}
                          style={{ cursor: "pointer" }}
                        >
                          <path
                            d={path}
                            fill={colors[index % colors.length]}
                            opacity="0.92"
                            filter="url(#funnelShadow)"
                          />
                          <text
                            x={cx}
                            y={y + sliceHeight / 2 - 6}
                            textAnchor="middle"
                            fill="#ffffff"
                            fontSize="13"
                            fontWeight="700"
                          >
                            {stage.label}
                          </text>
                          <text
                            x={cx}
                            y={y + sliceHeight / 2 + 14}
                            textAnchor="middle"
                            fill="#ffffff"
                            fontSize="12"
                          >
                            {numberFormatter.format(stage.count)} · {stage.pctFromPrev.toFixed(1)}% · drop {dropPct.toFixed(1)}%
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </Box>
                <Stack spacing={1.5} sx={{ minWidth: 260 }}>
                  {keyStageWaterfall.map((stage, index) => {
                    const dropPct = index === 0 ? 0 : Math.max(0, 100 - stage.pctFromPrev);
                    return (
                      <Paper
                        key={`${stage.label}-summary`}
                        variant="outlined"
                        sx={{ p: 1.5, borderRadius: 2 }}
                      >
                        <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                          {stage.label}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {numberFormatter.format(stage.count)} leads · {stage.pctFromPrev.toFixed(1)}% vs prev · {stage.pctFromStart.toFixed(1)}% vs start
                        </Typography>
                        <Typography variant="caption" color={dropPct >= 20 ? "error.main" : "text.secondary"}>
                          Funnel drop: {dropPct.toFixed(1)}%
                        </Typography>
                      </Paper>
                    );
                  })}
                </Stack>
              </Box>
            </Stack>
          )}
        </CardContent>
      </Card>

      <Stack spacing={2} sx={{ mt: 2 }} ref={detailsRef}>
        {keyStageWaterfall.map((stage) => {
          const isExpanded = expandedStage === stage.groupStage;
          return isExpanded ? (
            <Card key={`${stage.groupStage}-details`}>
              <CardContent>
                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                  <Typography variant="h3">{stage.groupStage} Substages</Typography>
                  <Button variant="outlined" onClick={() => setExpandedStage(null)}>
                    Collapse
                  </Button>
                </Stack>
                <TableContainer component={Paper} variant="outlined">
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Substage</TableCell>
                        <TableCell align="right">Count</TableCell>
                        <TableCell align="right">% of Stage</TableCell>
                        <TableCell align="right">% vs Start</TableCell>
                        <TableCell>Action</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {data?.items
                        .filter((item) => item.stage === stage.groupStage)
                        .map((item) => {
                          const stageTotal = keyStageWaterfall.find((node) => node.groupStage === stage.groupStage)?.count || 0;
                          const pctOfStage = stageTotal > 0 ? (item.count / stageTotal) * 100 : 0;
                        const failure = isFailureSubstage(item.substage);
                        return (
                          <TableRow key={`${stage.groupStage}-${item.substage}`} sx={failure ? { bgcolor: "rgba(229,57,53,0.06)" } : undefined}>
                            <TableCell>{item.substage}</TableCell>
                            <TableCell align="right">{numberFormatter.format(item.count)}</TableCell>
                            <TableCell align="right">
                              <Chip label={`${pctOfStage.toFixed(1)}%`} size="small" />
                            </TableCell>
                            <TableCell align="right">
                              <Chip label={`${item.pct_from_start.toFixed(1)}%`} size="small" color="primary" variant="outlined" />
                            </TableCell>
                            <TableCell>
                              <Button size="small" variant="contained" onClick={() => loadLeads(item.stage, item.substage)}>
                                View Leads
                              </Button>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </TableContainer>
              </CardContent>
            </Card>
          ) : null;
        })}
      </Stack>

      {selected ? (
        <Card sx={{ mt: 2 }}>
          <CardContent>
            <Typography variant="h3">Lead IDs at {selected.stage}</Typography>
            {leadItems.length === 0 ? (
              <Typography color="text.secondary" sx={{ mt: 1 }}>
                No leads found.
              </Typography>
            ) : (
              <Stack spacing={0.5} sx={{ mt: 1 }}>
                {leadItems.map((lead) => (
                  <Typography key={lead.lead_id}>
                    {lead.lead_id} · last seen {lead.last_seen}
                  </Typography>
                ))}
              </Stack>
            )}
          </CardContent>
        </Card>
      ) : null}
    </Box>
  );
}

function SubStageDeepDive({ onNavigateLead }: { onNavigateLead: (leadId: string) => void }) {
  const [product, setProduct] = useState("All");
  const [dateFrom, setDateFrom] = useState<Dayjs | null>(dayjs("2026-02-01"));
  const [dateTo, setDateTo] = useState<Dayjs | null>(dayjs("2026-02-26"));
  const [windowKey, setWindowKey] = useState("mtd");
  const [data, setData] = useState<null | {
    window: string;
    items: {
      stage: string;
      substage: string;
      count: number;
      pct_from_prev: number;
      pct_from_start: number;
      dropoff_count: number;
      dropoff_pct: number;
    }[];
  }>(null);
  const [error, setError] = useState("");
  const [leadItems, setLeadItems] = useState<{ lead_id: string; last_seen: string }[]>([]);
  const [leadLoading, setLeadLoading] = useState(false);
  const [leadStage, setLeadStage] = useState<{ stage: string; substage: string } | null>(null);
  const [stageFilter, setStageFilter] = useState<string>("");
  const [substageFilter, setSubstageFilter] = useState<string>("");
  const [expandedHealth, setExpandedHealth] = useState<{ stage: string; substage: string } | null>(null);
  const [healthData, setHealthData] = useState<{
    apis: { api_name: string; p99_ms?: number; p95_ms?: number; avg_response_ms?: number; avg_screen_time_ms?: number; sample_count: number }[];
  } | null>(null);
  const [healthLoading, setHealthLoading] = useState(false);
  const [kibanaBase] = useState(localStorage.getItem("kibanaBase") || "");
  const [leadAssistBase] = useState(localStorage.getItem("leadAssistBase") || "");
  const prefillRef = React.useRef(false);

  const healthFetchKeyRef = React.useRef<string | null>(null);

  async function toggleHealthExpand(stage: string, substage: string) {
    const key = `${stage}::${substage}`;
    const current = expandedHealth ? `${expandedHealth.stage}::${expandedHealth.substage}` : null;
    if (current === key) {
      setExpandedHealth(null);
      setHealthData(null);
      healthFetchKeyRef.current = null;
      return;
    }
    setExpandedHealth({ stage, substage });
    setHealthLoading(true);
    setHealthData(null);
    healthFetchKeyRef.current = key;
    try {
      const res = await fetchSubstageObservability(stage, substage, windowKey);
      if (healthFetchKeyRef.current === key) {
        setHealthData(res);
      }
    } catch {
      if (healthFetchKeyRef.current === key) {
        setHealthData({ apis: [] });
      }
    } finally {
      if (healthFetchKeyRef.current === key) {
        setHealthLoading(false);
      }
    }
  }

  useEffect(() => {
    fetchFunnelMetrics(windowKey)
      .then(setData)
      .catch((err) => setError((err as Error).message));
  }, [windowKey]);

  useEffect(() => {
    if (!expandedHealth) return;
    const stage = expandedHealth.stage;
    const substage = expandedHealth.substage;
    setHealthLoading(true);
    const key = `${stage}::${substage}`;
    healthFetchKeyRef.current = key;
    fetchSubstageObservability(stage, substage, windowKey)
      .then((res) => {
        if (healthFetchKeyRef.current === key) setHealthData(res);
      })
      .catch(() => {
        if (healthFetchKeyRef.current === key) setHealthData({ apis: [] });
      })
      .finally(() => {
        if (healthFetchKeyRef.current === key) setHealthLoading(false);
      });
    // Only refetch when windowKey changes; skip initial run when expandedHealth is just set (handled by toggleHealthExpand)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [windowKey]);

  async function loadLeads(stage: string, substage: string) {
    setLeadLoading(true);
    setLeadStage({ stage, substage });
    setStageFilter(stage);
    setSubstageFilter(substage);
    try {
      const res = await fetchLeadsByStage(stage, substage, windowKey);
      setLeadItems(res.items || []);
    } finally {
      setLeadLoading(false);
    }
  }

  const rows = useMemo(() => {
    if (!data) return [];
    const items = [...data.items];
    const filtered = items.filter((item) => {
      if (stageFilter && item.stage !== stageFilter) return false;
      if (substageFilter && item.substage !== substageFilter) return false;
      return true;
    });
    return filtered.sort((a, b) => b.count - a.count);
  }, [data, stageFilter, substageFilter]);

  useEffect(() => {
    if (prefillRef.current || rows.length === 0) return;
    const storedStage = localStorage.getItem("substageStage") || "";
    const storedSubstage = localStorage.getItem("substageSubstage") || "";
    if (!storedStage || !storedSubstage) return;
    const match = rows.find((item) => item.stage === storedStage && item.substage === storedSubstage);
    if (!match) return;
    prefillRef.current = true;
    setStageFilter(match.stage);
    setSubstageFilter(match.substage);
    loadLeads(match.stage, match.substage);
  }, [rows]);

  if (error) return <Alert severity="error">{error}</Alert>;
  if (!data) return <Typography>Loading substage analytics...</Typography>;

  return (
    <Box>
      <Stack spacing={2} sx={{ mb: 2 }}>
        <Typography variant="h2">Sub-Stage Deep Dive</Typography>
        <Typography color="text.secondary">Critical substages for actionable debugging.</Typography>
        <FilterBar
          product={product}
          onProductChange={setProduct}
          dateFrom={dateFrom}
          onDateFromChange={setDateFrom}
          dateTo={dateTo}
          onDateToChange={setDateTo}
        />
        <ToggleButtonGroup
          value={windowKey}
          exclusive
          onChange={(_, value) => value && setWindowKey(value)}
          size="small"
        >
          {windowOptions.map((option) => (
            <ToggleButton key={option.key} value={option.key}>
              {option.label}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
      </Stack>
      <TableContainer component={Paper}>
        <Stack
          direction={{ xs: "column", md: "row" }}
          spacing={1}
          alignItems={{ xs: "flex-start", md: "center" }}
          sx={{ px: 2, pt: 2 }}
        >
          <Stack direction={{ xs: "column", md: "row" }} spacing={1} alignItems={{ xs: "stretch", md: "center" }}>
            <FormControl size="small" sx={{ minWidth: 200 }}>
              <InputLabel>Stage</InputLabel>
              <Select
                value={stageFilter}
                label="Stage"
                onChange={(e) => {
                  const value = String(e.target.value);
                  setStageFilter(value);
                  if (!value) {
                    setSubstageFilter("");
                  }
                }}
              >
                <MenuItem value="">All</MenuItem>
                {[...new Set((data?.items || []).map((item) => item.stage))].map((stage) => (
                  <MenuItem key={stage} value={stage}>
                    {stage}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl size="small" sx={{ minWidth: 240 }}>
              <InputLabel>Substage</InputLabel>
              <Select
                value={substageFilter}
                label="Substage"
                onChange={(e) => setSubstageFilter(String(e.target.value))}
              >
                <MenuItem value="">All</MenuItem>
                {(data?.items || [])
                  .filter((item) => (stageFilter ? item.stage === stageFilter : true))
                  .map((item) => item.substage)
                  .filter((value, index, self) => self.indexOf(value) === index)
                  .map((substage) => (
                    <MenuItem key={substage} value={substage}>
                      {substage}
                    </MenuItem>
                  ))}
              </Select>
            </FormControl>
          </Stack>
          {(stageFilter || substageFilter) && (
            <Button
              size="small"
              variant="outlined"
              onClick={() => {
                setStageFilter("");
                setSubstageFilter("");
              }}
            >
              Clear filter
            </Button>
          )}
        </Stack>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell padding="checkbox" sx={{ width: 48 }} />
              <TableCell>Category</TableCell>
              <TableCell sx={{ maxWidth: 240, whiteSpace: "normal" }}>Sub-stage</TableCell>
              <TableCell align="right">Count</TableCell>
              <TableCell align="right">Conversion %</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Action</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((item) => {
              const isHealthExpanded = expandedHealth?.stage === item.stage && expandedHealth?.substage === item.substage;
              return (
                <React.Fragment key={`${item.stage}-${item.substage}`}>
                  <TableRow>
                    <TableCell padding="checkbox" sx={{ width: 48 }}>
                      <IconButton
                        size="small"
                        onClick={() => toggleHealthExpand(item.stage, item.substage)}
                        aria-label={isHealthExpanded ? "collapse API health" : "expand API health"}
                        title="API health & observability"
                      >
                        {isHealthExpanded ? <ExpandLess /> : <ExpandMore />}
                      </IconButton>
                    </TableCell>
                    <TableCell sx={{ maxWidth: 200, whiteSpace: "normal" }}>{item.stage}</TableCell>
                    <TableCell sx={{ maxWidth: 240, whiteSpace: "normal" }}>{item.substage}</TableCell>
                    <TableCell align="right">{numberFormatter.format(item.count)}</TableCell>
                    <TableCell align="right">{item.pct_from_prev.toFixed(2)}%</TableCell>
                    <TableCell>
                      {isFailureSubstage(item.substage) ? (
                        <Chip label="CRITICAL" color="error" size="small" />
                      ) : item.pct_from_prev < 90 ? (
                        <Chip label="MONITOR" color="warning" size="small" />
                      ) : (
                        <Chip label="OK" color="success" size="small" />
                      )}
                    </TableCell>
                    <TableCell>
                      <Button size="small" variant="contained" onClick={() => loadLeads(item.stage, item.substage)}>
                        Debug
                      </Button>
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell colSpan={7} sx={{ py: 0, borderBottom: isHealthExpanded ? undefined : "none" }}>
                      <Collapse in={isHealthExpanded} timeout="auto" unmountOnExit>
                        <Box sx={{ px: 2, py: 1.5, bgcolor: "action.hover" }}>
                          <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>
                            API Health & Observability
                          </Typography>
                          {healthLoading ? (
                            <Typography color="text.secondary" variant="body2">
                              Loading metrics...
                            </Typography>
                          ) : healthData?.apis && healthData.apis.length > 0 ? (
                            <Table size="small" sx={{ maxWidth: 640 }}>
                              <TableHead>
                                <TableRow>
                                  <TableCell>API</TableCell>
                                  <TableCell align="right">P99 (ms)</TableCell>
                                  <TableCell align="right">P95 (ms)</TableCell>
                                  <TableCell align="right">Avg (ms)</TableCell>
                                  <TableCell align="right">Screen Time (ms)</TableCell>
                                  <TableCell align="right">Samples</TableCell>
                                </TableRow>
                              </TableHead>
                              <TableBody>
                                {healthData.apis.map((api) => (
                                  <TableRow key={api.api_name}>
                                    <TableCell>{api.api_name}</TableCell>
                                    <TableCell align="right">{api.p99_ms != null ? api.p99_ms.toFixed(0) : "—"}</TableCell>
                                    <TableCell align="right">{api.p95_ms != null ? api.p95_ms.toFixed(0) : "—"}</TableCell>
                                    <TableCell align="right">{api.avg_response_ms != null ? api.avg_response_ms.toFixed(0) : "—"}</TableCell>
                                    <TableCell align="right">{api.avg_screen_time_ms != null ? api.avg_screen_time_ms.toFixed(0) : "—"}</TableCell>
                                    <TableCell align="right">{api.sample_count}</TableCell>
                                  </TableRow>
                                ))}
                              </TableBody>
                            </Table>
                          ) : (
                            <Typography color="text.secondary" variant="body2">
                              No API metrics configured for this substage.
                            </Typography>
                          )}
                        </Box>
                      </Collapse>
                    </TableCell>
                  </TableRow>
                </React.Fragment>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
      <Card sx={{ mt: 2 }}>
        <CardContent>
          <Typography variant="h3">Issue Lead IDs</Typography>
          {leadStage ? (
            <Typography color="text.secondary" sx={{ mb: 1 }}>
              {leadStage.stage} · {leadStage.substage}
            </Typography>
          ) : null}
          {leadLoading ? (
            <Typography color="text.secondary">Loading leads...</Typography>
          ) : leadItems.length === 0 ? (
            <Typography color="text.secondary">Select a sub-stage to load leads.</Typography>
          ) : (
            <Stack spacing={0.5} sx={{ mt: 1 }}>
              {leadItems.map((lead) => (
                <Stack key={lead.lead_id} direction="row" spacing={2} alignItems="center">
                  <Typography>{lead.lead_id} · last seen {lead.last_seen}</Typography>
                  <Button size="small" onClick={() => onNavigateLead(lead.lead_id)}>
                    Open Lead Deep Dive
                  </Button>
                  {kibanaBase ? (
                    <Link href={`${kibanaBase}${lead.lead_id}`} target="_blank" rel="noreferrer">
                      Kibana
                    </Link>
                  ) : (
                    <Typography color="text.secondary" variant="caption">
                      Set Kibana base
                    </Typography>
                  )}
                  {leadAssistBase ? (
                    <Button size="small" variant="outlined" onClick={() => onNavigateLead(lead.lead_id)}>
                      Mock Screen
                    </Button>
                  ) : (
                    <Typography color="text.secondary" variant="caption">
                      Set Lead Assist base
                    </Typography>
                  )}
                </Stack>
              ))}
            </Stack>
          )}
        </CardContent>
      </Card>
    </Box>
  );
}

function Dropoffs({
  onNavigateLead,
  onNavigateStuck
}: {
  onNavigateLead: (leadId: string) => void;
  onNavigateStuck: (stage: string, substage: string, hours: number) => void;
}) {
  const [windowKey, setWindowKey] = useState("mtd");
  const [data, setData] = useState<null | {
    window: string;
    items: {
      stage: string;
      substage: string;
      prev_count: number;
      count: number;
      dropoff_count: number;
      dropoff_pct: number;
    }[];
  }>(null);
  const [error, setError] = useState("");
  const [stuckStage, setStuckStage] = useState<{ stage: string; substage: string } | null>(null);
  const [stuckLeads, setStuckLeads] = useState<
    { lead_id: string; stage: string; substage: string; last_seen: string }[]
  >([]);
  const [stuckHours, setStuckHours] = useState<number>(24);
  const [stuckLoading, setStuckLoading] = useState(false);
  const stuckSectionRef = React.useRef<HTMLDivElement | null>(null);
  const autoLoadedRef = React.useRef(false);
  const [kibanaBase] = useState(localStorage.getItem("kibanaBase") || "");
  const [leadAssistBase] = useState(localStorage.getItem("leadAssistBase") || "");

  useEffect(() => {
    fetchDropoffs(windowKey)
      .then(setData)
      .catch((err) => setError((err as Error).message));
  }, [windowKey]);

  useEffect(() => {
    autoLoadedRef.current = false;
  }, [windowKey]);

  async function loadStuck(stage: string, substage: string) {
    setStuckStage({ stage, substage });
    setStuckLoading(true);
    try {
      const res = await fetchStuckLeads(stage, substage, stuckHours);
      setStuckLeads(res.items || []);
      setTimeout(() => {
        stuckSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 0);
    } finally {
      setStuckLoading(false);
    }
  }

  useEffect(() => {
    if (!data || autoLoadedRef.current) return;
    const preferred = data.items.find(
      (item) => item.stage === "BASIC_DETAILS_CAPTURED" && item.substage === "PAN Pre-fill"
    );
    if (preferred) {
      autoLoadedRef.current = true;
      loadStuck(preferred.stage, preferred.substage);
    }
  }, [data]);

  const dropItems = useMemo(() => {
    if (!data) return [];
    return data.items.filter((item) => !isSuccessStage(item.stage, item.substage));
  }, [data]);

  if (error) return <Alert severity="error">{error}</Alert>;
  if (!data) return <Typography>Loading drop-offs...</Typography>;

  return (
    <Box>
      <Stack spacing={2} sx={{ mb: 2 }}>
        <Typography variant="h2">Drop‑off Hotspots</Typography>
        <Typography color="text.secondary">Stages with the highest leakage for quick action.</Typography>
        <ToggleButtonGroup
          value={windowKey}
          exclusive
          onChange={(_, value) => value && setWindowKey(value)}
          size="small"
        >
          {windowOptions.map((option) => (
            <ToggleButton key={option.key} value={option.key}>
              {option.label}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
      </Stack>
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Stage</TableCell>
              <TableCell align="right">Prev Count</TableCell>
              <TableCell align="right">Count</TableCell>
              <TableCell align="right">Drop‑off</TableCell>
              <TableCell>Stuck Leads</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {dropItems.map((item, idx) => (
              <React.Fragment key={`${item.stage}-${idx}`}>
                <TableRow
                  hover
                  sx={{ cursor: "pointer" }}
                  onClick={() => loadStuck(item.stage, item.substage)}
                >
                  <TableCell>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <WarningAmberRounded fontSize="small" color="warning" />
                      <Typography>{item.stage} · {item.substage}</Typography>
                    </Stack>
                  </TableCell>
                  <TableCell align="right">{numberFormatter.format(item.prev_count)}</TableCell>
                  <TableCell align="right">{numberFormatter.format(item.count)}</TableCell>
                  <TableCell align="right">
                    <Chip
                      label={`${numberFormatter.format(item.dropoff_count)} (${item.dropoff_pct.toFixed(1)}%)`}
                      color="warning"
                      variant="outlined"
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <Button
                      size="small"
                      variant="contained"
                      onClick={(event) => {
                        event.stopPropagation();
                        loadStuck(item.stage, item.substage);
                      }}
                    >
                      Show stuck leads
                    </Button>
                  </TableCell>
                </TableRow>
                {stuckStage &&
                stuckStage.stage === item.stage &&
                stuckStage.substage === item.substage ? (
                  <TableRow>
                    <TableCell colSpan={5}>
                      <Stack spacing={1} sx={{ py: 1 }}>
                        <Stack direction="row" spacing={2} alignItems="center">
                          <Typography variant="subtitle2">Stuck Lead IDs</Typography>
                        <Button
                          size="small"
                          variant="outlined"
                          onClick={() => onNavigateStuck(item.stage, item.substage, stuckHours)}
                        >
                          Open in Sub-Stage Deep Dive
                        </Button>
                        </Stack>
                        {stuckLoading ? (
                          <Typography color="text.secondary">Loading stuck leads...</Typography>
                        ) : stuckLeads.length === 0 ? (
                          <Typography color="text.secondary">No stuck leads for this substage.</Typography>
                        ) : (
                          <Stack spacing={0.5}>
                            {stuckLeads.map((lead) => (
                              <Stack key={lead.lead_id} direction="row" spacing={2} alignItems="center">
                                <Typography>
                                  {lead.lead_id} · last seen {lead.last_seen}
                                </Typography>
                                <Button size="small" onClick={() => onNavigateLead(lead.lead_id)}>
                                  Open Lead Deep Dive
                                </Button>
                                {kibanaBase ? (
                                  <Link href={`${kibanaBase}${lead.lead_id}`} target="_blank" rel="noreferrer">
                                    Kibana
                                  </Link>
                                ) : (
                                  <Typography color="text.secondary" variant="caption">
                                    Set Kibana base
                                  </Typography>
                                )}
                                {leadAssistBase ? (
                                  <Button size="small" variant="outlined" onClick={() => onNavigateLead(lead.lead_id)}>
                                    Mock Screen
                                  </Button>
                                ) : (
                                  <Typography color="text.secondary" variant="caption">
                                    Set Lead Assist base
                                  </Typography>
                                )}
                              </Stack>
                            ))}
                          </Stack>
                        )}
                      </Stack>
                    </TableCell>
                  </TableRow>
                ) : null}
              </React.Fragment>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Card sx={{ mt: 2 }} ref={stuckSectionRef}>
        <CardContent>
          <Stack direction={{ xs: "column", md: "row" }} spacing={2} alignItems="center">
            <Typography variant="h3">Stuck Lead IDs (Quick View)</Typography>
            <TextField
              label="Hours threshold"
              type="number"
              inputProps={{ min: 1 }}
              value={stuckHours}
              onChange={(e) => setStuckHours(Number(e.target.value))}
              size="small"
              sx={{ maxWidth: 160 }}
            />
            {stuckStage ? (
              <Chip
                label={`${stuckStage.stage} · ${stuckStage.substage}`}
                color="secondary"
                variant="outlined"
                size="small"
              />
            ) : null}
            {stuckStage ? (
              <Button
                size="small"
                variant="outlined"
                onClick={() => onNavigateStuck(stuckStage.stage, stuckStage.substage, stuckHours)}
              >
                Open in Sub-Stage Deep Dive
              </Button>
            ) : null}
          </Stack>
          {stuckLoading ? (
            <Typography color="text.secondary" sx={{ mt: 2 }}>
              Loading stuck leads...
            </Typography>
          ) : stuckStage && stuckLeads.length === 0 ? (
            <Typography color="text.secondary" sx={{ mt: 2 }}>
              No stuck leads for this stage/substage.
            </Typography>
          ) : stuckLeads.length > 0 ? (
            <Stack spacing={0.5} sx={{ mt: 2 }}>
              {stuckLeads.map((lead) => (
                <Stack key={lead.lead_id} direction="row" spacing={2} alignItems="center">
                  <Typography>
                    {lead.lead_id} · last seen {lead.last_seen}
                  </Typography>
                  <Button size="small" onClick={() => onNavigateLead(lead.lead_id)}>
                    Open Lead Deep Dive
                  </Button>
                  {kibanaBase ? (
                    <Link href={`${kibanaBase}${lead.lead_id}`} target="_blank" rel="noreferrer">
                      Kibana
                    </Link>
                  ) : (
                    <Typography color="text.secondary" variant="caption">
                      Set Kibana base
                    </Typography>
                  )}
                  {leadAssistBase ? (
                    <Button size="small" variant="outlined" onClick={() => onNavigateLead(lead.lead_id)}>
                      Mock Screen
                    </Button>
                  ) : (
                    <Typography color="text.secondary" variant="caption">
                      Set Lead Assist base
                    </Typography>
                  )}
                </Stack>
              ))}
            </Stack>
          ) : (
            <Typography color="text.secondary" sx={{ mt: 2 }}>
              Select a row above to load stuck lead IDs.
            </Typography>
          )}
        </CardContent>
      </Card>
    </Box>
  );
}

function FilterBar({
  product,
  onProductChange,
  dateFrom,
  onDateFromChange,
  dateTo,
  onDateToChange
}: {
  product: string;
  onProductChange: (value: string) => void;
  dateFrom: Dayjs | null;
  onDateFromChange: (value: Dayjs | null) => void;
  dateTo: Dayjs | null;
  onDateToChange: (value: Dayjs | null) => void;
}) {
  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Stack direction={{ xs: "column", md: "row" }} spacing={2} alignItems={{ xs: "stretch", md: "center" }}>
        <FormControl sx={{ minWidth: 240 }}>
          <InputLabel>Lending Product</InputLabel>
          <Select value={product} label="Lending Product" onChange={(e) => onProductChange(String(e.target.value))}>
            <MenuItem value="All">All</MenuItem>
            <MenuItem value="SSFB-CLOU">SSFB-CLOU</MenuItem>
            <MenuItem value="JANA-CLOU">JANA-CLOU</MenuItem>
          </Select>
        </FormControl>
        <DatePicker
          label="From"
          value={dateFrom}
          onChange={(value) => onDateFromChange(value)}
          slotProps={{ textField: { sx: { minWidth: 200 } } }}
        />
        <DatePicker
          label="To"
          value={dateTo}
          onChange={(value) => onDateToChange(value)}
          slotProps={{ textField: { sx: { minWidth: 200 } } }}
        />
      </Stack>
    </LocalizationProvider>
  );
}

function Alerts({ onNavigateLead }: { onNavigateLead: (leadId: string) => void }) {
  const [alerts, setAlerts] = useState<
    { id: number; metric: string; current: number; average: number; pct_change: number; severity: string; created_at: string }[]
  >([]);
  const [error, setError] = useState("");
  const [selectedAlert, setSelectedAlert] = useState<null | { stage: string; substage: string }>(null);
  const [critical, setCritical] = useState<
    {
      stage: string;
      substage: string;
      daily: number;
      mtdTotal: number;
      deltaPct: number;
      conversion: number;
      deltaYesterday: number;
    }[]
  >([]);
  const [leadItems, setLeadItems] = useState<{ lead_id: string; last_seen: string }[]>([]);
  const [leadLoading, setLeadLoading] = useState(false);
  const [leadError, setLeadError] = useState("");
  const [kibanaBase] = useState(localStorage.getItem("kibanaBase") || "");
  const [leadAssistBase] = useState(localStorage.getItem("leadAssistBase") || "");
  const detailsRef = React.useRef<HTMLDivElement | null>(null);

  async function refresh() {
    try {
      const data = await fetchAlerts();
      setAlerts(Array.isArray(data) ? data : []);
    } catch (err) {
      setError((err as Error).message);
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  useEffect(() => {
    const threshold = 5;
    const conversionThreshold = 85;
    Promise.all([fetchFunnelMetrics("intraday"), fetchFunnelMetrics("mtd"), fetchYesterdayMetrics()])
      .then(([daily, mtd, yesterday]) => {
        const mtdMap = new Map<string, number>();
        mtd.items.forEach((item) => {
          mtdMap.set(`${item.stage}::${item.substage}`, item.count);
        });
        const yesterdayMap = new Map<string, number>();
        yesterday.items.forEach((item) => {
          yesterdayMap.set(`${item.stage}::${item.substage}`, item.count);
        });
        const items = daily.items
          .map((item) => {
            const key = `${item.stage}::${item.substage}`;
            const mtdTotal = mtdMap.get(key) || 0;
            const deltaPct = mtdTotal > 0 ? ((item.count - mtdTotal) / mtdTotal) * 100 : 0;
            const yesterdayTotal = yesterdayMap.get(key) || 0;
            const deltaYesterday = yesterdayTotal > 0 ? ((item.count - yesterdayTotal) / yesterdayTotal) * 100 : 0;
            return {
              stage: item.stage,
              substage: item.substage,
              daily: item.count,
              mtdTotal,
              deltaPct,
              conversion: item.pct_from_prev,
              deltaYesterday
            };
          })
          .filter(
            (item) =>
              (item.mtdTotal > 0 && item.deltaPct <= -threshold) ||
              (item.deltaYesterday <= -threshold) ||
              (item.conversion > 0 && item.conversion < conversionThreshold)
          )
          .sort((a, b) => a.deltaPct - b.deltaPct)
          .slice(0, 6);
        setCritical(items);
      })
      .catch(() => setCritical([]));
  }, []);

  async function handleRun() {
    setError("");
    try {
      await runAlerts();
      await refresh();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
        <Stack spacing={0.5}>
          <Typography variant="h2">Alerts Monitor</Typography>
          <Typography color="text.secondary">Substage spikes and anomalies needing action.</Typography>
        </Stack>
        <Button variant="contained" onClick={handleRun}>
          Run Alert Detection
        </Button>
      </Stack>
      {error ? <Alert severity="error">{error}</Alert> : null}
      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
            <Typography variant="h3">Critical Alerts Summary</Typography>
            <Chip label="Daily vs MTD Total" color="error" variant="outlined" size="small" />
          </Stack>
          {critical.length === 0 ? (
            <Typography color="text.secondary">No critical drops detected today.</Typography>
          ) : (
            <List>
              {critical.map((item) => (
                <ListItem key={`${item.stage}-${item.substage}`} divider>
                  <ListItemText
                    primary={`${item.stage} · ${item.substage}`}
                    secondary={`Daily: ${numberFormatter.format(item.daily)} | MTD Total: ${numberFormatter.format(
                      item.mtdTotal
                    )}`}
                  />
                  <Chip label={`${item.deltaPct.toFixed(1)}%`} color="error" size="small" variant="outlined" />
                  <Button
                    size="small"
                    sx={{ ml: 2 }}
                    onClick={() => {
                      setSelectedAlert({ stage: item.stage, substage: item.substage });
                      setLeadError("");
                      setLeadLoading(true);
                      fetchLeadsByStage(item.stage, item.substage || "default", "intraday")
                        .then((res) => setLeadItems(res.items || []))
                        .catch((err) => {
                          setLeadItems([]);
                          setLeadError((err as Error).message);
                        })
                        .finally(() => {
                          setLeadLoading(false);
                          setTimeout(() => {
                            detailsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
                          }, 0);
                        });
                    }}
                  >
                    View Leads
                  </Button>
                </ListItem>
              ))}
            </List>
          )}
        </CardContent>
      </Card>

      {alerts.length === 0 ? (
        <Card>
          <CardContent>
            <Typography variant="h3">No alerts detected</Typography>
            <Typography color="text.secondary">Metrics are within expected ranges.</Typography>
          </CardContent>
        </Card>
      ) : (
        <Grid container spacing={2}>
          <Grid item xs={12} md={7}>
            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Metric</TableCell>
                    <TableCell align="right">Current</TableCell>
                    <TableCell align="right">Avg</TableCell>
                    <TableCell align="right">Change %</TableCell>
                    <TableCell>Severity</TableCell>
                    <TableCell>Created</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {alerts.map((alert, idx) => {
                    const [stage, substage] = alert.metric.split("::");
                    return (
                      <TableRow
                        key={`${alert.id}-${idx}`}
                        hover
                        onClick={() => {
                          setSelectedAlert({ stage, substage });
                          setLeadError("");
                          setLeadLoading(true);
                          fetchLeadsByStage(stage, substage || "default", "intraday")
                            .then((res) => setLeadItems(res.items || []))
                            .catch((err) => {
                              setLeadItems([]);
                              setLeadError((err as Error).message);
                            })
                            .finally(() => setLeadLoading(false));
                        }}
                        sx={{ cursor: "pointer" }}
                      >
                        <TableCell>{alert.metric}</TableCell>
                        <TableCell align="right">{numberFormatter.format(alert.current)}</TableCell>
                        <TableCell align="right">{numberFormatter.format(alert.average)}</TableCell>
                        <TableCell align="right">
                          <Chip label={`${alert.pct_change.toFixed(1)}%`} color={severityColor(alert.severity)} size="small" />
                        </TableCell>
                        <TableCell>
                          <Chip label={alert.severity} color={severityColor(alert.severity)} size="small" variant="outlined" />
                        </TableCell>
                        <TableCell>{alert.created_at}</TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          </Grid>
          <Grid item xs={12} md={5} ref={detailsRef}>
            <Card>
              <CardContent>
                <Typography variant="h3">Drop‑off Resolution</Typography>
                <Typography color="text.secondary" sx={{ mb: 2 }}>
                  Select an alert to view the user app screen flow.
                </Typography>
                {selectedAlert ? (
                  <>
                    <MockScreen stage={selectedAlert.stage} substage={selectedAlert.substage} />
                    <Divider sx={{ my: 2 }} />
                    <Typography variant="subtitle1">Lead IDs (intraday)</Typography>
                    {leadLoading ? (
                      <Typography color="text.secondary">Loading leads...</Typography>
                    ) : leadError ? (
                      <Alert severity="error">{leadError}</Alert>
                    ) : leadItems.length === 0 ? (
                      <Typography color="text.secondary">No leads found for this alert.</Typography>
                    ) : (
                      <Stack spacing={1} sx={{ mt: 1 }}>
                        {leadItems.map((lead) => (
                          <Stack key={lead.lead_id} direction="row" spacing={2} alignItems="center">
                            <Typography>
                              {lead.lead_id} · last seen {lead.last_seen}
                            </Typography>
                            <Button size="small" onClick={() => onNavigateLead(lead.lead_id)}>
                              Open Lead Deep Dive
                            </Button>
                            {kibanaBase ? (
                              <Link href={`${kibanaBase}${lead.lead_id}`} target="_blank" rel="noreferrer">
                                Kibana
                              </Link>
                            ) : (
                              <Typography color="text.secondary" variant="caption">
                                Set Kibana base
                              </Typography>
                            )}
                            {leadAssistBase ? (
                              <Button size="small" variant="outlined" onClick={() => onNavigateLead(lead.lead_id)}>
                                Mock Screen
                              </Button>
                            ) : (
                              <Typography color="text.secondary" variant="caption">
                                Set Lead Assist base
                              </Typography>
                            )}
                          </Stack>
                        ))}
                      </Stack>
                    )}
                  </>
                ) : (
                  <Typography color="text.secondary">No alert selected.</Typography>
                )}
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}
    </Box>
  );
}

function Notifications() {
  const [notes, setNotes] = useState<
    { id: number; type: string; message: string; severity: string; created_at: string; read: boolean }[]
  >([]);
  const [error, setError] = useState("");

  async function refresh() {
    try {
      const data = await fetchNotifications();
      setNotes(data);
    } catch (err) {
      setError((err as Error).message);
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  async function markRead(id: number) {
    await markNotificationRead(id);
    await refresh();
  }

  return (
    <Box>
      <Typography variant="h2" sx={{ mb: 2 }}>
        Notifications
      </Typography>
      {error ? <Alert severity="error">{error}</Alert> : null}
      <Stack spacing={1}>
        {notes.map((note) => (
          <Paper key={note.id} sx={{ p: 2, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <Stack spacing={0.5}>
              <Chip label={note.severity} color={severityColor(note.severity)} size="small" sx={{ alignSelf: "flex-start" }} />
              <Typography>{note.message}</Typography>
              <Typography variant="caption" color="text.secondary">
                {note.created_at}
              </Typography>
            </Stack>
            {!note.read ? (
              <Button size="small" variant="outlined" onClick={() => markRead(note.id)}>
                Mark read
              </Button>
            ) : (
              <Chip label="Read" size="small" />
            )}
          </Paper>
        ))}
      </Stack>
    </Box>
  );
}

function StuckLeads({ onNavigateLead }: { onNavigateLead: (leadId: string) => void }) {
  const [stages, setStages] = useState<{ stage: string; substage: string }[]>([]);
  const [selectedStage, setSelectedStage] = useState<string>("");
  const [selectedSubstage, setSelectedSubstage] = useState<string>("");
  const [hours, setHours] = useState<number>(24);
  const [items, setItems] = useState<{ lead_id: string; stage: string; substage: string; last_seen: string }[]>([]);
  const [error, setError] = useState("");
  const [kibanaBase] = useState(localStorage.getItem("kibanaBase") || "");
  const [leadAssistBase] = useState(localStorage.getItem("leadAssistBase") || "");
  const [prefillApplied, setPrefillApplied] = useState(false);

  useEffect(() => {
    fetchStages()
      .then((data) => {
        setStages(data);
        if (data.length > 0) {
          setSelectedStage(data[0].stage);
          setSelectedSubstage(data[0].substage);
        }
      })
      .catch((err) => setError((err as Error).message));
  }, []);

  const stageOptions = useMemo(() => {
    const seen = new Set<string>();
    return stages.filter((stage) => {
      if (seen.has(stage.stage)) return false;
      seen.add(stage.stage);
      return true;
    });
  }, [stages]);

  useEffect(() => {
    const match = stages.find((stage) => stage.stage === selectedStage);
    if (match) {
      setSelectedSubstage(match.substage);
    }
  }, [selectedStage, stages]);

  useEffect(() => {
    if (prefillApplied || stages.length === 0) return;
    const storedStage = localStorage.getItem("stuckStage") || "";
    const storedSubstage = localStorage.getItem("stuckSubstage") || "";
    const storedHours = Number(localStorage.getItem("stuckHours") || "");
    const stageMatch = stages.find((stage) => stage.stage === storedStage);
    if (!stageMatch) {
      setPrefillApplied(true);
      return;
    }
    const substageOptions = stages.filter((stage) => stage.stage === storedStage);
    const substageToUse =
      substageOptions.find((stage) => stage.substage === storedSubstage)?.substage || substageOptions[0]?.substage || "";
    const hoursToUse = !Number.isNaN(storedHours) && storedHours > 0 ? storedHours : hours;
    setSelectedStage(storedStage);
    setSelectedSubstage(substageToUse);
    setHours(hoursToUse);
    fetchStuckLeads(storedStage, substageToUse, hoursToUse)
      .then((res) => setItems(res.items))
      .catch((err) => setError((err as Error).message))
      .finally(() => setPrefillApplied(true));
  }, [prefillApplied, stages, hours]);

  async function load() {
    if (!selectedStage) return;
    const res = await fetchStuckLeads(selectedStage, selectedSubstage, hours);
    setItems(res.items);
  }

  return (
    <Box>
      <Stack spacing={2} sx={{ mb: 2 }}>
        <Typography variant="h2">Stuck Leads Monitor</Typography>
        <Typography color="text.secondary">Find leads stalled beyond the SLA.</Typography>
      </Stack>
      {error ? <Alert severity="error">{error}</Alert> : null}
      <Paper sx={{ p: 2, mb: 2 }}>
        <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
          <FormControl fullWidth>
            <InputLabel>Stage</InputLabel>
            <Select value={selectedStage} label="Stage" onChange={(e) => setSelectedStage(String(e.target.value))}>
              {stageOptions.map((stage, idx) => (
                <MenuItem key={`${stage.stage}-${idx}`} value={stage.stage}>
                  {stage.stage}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <FormControl fullWidth>
            <InputLabel>Substage</InputLabel>
            <Select value={selectedSubstage} label="Substage" onChange={(e) => setSelectedSubstage(String(e.target.value))}>
              {stages
                .filter((stage) => stage.stage === selectedStage)
                .map((stage, idx) => (
                  <MenuItem key={`${stage.substage}-${idx}`} value={stage.substage}>
                    {stage.substage}
                  </MenuItem>
                ))}
            </Select>
          </FormControl>
          <TextField
            label="Hours"
            type="number"
            inputProps={{ min: 1 }}
            value={hours}
            onChange={(e) => setHours(Number(e.target.value))}
          />
          <Button variant="contained" onClick={load}>
            Load
          </Button>
        </Stack>
      </Paper>
      {items.length === 0 ? (
        <Card>
          <CardContent>
            <Typography variant="h3">No stuck leads found</Typography>
            <Typography color="text.secondary">All leads are moving within SLA.</Typography>
          </CardContent>
        </Card>
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Lead ID</TableCell>
                <TableCell>Stage</TableCell>
                <TableCell>Substage</TableCell>
                <TableCell>Last Seen</TableCell>
                <TableCell>Kibana</TableCell>
                <TableCell>App Screen</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {items.map((item) => (
                <TableRow key={item.lead_id}>
                  <TableCell>
                    <Button size="small" onClick={() => onNavigateLead(item.lead_id)}>
                      {item.lead_id}
                    </Button>
                  </TableCell>
                  <TableCell>{item.stage}</TableCell>
                  <TableCell>{item.substage}</TableCell>
                  <TableCell>{item.last_seen}</TableCell>
                  <TableCell>
                    {kibanaBase ? (
                      <Link href={`${kibanaBase}${item.lead_id}`} target="_blank" rel="noreferrer">
                        View
                      </Link>
                    ) : (
                      <Typography color="text.secondary" variant="caption">
                        Set base URL
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell>
                    <Button size="small" variant="outlined" onClick={() => onNavigateLead(item.lead_id)}>
                      Mock Screen
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
}

function LeadDeepDive({ leadIdOverride }: { leadIdOverride?: string }) {
  const [leadId, setLeadId] = useState(leadIdOverride || "lead_1001");
  const [data, setData] = useState<null | {
    lead: { id: string; name: string; email: string; created_at: string };
    events: { domain: string; stage: string; substage: string; amount: number; status: string; created_at: string }[];
  }>(null);
  const [error, setError] = useState("");
  const [kibanaBase, setKibanaBase] = useState(localStorage.getItem("kibanaBase") || "");
  const [leadAssistBase, setLeadAssistBase] = useState(localStorage.getItem("leadAssistBase") || "");

  async function load() {
    setError("");
    try {
      const res = await fetchLead(leadId);
      setData(res);
    } catch (err) {
      setError((err as Error).message);
    }
  }

  useEffect(() => {
    if (leadIdOverride && leadIdOverride !== leadId) {
      setLeadId(leadIdOverride);
    }
  }, [leadIdOverride, leadId]);

  useEffect(() => {
    load();
  }, [leadId]);

  const latestStage = useMemo(() => {
    if (!data || data.events.length === 0) return "";
    return data.events[0].stage;
  }, [data]);

  useEffect(() => {
    localStorage.setItem("kibanaBase", kibanaBase);
    localStorage.setItem("leadAssistBase", leadAssistBase);
  }, [kibanaBase, leadAssistBase]);

  return (
    <Box>
      <Stack spacing={2} sx={{ mb: 2 }}>
        <Typography variant="h2">Lead Deep Dive</Typography>
        <Typography color="text.secondary">Investigate a single lead with logs and UI context.</Typography>
      </Stack>
      <Paper sx={{ p: 2, mb: 2 }}>
        <Stack direction={{ xs: "column", md: "row" }} spacing={2} alignItems="center">
          <TextField
            label="Lead ID"
            value={leadId}
            onChange={(e) => setLeadId(e.target.value)}
            sx={{ minWidth: 220 }}
          />
          <Button variant="contained" onClick={load}>
            Load
          </Button>
          <TextField
            label="Kibana base URL"
            value={kibanaBase}
            onChange={(e) => setKibanaBase(e.target.value)}
            fullWidth
          />
          <TextField
            label="Lead Assist base URL"
            value={leadAssistBase}
            onChange={(e) => setLeadAssistBase(e.target.value)}
            fullWidth
          />
        </Stack>
      </Paper>
      {error ? <Alert severity="error">{error}</Alert> : null}
      {!data ? (
        <Typography>Loading lead...</Typography>
      ) : (
        <Grid container spacing={2}>
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography variant="h3">{data.lead.name}</Typography>
                <Typography color="text.secondary">{data.lead.email}</Typography>
                <Divider sx={{ my: 2 }} />
                <Stack spacing={1}>
                  {kibanaBase ? (
                    <Link href={`${kibanaBase}${data.lead.id}`} target="_blank" rel="noreferrer">
                      Open Kibana Logs
                    </Link>
                  ) : (
                    <Typography color="text.secondary">Add Kibana base URL to enable logs link.</Typography>
                  )}
                  {leadAssistBase ? (
                    <Link href={`${leadAssistBase}${data.lead.id}`} target="_blank" rel="noreferrer">
                      Open Lead Assist Screen
                    </Link>
                  ) : (
                    <Typography color="text.secondary">Add Lead Assist base URL to enable screen link.</Typography>
                  )}
                </Stack>
              </CardContent>
            </Card>
            <MockScreen stage={latestStage} />
          </Grid>
          <Grid item xs={12} md={8}>
            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Domain</TableCell>
                    <TableCell>Stage</TableCell>
                    <TableCell>Substage</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Created</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {data.events.map((event, idx) => (
                    <TableRow key={`${event.stage}-${idx}`}>
                      <TableCell>{event.domain}</TableCell>
                      <TableCell>{event.stage}</TableCell>
                      <TableCell>{event.substage}</TableCell>
                      <TableCell>{event.status}</TableCell>
                      <TableCell>{event.created_at}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Grid>
        </Grid>
      )}
    </Box>
  );
}

function MockScreen({ stage, substage }: { stage: string; substage?: string }) {
  const description = useMemo(() => {
    const sub = (substage || "").toUpperCase();
    switch (stage) {
      case "APPLICATION_LOADED":
        return "Welcome screen shown with Paytm Post-Paid onboarding entry.";
      case "BASIC_DETAILS_CAPTURED":
        return "Basic details form completed confirmation.";
      case "SELFIE":
        if (sub.includes("LIVELINESSFAILURE") || sub.includes("LIVELINESS FAILURE")) {
          return "Selfie liveliness check failed. Ask user to remove obstructions and ensure proper lighting.";
        }
        return "Selfie capture screen requesting camera access.";
      case "KYC_VALIDATION":
        if (sub.includes("FAILED")) {
          return "KYC validation failed. Show error and retry options.";
        }
        return "KYC success screen with next-step CTA.";
      case "ESIGN":
        return "eSign screen ready for document signing.";
      case "BUREAU":
        if (sub.includes("OTP")) return "Bureau OTP verification prompt.";
        if (sub.includes("ALTERNATE")) return "Request alternate mobile number for bureau check.";
        return "Bureau verification in progress.";
      case "BRE":
        if (sub.includes("REQUEST_FAILED")) return "BRE request failed. Retry or contact support.";
        return "BRE rules evaluation in progress.";
      case "LENDER_PAN_VALIDATION":
        return "PAN validation failed. Prompt for corrected PAN.";
      case "LENDER_BRE":
        if (sub.includes("FAILURE")) return "Lender BRE failure screen with retry guidance.";
        return "Lender BRE approval status.";
      case "MANDATE":
        if (sub.includes("BANK_VERIFICATION_FAILED")) return "Bank verification failed during mandate setup.";
        return "Mandate setup in progress.";
      case "LINK_FAILURE":
        return "Link failure screen shown. Advise retry and support contact.";
      case "LEAD_SUCCESSFULLY_CLOSED":
        return "Lead closure confirmation and product summary.";
      default:
        return "Mock customer screen preview based on latest stage.";
    }
  }, [stage, substage]);

  const showSelfieImage = stage === "SELFIE" && (!substage || substage.toUpperCase() !== "CAPTURED");

  return (
    <Card sx={{ mt: 2 }}>
      <CardContent>
        <Typography variant="h3">Mock Customer Screen</Typography>
        <Typography color="text.secondary" sx={{ mt: 1 }}>
          {description}
        </Typography>
        {showSelfieImage ? (
          <Box sx={{ mt: 2, display: "flex", justifyContent: "center" }}>
            <Box
              component="img"
              src="/selfie-screen.png"
              alt="Selfie capture screen"
              sx={{ width: "100%", maxWidth: 260, borderRadius: 3, boxShadow: 3 }}
            />
          </Box>
        ) : null}
      </CardContent>
    </Card>
  );
}

function SQLAdmin() {
  const [query, setQuery] = useState("SELECT * FROM events LIMIT 20");
  const [rows, setRows] = useState<Record<string, unknown>[]>([]);
  const [error, setError] = useState("");

  async function run() {
    setError("");
    try {
      const data = await runSQL(query);
      setRows(data.rows || []);
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <Box>
      <Typography variant="h2" sx={{ mb: 2 }}>
        SQL Admin
      </Typography>
      <Paper sx={{ p: 2 }}>
        <TextField
          multiline
          minRows={4}
          fullWidth
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <Button variant="contained" onClick={run} sx={{ mt: 2 }}>
          Run Query
        </Button>
        {error ? <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert> : null}
      </Paper>
      {rows.length > 0 ? (
        <TableContainer component={Paper} sx={{ mt: 2 }}>
          <Table>
            <TableHead>
              <TableRow>
                {Object.keys(rows[0]).map((key) => (
                  <TableCell key={key}>{key}</TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((row, idx) => (
                <TableRow key={idx}>
                  {Object.keys(rows[0]).map((key) => (
                    <TableCell key={key}>{String(row[key])}</TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      ) : null}
    </Box>
  );
}

function Users() {
  const [users, setUsers] = useState<{ id: number; email: string; name: string; role: string; created_at: string }[]>([]);
  const [form, setForm] = useState({ email: "", name: "", role: "Viewer" });
  const [message, setMessage] = useState("");

  async function refresh() {
    const data = await listUsers();
    setUsers(data);
  }

  useEffect(() => {
    refresh();
  }, []);

  async function handleCreate() {
    setMessage("");
    try {
      await createUser(form.email, form.name, form.role);
      setForm({ email: "", name: "", role: "Viewer" });
      await refresh();
      setMessage("User created with default password: welcome123");
    } catch (err) {
      setMessage((err as Error).message);
    }
  }

  async function handleRoleChange(id: number, role: string) {
    await updateUserRole(id, role);
    await refresh();
  }

  return (
    <Box>
      <Typography variant="h2" sx={{ mb: 2 }}>
        Users & Roles
      </Typography>
      {message ? <Alert severity="success">{message}</Alert> : null}
      <Paper sx={{ p: 2, mb: 2 }}>
        <Grid container spacing={2}>
          <Grid item xs={12} md={4}>
            <TextField
              label="Email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              fullWidth
            />
          </Grid>
          <Grid item xs={12} md={4}>
            <TextField
              label="Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              fullWidth
            />
          </Grid>
          <Grid item xs={12} md={2}>
            <FormControl fullWidth>
              <InputLabel>Role</InputLabel>
              <Select value={form.role} label="Role" onChange={(e) => setForm({ ...form, role: String(e.target.value) })}>
                <MenuItem value="Admin">Admin</MenuItem>
                <MenuItem value="Editor">Editor</MenuItem>
                <MenuItem value="Viewer">Viewer</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={2}>
            <Button variant="contained" onClick={handleCreate} fullWidth sx={{ height: "100%" }}>
              Create
            </Button>
          </Grid>
        </Grid>
      </Paper>
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Email</TableCell>
              <TableCell>Name</TableCell>
              <TableCell>Role</TableCell>
              <TableCell>Created</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {users.map((user) => (
              <TableRow key={user.id}>
                <TableCell>{user.email}</TableCell>
                <TableCell>{user.name}</TableCell>
                <TableCell>
                  <FormControl size="small">
                    <Select value={user.role} onChange={(e) => handleRoleChange(user.id, String(e.target.value))}>
                      <MenuItem value="Admin">Admin</MenuItem>
                      <MenuItem value="Editor">Editor</MenuItem>
                      <MenuItem value="Viewer">Viewer</MenuItem>
                    </Select>
                  </FormControl>
                </TableCell>
                <TableCell>{user.created_at}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}

function StatCard({
  title,
  value,
  helper,
  tone = "primary"
}: {
  title: string;
  value: number | string;
  helper?: string;
  tone?: "primary" | "error" | "info";
}) {
  return (
    <Card sx={{ borderLeft: `4px solid ${tone === "error" ? "#e53935" : tone === "info" ? "#00b9f1" : "#102a61"}` }}>
      <CardContent>
        <Typography color="text.secondary" variant="subtitle2">
          {title}
        </Typography>
        <Typography variant="h4" sx={{ fontWeight: 700, mt: 1 }}>
          {typeof value === "number" ? numberFormatter.format(value) : value}
        </Typography>
        {helper ? (
          <Typography variant="caption" color="text.secondary">
            {helper}
          </Typography>
        ) : null}
      </CardContent>
    </Card>
  );
}

function severityColor(severity: string) {
  switch (severity) {
    case "high":
      return "error";
    case "medium":
      return "warning";
    default:
      return "success";
  }
}

function isFailureSubstage(substage: string) {
  const value = substage.toLowerCase();
  return value.includes("fail") || value.includes("error");
}

function isSuccessStage(stage: string, substage: string) {
  const stageValue = stage.toLowerCase();
  const subValue = substage.toLowerCase();
  if (
    stageValue === "lead_successfully_closed" ||
    stageValue === "credit_line_linked" ||
    stageValue === "mpin_set"
  ) {
    return true;
  }
  return (
    subValue.includes("success") ||
    subValue.includes("completed") ||
    subValue.includes("accepted") ||
    subValue.includes("closed")
  );
}

export default App;
