package main

import (
    "encoding/json"
    "net/http"
    "strconv"
    "strings"
    "time"
)

func (s *Server) handleLogin(w http.ResponseWriter, r *http.Request) {
    if r.Method != http.MethodPost {
        writeError(w, http.StatusMethodNotAllowed, "method not allowed")
        return
    }
    var req LoginRequest
    if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
        writeError(w, http.StatusBadRequest, "invalid json")
        return
    }
    if req.Email == "" || req.Password == "" {
        writeError(w, http.StatusBadRequest, "email and password required")
        return
    }
    hash := hashPassword(req.Password)
    var id int
    var role, name string
    if err := s.db.QueryRow(
        "SELECT id, role, name FROM users WHERE email = ? AND password_hash = ?",
        req.Email, hash,
    ).Scan(&id, &role, &name); err != nil {
        writeError(w, http.StatusUnauthorized, "invalid credentials")
        return
    }
    token := randomToken()
    now := time.Now().UTC().Format(time.RFC3339)
    if _, err := s.db.Exec("UPDATE users SET api_token = ?, created_at = ? WHERE id = ?", token, now, id); err != nil {
        writeError(w, http.StatusInternalServerError, "could not issue token")
        return
    }
    writeJSON(w, http.StatusOK, LoginResponse{Token: token, Role: role, Name: name})
}

func (s *Server) withAuth(next http.HandlerFunc, minRole string) http.HandlerFunc {
    return func(w http.ResponseWriter, r *http.Request) {
        token := ""
        auth := r.Header.Get("Authorization")
        if strings.HasPrefix(auth, "Bearer ") {
            token = strings.TrimPrefix(auth, "Bearer ")
        }
        if token == "" {
            writeError(w, http.StatusUnauthorized, "missing token")
            return
        }
        var id int
        var role string
        if err := s.db.QueryRow("SELECT id, role FROM users WHERE api_token = ?", token).Scan(&id, &role); err != nil {
            writeError(w, http.StatusUnauthorized, "invalid token")
            return
        }
        if !roleAtLeast(role, minRole) {
            writeError(w, http.StatusForbidden, "insufficient role")
            return
        }
        r.Header.Set("X-User-ID", strconv.Itoa(id))
        r.Header.Set("X-User-Role", role)
        next(w, r)
    }
}

func roleAtLeast(role, minRole string) bool {
    order := map[string]int{
        RoleViewer: 1,
        RoleEditor: 2,
        RoleAdmin:  3,
    }
    return order[role] >= order[minRole]
}
