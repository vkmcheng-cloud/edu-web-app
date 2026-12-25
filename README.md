# How Things Work: Interactive Learning Hub

A lightweight, beginner-friendly full-stack web app for exploring how everyday systems work through short lessons, toggleable key takeaways, and 3-question interactive mini-quizzes.

- **Frontend:** Plain HTML, CSS, and JavaScript (`index.html`, `styles.css`, `script.js`)
- **Backend:** Node.js + Express (`server.js`) with input validation and error handling
- **Database:** Local SQLite database (`progress.db` via `better-sqlite3`) storing each lesson's best score

### Lessons Included
1. **Lesson 1: Web Basics** — How HTML, CSS, and JavaScript work together
2. **Lesson 2: How Batteries Store Energy** — Chemical energy and electric circuits
3. **Lesson 3: How GPS Finds You** — Satellite timing and trilateration

## Getting Started

### 1. Install dependencies
```bash
npm install
```

### 2. Run locally
```bash
npm start
```
Then open `http://localhost:3000` in your browser.

*(When deployed to a cloud host, the server automatically uses the port set in `process.env.PORT`.)*

### 3. Run the automated tests
Keep the server running in one terminal (`npm start`), then run the API test suite in a second terminal:
```bash
npm test
```
This runs `api.test.js` using Node.js's built-in `node:test` and `node:assert` modules (no extra packages required).
