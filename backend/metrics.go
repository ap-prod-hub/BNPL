package main

import (
    "net/http"
    "sort"
    "time"
)

func (s *Server) handleBaseMetrics(w http.ResponseWriter, r *http.Request) {
    if r.Method != http.MethodGet {
        writeError(w, http.StatusMethodNotAllowed, "method not allowed")
        return
    }
    sinceDays := parseIntParam(r, "days", 7)
    since := time.Now().UTC().AddDate(0, 0, -sinceDays).Format(time.RFC3339)

    var totalEvents int
    var totalAmount float64
    var leadsStarted int
    var leadsClosed int
    var creditLinked int
    var linkFailures int
    _ = s.db.QueryRow("SELECT COUNT(*), COALESCE(SUM(amount),0) FROM events WHERE created_at >= ?", since).Scan(&totalEvents, &totalAmount)
    _ = s.db.QueryRow("SELECT COUNT(DISTINCT customer_id) FROM events WHERE stage = 'APPLICATION_LOADED' AND created_at >= ?", since).Scan(&leadsStarted)
    _ = s.db.QueryRow("SELECT COUNT(DISTINCT customer_id) FROM events WHERE stage = 'LEAD_SUCCESSFULLY_CLOSED' AND created_at >= ?", since).Scan(&leadsClosed)
    _ = s.db.QueryRow("SELECT COUNT(DISTINCT customer_id) FROM events WHERE stage = 'CREDIT_LINE_LINKED' AND created_at >= ?", since).Scan(&creditLinked)
    _ = s.db.QueryRow("SELECT COUNT(DISTINCT customer_id) FROM events WHERE stage = 'LINK_FAILURE' AND created_at >= ?", since).Scan(&linkFailures)

    writeJSON(w, http.StatusOK, map[string]interface{}{
        "total_events": totalEvents,
        "total_amount": totalAmount,
        "leads_started": leadsStarted,
        "leads_closed":  leadsClosed,
        "credit_linked": creditLinked,
        "link_failures": linkFailures,
        "window_days":  sinceDays,
    })
}

func (s *Server) handleFunnelMetrics(w http.ResponseWriter, r *http.Request) {
    if r.Method != http.MethodGet {
        writeError(w, http.StatusMethodNotAllowed, "method not allowed")
        return
    }
    window := r.URL.Query().Get("window")
    since, hasFilter := resolveWindow(window)

    stageRows, err := s.db.Query(`
        SELECT stage, substage, stage_order, substage_order
        FROM funnel_stages
        ORDER BY stage_order ASC, substage_order ASC
    `)
    if err != nil {
        writeError(w, http.StatusInternalServerError, "query failed")
        return
    }
    defer stageRows.Close()
    type item struct {
        Stage          string  `json:"stage"`
        Substage       string  `json:"substage"`
        Count          int     `json:"count"`
        PctFromPrev    float64 `json:"pct_from_prev"`
        PctFromStart   float64 `json:"pct_from_start"`
        DropoffCount   int     `json:"dropoff_count"`
        DropoffPercent float64 `json:"dropoff_pct"`
    }
    type stage struct {
        Stage    string
        Substage string
    }
    var stages []stage
    for stageRows.Next() {
        var st stage
        var stageOrder int
        var subOrder int
        if err := stageRows.Scan(&st.Stage, &st.Substage, &stageOrder, &subOrder); err != nil {
            writeError(w, http.StatusInternalServerError, "scan failed")
            return
        }
        stages = append(stages, st)
    }
    if len(stages) == 0 {
        writeJSON(w, http.StatusOK, map[string]interface{}{
            "window": windowOrDefault(window),
            "items":  []item{},
        })
        return
    }

    counts := map[string]int{}
    for _, st := range stages {
        var count int
        if hasFilter {
            _ = s.db.QueryRow(
                "SELECT COUNT(DISTINCT customer_id) FROM events WHERE stage = ? AND substage = ? AND created_at >= ?",
                st.Stage, st.Substage, since,
            ).Scan(&count)
        } else {
            _ = s.db.QueryRow(
                "SELECT COUNT(DISTINCT customer_id) FROM events WHERE stage = ? AND substage = ?",
                st.Stage, st.Substage,
            ).Scan(&count)
        }
        counts[st.Stage+"::"+st.Substage] = count
    }

    items := make([]item, 0, len(stages))
    startCount := counts[stages[0].Stage+"::"+stages[0].Substage]
    prevCount := startCount
    for idx, st := range stages {
        count := counts[st.Stage+"::"+st.Substage]
        pctPrev := 0.0
        if idx > 0 && prevCount > 0 {
            pctPrev = (float64(count) / float64(prevCount)) * 100.0
        } else if idx == 0 && prevCount > 0 {
            pctPrev = 100.0
        }
        pctStart := 0.0
        if startCount > 0 {
            pctStart = (float64(count) / float64(startCount)) * 100.0
        }
        dropCount := 0
        dropPct := 0.0
        if idx > 0 && prevCount > 0 {
            dropCount = prevCount - count
            dropPct = (float64(dropCount) / float64(prevCount)) * 100.0
        }
        items = append(items, item{
            Stage:          st.Stage,
            Substage:       st.Substage,
            Count:          count,
            PctFromPrev:    pctPrev,
            PctFromStart:   pctStart,
            DropoffCount:   dropCount,
            DropoffPercent: dropPct,
        })
        prevCount = count
    }

    writeJSON(w, http.StatusOK, map[string]interface{}{
        "window": windowOrDefault(window),
        "items":  items,
    })
}

