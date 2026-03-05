package main

import (
	"database/sql"
	"net/http"
)

func (s *Server) handleSubstageObservability(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		writeError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}
	stage := r.URL.Query().Get("stage")
	substage := r.URL.Query().Get("substage")
	window := r.URL.Query().Get("window")
	if stage == "" || substage == "" {
		writeError(w, http.StatusBadRequest, "stage and substage required")
		return
	}
	if window == "" {
		window = "mtd"
	}

	// Fetch APIs for this substage
	rows, err := s.db.Query(
		"SELECT api_name, display_order FROM stage_apis WHERE stage = ? AND substage = ? ORDER BY display_order ASC, api_name ASC",
		stage, substage,
	)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "query failed")
		return
	}
	defer rows.Close()

	type apiItem struct {
		APIName           string   `json:"api_name"`
		P99Ms             *float64 `json:"p99_ms,omitempty"`
		P95Ms             *float64 `json:"p95_ms,omitempty"`
		AvgResponseMs     *float64 `json:"avg_response_ms,omitempty"`
		AvgScreenTimeMs   *float64 `json:"avg_screen_time_ms,omitempty"`
		SampleCount       int      `json:"sample_count"`
	}
	var apis []string
	apiSet := make(map[string]bool)
	for rows.Next() {
		var name string
		var order int
		if err := rows.Scan(&name, &order); err != nil {
			continue
		}
		if !apiSet[name] {
			apis = append(apis, name)
			apiSet[name] = true
		}
	}

	// Fetch metrics for each API
	items := make([]apiItem, 0, len(apis))
	for _, apiName := range apis {
		item := apiItem{APIName: apiName}
		var p99, p95, avgResp, avgScreen sql.NullFloat64
		var cnt sql.NullInt64
		err := s.db.QueryRow(
			"SELECT p99_ms, p95_ms, avg_response_ms, avg_screen_time_ms, sample_count FROM api_observability WHERE stage = ? AND substage = ? AND api_name = ? AND window_type = ?",
			stage, substage, apiName, window,
		).Scan(&p99, &p95, &avgResp, &avgScreen, &cnt)
		if err == nil {
			if p99.Valid {
				v := p99.Float64
				item.P99Ms = &v
			}
			if p95.Valid {
				v := p95.Float64
				item.P95Ms = &v
			}
			if avgResp.Valid {
				v := avgResp.Float64
				item.AvgResponseMs = &v
			}
			if avgScreen.Valid {
				v := avgScreen.Float64
				item.AvgScreenTimeMs = &v
			}
			if cnt.Valid {
				item.SampleCount = int(cnt.Int64)
			}
		}
		items = append(items, item)
	}

	writeJSON(w, http.StatusOK, map[string]interface{}{
		"stage":    stage,
		"substage": substage,
		"window":   window,
		"apis":     items,
	})
}
