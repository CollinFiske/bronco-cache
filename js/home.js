document.addEventListener("DOMContentLoaded", () => {
  const { loadData, getDueCards, toDateString } = window.BroncoCache;
  const data = loadData();
  const today = toDateString(new Date());
  const dueCards = getDueCards(data, today);

  document.getElementById("stat-subjects").textContent = data.subjects.length;
  document.getElementById("stat-cards").textContent = data.cards.length;
  document.getElementById("stat-due").textContent = dueCards.length;

  const list = document.getElementById("next-up-list");
  const empty = document.getElementById("next-up-empty");
  list.innerHTML = "";

  if (dueCards.length === 0) {
    empty.classList.remove("hidden");
    return;
  }

  empty.classList.add("hidden");
  dueCards.slice(0, 3).forEach((card) => {
    const subject = data.subjects.find((item) => item.id === card.subject_id);
    const item = document.createElement("li");
    const title = document.createElement("span");
    const meta = document.createElement("span");
    title.textContent = card.question;
    meta.textContent = subject ? subject.name : "No subject";
    meta.className = "muted";
    item.appendChild(title);
    item.appendChild(meta);
    list.appendChild(item);
  });
});
