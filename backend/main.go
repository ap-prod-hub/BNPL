package main

import (
    "log"
    "net/http"
    "os"
)

func main() {
    dbPath := os.Getenv("BNPL_DB_PATH")
    if dbPath == "" {
        dbPath = "insights.db"
    }

    db, err := openDB(dbPath)
    if err != nil {
        log.Fatalf("db open failed: %v", err)
    }
    defer db.Close()

    if err := initSchema(db); err != nil {
        log.Fatalf("schema init failed: %v", err)
    }
    if err := seedData(db); err != nil {
        log.Fatalf("seed failed: %v", err)
    }
    if err := ensureAdminUser(db); err != nil {
        log.Fatalf("admin user failed: %v", err)
    }

    srv := &Server{db: db}

    addr := ":8080"
    log.Printf("BNPL Insights API running on %s", addr)
    if err := http.ListenAndServe(addr, srv.routes()); err != nil {
        log.Fatalf("server failed: %v", err)
    }
}
