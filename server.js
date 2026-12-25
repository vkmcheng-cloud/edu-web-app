// ==========================================================
// EXPRESS + SQLITE SERVER FOR "HOW THINGS WORK: LEARNING HUB"
// Serves our unchanged HTML/CSS/JS frontend and stores quiz
// best scores inside a local SQLite database (progress.db).
// ==========================================================

const express = require("express");
const path = require("path"); // Built-in Node module for safe file paths
const Database = require("better-sqlite3"); // Fast, synchronous SQLite library

const app = express();
// Use the port assigned by a cloud host (process.env.PORT),
// or fall back to 3000 when running locally on your computer.
const PORT = process.env.PORT || 3000;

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

// Allowed list (allowlist) of lesson IDs that exist in our app.
// Checking against this list stops bad or made-up IDs from ever reaching SQLite.
const VALID_LESSON_IDS = ["web-basics", "batteries", "gps"];

// ==========================================================
// API ENDPOINTS (identical contract to before!)
// ==========================================================

// GET /api/progress -> returns all saved best scores as JSON.
app.get("/api/progress", function (req, res) {
  // try/catch keeps the server alive if SQLite throws an unexpected error.
  try {
    res.json(getProgressObject());
  } catch (error) {
    console.error("Failed to read progress from database:", error);
    res.status(500).json({ error: "Database error" });
  }
});

// POST /api/progress -> accepts { "lessonId": "...", "score": 3 }.
// Validates the input first, then inserts or updates the row ONLY if the
// new score beats the existing best_score, and returns the updated object.
app.post("/api/progress", function (req, res) {
  const { lessonId, score } = req.body || {};

  // Check 1: lessonId must be a real string AND one of our 3 allowed lessons.
  // Checking this allowlist also blocks tricks like "__proto__" or typos.
  // Returning 400 (Bad Request) stops immediately before touching the database.
  if (typeof lessonId !== "string" || !VALID_LESSON_IDS.includes(lessonId)) {
    return res.status(400).json({ error: "Invalid lessonId" });
  }

  // Check 2: score must be a whole number (rejects strings, decimals, NaN)
  // within the valid quiz range of 0 through 3 inclusive.
  if (!Number.isInteger(score) || score < 0 || score > 3) {
    return res
      .status(400)
      .json({ error: "Score must be an integer between 0 and 3" });
  }

  // Wrap database read/write inside try/catch so errors return HTTP 500
  // instead of crashing our Express server.
  try {
    // Run the upsert query: "?" #1 gets lessonId, "?" #2 gets score.
    saveBestScoreStmt.run(lessonId, score);
    res.json(getProgressObject());
  } catch (error) {
    console.error("Failed to save progress to database:", error);
    res.status(500).json({ error: "Database error" });
  }
});

// DELETE /api/progress -> deletes all rows from the progress table and returns {}.
app.delete("/api/progress", function (req, res) {
  // Wrap the delete inside try/catch so unexpected database failures return 500.
  try {
    clearAllScoresStmt.run();
    res.json({});
  } catch (error) {
    console.error("Failed to clear progress from database:", error);
    res.status(500).json({ error: "Database error" });
  }
});

// ==========================================================
// START THE SERVER
// ==========================================================
app.listen(PORT, function () {
  console.log(`Interactive Learning Hub running at http://localhost:${PORT}`);
});
