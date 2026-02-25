package main

import (
    "bufio"
    "encoding/csv"
    "encoding/json"
    "io"
    "net/http"
    "strconv"
    "time"
)

type uploadEvent struct {
    CustomerID string  `json:"customer_id"`
    Domain     string  `json:"domain"`
    Stage      string  `json:"stage"`
    Substage   string  `json:"substage"`
    Amount     float64 `json:"amount"`
    Status     string  `json:"status"`
    CreatedAt  string  `json:"created_at"`
}

func (s *Server) handleUploadJSON(w http.ResponseWriter, r *http.Request) {
    if r.Method != http.MethodPost {
        writeError(w, http.StatusMethodNotAllowed, "method not allowed")
        return
    }
    var payload []uploadEvent
    if err := json.NewDecoder(r.Body).Decode(&payload); err != nil {
        writeError(w, http.StatusBadRequest, "invalid json")
        return
    }
    count, err := s.insertEvents(payload)
    if err != nil {
        writeError(w, http.StatusInternalServerError, "insert failed")
        return
    }
    _ = s.recordUpload("inline.json", "json", count)
    writeJSON(w, http.StatusOK, map[string]interface{}{"rows": count})
}

func (s *Server) handleUploadCSV(w http.ResponseWriter, r *http.Request) {
    if r.Method != http.MethodPost {
        writeError(w, http.StatusMethodNotAllowed, "method not allowed")
        return
    }
    reader := csv.NewReader(bufio.NewReader(r.Body))
    reader.TrimLeadingSpace = true
    header, err := reader.Read()
    if err != nil {
        writeError(w, http.StatusBadRequest, "invalid csv")
        return
    }
    index := map[string]int{}
    for i, h := range header {
        index[h] = i
    }
    required := []string{"customer_id", "domain", "stage", "substage", "amount", "status", "created_at"}
    for _, key := range required {
        if _, ok := index[key]; !ok {
            writeError(w, http.StatusBadRequest, "missing column: "+key)
            return
        }
    }
    var events []uploadEvent
    for {
        row, err := reader.Read()
        if err == io.EOF {
            break
        }
        if err != nil {
            writeError(w, http.StatusBadRequest, "invalid csv")
            return
        }
        amount := 0.0
        if value, err := strconv.ParseFloat(row[index["amount"]], 64); err == nil {
            amount = value
        }
        substage := row[index["substage"]]
        if substage == "" {
            substage = "default"
        }
        events = append(events, uploadEvent{
            CustomerID: row[index["customer_id"]],
            Domain:     row[index["domain"]],
            Stage:      row[index["stage"]],
            Substage:   substage,
            Amount:     amount,
            Status:     row[index["status"]],
            CreatedAt:  row[index["created_at"]],
        })
    }
    count, err := s.insertEvents(events)
    if err != nil {
        writeError(w, http.StatusInternalServerError, "insert failed")
        return
    }
    _ = s.recordUpload("upload.csv", "csv", count)
    writeJSON(w, http.StatusOK, map[string]interface{}{"rows": count})
}

func (s *Server) insertEvents(events []uploadEvent) (int, error) {
    tx, err := s.db.Begin()
    if err != nil {
        return 0, err
    }
    defer tx.Rollback()

    stmt, err := tx.Prepare("INSERT INTO events (customer_id, domain, stage, substage, amount, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)")
    if err != nil {
        return 0, err
    }
    defer stmt.Close()

    for _, event := range events {
        createdAt := event.CreatedAt
        if createdAt == "" {
            createdAt = time.Now().UTC().Format(time.RFC3339)
        }
        substage := event.Substage
        if substage == "" {
            substage = "default"
        }
        if event.CustomerID == "" {
            continue
        }
        _, err := stmt.Exec(event.CustomerID, event.Domain, event.Stage, substage, event.Amount, event.Status, createdAt)
        if err != nil {
            return 0, err
        }
    }
    if err := tx.Commit(); err != nil {
        return 0, err
    }
    return len(events), nil
}

func (s *Server) recordUpload(filename, format string, rows int) error {
    now := time.Now().UTC().Format(time.RFC3339)
    _, err := s.db.Exec(
        "INSERT INTO uploads (filename, format, rows, created_at) VALUES (?, ?, ?, ?)",
        filename, format, rows, now,
    )
    return err
}
