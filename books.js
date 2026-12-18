import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SEED_FILE_PATH = path.join(__dirname, "books.json");

let books = [];
let nextId = 1;

function isValidBookRecord(record) {
  return (
    record !== null &&
    typeof record === "object" &&
    Number.isInteger(record.id) &&
    record.id > 0 &&
    typeof record.title === "string" &&
    record.title.trim().length > 0 &&
    typeof record.author === "string" &&
    record.author.trim().length > 0 &&
    typeof record.genre === "string" &&
    record.genre.trim().length > 0
  );
}

export async function loadBooks() {
  let rawContent;

  try {
    rawContent = await readFile(SEED_FILE_PATH, "utf-8");
  } catch (err) {
    throw new Error(`Startup error: could not read books.json at ${SEED_FILE_PATH}.`);
  }

  let parsed;
  try {
    parsed = JSON.parse(rawContent);
  } catch {
    throw new Error("Startup error: books.json contains invalid JSON.");
  }

  if (!Array.isArray(parsed) || !parsed.every(isValidBookRecord)) {
    throw new Error(
      "Startup error: books.json must be an array of valid book objects (numeric id, non-empty title, author, and genre)."
    );
  }

  books = parsed.map((book) => ({
    id: book.id,
    title: book.title.trim(),
    author: book.author.trim(),
    genre: book.genre.trim(),
  }));

  const maxId = books.reduce((max, book) => (book.id > max ? book.id : max), 0);
  nextId = maxId + 1;
}

export function getAllBooks(genreFilter) {
  if (genreFilter === undefined) {
    return books;
  }

  const normalized = genreFilter.trim().toLowerCase();
  return books.filter((book) => book.genre.toLowerCase() === normalized);
}

export function getBookById(id) {
  return books.find((book) => book.id === id) ?? null;
}

export function createBook({ title, author, genre }) {
  const newBook = {
    id: nextId++,
    title,
    author,
    genre,
  };
  books.push(newBook);
  return newBook;
}

export function replaceBook(id, { title, author, genre }) {
  const index = books.findIndex((book) => book.id === id);
  if (index === -1) {
    return null;
  }

  const updated = { id, title, author, genre };
  books[index] = updated;
  return updated;
}

export function updateBook(id, updates) {
  const book = getBookById(id);
  if (!book) {
    return null;
  }

  Object.assign(book, updates);
  return book;
}

export function deleteBook(id) {
  const index = books.findIndex((book) => book.id === id);
  if (index === -1) {
    return false;
  }

  books.splice(index, 1);
  return true;
}