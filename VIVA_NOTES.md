# Viva Notes — FeedbackAction Tracker

## Architecture
A MERN app. React (client) talks to an Express REST API over `/api`. Express uses Mongoose to store data in MongoDB (an in-memory instance for the demo; a real `MONGODB_URI` in production). In production one Express server serves both the API and the built React files, so the whole app runs from one URL.

## Workflow
Feedback is submitted (status **new**), a reviewer **accepts** or rejects it, an accepted item is **converted to an action** with an owner and deadline, and the action moves **open → in progress → completed → closed**, recording an outcome and notes.

## Auth and roles
Login returns a **JWT** (signed with a secret). The token is sent as `Authorization: Bearer`. Middleware verifies it and loads the user. Three roles — **admin, team lead, member** — gate routes (e.g. only admin/team lead review feedback or create actions).

## Validation and error handling
Each write route runs **express-validator** checks; failures return 400 with messages. Controllers wrap logic in try/catch and call `next(err)`; a central **error middleware** formats validation, duplicate-key, cast, and generic errors into clean JSON.

## How the chart is computed
The API aggregates actions by month: one series counts actions **created** (from accepted feedback), another counts actions **completed** (by `completedAt`). The UI draws paired bars per month — the "accepted items completed over time" view.

## Likely viva questions
1. **Why MERN?** One language (JS) across stack; Mongoose fits flexible documents.
2. **Why JWT not sessions?** Stateless, scales, simple for a REST API.
3. **How are passwords stored?** Hashed with bcrypt, never plain text.
4. **What's your differentiating feature?** Tracking how many accepted items were actually completed over time.
5. **How do you prevent bad status jumps?** A transition map rejects illegal moves (e.g. open → completed).
6. **How is input validated?** express-validator per route + Mongoose schema rules.
7. **Why in-memory Mongo?** Zero-setup demo; `MONGODB_URI` switches to Atlas with no code change.
8. **How is it deployed?** One Render web service builds the client and runs Express, serving UI + API from one URL.
