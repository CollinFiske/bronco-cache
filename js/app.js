(function () {
  const STORAGE_KEY = "bronco_cache_v1";

  function pad(value) {
    return String(value).padStart(2, "0");
  }

  function toDateString(date) {
    const year = date.getFullYear();
    const month = pad(date.getMonth() + 1);
    const day = pad(date.getDate());
    return `${year}-${month}-${day}`;
  }

  function toDateTimeString(date) {
    const year = date.getFullYear();
    const month = pad(date.getMonth() + 1);
    const day = pad(date.getDate());
    const hours = pad(date.getHours());
    const minutes = pad(date.getMinutes());
    const seconds = pad(date.getSeconds());
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  }

  function addDays(dateStr, days) {
    const [year, month, day] = dateStr.split("-").map(Number);
    const date = new Date(year, month - 1, day);
    date.setDate(date.getDate() + days);
    return toDateString(date);
  }

  function defaultData() {
    return {
      meta: { nextSubjectId: 1, nextCardId: 1 },
      subjects: [],
      cards: [],
      users: [
        {
          id: 1,
          username: "default",
          current_card_id: null,
          updated_at: toDateTimeString(new Date())
        }
      ],
      dates: {}
    };
  }

  function normalizeData(data) {
    const normalized = data && typeof data === "object" ? data : defaultData();
    normalized.meta = normalized.meta || { nextSubjectId: 1, nextCardId: 1 };
    normalized.subjects = Array.isArray(normalized.subjects) ? normalized.subjects : [];
    normalized.cards = Array.isArray(normalized.cards) ? normalized.cards : [];
    normalized.users = Array.isArray(normalized.users) ? normalized.users : defaultData().users;
    normalized.dates = normalized.dates && typeof normalized.dates === "object" ? normalized.dates : {};
    if (!normalized.meta.nextSubjectId) normalized.meta.nextSubjectId = 1;
    if (!normalized.meta.nextCardId) normalized.meta.nextCardId = 1;
    return normalized;
  }

  function saveData(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  function loadData() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const data = defaultData();
      saveData(data);
      return data;
    }
    try {
      const parsed = JSON.parse(raw);
      const data = normalizeData(parsed);
      saveData(data);
      return data;
    } catch (error) {
      const data = defaultData();
      saveData(data);
      return data;
    }
  }

  function getNextId(data, key) {
    const current = data.meta[key] || 1;
    data.meta[key] = current + 1;
    return current;
  }

  function addSubject(input) {
    const data = loadData();
    const now = toDateTimeString(new Date());
    const subject = {
      id: getNextId(data, "nextSubjectId"),
      name: (input.name || "").trim(),
      description: (input.description || "").trim(),
      color: input.color || "#d8c2a0",
      created_at: now
    };
    data.subjects.push(subject);
    saveData(data);
    return subject;
  }

  function addCard(input) {
    const data = loadData();
    const now = toDateTimeString(new Date());
    const today = toDateString(new Date());
    const card = {
      id: getNextId(data, "nextCardId"),
      subject_id: input.subject_id ? Number(input.subject_id) : null,
      question: (input.question || "").trim(),
      question_image: input.question_image || "",
      answer: (input.answer || "").trim(),
      answer_image: input.answer_image || "",
      ease_factor: 2.5,
      interval_days: 1,
      next_review_date: today,
      repetitions: 0,
      created_at: now
    };
    data.cards.push(card);
    saveData(data);
    return card;
  }

  function updateCard(id, updates) {
    const data = loadData();
    const card = data.cards.find((item) => item.id === id);
    if (!card) return null;
    Object.assign(card, updates);
    saveData(data);
    return card;
  }

  function removeCard(id) {
    const data = loadData();
    const index = data.cards.findIndex((item) => item.id === id);
    if (index === -1) return false;
    data.cards.splice(index, 1);
    data.users.forEach((user) => {
      if (user.current_card_id === id) user.current_card_id = null;
    });
    saveData(data);
    return true;
  }

  function getSubjectById(data, subjectId) {
    return data.subjects.find((subject) => subject.id === Number(subjectId));
  }

  function getDueCards(data, dateStr) {
    const target = dateStr || toDateString(new Date());
    return data.cards.filter((card) => {
      const next = card.next_review_date || target;
      return next <= target;
    });
  }

  function incrementDailyCount(data, dateStr) {
    if (!data.dates) data.dates = {};
    data.dates[dateStr] = (data.dates[dateStr] || 0) + 1;
  }

  window.BroncoCache = {
    STORAGE_KEY,
    loadData,
    saveData,
    addSubject,
    addCard,
    updateCard,
    removeCard,
    getSubjectById,
    getDueCards,
    incrementDailyCount,
    addDays,
    toDateString,
    toDateTimeString
  };
})();
