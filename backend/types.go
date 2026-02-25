package main

const (
    RoleAdmin  = "Admin"
    RoleEditor = "Editor"
    RoleViewer = "Viewer"
)

type APIError struct {
    Error string `json:"error"`
}

type LoginRequest struct {
    Email    string `json:"email"`
    Password string `json:"password"`
}

type LoginResponse struct {
    Token string `json:"token"`
    Role  string `json:"role"`
    Name  string `json:"name"`
}

type UserPayload struct {
    Email string `json:"email"`
    Name  string `json:"name"`
    Role  string `json:"role"`
}

type SQLQueryRequest struct {
    Query string `json:"query"`
}
