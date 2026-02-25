package main

import (
    "encoding/json"
    "net/http"
    "strconv"
    "strings"
    "time"
)

func (s *Server) handleSQLQuery(w http.ResponseWriter, r *http.Request) {
    if r.Method != http.MethodPost {
        writeError(w, http.StatusMethodNotAllowed, "method not allowed")
        return
    }
    var req SQLQueryRequest
    if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
        writeError(w, http.StatusBadRequest, "invalid json")
        return
    }
    query := strings.TrimSpace(req.Query)
    if query == "" {
        writeError(w, http.StatusBadRequest, "query required")
        return
    }
    lower := strings.ToLower(query)
    if !strings.HasPrefix(lower, "select") {
        writeError(w, http.StatusBadRequest, "only select queries are allowed")
        return
    }
    if !strings.Contains(lower, "limit") {
        query = query + " LIMIT 200"
    }
    rows, err := s.db.Query(query)
    if err != nil {
        writeError(w, http.StatusBadRequest, "query failed")
        return
    }
    defer rows.Close()

    cols, err := rows.Columns()
    if err != nil {
        writeError(w, http.StatusInternalServerError, "columns failed")
        return
    }
    results := []map[string]interface{}{}
    for rows.Next() {
        values := make([]interface{}, len(cols))
        valuePtrs := make([]interface{}, len(cols))
        for i := range values {
            valuePtrs[i] = &values[i]
        }
        if err := rows.Scan(valuePtrs...); err != nil {
            writeError(w, http.StatusInternalServerError, "scan failed")
            return
        }
        row := map[string]interface{}{}
        for i, col := range cols {
            row[col] = values[i]
        }
        results = append(results, row)
    }

    userID := r.Header.Get("X-User-ID")
    if userID != "" {
        if id, err := strconv.Atoi(userID); err == nil {
            now := time.Now().UTC().Format(time.RFC3339)
            _, _ = s.db.Exec("INSERT INTO sql_audit (user_id, query, created_at) VALUES (?, ?, ?)", id, query, now)
        }
    }
    writeJSON(w, http.StatusOK, map[string]interface{}{
        "rows": results,
    })
}
