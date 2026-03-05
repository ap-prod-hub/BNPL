const API_BASE = "http://localhost:8080/api";

let authToken = "";

export function setToken(token: string) {
  authToken = token;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers || {});
  if (!headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (authToken) {
    headers.set("Authorization", `Bearer ${authToken}`);
  }
  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || "Request failed");
  }
  return res.json();
}

export function login(email: string, password: string) {
  return request<{ token: string; role: string; name: string }>("/login", {
    method: "POST",
    body: JSON.stringify({ email, password })
  });
}

export function fetchBaseMetrics(days = 7) {
  return request<{
    total_events: number;
    total_amount: number;
    leads_started: number;
    leads_closed: number;
    credit_linked: number;
    link_failures: number;
    window_days: number;
  }>(`/metrics/base?days=${days}`);
}

export function fetchFunnelMetrics(window = "mtd") {
  return request<{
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
  }>(`/metrics/funnel?window=${window}`);
}

export function fetchYesterdayMetrics() {
  return request<{
    window: string;
    items: {
      stage: string;
      substage: string;
      count: number;
    }[];
  }>("/metrics/yesterday");
}

export function fetchAlerts() {
  return request<
    {
      id: number;
      metric: string;
      current: number;
      average: number;
      pct_change: number;
      severity: string;
      created_at: string;
    }[]
  >("/alerts");
}

export function runAlerts() {
  return request<{ created: number }>("/alerts/run", { method: "POST" });
}

export function fetchNotifications() {
  return request<
    {
      id: number;
      type: string;
      message: string;
      severity: string;
      created_at: string;
      read: boolean;
    }[]
  >("/notifications");
}

export function markNotificationRead(id: number) {
  return request<{ status: string }>(`/notifications/read/${id}`, { method: "POST" });
}

export function fetchCustomer(id: string) {
  return request<{
    customer: { id: string; name: string; email: string; created_at: string };
    events: {
      domain: string;
      stage: string;
      substage: string;
      amount: number;
      status: string;
      created_at: string;
    }[];
  }>(`/customers/${id}`);
}

export function listUsers() {
  return request<
    { id: number; email: string; name: string; role: string; created_at: string }[]
  >("/users");
}

export function createUser(email: string, name: string, role: string) {
  return request<{ status: string }>("/users", {
    method: "POST",
    body: JSON.stringify({ email, name, role })
  });
}

export function updateUserRole(user_id: number, role: string) {
  return request<{ status: string }>("/users/role", {
    method: "POST",
    body: JSON.stringify({ user_id, role })
  });
}

export function uploadJSON(events: unknown[]) {
  return request<{ rows: number }>("/uploads/json", {
    method: "POST",
    body: JSON.stringify(events)
  });
}

export function uploadCSV(csvText: string) {
  return request<{ rows: number }>("/uploads/csv", {
    method: "POST",
    headers: {
      "Content-Type": "text/csv"
    },
    body: csvText
  });
}

export function runSQL(query: string) {
  return request<{ rows: Record<string, unknown>[] }>("/sql/query", {
    method: "POST",
    body: JSON.stringify({ query })
  });
}

export function fetchStages() {
  return request<
    { stage: string; substage: string; stage_order: number; substage_order: number }[]
  >("/stages");
}

export function fetchDropoffs(window: string) {
  return request<{
    window: string;
    items: {
      stage: string;
      substage: string;
      prev_count: number;
      count: number;
      dropoff_count: number;
      dropoff_pct: number;
    }[];
  }>(`/metrics/dropoffs?window=${window}`);
}

export function fetchLeadsByStage(stage: string, substage: string, window: string) {
  const params = new URLSearchParams({ stage, window });
  if (substage) params.append("substage", substage);
  return request<{ window: string; items: { lead_id: string; last_seen: string }[] }>(
    `/leads/by-stage?${params.toString()}`
  );
}

export function fetchStuckLeads(stage: string, substage: string, hours: number) {
  const params = new URLSearchParams({ stage, hours: String(hours) });
  if (substage) params.append("substage", substage);
  return request<{ hours: number; items: { lead_id: string; stage: string; substage: string; last_seen: string }[] }>(
    `/leads/stuck?${params.toString()}`
  );
}

export function fetchSubstageObservability(stage: string, substage: string, window: string) {
  const params = new URLSearchParams({ stage, substage, window });
  return request<{
    stage: string;
    substage: string;
    window: string;
    apis: {
      api_name: string;
      p99_ms?: number;
      p95_ms?: number;
      avg_response_ms?: number;
      avg_screen_time_ms?: number;
      sample_count: number;
    }[];
  }>(`/observability/substage?${params.toString()}`);
}

export function fetchLead(id: string) {
  return request<{
    lead: { id: string; name: string; email: string; created_at: string };
    events: {
      domain: string;
      stage: string;
      substage: string;
      amount: number;
      status: string;
      created_at: string;
    }[];
  }>(`/leads/${id}`);
}
