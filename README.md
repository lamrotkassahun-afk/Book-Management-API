# Book-Management-API
A Book Management API so another program can list, find, add, replace, edit, and remove books through HTTP requests.
# Book Management API

## About the Project

A REST API built for a small community library in Addis Ababa so librarians and client apps can list, find, filter, add, replace, edit, and remove books over HTTP. Starting books are loaded once at startup from `books.json`, and all runtime changes stay in memory.

## Features

- List, find, filter (by case-insensitive `genre`), create, replace, edit, and delete books.
- Health-check endpoint (`GET /health`).
- Clear JSON validation (`400`) and missing-book/route (`404`) errors with no leaked stack traces.

## Technologies Used

- JavaScript and Node.js 22.9 or later
- Express
- Node built-in `node:fs/promises`, `node:path`, and `node:url` modules

## How to Run

1. Install Node.js 22.9 or later.
2. Install dependencies cleanly:
   ```bash
   npm ci