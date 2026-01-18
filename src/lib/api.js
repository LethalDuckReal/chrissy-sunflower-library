async function post(url, body) {
  const r = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return r.json();
}

export async function apiGetBooks() {
  const r = await fetch("/api/books");
  return r.json();
}

export async function apiUpsertBook(book) {
  return post("/api/books/upsert", { book });
}

export async function apiDeleteBook(id) {
  return post("/api/books/delete", { id });
}

export async function apiRecommend(books) {
  return post("/api/recommend", { books });
}
