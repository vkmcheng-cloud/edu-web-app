// ==========================================================
// 1. LESSON DATA
//    All 3 lessons live in one clean array of objects.
//    Every lesson has the exact same shape (id, title, intro,
//    takeaway, quiz), so one HTML template can display any of them!
// ==========================================================
const lessons = [
  {
    id: "web-basics",
    title: "Lesson 1: Web Basics",
    intro:
      "Ever wondered how everyday systems turn simple rules into complex results? Break big ideas into small, visible steps—and click the button below to uncover your first key takeaway.",
    takeaway:
      "Every complex machine or program is just a collection of simple parts working together. When you learn how one small piece behaves, the whole system becomes much easier to understand.",
    quiz: [
      {
        question:
          "1. Which language gives a web page its structure (headings, paragraphs, and buttons)?",
        options: ["HTML", "CSS", "JavaScript"],
        correctIndex: 0, // "HTML" is the first item in the options array
      },
      {
        question: "2. What is the main job of CSS on a web page?",
        options: [
          "Store information permanently in a database",
          "Style colors, fonts, spacing, and layout",
          "Decide what happens when you click a button",
        ],
        correctIndex: 1, // The second item in the options array
      },
      {
        question:
          "3. Which language adds interactivity, like showing or hiding the Key Takeaway box?",
        options: ["HTML", "CSS", "JavaScript"],
        correctIndex: 2, // "JavaScript" is the third item in the options array
      },
    ],
  },
  {
    id: "batteries",
    title: "Lesson 2: How Batteries Store Energy",
    intro:
      "Batteries do not store lightning in a jar—they store chemical energy inside two materials separated by a barrier. When you connect a device, a controlled chemical reaction pushes electrons through your circuit to power it.",
    takeaway:
      "A battery works by turning chemical energy into electrical energy on demand. Electrons flow outside the battery through your device, while tiny charged particles (ions) move inside to keep the reaction balanced.",
    quiz: [
      {
        question:
          "1. What form of energy does a battery store before you turn on a device?",
        options: ["Chemical energy", "Sound energy", "Light energy"],
        correctIndex: 0,
      },
      {
        question:
          "2. What travels through the wires outside a battery to power your phone or flashlight?",
        options: ["Air bubbles", "Electrons", "Water drops"],
        correctIndex: 1,
      },
      {
        question:
          "3. What happens inside a rechargeable battery when you plug it in to charge?",
        options: [
          "The chemical reaction runs in reverse to store energy again",
          "The battery fills up with fresh metal",
          "The electrons disappear until you turn it on",
        ],
        correctIndex: 0,
      },
    ],
  },
  {
    id: "gps",
    title: "Lesson 3: How GPS Finds You",
    intro:
      "Your phone's GPS never sends your location up to space—it only listens. Satellites orbiting Earth constantly broadcast the exact time and their position, and your phone measures how long those signals take to arrive.",
    takeaway:
      "Because radio waves travel at the speed of light, timing a satellite's signal reveals how far away it is. Combining distances from at least four satellites lets your phone pinpoint your exact location and altitude.",
    quiz: [
      {
        question:
          "1. How does your phone communicate with GPS satellites to find your location?",
        options: [
          "It listens to time signals broadcast by the satellites",
          "It takes photos of the sky with the camera",
          "It sends a text message to each satellite",
        ],
        correctIndex: 0,
      },
      {
        question:
          "2. How does your phone calculate its distance from a GPS satellite?",
        options: [
          "By checking how loud the signal sounds",
          "By measuring how long the radio signal took to arrive",
          "By counting how many apps are open",
        ],
        correctIndex: 1,
      },
      {
        question:
          "3. Typically, at least how many satellites does GPS need to pinpoint your 3D location (and correct clock error)?",
        options: ["1 satellite", "2 satellites", "4 satellites"],
        correctIndex: 2,
      },
    ],
  },
];

// ==========================================================
// 2. GRAB HTML ELEMENTS
//    document.getElementById() finds each slot in our template.
// ==========================================================
const lessonTabs = document.getElementById("lesson-tabs");
const lessonTitle = document.getElementById("lesson-title");
const lessonIntro = document.getElementById("lesson-intro");
const takeawayText = document.getElementById("takeaway-text");
const toggleButton = document.getElementById("toggle-btn");
const takeawayBox = document.getElementById("takeaway-box");
const quizContainer = document.getElementById("quiz-container");
const checkButton = document.getElementById("check-btn");
const resetButton = document.getElementById("reset-btn");
const clearProgressButton = document.getElementById("clear-progress-btn");
const quizResults = document.getElementById("quiz-results");

// Keeps track of which lesson is currently on screen (0 = first lesson).
let currentLessonIndex = 0;

// Stores the best scores fetched from our Express backend (/api/progress).
// Example object: { "web-basics": 3, "batteries": 2 }
let bestScores = {};

// API endpoint URL hosted by server.js on the same origin (localhost:3000).
const PROGRESS_API_URL = "/api/progress";

