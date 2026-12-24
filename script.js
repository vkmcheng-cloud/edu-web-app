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
