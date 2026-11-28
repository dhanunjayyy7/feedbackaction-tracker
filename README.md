# FeedbackAction Tracker

Turn feedback into action: teams collect feedback, assign owners, move it through a status pipeline, and track whether suggestions become completed changes.

- **Live:** https://feedbackaction-tracker.onrender.com
- **Demo logins:** admin@feedbackaction.com / admin123 · sarah@feedbackaction.com / password123 (team lead) · emily@feedbackaction.com / password123 (member)
- **Student:** Dhanunjay T (2102508679) — Sem 3 Backend Development, CIA-II

## Features (mapped to the brief)

- **React UI** — React 18 + React Router, clean responsive design (`client/`).
- **Node + Express REST API** — routes + controllers under `src/`.
- **MongoDB via Mongoose** — models for User, Feedback, Action.
- **Input validation** — express-validator on every write route.
- **Error handling** — central error middleware with clean messages.
- **Responsive design** — works on phone-width screens.
- **Status + outcome notes** — actions go open → in progress → completed → closed, with an outcome and a note thread.
- **Differentiating feature** — Analytics chart: accepted items completed over time.

## Tech Stack

React 18, React Router · Node.js, Express · Mongoose · JWT + bcrypt auth (admin / team lead / member) · express-validator.

> Persistence uses MongoDB through Mongoose with an in-memory instance for the demo (auto-seeds on startup). Setting `MONGODB_URI` switches it to a real MongoDB or Atlas.

## Run Locally

```bash
npm install
cp .env.example .env
npm run dev                 # API on http://localhost:5000 (auto-seeds)
cd client && npm install && npm start   # UI on http://localhost:3000
```

## API

| Method | Endpoint | Description |
| :-- | :-- | :-- |
| POST | /api/auth/register, /api/auth/login | Register, login (JWT) |
| GET/POST | /api/feedback | List / submit feedback |
| PUT | /api/feedback/:id/review | Accept or reject |
| GET/POST | /api/actions | List / create action from accepted feedback |
| PUT | /api/actions/:id/status | Advance status (+ outcome) |
| POST | /api/actions/:id/notes | Add a note |
| GET | /api/analytics/completion-over-time | Accepted vs completed over time |
| GET | /api/dashboard/summary | Totals, completion rate, overdue |

## Screens

![Dashboard](screenshots/dashboard.jpg)
![Analytics](screenshots/analytics.jpg)
![Actions](screenshots/actions.jpg)
