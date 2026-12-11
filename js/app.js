import { validateEmail } from "./validator.js";
import { SAMPLE_EMAILS } from "../data/sampleEmails.js";

const form = document.getElementById("email-form");
const input = document.getElementById("email-input");
const clearBtn = document.getElementById("clear-btn");
const feedbackEl = document.getElementById("email-feedback");
const feedbackIcon = feedbackEl.querySelector(".feedback-icon");
const feedbackText = feedbackEl.querySelector(".feedback-text");
const checklistItems = document.querySelectorAll("#checklist li");
const sampleChipsContainer = document.getElementById("sample-chips");
const historyList = document.getElementById("history-list");
const clearHistoryBtn = document.getElementById("clear-history-btn");

const history = [];

function renderRules(rules) {
  checklistItems.forEach((item) => {
    const ruleName = item.dataset.rule;
    item.classList.toggle("passed", Boolean(rules[ruleName]));
  });
}

function renderValidation(result) {
  input.classList.remove("is-valid", "is-invalid");
  feedbackEl.classList.remove("neutral", "valid", "invalid", "warning");
  feedbackEl.classList.add(result.status);

  if (result.status === "valid") {
    input.classList.add("is-valid");
    feedbackIcon.textContent = "✓";
  } else if (result.status === "warning") {
    input.classList.add("is-valid");
    feedbackIcon.textContent = "!";
  } else if (result.status === "invalid") {
    input.classList.add("is-invalid");
    feedbackIcon.textContent = "✕";
  } else {
    feedbackIcon.textContent = "●";
  }

  feedbackText.textContent = result.message;
  renderRules(result.rules);
}

function renderHistory() {
  historyList.innerHTML = "";

  if (history.length === 0) {
    const emptyLi = document.createElement("li");
    emptyLi.className = "history-empty";
    emptyLi.textContent = "Chưa có email nào được kiểm tra.";
    historyList.appendChild(emptyLi);
    return;
  }

  history.forEach((entry) => {
    const li = document.createElement("li");
    li.className = "history-item";

    const emailSpan = document.createElement("span");
    emailSpan.className = "history-email";
    emailSpan.textContent = entry.email;
    emailSpan.title = entry.email;

    const tagSpan = document.createElement("span");
    tagSpan.className = `history-tag ${entry.isValid ? "valid" : "invalid"}`;
    tagSpan.textContent = entry.isValid ? "Hợp lệ" : "Không hợp lệ";

    li.appendChild(emailSpan);
    li.appendChild(tagSpan);
    historyList.appendChild(li);
  });
}

function renderSampleChips() {
  SAMPLE_EMAILS.forEach((sample) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "chip";
    btn.textContent = sample.label;
    btn.title = sample.value;
    btn.addEventListener("click", () => {
      input.value = sample.value;
      const result = validateEmail(input.value);
      renderValidation(result);
      input.focus();
    });
    sampleChipsContainer.appendChild(btn);
  });
}

input.addEventListener("input", () => {
  const result = validateEmail(input.value);
  renderValidation(result);
});

clearBtn.addEventListener("click", () => {
  input.value = "";
  renderValidation(validateEmail(""));
  input.focus();
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const result = validateEmail(input.value);
  renderValidation(result);

  if (!result.normalizedEmail) {
    input.focus();
    return;
  }

  history.unshift({
    email: result.normalizedEmail,
    isValid: result.isValid,
  });

  if (history.length > 8) {
    history.pop();
  }

  renderHistory();
});

clearHistoryBtn.addEventListener("click", () => {
  history.length = 0;
  renderHistory();
});

renderSampleChips();
renderValidation(validateEmail(""));
renderHistory();
