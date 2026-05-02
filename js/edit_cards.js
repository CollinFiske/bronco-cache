document.addEventListener("DOMContentLoaded", () => {
  const { loadData, addSubject, addCard, updateCard, removeCard, getSubjectById } = window.BroncoCache;

  const subjectForm = document.getElementById("subject-form");
  const subjectName = document.getElementById("subject-name");
  const subjectDescription = document.getElementById("subject-description");
  const subjectColor = document.getElementById("subject-color");
  const subjectList = document.getElementById("subject-list");
  const subjectEmpty = document.getElementById("subject-empty");

  const cardForm = document.getElementById("card-form");
  const cardFormTitle = document.getElementById("card-form-title");
  const cardSubmit = document.getElementById("card-submit");
  const cardCancel = document.getElementById("card-cancel");
  const cardSubject = document.getElementById("card-subject");
  const cardQuestion = document.getElementById("card-question");
  const cardQuestionImage = document.getElementById("card-question-image");
  const cardAnswer = document.getElementById("card-answer");
  const cardAnswerImage = document.getElementById("card-answer-image");

  const cardList = document.getElementById("edit-card-list");
  const cardEmpty = document.getElementById("edit-card-empty");

  let editingCardId = null;

  function renderSubjects() {
    const data = loadData();
    subjectList.innerHTML = "";

    if (data.subjects.length === 0) {
      subjectEmpty.classList.remove("hidden");
      return;
    }

    subjectEmpty.classList.add("hidden");
    data.subjects.forEach((subject) => {
      const item = document.createElement("li");
      const pill = document.createElement("span");
      const desc = document.createElement("span");
      pill.className = "subject-pill";
      pill.style.background = subject.color || "#d8c2a0";
      pill.textContent = subject.name;
      desc.className = "muted";
      desc.textContent = subject.description || "";
      item.appendChild(pill);
      if (subject.description) item.appendChild(desc);
      subjectList.appendChild(item);
    });
  }

  function renderSubjectOptions() {
    const data = loadData();
    cardSubject.innerHTML = "";

    if (data.subjects.length === 0) {
      const option = document.createElement("option");
      option.value = "";
      option.textContent = "No subjects yet";
      cardSubject.appendChild(option);
      cardSubject.disabled = true;
      return;
    }

    cardSubject.disabled = false;
    data.subjects.forEach((subject) => {
      const option = document.createElement("option");
      option.value = subject.id;
      option.textContent = subject.name;
      cardSubject.appendChild(option);
    });
  }

  function renderCards() {
    const data = loadData();
    cardList.innerHTML = "";

    if (data.cards.length === 0) {
      cardEmpty.classList.remove("hidden");
      return;
    }

    cardEmpty.classList.add("hidden");
    data.cards.forEach((card) => {
      const subject = getSubjectById(data, card.subject_id);
      const item = document.createElement("article");
      item.className = "card-item";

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

      const actions = document.createElement("div");
      actions.className = "card-actions";

      const editBtn = document.createElement("button");
      editBtn.className = "btn ghost";
      editBtn.type = "button";
      editBtn.textContent = "Edit";
      editBtn.addEventListener("click", () => {
        beginEdit(card);
      });

      const deleteBtn = document.createElement("button");
      deleteBtn.className = "btn soft";
      deleteBtn.type = "button";
      deleteBtn.textContent = "Delete";
      deleteBtn.addEventListener("click", () => {
        const confirmed = window.confirm("Delete this card?");
        if (!confirmed) return;
        removeCard(card.id);
        renderCards();
      });

      actions.appendChild(editBtn);
      actions.appendChild(deleteBtn);

      item.appendChild(head);
      item.appendChild(question);
      item.appendChild(answer);
      item.appendChild(actions);
      cardList.appendChild(item);
    });
  }

  function resetCardForm() {
    editingCardId = null;
    cardForm.reset();
    cardFormTitle.textContent = "New card";
    cardSubmit.textContent = "Save card";
    cardCancel.hidden = true;
  }

  function beginEdit(card) {
    editingCardId = card.id;
    cardFormTitle.textContent = "Edit card";
    cardSubmit.textContent = "Update card";
    cardCancel.hidden = false;
    cardSubject.value = card.subject_id || "";
    cardQuestion.value = card.question;
    cardQuestionImage.value = card.question_image || "";
    cardAnswer.value = card.answer;
    cardAnswerImage.value = card.answer_image || "";
  }

  subjectForm.addEventListener("submit", (event) => {
    event.preventDefault();
    addSubject({
      name: subjectName.value,
      description: subjectDescription.value,
      color: subjectColor.value
    });
    subjectForm.reset();
    subjectColor.value = "#0a7f66";
    renderSubjects();
    renderSubjectOptions();
  });

  cardForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const payload = {
      subject_id: cardSubject.value,
      question: cardQuestion.value,
      question_image: cardQuestionImage.value,
      answer: cardAnswer.value,
      answer_image: cardAnswerImage.value
    };

    if (editingCardId) {
      updateCard(editingCardId, {
        subject_id: payload.subject_id ? Number(payload.subject_id) : null,
        question: payload.question.trim(),
        question_image: payload.question_image,
        answer: payload.answer.trim(),
        answer_image: payload.answer_image
      });
    } else {
      addCard(payload);
    }

    resetCardForm();
    renderCards();
  });

  cardCancel.addEventListener("click", resetCardForm);

  renderSubjects();
  renderSubjectOptions();
  renderCards();
});
