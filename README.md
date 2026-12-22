# Keibo

A full-stack anonymous blog platform built with **React**, **Vite**, **Tailwind CSS**, **Express**, **Prisma ORM**, and **PostgreSQL**.

## Requirements (Prerequisites)

Before running this project on a new device, make sure you have:

- **Node.js** `v20.0.0` or higher — [Download Node.js](https://nodejs.org/)
- **PostgreSQL** `v14+` (local PostgreSQL, Docker, or a hosted Postgres URL like Neon/Supabase/Prisma Postgres)
- **Git** — [Download Git](https://git-scm.com/)

## Setup & Run on a New Device

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd keibo
   ```

2. **Configure & start the Backend (`server/`)**
   ```bash
   cd server
   npm install
   cp .env.example .env
   ```
   Edit `server/.env` and set your PostgreSQL connection string in `DATABASE_URL`. Then push the schema, seed the 5 initial posts, and start the API server:
   ```bash
   npx prisma generate
   npx prisma db push
   npm run db:seed
   npm run dev
   ```
   The API runs on `http://localhost:5000`.

3. **Install & start the Frontend (`client/`)**
   Open a second terminal:
   ```bash
   cd client
   npm install
   npm run dev
   ```
   Open `http://localhost:5173` in your browser. Vite automatically proxies `/api/*` requests to `http://localhost:5000`.

## API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Check server and PostgreSQL status |
| `GET` | `/api/posts` | List posts (`?category=` and `?search=` supported) |
| `GET` | `/api/posts/:slug` | Get a single post with comments and increment views |
| `POST` | `/api/posts` | Create a new anonymous or named post |
| `POST` | `/api/posts/:slug/like` | Increment post likes |
| `POST` | `/api/posts/:slug/comments` | Add a comment to a post |

## Project Structure

```text
keibo/
├── .gitignore
├── README.md
├── client/                     # React + Vite + Tailwind CSS frontend
│   ├── src/
│   │   ├── api/posts.js        # Fetch helpers for /api/posts
│   │   ├── components/         # Navbar, Footer, PostCard
│   │   ├── pages/              # Home, Blog, PostDetail, Write, NotFound
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   └── vite.config.js          # Includes /api -> localhost:5000 proxy
└── server/                     # Express + Prisma + PostgreSQL backend
    ├── prisma/
    │   ├── schema.prisma       # Post and Comment models
    │   └── seed.js             # Seeds initial posts
    ├── prisma.config.mjs
    ├── .env.example
    └── src/
        ├── db.js               # PrismaClient with @prisma/adapter-pg
        ├── index.js            # Express app entry & health check
        ├── middleware/
        └── routes/posts.js     # REST endpoints with Zod validation
```