// Fetches saved best scores from the server using HTTP GET.
// "async/await" lets us wait cleanly for the network response without freezing the page.
async function loadProgress() {
  try {
    const response = await fetch(PROGRESS_API_URL);
    if (!response.ok) {
      throw new Error(`Server returned status ${response.status}`);
    }

    // response.json() parses the JSON text from the server into a JS object.
    bestScores = await response.json();
    updateLessonTabLabels();
  } catch (error) {
    console.error("Could not load saved progress from server:", error);
  }
}

// Sends a lesson's score to the server using HTTP POST.
// The server saves it to progress.json if it beats the existing best score
// and responds with the updated progress object.
async function saveScore(lessonId, score) {
  try {
    const response = await fetch(PROGRESS_API_URL, {
      method: "POST",
      // Tell Express we are sending JSON data in the request body.
      headers: { "Content-Type": "application/json" },
      // JSON.stringify() converts our JS object into JSON text for transport.
      body: JSON.stringify({ lessonId, score }),
    });
    if (!response.ok) {
      throw new Error(`Server returned status ${response.status}`);
    }

    bestScores = await response.json();
    updateLessonTabLabels();
  } catch (error) {
    console.error("Could not save progress to server:", error);
  }
}

// ==========================================================
// 3. HELPER FUNCTIONS
//    Small functions keep each job easy to read and reuse.
// ==========================================================

// Always hides the takeaway box and resets the toggle button label.
function hideTakeaway() {
  takeawayBox.classList.add("hidden");
  toggleButton.textContent = "Show Key Takeaway";
  toggleButton.setAttribute("aria-expanded", "false");
}

// Clears all selected radio buttons, highlights, feedback, and score message.
function resetQuiz() {
  const currentQuiz = lessons[currentLessonIndex].quiz;

  currentQuiz.forEach(function (item, questionIndex) {
    const fieldset = document.getElementById(`question-${questionIndex}`);
    if (!fieldset) return; // Safety check in case the quiz isn't rendered yet

    const radios = fieldset.querySelectorAll('input[type="radio"]');
    const optionLabels = fieldset.querySelectorAll(".quiz-option");
    const feedback = fieldset.querySelector(".quiz-feedback");

    // Uncheck every radio button so no answer is selected.
    radios.forEach(function (radio) {
      radio.checked = false;
    });

    // Remove the green/red highlight classes from every answer option.
    optionLabels.forEach(function (label) {
      label.classList.remove("correct", "incorrect");
    });

    // Clear and hide the short feedback message below the question.
    feedback.textContent = "";
    feedback.classList.remove("correct", "incorrect");
    feedback.classList.add("hidden");
  });

  // Clear and hide the final score banner so the user starts fresh.
  quizResults.textContent = "";
  quizResults.classList.add("hidden");
}

// Builds the quiz HTML from whichever lesson's quiz array we pass in.
function renderQuiz(quiz) {
  // Wipe out the previous lesson's questions before adding new ones.
  quizContainer.innerHTML = "";

  // Loop through each question object one by one.
  quiz.forEach(function (item, questionIndex) {
    // <fieldset> groups one question and its answer choices together.
    const fieldset = document.createElement("fieldset");
    fieldset.className = "quiz-question";
    fieldset.id = `question-${questionIndex}`;

    // <legend> holds the question text for this group of radio buttons.
    const legend = document.createElement("legend");
    legend.textContent = item.question;
    fieldset.appendChild(legend);

    // Create one radio button option for each choice in item.options.
    item.options.forEach(function (optionText, optionIndex) {
      // Wrap the radio button in a <label> so clicking the text selects it too.
      const label = document.createElement("label");
      label.className = "quiz-option";

      const radio = document.createElement("input");
      radio.type = "radio";
      // Giving all choices in the same question the same "name" allows only one choice.
      radio.name = `question-${questionIndex}`;
      radio.value = optionIndex;

      const text = document.createTextNode(optionText);
      label.appendChild(radio);
      label.appendChild(text);

      fieldset.appendChild(label);
    });

    // Add an empty paragraph to show a short right/wrong message after checking.
    const feedback = document.createElement("p");
    feedback.className = "quiz-feedback hidden";
    fieldset.appendChild(feedback);

    // Insert the finished question box into the page.
    quizContainer.appendChild(fieldset);
  });
}

// Fills the shared HTML template with data from the chosen lesson.
function loadLesson(index) {
  currentLessonIndex = index;
  const lesson = lessons[index];

  // Update the visible text inside our single card template.
  lessonTitle.textContent = lesson.title;
  lessonIntro.textContent = lesson.intro;
  takeawayText.textContent = lesson.takeaway;

  // Highlight the active pill tab and update aria-pressed for accessibility.
  const tabButtons = lessonTabs.querySelectorAll(".lesson-tab");
  tabButtons.forEach(function (button, tabIndex) {
    const isActive = tabIndex === index;
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });

  // Always start a newly selected lesson with the takeaway hidden and quiz reset.
  hideTakeaway();
  renderQuiz(lesson.quiz);
  resetQuiz();
}

