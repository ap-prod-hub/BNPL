package main

import "testing"

func TestComputePctChange(t *testing.T) {
    pct := computePctChange(130, 100)
    if pct < 29.9 || pct > 30.1 {
        t.Fatalf("expected ~30, got %v", pct)
    }

    pct = computePctChange(100, 0)
    if pct != 0 {
        t.Fatalf("expected 0 when avg is 0, got %v", pct)
    }
}

func TestAlertSeverity(t *testing.T) {
    if alertSeverity(10) != "low" {
        t.Fatalf("expected low severity")
    }
    if alertSeverity(30) != "medium" {
        t.Fatalf("expected medium severity")
    }
    if alertSeverity(60) != "high" {
        t.Fatalf("expected high severity")
    }
}
