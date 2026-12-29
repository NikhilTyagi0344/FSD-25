# Assignment 4 - FSD Notes Portal

## Objective
Build a React + Vite and Express application where students can browse, filter, preview, and securely download original educational PDF notes.

## Tech Stack
- **Frontend:** React.js (`19`), Vite (`6`), Lucide React, Custom CSS with Light & Dark Mode
- **Backend:** Node.js, Express.js, CORS

## Available Educational PDFs (`server/files/`)
- `FSD-Node.pdf`
- `React-Notes.pdf`
- `JavaScript-Notes.pdf`
- `MongoDB-Notes.pdf`
- `Express-Notes.pdf`
- `GraphQL-Notes.pdf`

## Folder Structure
```text
Notes-Portal/
├── client/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── server/
│   ├── files/
│   ├── package.json
│   └── server.js
├── package.json
├── package-lock.json
└── README.md
```

## Installation & Execution
```bash
npm install
npm run dev
```
- Frontend runs at `http://localhost:5173`
- Backend runs at `http://localhost:5000`

## API Endpoints
- `GET /files` — Lists all PDF notes with filename, title, category, description, and file size.
- `GET /files/:file` — Downloads the requested PDF (`?preview=true` serves inline for in-browser preview). Blocks directory traversal and non-PDF file requests.
