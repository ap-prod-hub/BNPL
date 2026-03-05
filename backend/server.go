package main

import (
    "net/http"
    "strings"
)

type Server struct {
    db *DB
}

func (s *Server) routes() http.Handler {
    mux := http.NewServeMux()

    mux.HandleFunc("/api/health", s.handleHealth)

    mux.HandleFunc("/api/login", s.handleLogin)

    mux.HandleFunc("/api/users", s.withAuth(s.handleUsers, RoleAdmin))
    mux.HandleFunc("/api/users/role", s.withAuth(s.handleUserRoleUpdate, RoleAdmin))

    mux.HandleFunc("/api/metrics/base", s.withAuth(s.handleBaseMetrics, RoleViewer))
    mux.HandleFunc("/api/metrics/funnel", s.withAuth(s.handleFunnelMetrics, RoleViewer))
    mux.HandleFunc("/api/metrics/yesterday", s.withAuth(s.handleYesterdayMetrics, RoleViewer))
    mux.HandleFunc("/api/metrics/dropoffs", s.withAuth(s.handleDropoffMetrics, RoleViewer))
    mux.HandleFunc("/api/stages", s.withAuth(s.handleStages, RoleViewer))
    mux.HandleFunc("/api/observability/substage", s.withAuth(s.handleSubstageObservability, RoleViewer))
    mux.HandleFunc("/api/leads/by-stage", s.withAuth(s.handleLeadsByStage, RoleViewer))
    mux.HandleFunc("/api/leads/stuck", s.withAuth(s.handleLeadsStuck, RoleViewer))
    mux.HandleFunc("/api/leads/", s.withAuth(s.handleLeadDeepDive, RoleViewer))
    mux.HandleFunc("/api/customers/", s.withAuth(s.handleCustomerDeepDive, RoleViewer))

    mux.HandleFunc("/api/alerts", s.withAuth(s.handleAlertsList, RoleViewer))
    mux.HandleFunc("/api/alerts/run", s.withAuth(s.handleAlertsRun, RoleEditor))

    mux.HandleFunc("/api/notifications", s.withAuth(s.handleNotificationsList, RoleViewer))
    mux.HandleFunc("/api/notifications/read/", s.withAuth(s.handleNotificationRead, RoleViewer))

    mux.HandleFunc("/api/uploads/json", s.withAuth(s.handleUploadJSON, RoleEditor))
    mux.HandleFunc("/api/uploads/csv", s.withAuth(s.handleUploadCSV, RoleEditor))

    mux.HandleFunc("/api/sql/query", s.withAuth(s.handleSQLQuery, RoleEditor))

    return s.cors(mux)
}

func (s *Server) cors(next http.Handler) http.Handler {
    return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
        w.Header().Set("Access-Control-Allow-Origin", "*")
        w.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS")
        w.Header().Set("Access-Control-Allow-Headers", "Authorization, Content-Type")
        if r.Method == http.MethodOptions {
            w.WriteHeader(http.StatusNoContent)
            return
        }
        next.ServeHTTP(w, r)
    })
}

func (s *Server) handleHealth(w http.ResponseWriter, r *http.Request) {
    if r.Method != http.MethodGet {
        writeError(w, http.StatusMethodNotAllowed, "method not allowed")
        return
    }
    writeJSON(w, http.StatusOK, map[string]string{"status": "ok"})
}

func pathSuffix(path, prefix string) string {
    if !strings.HasPrefix(path, prefix) {
        return ""
    }
    return strings.TrimPrefix(path, prefix)
}
