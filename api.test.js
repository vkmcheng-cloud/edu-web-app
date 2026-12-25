// ==========================================================
// AUTOMATED API TESTS FOR OUR EXPRESS SERVER
// Uses only Node.js built-in modules (no extra npm packages!).
//
// How to run:
//   1. Start the server in one terminal:   node server.js
//   2. Run the tests in another terminal:  npm test
// ==========================================================

const test = require("node:test"); // Built-in test runner
const assert = require("node:assert/strict"); // Built-in checks that fail if unexpected

// Address of the live server we are testing.
const BASE_URL = "http://localhost:3000";

// Small helper so each POST test doesn't repeat the same fetch() setup.
async function postProgress(body) {
  return fetch(`${BASE_URL}/api/progress`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

// Test 1: Reading progress should return HTTP 200 and valid JSON.
test("GET /api/progress returns HTTP 200 and JSON", async () => {
  const response = await fetch(`${BASE_URL}/api/progress`);

  assert.equal(response.status, 200);

  // Confirm the Content-Type header says the body is JSON.
  const contentType = response.headers.get("content-type") || "";
  assert.match(contentType, /application\/json/);

  // Parse the JSON body and verify it is a plain object (e.g., { "web-basics": 1 }).
  const data = await response.json();
  assert.equal(typeof data, "object");
  assert.notEqual(data, null);
  assert.equal(Array.isArray(data), false);
});

// Test 2: A score above 3 (like 999) should be blocked with HTTP 400.
test("POST /api/progress rejects score 999 with HTTP 400", async () => {
  const response = await postProgress({ lessonId: "web-basics", score: 999 });

  assert.equal(response.status, 400);
  const data = await response.json();
  assert.ok(data.error);
});

// Test 3: An unknown lessonId ("hacking") should be blocked with HTTP 400.
test('POST /api/progress rejects invalid lessonId "hacking" with HTTP 400', async () => {
  const response = await postProgress({ lessonId: "hacking", score: 2 });

  assert.equal(response.status, 400);
  const data = await response.json();
  assert.ok(data.error);
});

// Test 4: A negative score (-1) should be blocked with HTTP 400.
test("POST /api/progress rejects negative score (-1) with HTTP 400", async () => {
  const response = await postProgress({ lessonId: "web-basics", score: -1 });

  assert.equal(response.status, 400);
  const data = await response.json();
  assert.ok(data.error);
});
