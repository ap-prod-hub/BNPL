package main

import (
    "encoding/json"
    "net/http"
    "time"
)

func (s *Server) handleUsers(w http.ResponseWriter, r *http.Request) {
    switch r.Method {
    case http.MethodGet:
        rows, err := s.db.Query("SELECT id, email, name, role, created_at FROM users ORDER BY id DESC")
        if err != nil {
            writeError(w, http.StatusInternalServerError, "query failed")
            return
        }
        defer rows.Close()
        type user struct {
            ID        int    `json:"id"`
            Email     string `json:"email"`
            Name      string `json:"name"`
            Role      string `json:"role"`
            CreatedAt string `json:"created_at"`
        }
        var out []user
        for rows.Next() {
            var item user
            if err := rows.Scan(&item.ID, &item.Email, &item.Name, &item.Role, &item.CreatedAt); err != nil {
                writeError(w, http.StatusInternalServerError, "scan failed")
                return
            }
            out = append(out, item)
        }
        writeJSON(w, http.StatusOK, out)
    case http.MethodPost:
        var payload UserPayload
        if err := json.NewDecoder(r.Body).Decode(&payload); err != nil {
            writeError(w, http.StatusBadRequest, "invalid json")
            return
        }
        if payload.Email == "" || payload.Name == "" || payload.Role == "" {
            writeError(w, http.StatusBadRequest, "email, name, role required")
            return
        }
        if payload.Role != RoleAdmin && payload.Role != RoleEditor && payload.Role != RoleViewer {
            writeError(w, http.StatusBadRequest, "invalid role")
            return
        }
        hash := hashPassword("welcome123")
        now := time.Now().UTC().Format(time.RFC3339)
        if _, err := s.db.Exec(
            "INSERT INTO users (email, name, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?)",
            payload.Email, payload.Name, hash, payload.Role, now,
        ); err != nil {
            writeError(w, http.StatusInternalServerError, "insert failed")
            return
        }
        writeJSON(w, http.StatusCreated, map[string]string{"status": "created"})
    default:
        writeError(w, http.StatusMethodNotAllowed, "method not allowed")
    }
}

func (s *Server) handleUserRoleUpdate(w http.ResponseWriter, r *http.Request) {
    if r.Method != http.MethodPost {
        writeError(w, http.StatusMethodNotAllowed, "method not allowed")
        return
    }
    var payload struct {
        UserID int    `json:"user_id"`
        Role   string `json:"role"`
    }
    if err := json.NewDecoder(r.Body).Decode(&payload); err != nil {
        writeError(w, http.StatusBadRequest, "invalid json")
        return
    }
    if payload.UserID == 0 || payload.Role == "" {
        writeError(w, http.StatusBadRequest, "user_id and role required")
        return
    }
    if payload.Role != RoleAdmin && payload.Role != RoleEditor && payload.Role != RoleViewer {
        writeError(w, http.StatusBadRequest, "invalid role")
        return
    }
    if _, err := s.db.Exec("UPDATE users SET role = ? WHERE id = ?", payload.Role, payload.UserID); err != nil {
        writeError(w, http.StatusInternalServerError, "update failed")
        return
    }
    writeJSON(w, http.StatusOK, map[string]string{"status": "updated"})
}
