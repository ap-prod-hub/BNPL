package main

import (
    "net/http"
    "time"
)

func (s *Server) handleAlertsList(w http.ResponseWriter, r *http.Request) {
    if r.Method != http.MethodGet {
        writeError(w, http.StatusMethodNotAllowed, "method not allowed")
        return
    }
    rows, err := s.db.Query("SELECT id, metric, current_value, avg_value, pct_change, severity, created_at FROM alerts ORDER BY id DESC LIMIT 100")
    if err != nil {
        writeError(w, http.StatusInternalServerError, "query failed")
        return
    }
    defer rows.Close()
    type alert struct {
        ID          int     `json:"id"`
        Metric      string  `json:"metric"`
        Current     float64 `json:"current"`
        Average     float64 `json:"average"`
        PctChange   float64 `json:"pct_change"`
        Severity    string  `json:"severity"`
        CreatedAt   string  `json:"created_at"`
    }
    var out []alert
    for rows.Next() {
        var item alert
        if err := rows.Scan(&item.ID, &item.Metric, &item.Current, &item.Average, &item.PctChange, &item.Severity, &item.CreatedAt); err != nil {
            writeError(w, http.StatusInternalServerError, "scan failed")
            return
        }
        out = append(out, item)
    }
    writeJSON(w, http.StatusOK, out)
}

func (s *Server) handleAlertsRun(w http.ResponseWriter, r *http.Request) {
    if r.Method != http.MethodPost {
        writeError(w, http.StatusMethodNotAllowed, "method not allowed")
        return
    }
    now := time.Now().UTC()
    currentStart := now.AddDate(0, 0, -1).Format(time.RFC3339)
    avgStart := now.AddDate(0, 0, -7).Format(time.RFC3339)
    scope := r.URL.Query().Get("scope")
    if scope == "" {
        scope = "stages"
    }

    created := 0
    if scope == "stages" {
        rows, err := s.db.Query("SELECT stage, substage FROM funnel_stages ORDER BY stage_order ASC, substage_order ASC")
        if err != nil {
            writeError(w, http.StatusInternalServerError, "query failed")
            return
        }
        defer rows.Close()
        for rows.Next() {
            var stage, substage string
            if err := rows.Scan(&stage, &substage); err != nil {
                writeError(w, http.StatusInternalServerError, "scan failed")
                return
            }
            metricName := stage + "::" + substage
            var current float64
            var avg float64
            _ = s.db.QueryRow(
                "SELECT COUNT(DISTINCT customer_id) FROM events WHERE stage = ? AND substage = ? AND created_at >= ?",
                stage, substage, currentStart,
            ).Scan(&current)
            _ = s.db.QueryRow(
                "SELECT COUNT(DISTINCT customer_id) FROM events WHERE stage = ? AND substage = ? AND created_at >= ?",
                stage, substage, avgStart,
            ).Scan(&avg)
            avg = avg / 7.0
            pct := computePctChange(current, avg)
            if pct >= 5.0 {
                severity := alertSeverity(pct)
                createdAt := now.Format(time.RFC3339)
                _, _ = s.db.Exec(
                    "INSERT INTO alerts (metric, current_value, avg_value, pct_change, severity, created_at) VALUES (?, ?, ?, ?, ?, ?)",
                    metricName, current, avg, pct, severity, createdAt,
                )
                _, _ = s.db.Exec(
                    "INSERT INTO notifications (type, message, severity, created_at, read) VALUES (?, ?, ?, ?, 0)",
                    "alert", "Spike detected for "+metricName, severity, createdAt,
                )
                created++
            }
        }
    }
    writeJSON(w, http.StatusOK, map[string]interface{}{
        "created": created,
        "scope":   scope,
    })
}

func computePctChange(current, avg float64) float64 {
    if avg <= 0 {
        return 0
    }
    return ((current - avg) / avg) * 100.0
}

func alertSeverity(pct float64) string {
    if pct >= 25.0 {
        return "high"
    }
    if pct >= 10.0 {
        return "medium"
    }
    return "low"
}