func (s *Server) handleCustomerDeepDive(w http.ResponseWriter, r *http.Request) {
    if r.Method != http.MethodGet {
        writeError(w, http.StatusMethodNotAllowed, "method not allowed")
        return
    }
    id := pathSuffix(r.URL.Path, "/api/customers/")
    if id == "" {
        writeError(w, http.StatusBadRequest, "customer id required")
        return
    }

    var customer struct {
        ID        string `json:"id"`
        Name      string `json:"name"`
        Email     string `json:"email"`
        CreatedAt string `json:"created_at"`
    }
    if err := s.db.QueryRow("SELECT id, name, email, created_at FROM customers WHERE id = ?", id).Scan(
        &customer.ID, &customer.Name, &customer.Email, &customer.CreatedAt,
    ); err != nil {
        writeError(w, http.StatusNotFound, "customer not found")
        return
    }
    rows, err := s.db.Query(
        "SELECT domain, stage, substage, amount, status, created_at FROM events WHERE customer_id = ? ORDER BY created_at DESC",
        id,
    )
    if err != nil {
        writeError(w, http.StatusInternalServerError, "query failed")
        return
    }
    defer rows.Close()
    type event struct {
        Domain    string  `json:"domain"`
        Stage     string  `json:"stage"`
        Substage  string  `json:"substage"`
        Amount    float64 `json:"amount"`
        Status    string  `json:"status"`
        CreatedAt string  `json:"created_at"`
    }
    var events []event
    for rows.Next() {
        var e event
        if err := rows.Scan(&e.Domain, &e.Stage, &e.Substage, &e.Amount, &e.Status, &e.CreatedAt); err != nil {
            writeError(w, http.StatusInternalServerError, "scan failed")
            return
        }
        events = append(events, e)
    }
    writeJSON(w, http.StatusOK, map[string]interface{}{
        "customer": customer,
        "events":   events,
    })
}

func (s *Server) handleDropoffMetrics(w http.ResponseWriter, r *http.Request) {
    if r.Method != http.MethodGet {
        writeError(w, http.StatusMethodNotAllowed, "method not allowed")
        return
    }
    window := r.URL.Query().Get("window")
    since, hasFilter := resolveWindow(window)

    stageRows, err := s.db.Query(`
        SELECT stage, substage, stage_order, substage_order
        FROM funnel_stages
        ORDER BY stage_order ASC, substage_order ASC
    `)
    if err != nil {
        writeError(w, http.StatusInternalServerError, "query failed")
        return
    }
    defer stageRows.Close()

    type stage struct {
        Stage    string
        Substage string
    }
    var stages []stage
    for stageRows.Next() {
        var st stage
        var stageOrder int
        var subOrder int
        if err := stageRows.Scan(&st.Stage, &st.Substage, &stageOrder, &subOrder); err != nil {
            writeError(w, http.StatusInternalServerError, "scan failed")
            return
        }
        stages = append(stages, st)
    }

    counts := map[string]int{}
    for _, st := range stages {
        var count int
        if hasFilter {
            _ = s.db.QueryRow(
                "SELECT COUNT(DISTINCT customer_id) FROM events WHERE stage = ? AND substage = ? AND created_at >= ?",
                st.Stage, st.Substage, since,
            ).Scan(&count)
        } else {
            _ = s.db.QueryRow(
                "SELECT COUNT(DISTINCT customer_id) FROM events WHERE stage = ? AND substage = ?",
                st.Stage, st.Substage,
            ).Scan(&count)
        }
        counts[st.Stage+"::"+st.Substage] = count
    }

    type drop struct {
        Stage        string  `json:"stage"`
        Substage     string  `json:"substage"`
        PrevCount    int     `json:"prev_count"`
        Count        int     `json:"count"`
        DropoffCount int     `json:"dropoff_count"`
        DropoffPct   float64 `json:"dropoff_pct"`
    }
    var drops []drop
    for i := 1; i < len(stages); i++ {
        prev := stages[i-1]
        current := stages[i]
        prevCount := counts[prev.Stage+"::"+prev.Substage]
        count := counts[current.Stage+"::"+current.Substage]
        dropCount := prevCount - count
        dropPct := 0.0
        if prevCount > 0 {
            dropPct = (float64(dropCount) / float64(prevCount)) * 100.0
        }
        drops = append(drops, drop{
            Stage:        current.Stage,
            Substage:     current.Substage,
            PrevCount:    prevCount,
            Count:        count,
            DropoffCount: dropCount,
            DropoffPct:   dropPct,
        })
    }

    sort.Slice(drops, func(i, j int) bool {
        return drops[i].DropoffCount > drops[j].DropoffCount
    })

    writeJSON(w, http.StatusOK, map[string]interface{}{
        "window": windowOrDefault(window),
        "items":  drops,
    })
}

