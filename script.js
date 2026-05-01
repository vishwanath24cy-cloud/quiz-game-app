"use strict";

(function () {
  var questions = [
    {
      id: 1,
      type: "single",
      prompt: "Which language runs in a web browser?",
      options: ["Java", "C", "Python", "JavaScript"],
      answer: "JavaScript"
    },
    {
      id: 2,
      type: "multi",
      prompt: "Select all frontend technologies:",
      options: ["HTML", "CSS", "Node.js", "React"],
      answer: ["HTML", "CSS", "React"]
    },
    {
      id: 3,
      type: "fill",
      prompt: "Fill in the blank: CSS stands for ____ Style Sheets.",
      answer: "Cascading"
    },
    {
      id: 4,
      type: "single",
      prompt: "What does DOM stand for?",
      options: [
        "Document Object Model",
        "Data Object Management",
        "Digital Ordinance Model",
        "Desktop Oriented Mode"
      ],
      answer: "Document Object Model"
    },
    {
      id: 5,
      type: "multi",
      prompt: "Which of these are JavaScript array methods?",
      options: ["map()", "filter()", "insert()", "reduce()"],
      answer: ["map()", "filter()", "reduce()"]
    },
    {
      id: 6,
      type: "fill",
      prompt: "Fill in the blank: The keyword used to declare a constant in JS is ____.",
      answer: "const"
    },
    {
      id: 7,
      type: "single",
      prompt: "Which HTML tag is used to include JavaScript in a page?",
      options: ["<javascript>", "<script>", "<js>", "<code>"],
      answer: "<script>"
    },
    {
      id: 8,
      type: "multi",
      prompt: "Which are valid CSS units?",
      options: ["px", "rem", "kg", "vw"],
      answer: ["px", "rem", "vw"]
    },
    {
      id: 9,
      type: "fill",
      prompt: "Fill in the blank: In CSS, Flexbox is enabled using display: ____.",
      answer: "flex"
    },
    {
      id: 10,
      type: "single",
      prompt: "Which method converts a JSON string into a JavaScript object?",
      options: ["JSON.parse()", "JSON.stringify()", "JSON.object()", "JSON.decode()"],
      answer: "JSON.parse()"
    }
  ];

  var currentIndex = 0;
  var responses = {};

  var quizCard = document.getElementById("quizCard");
  var resultCard = document.getElementById("resultCard");
  var questionText = document.getElementById("questionText");
  var questionTypeLabel = document.getElementById("questionTypeLabel");
  var optionsContainer = document.getElementById("optionsContainer");
  var progressText = document.getElementById("progressText");
  var answeredText = document.getElementById("answeredText");
  var progressFill = document.getElementById("progressFill");
  var prevBtn = document.getElementById("prevBtn");
  var nextBtn = document.getElementById("nextBtn");
  var submitBtn = document.getElementById("submitBtn");
  var clearBtn = document.getElementById("clearBtn");
  var restartBtn = document.getElementById("restartBtn");
  var scoreText = document.getElementById("scoreText");
  var scorePercent = document.getElementById("scorePercent");
  var summaryText = document.getElementById("summaryText");

  function shuffleQuestions() {
    for (var i = questions.length - 1; i > 0; i -= 1) {
      var randomIndex = Math.floor(Math.random() * (i + 1));
      var temp = questions[i];
      questions[i] = questions[randomIndex];
      questions[randomIndex] = temp;
    }
  }

  function getAnsweredCount() {
    var count = 0;
    for (var i = 0; i < questions.length; i += 1) {
      var q = questions[i];
      var response = responses[q.id];
      if (q.type === "fill" && typeof response === "string" && response.trim() !== "") {
        count += 1;
      } else if (q.type === "single" && typeof response === "string") {
        count += 1;
      } else if (q.type === "multi" && Array.isArray(response) && response.length > 0) {
        count += 1;
      }
    }
    return count;
  }

  function normalizeString(value) {
    return String(value).trim().toLowerCase();
  }

  function setQuestionTypeLabel(type) {
    if (type === "single") {
      questionTypeLabel.textContent = "Single select";
    } else if (type === "multi") {
      questionTypeLabel.textContent = "Multi-select (choose all that apply)";
    } else {
      questionTypeLabel.textContent = "Fill in the blank";
    }
  }

  function renderSingleChoice(question) {
    var saved = responses[question.id];
    for (var i = 0; i < question.options.length; i += 1) {
      var option = question.options[i];
      var label = document.createElement("label");
      label.className = "option-label";

      var input = document.createElement("input");
      input.type = "radio";
      input.name = "question-" + question.id;
      input.value = option;
      input.checked = saved === option;
      input.addEventListener("change", function (event) {
        responses[question.id] = event.target.value;
        updateHeaderState();
      });

      var span = document.createElement("span");
      span.textContent = option;

      label.appendChild(input);
      label.appendChild(span);
      optionsContainer.appendChild(label);
    }
  }

  function renderMultiChoice(question) {
    var saved = Array.isArray(responses[question.id]) ? responses[question.id] : [];
    for (var i = 0; i < question.options.length; i += 1) {
      var option = question.options[i];
      var label = document.createElement("label");
      label.className = "option-label";

      var input = document.createElement("input");
      input.type = "checkbox";
      input.value = option;
      input.checked = saved.indexOf(option) !== -1;
      input.addEventListener("change", function () {
        var checked = optionsContainer.querySelectorAll('input[type="checkbox"]:checked');
        var selected = [];
        for (var j = 0; j < checked.length; j += 1) {
          selected.push(checked[j].value);
        }
        responses[question.id] = selected;
        updateHeaderState();
      });

      var span = document.createElement("span");
      span.textContent = option;

      label.appendChild(input);
      label.appendChild(span);
      optionsContainer.appendChild(label);
    }
  }

  function renderFillInBlank(question) {
    var input = document.createElement("input");
    input.type = "text";
    input.className = "fill-input";
    input.placeholder = "Type your answer here";
    input.value = typeof responses[question.id] === "string" ? responses[question.id] : "";
    input.addEventListener("input", function (event) {
      responses[question.id] = event.target.value;
      updateHeaderState();
    });
    optionsContainer.appendChild(input);
  }

  function updateHeaderState() {
    var question = questions[currentIndex];
    var answered = getAnsweredCount();
    progressText.textContent = "Question " + (currentIndex + 1) + " of " + questions.length;
    answeredText.textContent = "Answered: " + answered + "/" + questions.length;
    progressFill.style.width = ((currentIndex + 1) / questions.length) * 100 + "%";
    prevBtn.disabled = currentIndex === 0;
    nextBtn.hidden = currentIndex === questions.length - 1;
    submitBtn.hidden = currentIndex !== questions.length - 1;

    var response = responses[question.id];
    var hasCurrentAnswer = false;
    if (question.type === "fill") {
      hasCurrentAnswer = typeof response === "string" && response.trim() !== "";
    } else if (question.type === "single") {
      hasCurrentAnswer = typeof response === "string";
    } else {
      hasCurrentAnswer = Array.isArray(response) && response.length > 0;
    }

    clearBtn.disabled = !hasCurrentAnswer;
  }

  function renderQuestion() {
    var question = questions[currentIndex];
    questionText.textContent = question.prompt;
    setQuestionTypeLabel(question.type);
    optionsContainer.innerHTML = "";

    if (question.type === "single") {
      renderSingleChoice(question);
    } else if (question.type === "multi") {
      renderMultiChoice(question);
    } else {
      renderFillInBlank(question);
    }

    updateHeaderState();
  }

  function clearCurrentAnswer() {
    var question = questions[currentIndex];
    delete responses[question.id];
    renderQuestion();
  }

  function calculateScore() {
    var score = 0;
    for (var i = 0; i < questions.length; i += 1) {
      var q = questions[i];
      var userAnswer = responses[q.id];
      if (q.type === "single") {
        if (userAnswer === q.answer) {
          score += 1;
        }
      } else if (q.type === "fill") {
        if (typeof userAnswer === "string" && normalizeString(userAnswer) === normalizeString(q.answer)) {
          score += 1;
        }
      } else if (q.type === "multi") {
        if (!Array.isArray(userAnswer)) {
          continue;
        }
        var sortedUser = userAnswer.slice().sort();
        var sortedCorrect = q.answer.slice().sort();
        if (sortedUser.length !== sortedCorrect.length) {
          continue;
        }
        var allMatch = true;
        for (var j = 0; j < sortedUser.length; j += 1) {
          if (sortedUser[j] !== sortedCorrect[j]) {
            allMatch = false;
            break;
          }
        }
        if (allMatch) {
          score += 1;
        }
      }
    }
    return score;
  }

  function getSummary(score, total) {
    var percent = Math.round((score / total) * 100);
    if (percent >= 90) {
      return "Excellent work! You have a very strong understanding of the material.";
    }
    if (percent >= 70) {
      return "Great job! You did well with just a few areas to review.";
    }
    if (percent >= 50) {
      return "Nice effort. A bit more practice will help improve your score.";
    }
    return "Good attempt. Review the concepts and try again for a better result.";
  }

  function submitQuiz() {
    var score = calculateScore();
    var total = questions.length;
    var percent = Math.round((score / total) * 100);

    scoreText.textContent = score + " / " + total;
    scorePercent.textContent = percent + "%";
    summaryText.textContent = getSummary(score, total);

    quizCard.hidden = true;
    resultCard.hidden = false;
  }

  function restartQuiz() {
    shuffleQuestions();
    currentIndex = 0;
    responses = {};
    resultCard.hidden = true;
    quizCard.hidden = false;
    renderQuestion();
  }

  prevBtn.addEventListener("click", function () {
    if (currentIndex > 0) {
      currentIndex -= 1;
      renderQuestion();
    }
  });

  nextBtn.addEventListener("click", function () {
    if (currentIndex < questions.length - 1) {
      currentIndex += 1;
      renderQuestion();
    }
  });

  clearBtn.addEventListener("click", clearCurrentAnswer);
  submitBtn.addEventListener("click", submitQuiz);
  restartBtn.addEventListener("click", restartQuiz);

  renderQuestion();
})();
