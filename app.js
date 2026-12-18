import express from "express";
import {
  getAllBooks,
  getBookById,
  createBook,
  replaceBook,
  updateBook,
  deleteBook,
} from "./books.js";

const ALLOWED_FIELDS = ["title", "author", "genre"];

function parseBookId(rawId) {
  if (!/^\d+$/.test(rawId)) {
    return null;
  }
  const id = Number(rawId);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

function validateBookBody(body, { requireAll }) {
  if (body === null || typeof body !== "object" || Array.isArray(body)) {
    return { error: "Request body must be a JSON object" };
  }

  const keys = Object.keys(body);
  if (keys.length === 0) {
    return { error: "Request body cannot be empty" };
  }

  for (const key of keys) {
    if (key === "id") {
      return { error: "Client-supplied id is not allowed" };
    }
    if (!ALLOWED_FIELDS.includes(key)) {
      return { error: `Unsupported field: ${key}` };
    }
  }

  const cleaned = {};

  for (const field of ALLOWED_FIELDS) {
    if (field in body) {
      if (typeof body[field] !== "string" || body[field].trim().length === 0) {
        return { error: `Field '${field}' must be a non-empty string` };
      }
      cleaned[field] = body[field].trim();
    } else if (requireAll) {
      return { error: `Field '${field}' is required` };
    }
  }

  if (Object.keys(cleaned).length === 0) {
    return { error: "At least one of title, author, or genre is required" };
  }

  return { data: cleaned };
}

export const app = express();

app.use(express.json());

app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

app.get("/books", (req, res) => {
  const { genre } = req.query;

  if (genre !== undefined) {
    if (typeof genre !== "string" || genre.trim().length === 0) {
      return res.status(400).json({ error: "Genre filter must be a non-empty string" });
    }
    return res.status(200).json(getAllBooks(genre));
  }

  res.status(200).json(getAllBooks());
});

app.get("/books/:id", (req, res) => {
  const id = parseBookId(req.params.id);
  if (id === null) {
    return res.status(400).json({ error: "Invalid book ID" });
  }

  const book = getBookById(id);
  if (!book) {
    return res.status(404).json({ error: "Book not found" });
  }

  res.status(200).json(book);
});

app.post("/books", (req, res) => {
  const { data, error } = validateBookBody(req.body, { requireAll: true });
  if (error) {
    return res.status(400).json({ error });
  }

  const newBook = createBook(data);
  res.status(201).location(`/books/${newBook.id}`).json(newBook);
});

app.put("/books/:id", (req, res) => {
  const id = parseBookId(req.params.id);
  if (id === null) {
    return res.status(400).json({ error: "Invalid book ID" });
  }

  const { data, error } = validateBookBody(req.body, { requireAll: true });
  if (error) {
    return res.status(400).json({ error });
  }

  const updated = replaceBook(id, data);
  if (!updated) {
    return res.status(404).json({ error: "Book not found" });
  }

  res.status(200).json(updated);
});

app.patch("/books/:id", (req, res) => {
  const id = parseBookId(req.params.id);
  if (id === null) {
    return res.status(400).json({ error: "Invalid book ID" });
  }

  const { data, error } = validateBookBody(req.body, { requireAll: false });
  if (error) {
    return res.status(400).json({ error });
  }

  const updated = updateBook(id, data);
  if (!updated) {
    return res.status(404).json({ error: "Book not found" });
  }

  res.status(200).json(updated);
});

app.delete("/books/:id", (req, res) => {
  const id = parseBookId(req.params.id);
  if (id === null) {
    return res.status(400).json({ error: "Invalid book ID" });
  }

  const deleted = deleteBook(id);
  if (!deleted) {
    return res.status(404).json({ error: "Book not found" });
  }

  res.status(204).send();
});

app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({ error: "Malformed JSON in request body" });
  }

  console.error("Unexpected server error:", err.message);
  res.status(500).json({ error: "Internal server error" });
});