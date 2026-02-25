package main

import (
    "net/http"
    "time"
)

func (s *Server) handleLeadDeepDive(w http.ResponseWriter, r *http.Request) {
    if r.Method != http.MethodGet {
        writeError(w, http.StatusMethodNotAllowed, "method not allowed")
        return
    }
    id := pathSuffix(r.URL.Path, "/api/leads/")
    if id == "" {
        writeError(w, http.StatusBadRequest, "lead id required")
        return
    }

    lead, events, err := s.fetchLeadEvents(id)
    if err != nil {
        writeError(w, http.StatusNotFound, "lead not found")
        return
    }
    writeJSON(w, http.StatusOK, map[string]interface{}{
        "lead":   lead,
        "events": events,
    })
}

func (s *Server) handleLeadsByStage(w http.ResponseWriter, r *http.Request) {
    if r.Method != http.MethodGet {
        writeError(w, http.StatusMethodNotAllowed, "method not allowed")
        return
    }
    stage := r.URL.Query().Get("stage")
    substage := r.URL.Query().Get("substage")
    if stage == "" {
        writeError(w, http.StatusBadRequest, "stage required")
        return
    }
    window := r.URL.Query().Get("window")
    since, hasFilter := resolveWindow(window)

    query := "SELECT DISTINCT customer_id, MAX(created_at) FROM events WHERE stage = ?"
    args := []interface{}{stage}
    if substage != "" {
        query += " AND substage = ?"
        args = append(args, substage)
    }
    if hasFilter {
        query += " AND created_at >= ?"
        args = append(args, since)
    }
    query += " GROUP BY customer_id ORDER BY MAX(created_at) DESC"

    rows, err := s.db.Query(query, args...)
    if err != nil {
        writeError(w, http.StatusInternalServerError, "query failed")
        return
    }
    defer rows.Close()
    type leadItem struct {
        LeadID   string `json:"lead_id"`
        LastSeen string `json:"last_seen"`
    }
    var items []leadItem
    for rows.Next() {
        var item leadItem
        if err := rows.Scan(&item.LeadID, &item.LastSeen); err != nil {
            writeError(w, http.StatusInternalServerError, "scan failed")
            return
        }
        items = append(items, item)
    }
    writeJSON(w, http.StatusOK, map[string]interface{}{
        "window": windowOrDefault(window),
        "items":  items,
    })
}

func (s *Server) handleLeadsStuck(w http.ResponseWriter, r *http.Request) {
    if r.Method != http.MethodGet {
        writeError(w, http.StatusMethodNotAllowed, "method not allowed")
        return
    }
    stage := r.URL.Query().Get("stage")
    substage := r.URL.Query().Get("substage")
    if stage == "" {
        writeError(w, http.StatusBadRequest, "stage required")
        return
    }
    hours := parseIntParam(r, "hours", 24)
    cutoff := time.Now().UTC().Add(-time.Duration(hours) * time.Hour).Format(time.RFC3339)

    args := []interface{}{stage, cutoff}
    query := `
        WITH latest AS (
            SELECT customer_id, MAX(created_at) AS last_seen
            FROM events
            GROUP BY customer_id
        )
        SELECT e.customer_id, e.stage, e.substage, e.created_at
        FROM events e
        JOIN latest l ON e.customer_id = l.customer_id AND e.created_at = l.last_seen
        WHERE e.stage = ? AND e.created_at <= ?
    `
    if substage != "" {
        query += " AND e.substage = ?"
        args = []interface{}{stage, cutoff, substage}
    }
    rows, err := s.db.Query(query, args...)
    if err != nil {
        writeError(w, http.StatusInternalServerError, "query failed")
        return
    }
    defer rows.Close()

    type stuckItem struct {
        LeadID   string `json:"lead_id"`
        Stage    string `json:"stage"`
        Substage string `json:"substage"`
        LastSeen string `json:"last_seen"`
    }
    var items []stuckItem
    for rows.Next() {
        var item stuckItem
        if err := rows.Scan(&item.LeadID, &item.Stage, &item.Substage, &item.LastSeen); err != nil {
            writeError(w, http.StatusInternalServerError, "scan failed")
            return
        }
        items = append(items, item)
    }
    writeJSON(w, http.StatusOK, map[string]interface{}{
        "hours": hours,
        "items": items,
    })
}

func (s *Server) fetchLeadEvents(id string) (map[string]interface{}, []map[string]interface{}, error) {
    var lead struct {
        ID        string `json:"id"`
        Name      string `json:"name"`
        Email     string `json:"email"`
        CreatedAt string `json:"created_at"`
    }
    if err := s.db.QueryRow("SELECT id, name, email, created_at FROM customers WHERE id = ?", id).Scan(
        &lead.ID, &lead.Name, &lead.Email, &lead.CreatedAt,
    ); err != nil {
        return nil, nil, err
    }
    rows, err := s.db.Query(
        "SELECT domain, stage, substage, amount, status, created_at FROM events WHERE customer_id = ? ORDER BY created_at DESC",
        id,
    )
    if err != nil {
        return nil, nil, err
    }
    defer rows.Close()

    var events []map[string]interface{}
    for rows.Next() {
        var domain, stage, substage, status, createdAt string
        var amount float64
        if err := rows.Scan(&domain, &stage, &substage, &amount, &status, &createdAt); err != nil {
            return nil, nil, err
        }
        events = append(events, map[string]interface{}{
            "domain":     domain,
            "stage":      stage,
            "substage":   substage,
            "amount":     amount,
            "status":     status,
            "created_at": createdAt,
        })
    }

    leadMap := map[string]interface{}{
        "id":         lead.ID,
        "name":       lead.Name,
        "email":      lead.Email,
        "created_at": lead.CreatedAt,
    }
    return leadMap, events, nil
}
