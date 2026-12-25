// ==========================================================
// EXPRESS SERVER FOR "HOW THINGS WORK: INTERACTIVE LEARNING HUB"
// Serves our HTML/CSS/JS frontend and provides a tiny JSON API
// that saves quiz best scores into progress.json on disk.
// ==========================================================

const express = require("express");
const fs = require("fs"); // Built-in Node module for reading/writing files
const path = require("path"); // Built-in Node module for safe file paths

const app = express();
const PORT = 3000;

// Full path to the local JSON file where quiz best scores are stored.
const PROGRESS_FILE = path.join(__dirname, "progress.json");

// Middleware: automatically parses incoming JSON bodies (like POST requests)
// so we can read them directly from req.body.
app.use(express.json());

// Middleware: serves our static frontend files (index.html, styles.css, script.js)
// from this project folder when the user opens http://localhost:3000.
app.use(express.static(__dirname));

// ==========================================================
// HELPER FUNCTIONS FOR READING & WRITING progress.json
// ==========================================================

// Writes the scores object into progress.json as nicely formatted JSON text.
function writeProgress(scores) {
  // The "null, 2" arguments indent the JSON with 2 spaces so it's easy to read.
  fs.writeFileSync(PROGRESS_FILE, JSON.stringify(scores, null, 2), "utf8");
}

// Reads the saved scores object from progress.json.
// If the file doesn't exist yet, creates it automatically as {}.
function readProgress() {
  if (!fs.existsSync(PROGRESS_FILE)) {
    writeProgress({});
    return {};
  }

  try {
    const fileText = fs.readFileSync(PROGRESS_FILE, "utf8");
    return JSON.parse(fileText);
  } catch (error) {
    // If progress.json is empty or corrupted, reset it safely to {}.
    writeProgress({});
    return {};
  }
}

// Make sure progress.json exists right when the server starts up.
readProgress();

// ==========================================================
// API ENDPOINTS
// ==========================================================

// GET /api/progress -> returns all saved best scores as JSON.
app.get("/api/progress", function (req, res) {
  const progress = readProgress();
  res.json(progress);
});

// POST /api/progress -> accepts { "lessonId": "...", "score": 3 }.
// Saves the score only if it beats the existing best score for that lesson,
// then returns the updated progress object.
app.post("/api/progress", function (req, res) {
  const { lessonId, score } = req.body || {};

  // Check that the client sent a valid lesson name and non-negative number.
  if (
    typeof lessonId !== "string" ||
    lessonId.trim() === "" ||
    lessonId === "__proto__" ||
    lessonId === "constructor" ||
    lessonId === "prototype" ||
    typeof score !== "number" ||
    !Number.isFinite(score) ||
    score < 0
  ) {
    return res.status(400).json({
      error: "Please send a valid lessonId (string) and score (number >= 0).",
    });
  }

  const progress = readProgress();
  const existingBest = Object.hasOwn(progress, lessonId)
    ? progress[lessonId]
    : undefined;

  // Save only if this lesson has no score yet OR the new score is higher.
  if (existingBest === undefined || score > existingBest) {
    progress[lessonId] = score;
    writeProgress(progress);
  }

  res.json(progress);
});

// DELETE /api/progress -> clears all saved scores back to {}.
app.delete("/api/progress", function (req, res) {
  const emptyProgress = {};
  writeProgress(emptyProgress);
  res.json(emptyProgress);
});

// ==========================================================
// START THE SERVER
// ==========================================================
app.listen(PORT, function () {
  console.log(`Interactive Learning Hub running at http://localhost:${PORT}`);
});
