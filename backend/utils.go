package main

import (
    "encoding/json"
    "net/http"
    "strconv"
)

func writeJSON(w http.ResponseWriter, status int, payload interface{}) {
    w.Header().Set("Content-Type", "application/json")
    w.WriteHeader(status)
    _ = json.NewEncoder(w).Encode(payload)
}

func writeError(w http.ResponseWriter, status int, message string) {
    writeJSON(w, status, APIError{Error: message})
}

func parseIntParam(r *http.Request, key string, fallback int) int {
    raw := r.URL.Query().Get(key)
    if raw == "" {
        return fallback
    }
    value, err := strconv.Atoi(raw)
    if err != nil {
        return fallback
    }
    return value
}

func parseFloatParam(r *http.Request, key string, fallback float64) float64 {
    raw := r.URL.Query().Get(key)
    if raw == "" {
        return fallback
    }
    value, err := strconv.ParseFloat(raw, 64)
    if err != nil {
        return fallback
    }
    return value
}
