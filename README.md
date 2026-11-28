# FeedbackAction Tracker

Turn feedback into action. A feedback-to-action workflow where teams collect feedback, assign owners, move items through a status pipeline, and track whether suggestions actually lead to completed changes.

**Student:** Dhanunjay T (`2102508679`)
**Course:** Semester 3 — Backend Development (CIA-II)

- **Live URL:** _to be added after deployment_
- **Repo:** https://github.com/dhanunjayyy7-cpu/feedbackaction-tracker

---

## Features

- Email + password auth with JWT, three roles: admin, team lead, member.
- Submit feedback with category, priority, and tags.
- Review workflow: new → reviewed → accepted / rejected.
- Convert accepted feedback into an action with an owner and deadline.
- Action status pipeline: open → in progress → completed → closed, with guarded transitions.
- Outcome notes and a running note thread on each action.
- Dashboard summary: totals, completion rate, overdue items.
- Analytics: accepted vs completed over time (the differentiating feature), feedback by category, actions by assignee, feedback trend.
- Role-based access control and server-side input validation on every write.

## Tech Stack

- **Frontend:** React 18 (Create React App), React Router v6, plain CSS design system (Inter font).
- **Backend:** Node.js, Express, Mongoose, JWT, bcrypt, express-validator.
- **Database:** MongoDB (Atlas in production).
- **Deployment:** Single URL — API under `/api/*`, React UI served for everything else.

## Project Structure

```
.
├── api/index.js         # Serverless entry (Vercel)
├── server.js            # Local / long-running server entry
├── src/
│   ├── app.js           # Express app (routes + static client), exported
│   ├── config/db.js     # Cached Mongo connection + auto-seed on empty DB
│   ├── models/          # User, Feedback, Action
│   ├── controllers/     # Route handlers
│   ├── routes/          # auth, users, feedback, actions, analytics, dashboard
│   ├── middleware/       # auth (JWT + roles), validation, error handler
│   └── utils/           # seedData (shared), seed (CLI)
└── client/              # React app
```

## Running Locally

Prerequisites: Node.js 18+, and a MongoDB (local or an Atlas URI).

```bash
# 1. Install backend deps
npm install

# 2. Create your env file
cp .env.example .env     # then fill in MONGODB_URI and JWT_SECRET

# 3. Seed demo data (optional — the server also auto-seeds an empty DB)
npm run seed

# 4. Start the API (http://localhost:5000)
npm run dev

# 5. In a second terminal, start the React client (http://localhost:3000)
cd client
npm install
npm start
```

The client talks to the API with the relative path `/api`, which the CRA dev proxy forwards to `localhost:5000`.

## Environment Variables

See [`.env.example`](.env.example). In production set these in the host dashboard:

| Variable | Description |
| :--- | :--- |
| `MONGODB_URI` | MongoDB connection string (Atlas SRV URI) |
| `DB_NAME` | Database name (defaults to `feedbackaction`) |
| `JWT_SECRET` | Secret used to sign JWTs |
| `CLIENT_URL` | Frontend origin for CORS (the live URL in production) |
| `ALLOW_SEED` | Set to `false` to disable auto-seed of an empty DB |

## Demo Logins

| Role | Email | Password |
| :--- | :--- | :--- |
| Admin | admin@feedbackaction.com | admin123 |
| Team Lead | sarah@feedbackaction.com | password123 |
| Member | emily@feedbackaction.com | password123 |

## API Overview

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| POST | `/api/auth/register` | Register |
| POST | `/api/auth/login` | Login, returns JWT |
| GET | `/api/feedback` | List / filter feedback |
| POST | `/api/feedback` | Submit feedback |
| PUT | `/api/feedback/:id/review` | Review (accept / reject) |
| POST | `/api/actions` | Convert accepted feedback into an action |
| PUT | `/api/actions/:id/status` | Advance action status |
| POST | `/api/actions/:id/notes` | Add a note |
| GET | `/api/analytics/completion-over-time` | Accepted vs completed over time |
| GET | `/api/dashboard/summary` | Dashboard metrics |
