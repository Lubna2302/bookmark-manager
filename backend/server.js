const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

// simple unique id generator
const generateId = () => Date.now().toString();

/* ---------- HEALTH CHECK ---------- */
app.get("/", (req, res) => {
  res.json({ message: "Bookmark API running" });
});

/* ---------- Seed Data ---------- */
let bookmarks = [
  {
    id: generateId(),
    url: "https://react.dev",
    title: "React Docs",
    description: "Official React documentation",
    tags: ["react", "docs"],
    createdAt: new Date().toISOString(),
  },
  {
    id: generateId(),
    url: "https://nodejs.org",
    title: "Node.js",
    description: "Node.js official website",
    tags: ["node", "backend"],
    createdAt: new Date().toISOString(),
  },
];

/* ---------- GET ALL ---------- */
app.get("/bookmarks", (req, res) => {
  const { tag } = req.query;

  if (tag) {
    return res.json(
      bookmarks.filter((b) =>
        b.tags.includes(tag.toLowerCase())
      )
    );
  }

  res.json(bookmarks);
});

/* ---------- CREATE ---------- */
app.post("/bookmarks", (req, res) => {
  const { url, title, description, tags } = req.body;

  if (!url || !title) {
    return res.status(400).json({
      error: "URL and title required",
    });
  }

  const newBookmark = {
    id: generateId(),
    url,
    title,
    description: description || "",
    tags: (tags || []).slice(0, 5),
    createdAt: new Date().toISOString(),
  };

  bookmarks.push(newBookmark);
  res.status(201).json(newBookmark);
});

/* ---------- UPDATE ---------- */
app.put("/bookmarks/:id", (req, res) => {
  const index = bookmarks.findIndex(
    (b) => b.id === req.params.id
  );

  if (index === -1)
    return res.status(404).json({ error: "Not found" });

  bookmarks[index] = {
    ...bookmarks[index],
    ...req.body,
  };

  res.json(bookmarks[index]);
});

/* ---------- DELETE ---------- */
app.delete("/bookmarks/:id", (req, res) => {
  bookmarks = bookmarks.filter(
    (b) => b.id !== req.params.id
  );

  res.json({ message: "Deleted" });
});

/* ---------- START SERVER ---------- */
app.listen(5000, () => {
  console.log("Server running on port 5000 🚀");
});
