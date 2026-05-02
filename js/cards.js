document.addEventListener("DOMContentLoaded", () => {
  const { loadData, getSubjectById } = window.BroncoCache;
  const data = loadData();
  const subjectFilter = document.getElementById("subject-filter");
  const searchInput = document.getElementById("search-input");
  const list = document.getElementById("card-list");
  const empty = document.getElementById("card-empty");

  function buildSubjectOptions() {
    subjectFilter.innerHTML = "";
    const allOption = document.createElement("option");
    allOption.value = "all";
    allOption.textContent = "All subjects";
    subjectFilter.appendChild(allOption);
    data.subjects.forEach((subject) => {
      const option = document.createElement("option");
      option.value = subject.id;
      option.textContent = subject.name;
      subjectFilter.appendChild(option);
    });
  }

  function renderCards() {
    const filterValue = subjectFilter.value;
    const searchValue = searchInput.value.trim().toLowerCase();

    const filtered = data.cards.filter((card) => {
      const matchesSubject = filterValue === "all" || Number(filterValue) === card.subject_id;
      if (!matchesSubject) return false;
      if (!searchValue) return true;
      return (
        card.question.toLowerCase().includes(searchValue) ||
        card.answer.toLowerCase().includes(searchValue)
      );
    });

    list.innerHTML = "";

    if (filtered.length === 0) {
      empty.classList.remove("hidden");
      return;
    }

    empty.classList.add("hidden");
    filtered.forEach((card, index) => {
      const subject = getSubjectById(data, card.subject_id);
      const item = document.createElement("article");
      item.className = "card-item reveal";
      item.style.animationDelay = `${index * 50}ms`;

      const head = document.createElement("div");
      head.className = "card-head";

      const subjectPill = document.createElement("span");
      subjectPill.className = "subject-pill";
      subjectPill.style.background = subject && subject.color ? subject.color : "#d8c2a0";
      subjectPill.textContent = subject ? subject.name : "No subject";

      const meta = document.createElement("span");
      meta.className = "muted";
      meta.textContent = `Next review: ${card.next_review_date || "today"}`;

      head.appendChild(subjectPill);
      head.appendChild(meta);

      const question = document.createElement("h3");
      question.textContent = card.question;

      const answer = document.createElement("p");
      answer.className = "answer";
      answer.textContent = card.answer;

      item.appendChild(head);
      item.appendChild(question);
      item.appendChild(answer);
      list.appendChild(item);
    });
  }

  buildSubjectOptions();
  renderCards();

  subjectFilter.addEventListener("change", renderCards);
  searchInput.addEventListener("input", renderCards);
});
