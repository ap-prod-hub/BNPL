package main

import (
    "net/http"
    "strconv"
)

func (s *Server) handleNotificationsList(w http.ResponseWriter, r *http.Request) {
    if r.Method != http.MethodGet {
        writeError(w, http.StatusMethodNotAllowed, "method not allowed")
        return
    }
    rows, err := s.db.Query("SELECT id, type, message, severity, created_at, read FROM notifications ORDER BY id DESC LIMIT 100")
    if err != nil {
        writeError(w, http.StatusInternalServerError, "query failed")
        return
    }
    defer rows.Close()
    type note struct {
        ID        int    `json:"id"`
        Type      string `json:"type"`
        Message   string `json:"message"`
        Severity  string `json:"severity"`
        CreatedAt string `json:"created_at"`
        Read      bool   `json:"read"`
    }
    var out []note
    for rows.Next() {
        var item note
        var readInt int
        if err := rows.Scan(&item.ID, &item.Type, &item.Message, &item.Severity, &item.CreatedAt, &readInt); err != nil {
            writeError(w, http.StatusInternalServerError, "scan failed")
            return
        }
        item.Read = readInt == 1
        out = append(out, item)
    }
    writeJSON(w, http.StatusOK, out)
}

func (s *Server) handleNotificationRead(w http.ResponseWriter, r *http.Request) {
    if r.Method != http.MethodPost {
        writeError(w, http.StatusMethodNotAllowed, "method not allowed")
        return
    }
    idRaw := pathSuffix(r.URL.Path, "/api/notifications/read/")
    if idRaw == "" {
        writeError(w, http.StatusBadRequest, "notification id required")
        return
    }
    id, err := strconv.Atoi(idRaw)
    if err != nil {
        writeError(w, http.StatusBadRequest, "invalid id")
        return
    }
    if _, err := s.db.Exec("UPDATE notifications SET read = 1 WHERE id = ?", id); err != nil {
        writeError(w, http.StatusInternalServerError, "update failed")
        return
    }
    writeJSON(w, http.StatusOK, map[string]string{"status": "ok"})
}
