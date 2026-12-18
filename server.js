import { app } from "./app.js";
import { loadBooks } from "./books.js";
import { getPort } from "./config.js";

async function startServer() {
  try {
    const port = getPort();
    await loadBooks();

    app.listen(port, () => {
      console.log(`Book Management API running on http://localhost:${port}`);
    });
  } catch (err) {
    console.error(err.message);
    process.exit(1);
  }
}

startServer();