// ==========================================================
// EXPRESS + SQLITE SERVER FOR "HOW THINGS WORK: LEARNING HUB"
// Serves our unchanged HTML/CSS/JS frontend and stores quiz
// best scores inside a local SQLite database (progress.db).
// ==========================================================

const express = require("express");
const path = require("path"); // Built-in Node module for safe file paths
const Database = require("better-sqlite3"); // Fast, synchronous SQLite library

const app = express();
const PORT = 3000;

// Middleware: automatically parses incoming JSON bodies into req.body.
app.use(express.json());

// Middleware: serves our static frontend files (index.html, styles.css, script.js)
// from this project folder on http://localhost:3000.
app.use(express.static(__dirname));

// ==========================================================
// DATABASE SETUP (progress.db)
// ==========================================================

// Open progress.db in the project root (creates the file automatically if missing).
const DB_FILE = path.join(__dirname, "progress.db");
const db = new Database(DB_FILE);

// CREATE TABLE IF NOT EXISTS:
//   - lesson_id: unique text ID for each lesson (e.g., "web-basics")
//   - best_score: whole-number best score (cannot be empty/NULL)
// PRIMARY KEY guarantees each lesson only has one row in the table.
db.exec(`
  CREATE TABLE IF NOT EXISTS progress (
    lesson_id TEXT PRIMARY KEY,
    best_score INTEGER NOT NULL
  )
`);

// ==========================================================
// PREPARED SQL STATEMENTS
// Preparing statements once up front keeps queries fast and safe.
// The "?" symbols are placeholders filled in with real values later,
// which protects against SQL injection bugs.
// ==========================================================

// SELECT: fetch every lesson_id and best_score row from the progress table.
const selectAllScoresStmt = db.prepare(`
  SELECT lesson_id, best_score
  FROM progress
`);

// INSERT ... ON CONFLICT DO UPDATE (an "upsert"):
//   - If this lesson_id is NOT in the table yet, INSERT a new row.
//   - If this lesson_id ALREADY exists (a PRIMARY KEY conflict), UPDATE it
//     ONLY WHEN the incoming score (excluded.best_score) is strictly higher
//     than the score already stored (progress.best_score).
const saveBestScoreStmt = db.prepare(`
  INSERT INTO progress (lesson_id, best_score)
  VALUES (?, ?)
  ON CONFLICT(lesson_id) DO UPDATE SET
    best_score = excluded.best_score
  WHERE excluded.best_score > progress.best_score
`);

// DELETE: remove every row from the progress table (keeps the table itself).
const clearAllScoresStmt = db.prepare(`
  DELETE FROM progress
`);

// Helper: converts SQLite rows like [{ lesson_id: "web-basics", best_score: 3 }]
// into the plain JSON object format the frontend expects: { "web-basics": 3 }.
function getProgressObject() {
  const rows = selectAllScoresStmt.all();
  const progress = {};

  for (const row of rows) {
    progress[row.lesson_id] = row.best_score;
  }

  return progress;
}

// ==========================================================
// API ENDPOINTS (identical contract to before!)
// ==========================================================

// GET /api/progress -> returns all saved best scores as JSON.
app.get("/api/progress", function (req, res) {
  res.json(getProgressObject());
});

// POST /api/progress -> accepts { "lessonId": "...", "score": 3 }.
// Inserts or updates the row ONLY if the new score beats the existing best_score,
// then returns the updated progress object.
app.post("/api/progress", function (req, res) {
  const { lessonId, score } = req.body || {};

  // Validate input so bad requests return a clear 400 error.
  if (
    typeof lessonId !== "string" ||
    lessonId.trim() === "" ||
    lessonId === "__proto__" ||
    lessonId === "constructor" ||
    lessonId === "prototype" ||
    !Number.isInteger(score) ||
    score < 0
  ) {
    return res.status(400).json({
      error: "Please send a valid lessonId (string) and score (integer >= 0).",
    });
  }

  // Run the upsert query: "?" #1 gets lessonId, "?" #2 gets score.
  saveBestScoreStmt.run(lessonId, score);

  res.json(getProgressObject());
});

// DELETE /api/progress -> deletes all rows from the progress table and returns {}.
app.delete("/api/progress", function (req, res) {
  clearAllScoresStmt.run();
  res.json({});
});

// ==========================================================
// START THE SERVER
// ==========================================================
app.listen(PORT, function () {
  console.log(`Interactive Learning Hub running at http://localhost:${PORT}`);
});
