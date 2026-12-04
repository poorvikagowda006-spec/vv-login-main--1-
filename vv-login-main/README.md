# VV Login

VV Login is a login and signup app with a **React + Vite frontend** and a separate **Bun + Express API backend**. User profiles are stored in MongoDB through Mongoose.

## Project structure

```text
vv-login/
├── backend/
│   ├── models/User.ts
│   ├── routes/auth.ts
│   ├── server.ts
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── style.css
│   ├── index.html
│   ├── vite.config.ts
│   └── package.json
├── shared/types.ts
├── .env.example
└── package.json
```

The frontend and backend are separate Bun workspaces. In development, Vite serves the frontend on port **5173** and proxies `/api` requests to the backend on port **3000**.

## Requirements

- [Bun](https://bun.sh)
- MongoDB Atlas account or another MongoDB connection string

## Setup

1. Install dependencies from the project directory:

   ```sh
   bun install
   ```

2. Copy `.env.example` to `.env` and set `MONGODB_URI` to your MongoDB connection string. Keep `.env` private; it is ignored by Git.

3. Start the backend in one terminal:

   ```sh
   bun run dev:backend
   ```

4. Start the frontend in a second terminal:

   ```sh
   bun run dev:frontend
   ```

5. Open the Vite URL shown in the terminal (normally `http://localhost:5173`).

## Scripts

| Command | Description |
| --- | --- |
| `bun run start:backend` | Start the API without watch mode |
| `bun run dev:backend` | Start the API and restart it when backend files change |
| `bun run dev:frontend` | Start the React development server |
| `bun run build:frontend` | Type-check and build the frontend into `frontend/dist` |
| `bun run typecheck` | Type-check both workspaces |

The API keeps the existing endpoints: `POST /api/signup`, `POST /api/login`, and `PATCH`/`DELETE /api/account/:id`.

For production, deploy the frontend and backend independently and configure the frontend host or a reverse proxy to route `/api` requests to the backend. The Vite proxy is for local development.
