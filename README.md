# Feddit — Reddit Clone (MERN)

Web Development course project, Idea 1.

| Part | Tech | Folder |
|---|---|---|
| Frontend | React + Vite + React Router | `client/` |
| Backend | Node.js + Express | `server/` |
| Database | MongoDB (Atlas) with Mongoose | `server/models/` |
| AI | OpenAI `gpt-4.1-mini` (post summaries in English and Arabic) | `server/routes/summary.js` |

## 1. Set up the database (once)

1. Use your MongoDB Atlas cluster (the one from Lab 9) or create a free one at https://cloud.mongodb.com.
2. In Atlas: **Database Access** → make a user and password. **Network Access** → add `0.0.0.0/0`.
3. Copy the connection string (Connect → Drivers).
4. In `server/`, copy `.env.example` to `.env` and paste the string into `MONGO_URI`. Put `feddit` as the database name before the `?`.
5. Optional: put an OpenAI API key in `OPENAI_API_KEY` (from https://platform.openai.com/api-keys) for the Summarize button. Without it, everything else works and Summarize shows "AI summary is not set up".

Never push `.env` to GitHub. It is in `.gitignore`.

## 2. Run (two terminals)

**Terminal 1 — server**

```bash
cd server
npm install
npm run seed
npm run dev
```

`npm run seed` fills the database with demo users, communities, posts and comments. It deletes existing data, so run it only when you want a fresh start.

**Terminal 2 — client**

```bash
cd client
npm install
npm run dev
```

Open http://localhost:5173.

If you used the frontend-only version in the same browser before, log out once (or clear the site's storage) so the old fake login is removed.

## 3. How it fits together

```
React page → api('/posts') → fetch('/api/posts') → Vite proxy → Express route → Mongoose → MongoDB
```

- `client/src/api.js` is the only file that talks to the server.
- During development, Vite forwards every `/api/...` request to `http://localhost:5000`.
- In production, `npm run build` in `client/` creates `client/dist`, and the Express server serves it, so one server runs the whole site.

## 4. Deployment (bonus)

1. Push the repo to GitHub.
2. On https://render.com create a **Web Service** from the repo.
3. Build command: `cd client && npm install && npm run build && cd ../server && npm install`
4. Start command: `cd server && npm start`
5. Add the environment variables `MONGO_URI` and `OPENAI_API_KEY`.

## 5. Docs

| File | Content |
|---|---|
| `docs/api.md` | Every endpoint with body and response |
| `docs/database-design.md` | Collections, fields and diagram |
| `docs/feddit.postman_collection.json` | Import into Postman to try the API |
| `docs/team-tasks.md` | Who owns which files |

## 6. Security notes

- Passwords are stored as SHA-256 hashes, never as plain text.
- Login creates a random token saved in the `sessions` collection. The browser sends it in the `Authorization` header.
- Every route that changes data checks the token, and edit/delete routes check that you are the author or the community moderator.
- Images are checked to be real image data and under about 300KB.
- API keys (`OPENAI_API_KEY`) live only in `server/.env` and are never sent to the browser.
