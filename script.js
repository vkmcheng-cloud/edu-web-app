// 1. Grab references to the HTML elements we need using their IDs.
//    document.getElementById() searches the page for a matching id="...".
const toggleButton = document.getElementById("toggle-btn");
const takeawayBox = document.getElementById("takeaway-box");

// 2. Listen for a "click" event on the button.
//    Every time the user clicks the button, the function inside runs.
toggleButton.addEventListener("click", function () {
  // Toggle (add or remove) the "hidden" CSS class on the takeaway box.
  // classList.toggle() returns true if the class was added (now hidden),
  // or false if the class was removed (now visible).
  const isHidden = takeawayBox.classList.toggle("hidden");

  // 3. Update the button text to match the new state of the box.
  if (isHidden) {
    // The tip box is hidden, so offer to show it again.
    toggleButton.textContent = "Show Key Takeaway";
    toggleButton.setAttribute("aria-expanded", "false");
  } else {
    // The tip box is visible, so offer to hide it.
    toggleButton.textContent = "Hide Key Takeaway";
    toggleButton.setAttribute("aria-expanded", "true");
  }
});

// ==========================================================
// MINI-QUIZ SECTION
// ==========================================================

// 1. Store our quiz questions in an array of objects.
//    Each object holds the question text, a list of choices,
//    and the index (position) of the correct choice (starting at 0).
const quizQuestions = [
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
];

// 2. Grab references to the quiz HTML elements using their IDs.
const quizContainer = document.getElementById("quiz-container");
const checkButton = document.getElementById("check-btn");
const resetButton = document.getElementById("reset-btn");
const quizResults = document.getElementById("quiz-results");

// 3. Build the quiz HTML from our quizQuestions array.
//    forEach() loops through each question object one by one.
quizQuestions.forEach(function (item, questionIndex) {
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

    // Create a text node for the answer label and add both into <label>.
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

// 4. Listen for clicks on the "Check Answers" button.
checkButton.addEventListener("click", function () {
  let score = 0; // Start counting correct answers from zero

  // Check each question one by one.
  quizQuestions.forEach(function (item, questionIndex) {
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

  // 5. Show the final score message in the results area.
  quizResults.textContent = `You scored ${score} out of ${quizQuestions.length}`;
  quizResults.classList.remove("hidden");
});

// 6. Listen for clicks on the "Reset Quiz" button.
resetButton.addEventListener("click", function () {
  // Go through every question and reset its inputs, highlights, and feedback.
  quizQuestions.forEach(function (item, questionIndex) {
    const fieldset = document.getElementById(`question-${questionIndex}`);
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
});
