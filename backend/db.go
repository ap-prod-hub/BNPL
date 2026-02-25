package main

import (
    "crypto/sha256"
    "database/sql"
    "encoding/hex"
    "fmt"
    "os"
    "strings"
    "time"

    _ "modernc.org/sqlite"
)

type DB struct {
    *sql.DB
}

func openDB(path string) (*DB, error) {
    db, err := sql.Open("sqlite", path)
    if err != nil {
        return nil, err
    }
    if _, err := db.Exec("PRAGMA foreign_keys = ON;"); err != nil {
        return nil, err
    }
    return &DB{DB: db}, nil
}

func initSchema(db *DB) error {
    sqlText, err := os.ReadFile("schema.sql")
    if err != nil {
        return err
    }
    _, err = db.Exec(string(sqlText))
    return err
}

func seedData(db *DB) error {
    var count int
    if err := db.QueryRow("SELECT COUNT(*) FROM funnel_stages;").Scan(&count); err != nil {
        return err
    }
    if count > 0 {
        return nil
    }
    sqlText, err := os.ReadFile("seed.sql")
    if err != nil {
        return err
    }
    _, err = db.Exec(string(sqlText))
    return err
}

func ensureAdminUser(db *DB) error {
    var count int
    if err := db.QueryRow("SELECT COUNT(*) FROM users WHERE email = ?", "admin@bnpl.local").Scan(&count); err != nil {
        return err
    }
    if count > 0 {
        return nil
    }
    hash := hashPassword("admin123")
    token := randomToken()
    now := time.Now().UTC().Format(time.RFC3339)
    _, err := db.Exec(
        "INSERT INTO users (email, name, password_hash, role, api_token, created_at) VALUES (?, ?, ?, ?, ?, ?)",
        "admin@bnpl.local", "Admin", hash, RoleAdmin, token, now,
    )
    return err
}

func hashPassword(input string) string {
    sum := sha256.Sum256([]byte(input))
    return hex.EncodeToString(sum[:])
}

func randomToken() string {
    raw := fmt.Sprintf("%d-%s", time.Now().UnixNano(), time.Now().UTC().Format(time.RFC3339Nano))
    return strings.ReplaceAll(hashPassword(raw), " ", "")
}
