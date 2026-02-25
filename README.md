# BNPL Insights

Internal analytics, troubleshooting, and insights dashboard for BNPL products.

## Structure
- `backend/`: Go API + SQLite
- `frontend/`: React (TypeScript) UI

## Local setup (manual)
The project was scaffolded without running package installers. Install Node.js and Go, then:

### Backend
```
cd backend
go mod tidy
go run .
```

### Frontend
```
cd frontend
npm install
npm start
```

## Default admin
- Email: `admin@bnpl.local`
- Password: `admin123`
