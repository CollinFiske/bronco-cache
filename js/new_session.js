document.addEventListener("DOMContentLoaded", () => {
  const {
    loadData,
    saveData,
    getDueCards,
    getSubjectById,
    addDays,
    toDateString,
    incrementDailyCount
  } = window.BroncoCache;

  const studyCard = document.getElementById("study-card");
  const questionEl = document.getElementById("study-question");
  const answerEl = document.getElementById("study-answer");
  const subjectEl = document.getElementById("study-subject");
  const revealBtn = document.getElementById("reveal-answer");
  const startBtn = document.getElementById("start-session");
  const emptyEl = document.getElementById("session-empty");
  const countEl = document.getElementById("session-count");
  const totalEl = document.getElementById("session-total");
  const gradeButtons = Array.from(document.querySelectorAll("[data-grade]"));

  let queue = [];
  let index = 0;
  let total = 0;

  function startSession() {
    const data = loadData();
    const today = toDateString(new Date());
    queue = getDueCards(data, today).map((card) => card.id);
    index = 0;
    total = queue.length;
    totalEl.textContent = total;
    if (queue.length === 0) {
      showEmpty();
      return;
    }
    emptyEl.classList.add("hidden");
    studyCard.classList.remove("hidden");
    setControlsEnabled(true);
    renderCurrent();
  }

  function showEmpty() {
    emptyEl.classList.remove("hidden");
    studyCard.classList.add("hidden");
    countEl.textContent = "0";
    totalEl.textContent = "0";
    setControlsEnabled(false);
  }

  function setControlsEnabled(enabled) {
    gradeButtons.forEach((button) => {
      button.disabled = !enabled;
    });
    revealBtn.disabled = !enabled;
  }

  function renderCurrent() {
    const data = loadData();
    const cardId = queue[index];
    const card = data.cards.find((item) => item.id === cardId);
    if (!card) {
      advance();
      return;
    }
    const subject = getSubjectById(data, card.subject_id);

    subjectEl.textContent = subject ? subject.name : "No subject";
    subjectEl.style.background = subject && subject.color ? subject.color : "#d8c2a0";
    questionEl.textContent = card.question;
    answerEl.textContent = card.answer;
    answerEl.classList.add("hidden");
    revealBtn.textContent = "Reveal answer";
    countEl.textContent = String(index + 1);
  }

  function applySchedule(card, grade, today) {
    let ease = card.ease_factor || 2.5;
    let interval = card.interval_days || 1;

    if (grade === "hard") {
      ease = Math.max(1.3, ease - 0.15);
      interval = Math.max(1, Math.round(interval * 0.8));
    }

    if (grade === "good") {
      ease = Math.min(3.0, ease + 0.05);
      interval = Math.max(1, Math.round(interval * ease));
    }

    if (grade === "easy") {
      ease = Math.min(3.5, ease + 0.1);
      interval = Math.max(1, Math.round(interval * (ease + 0.3)));
    }

    card.ease_factor = ease;
    card.interval_days = interval;
    card.repetitions = (card.repetitions || 0) + 1;
    card.next_review_date = addDays(today, interval);
  }

  function gradeCurrent(grade) {
    if (queue.length === 0) return;
    const today = toDateString(new Date());
    const data = loadData();
    const cardId = queue[index];
    const card = data.cards.find((item) => item.id === cardId);
    if (!card) {
      advance();
      return;
    }
    applySchedule(card, grade, today);
    incrementDailyCount(data, today);
    saveData(data);
    advance();
  }

  function advance() {
    index += 1;
    if (index >= total) {
      showEmpty();
      return;
    }
    renderCurrent();
  }

  revealBtn.addEventListener("click", () => {
    if (answerEl.classList.contains("hidden")) {
      answerEl.classList.remove("hidden");
      revealBtn.textContent = "Hide answer";
      return;
    }
    answerEl.classList.add("hidden");
    revealBtn.textContent = "Reveal answer";
  });

  gradeButtons.forEach((button) => {
    button.addEventListener("click", () => {
      gradeCurrent(button.dataset.grade);
    });
  });

  startBtn.addEventListener("click", startSession);

  startSession();
});