func (s *Server) handleYesterdayMetrics(w http.ResponseWriter, r *http.Request) {
    if r.Method != http.MethodGet {
        writeError(w, http.StatusMethodNotAllowed, "method not allowed")
        return
    }
    now := time.Now().UTC()
    todayStart := time.Date(now.Year(), now.Month(), now.Day(), 0, 0, 0, 0, time.UTC)
    yesterdayStart := todayStart.AddDate(0, 0, -1)

    stageRows, err := s.db.Query(`
        SELECT stage, substage, stage_order, substage_order
        FROM funnel_stages
        ORDER BY stage_order ASC, substage_order ASC
    `)
    if err != nil {
        writeError(w, http.StatusInternalServerError, "query failed")
        return
    }
    defer stageRows.Close()

    type stage struct {
        Stage    string
        Substage string
    }
    var stages []stage
    for stageRows.Next() {
        var st stage
        var stageOrder int
        var subOrder int
        if err := stageRows.Scan(&st.Stage, &st.Substage, &stageOrder, &subOrder); err != nil {
            writeError(w, http.StatusInternalServerError, "scan failed")
            return
        }
        stages = append(stages, st)
    }

    type item struct {
        Stage    string `json:"stage"`
        Substage string `json:"substage"`
        Count    int    `json:"count"`
    }
    items := make([]item, 0, len(stages))
    for _, st := range stages {
        var count int
        _ = s.db.QueryRow(
            "SELECT COUNT(DISTINCT customer_id) FROM events WHERE stage = ? AND substage = ? AND created_at >= ? AND created_at < ?",
            st.Stage, st.Substage, yesterdayStart.Format(time.RFC3339), todayStart.Format(time.RFC3339),
        ).Scan(&count)
        items = append(items, item{
            Stage:    st.Stage,
            Substage: st.Substage,
            Count:    count,
        })
    }

    writeJSON(w, http.StatusOK, map[string]interface{}{
        "window": "yesterday",
        "items":  items,
    })
}

func (s *Server) handleStages(w http.ResponseWriter, r *http.Request) {
    if r.Method != http.MethodGet {
        writeError(w, http.StatusMethodNotAllowed, "method not allowed")
        return
    }
    rows, err := s.db.Query(`
        SELECT stage, substage, stage_order, substage_order
        FROM funnel_stages
        ORDER BY stage_order ASC, substage_order ASC
    `)
    if err != nil {
        writeError(w, http.StatusInternalServerError, "query failed")
        return
    }
    defer rows.Close()
    type stage struct {
        Stage        string `json:"stage"`
        Substage     string `json:"substage"`
        StageOrder   int    `json:"stage_order"`
        SubstageOrder int   `json:"substage_order"`
    }
    var out []stage
    for rows.Next() {
        var st stage
        if err := rows.Scan(&st.Stage, &st.Substage, &st.StageOrder, &st.SubstageOrder); err != nil {
            writeError(w, http.StatusInternalServerError, "scan failed")
            return
        }
        out = append(out, st)
    }
    writeJSON(w, http.StatusOK, out)
}

func resolveWindow(window string) (string, bool) {
    now := time.Now().UTC()
    switch window {
    case "intraday":
        start := time.Date(now.Year(), now.Month(), now.Day(), 0, 0, 0, 0, time.UTC)
        return start.Format(time.RFC3339), true
    case "mtd":
        start := time.Date(now.Year(), now.Month(), 1, 0, 0, 0, 0, time.UTC)
        return start.Format(time.RFC3339), true
    case "ltd":
        return "", false
    default:
        start := time.Date(now.Year(), now.Month(), 1, 0, 0, 0, 0, time.UTC)
        return start.Format(time.RFC3339), true
    }
}

func windowOrDefault(window string) string {
    if window == "" {
        return "mtd"
    }
    return window
}
