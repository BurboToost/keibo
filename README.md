# Keibo

A React + Vite + Tailwind CSS blog application.

## Requirements (Prerequisites)

Before running this project on a new device, make sure you have:

- **Node.js** `v20.0.0` or higher (tested with `v26.13.1` and `npm 11.20.0`) — [Download Node.js](https://nodejs.org/)
- **npm** (comes bundled with Node.js)
- **Git** — [Download Git](https://git-scm.com/)

## Setup & Run on a New Device

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd keibo
   ```

2. **Install client dependencies**
   ```bash
   cd client
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```
   Open the local URL shown in the terminal (usually `http://localhost:5173`).

## Available Scripts (inside `client/`)

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite development server with HMR |
| `npm run build` | Build production bundle into `client/dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run `oxlint` on the source files |

## Project Structure

```text
keibo/
├── .gitignore
├── README.md
└── client/
    ├── public/
    ├── src/
    │   ├── api/
    │   ├── data/
    │   ├── App.jsx
    │   ├── index.css
    │   └── main.jsx
    ├── index.html
    ├── package.json
    └── vite.config.js
```