// Updates each lesson tab's label and appends its saved best score badge.
function updateLessonTabLabels() {
  const tabButtons = lessonTabs.querySelectorAll(".lesson-tab");

  tabButtons.forEach(function (button, tabIndex) {
    const lesson = lessons[tabIndex];
    const best = bestScores[lesson.id];

    // Start with the clean lesson title text.
    button.textContent = lesson.title;

    // Show a badge if the user has a saved score for this lesson (even 0).
    if (typeof best === "number") {
      const badge = document.createElement("span");
      badge.className = "tab-score";
      const total = lesson.quiz.length;

      // Add a checkmark when the user earned a perfect score on the lesson.
      badge.textContent = best === total ? `✓ ${best}/${total}` : `${best}/${total}`;
      button.appendChild(badge);
    }
  });
}

// ==========================================================
// 4. BUILD LESSON TABS FROM DATA
//    Adding a new object to `lessons` automatically adds a tab!
// ==========================================================
lessons.forEach(function (lesson, index) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "lesson-tab";
  button.textContent = lesson.title;

  // When this tab is clicked, load the matching lesson into the card.
  button.addEventListener("click", function () {
    loadLesson(index);
  });

  lessonTabs.appendChild(button);
});

// Display lesson tab labels (badges will appear once loadProgress() finishes).
updateLessonTabLabels();

// ==========================================================
// 5. INTERACTIVE BUTTON LISTENERS
// ==========================================================

// Toggle showing or hiding the Key Takeaway box.
toggleButton.addEventListener("click", function () {
  const isHidden = takeawayBox.classList.toggle("hidden");

  if (isHidden) {
    toggleButton.textContent = "Show Key Takeaway";
    toggleButton.setAttribute("aria-expanded", "false");
  } else {
    toggleButton.textContent = "Hide Key Takeaway";
    toggleButton.setAttribute("aria-expanded", "true");
  }
});

// Grade the active lesson's quiz when the user clicks "Check Answers".
checkButton.addEventListener("click", async function () {
  const currentQuiz = lessons[currentLessonIndex].quiz;
  let score = 0; // Start counting correct answers from zero

  currentQuiz.forEach(function (item, questionIndex) {
    const fieldset = document.getElementById(`question-${questionIndex}`);
    const optionLabels = fieldset.querySelectorAll(".quiz-option");
    const feedback = fieldset.querySelector(".quiz-feedback");

    // Reset any old highlight classes from a previous attempt.
    optionLabels.forEach(function (label) {
      label.classList.remove("correct", "incorrect");
    });
    feedback.classList.remove("hidden", "correct", "incorrect");

    // Find which radio button (if any) the user picked for this question.
    const selectedRadio = fieldset.querySelector(
      `input[name="question-${questionIndex}"]:checked`
    );

    if (!selectedRadio) {
      // No answer was selected: show the right answer and let the user know.
      optionLabels[item.correctIndex].classList.add("correct");
      feedback.textContent = "Not answered — the correct answer is highlighted.";
      feedback.classList.add("incorrect");
      return; // Move on to the next question
    }

    // Convert the selected radio button's value (a string) into a number.
    const chosenIndex = Number(selectedRadio.value);

    if (chosenIndex === item.correctIndex) {
      // Correct! Add 1 to the score and highlight the chosen answer in green.
      score += 1;
      optionLabels[chosenIndex].classList.add("correct");
      feedback.textContent = "Correct!";
      feedback.classList.add("correct");
    } else {
      // Wrong! Highlight the chosen answer in red and the right answer in green.
      optionLabels[chosenIndex].classList.add("incorrect");
      optionLabels[item.correctIndex].classList.add("correct");
      feedback.textContent = "Not quite — the correct answer is highlighted.";
      feedback.classList.add("incorrect");
    }
  });

  // Show the final score message in the results area.
  quizResults.textContent = `You scored ${score} out of ${currentQuiz.length}`;
  quizResults.classList.remove("hidden");

  // Ask the server to save this score if it beats the saved best score
  // (or if this lesson has never been scored before).
  const currentLesson = lessons[currentLessonIndex];
  const previousBest = bestScores[currentLesson.id];

  if (previousBest === undefined || score > previousBest) {
    await saveScore(currentLesson.id, score);
  }
});

// Clear the active lesson's quiz when the user clicks "Reset Quiz".
resetButton.addEventListener("click", resetQuiz);

// Wipe all saved best scores on the server when clicking "Reset All Progress".
clearProgressButton.addEventListener("click", async function () {
  try {
    // HTTP DELETE asks server.js to reset progress.json back to {}.
    const response = await fetch(PROGRESS_API_URL, { method: "DELETE" });
    if (!response.ok) {
      throw new Error(`Server returned status ${response.status}`);
    }

    bestScores = await response.json();
    updateLessonTabLabels();
    resetQuiz();
  } catch (error) {
    console.error("Could not reset progress on server:", error);
  }
});

// ==========================================================
// 6. INITIAL LOAD
//    Show Lesson 1 and fetch any saved best scores from the server.
// ==========================================================
loadLesson(0);
loadProgress();
