# Passport Authentication and Management System (MERN Stack)

Full-stack web application built with MongoDB, Express.js, React.js, Node.js, Passport.js (Local Strategy), Express Session, bcrypt, and Bootstrap 5.

## Project Structure

- `backend/` — Express REST API, Mongoose models, Passport Local authentication, Express Session, role-based middleware, and seed script.
- `frontend/` — React + Vite SPA with React Router DOM, Axios (`withCredentials: true`), Bootstrap 5, and responsive user/admin dashboards.

## Setup & Installation

### 1. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your MongoDB URI and a strong SESSION_SECRET
npm run seed
npm run dev
```

### 2. Frontend Setup
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

## Sample Accounts (from `npm run seed`)
- **Admin**: `admin@passport.gov` / `AdminPassword123!`
- **User 1**: `alice@example.com` / `UserPassword123!`
- **User 2**: `bob@example.com` / `UserPassword123!`
