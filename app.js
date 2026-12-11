const form = document.querySelector("#bookForm");
const message = document.querySelector("#formMessage");
const list = document.querySelector("#booksList");

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  })[char]);
}
function renderBooks(books) {
  if (!books.length) {
    list.innerHTML = '<div class="empty-state">Hali ulashuvlar yo‘q. Birinchi bo‘lib kitob hikoyangizni yozing!</div>';
    return;
  }
  list.innerHTML = books.map(book => `
    <article class="book-card">
      <div class="card-top"><span class="reader-badge">${escapeHTML((book.name || "?").trim().charAt(0).toUpperCase())}</span><span class="card-date">${escapeHTML(book.created_at ? new Date(book.created_at).toLocaleDateString("uz-UZ") : "Yangi")}</span></div>
      <h3>${escapeHTML(book.favorite_book)}</h3>
      <p>${escapeHTML(book.thoughts || "Bu kitob kitobxonimizning sevimli asarlaridan biri.")}</p>
      <div class="book-meta">Kitobxon: ${escapeHTML(book.name)} · Oxirgi o‘qigani: ${escapeHTML(book.last_book)}</div>
    </article>`).join("");
}
async function loadBooks() {
  try {
    const response = await fetch("/api/books");
    if (!response.ok) throw new Error("API");
    const data = await response.json();
    renderBooks(data.books || []);
  } catch {
    list.innerHTML = '<div class="empty-state">Kitobxonlar fikrlarini yuklab bo‘lmadi. API va ma’lumotlar bazasi sozlamalarini tekshiring.</div>';
  }
}
form.addEventListener("submit", async event => {
  event.preventDefault();
  const button = form.querySelector("button");
  button.disabled = true;
  button.textContent = "Yuborilmoqda...";
  message.textContent = "";
  const payload = {
    name: form.name.value.trim(),
    favoriteBook: form.favoriteBook.value.trim(),
    lastBook: form.lastBook.value.trim(),
    thoughts: form.thoughts.value.trim()
  };
  try {
    const response = await fetch("/api/books", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify(payload)
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Saqlash amalga oshmadi");
    form.reset();
    message.textContent = "Rahmat! Fikringiz kitobxonlar bilan ulashildi.";
    await loadBooks();
  } catch (error) {
    message.textContent = error.message || "Xatolik yuz berdi. Keyinroq urinib ko‘ring.";
    message.style.color = "#b45e70";
  } finally {
    button.disabled = false;
    button.innerHTML = 'Ulashish <span>↗</span>';
  }
});
loadBooks();