package main

import "testing"

func TestRoleAtLeast(t *testing.T) {
    if !roleAtLeast(RoleAdmin, RoleViewer) {
        t.Fatalf("admin should satisfy viewer")
    }
    if roleAtLeast(RoleViewer, RoleEditor) {
        t.Fatalf("viewer should not satisfy editor")
    }
    if !roleAtLeast(RoleEditor, RoleViewer) {
        t.Fatalf("editor should satisfy viewer")
    }
}
