import { useEffect, useState } from "react";
import api from "./api";

function App() {
  const [bookmarks, setBookmarks] = useState([]);
  const [form, setForm] = useState({
    url: "",
    title: "",
    description: "",
    tags: "",
  });
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [activeTag, setActiveTag] = useState(null);

  // Fetch bookmarks
  const fetchBookmarks = async (tag = "") => {
    const res = await api.get(
      tag ? `/bookmarks?tag=${tag}` : "/bookmarks"
    );
    setBookmarks(res.data);
  };

  useEffect(() => {
    fetchBookmarks();
  }, []);

  // Handle input change
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Add / Update bookmark
  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      ...form,
      tags: form.tags
        ? form.tags.split(",").map((t) => t.trim())
        : [],
    };

    if (editingId) {
      await api.put(`/bookmarks/${editingId}`, payload);
      setEditingId(null);
    } else {
      await api.post("/bookmarks", payload);
    }

    setForm({ url: "", title: "", description: "", tags: "" });
    fetchBookmarks(activeTag);
  };

  // Delete bookmark
  const deleteBookmark = async (id) => {
    if (!confirm("Delete bookmark?")) return;
    await api.delete(`/bookmarks/${id}`);
    fetchBookmarks(activeTag);
  };

  // Edit bookmark
  const editBookmark = (b) => {
    setEditingId(b.id);
    setForm({
      url: b.url,
      title: b.title,
      description: b.description,
      tags: b.tags.join(", "),
    });
  };

  // Search filter
  const filteredBookmarks = bookmarks.filter(
    (b) =>
      b.title.toLowerCase().includes(search.toLowerCase()) ||
      b.url.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ maxWidth: "800px", margin: "auto", padding: 20 }}>
      <h1>Bookmark Manager</h1>

      {/* Search */}
      <input
        placeholder="Search bookmarks..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{ width: "100%", marginBottom: 15 }}
      />

      {/* Form */}
      <form onSubmit={handleSubmit}>
        <input
          name="url"
          placeholder="URL"
          value={form.url}
          onChange={handleChange}
          required
        />
        <input
          name="title"
          placeholder="Title"
          value={form.title}
          onChange={handleChange}
          required
        />
        <input
          name="description"
          placeholder="Description"
          value={form.description}
          onChange={handleChange}
        />
        <input
          name="tags"
          placeholder="Tags (comma separated)"
          value={form.tags}
          onChange={handleChange}
        />

        <button type="submit">
          {editingId ? "Update" : "Add"} Bookmark
        </button>
      </form>

      <hr />

      {/* Active Tag */}
      {activeTag && (
        <div>
          Filtering by: <b>{activeTag}</b>
          <button
            onClick={() => {
              setActiveTag(null);
              fetchBookmarks();
            }}
          >
            Clear
          </button>
        </div>
      )}

      {/* Bookmark List */}
      {filteredBookmarks.map((b) => (
        <div
          key={b.id}
          style={{
            border: "1px solid gray",
            padding: 10,
            marginTop: 10,
          }}
        >
          <h3>{b.title}</h3>

          <a href={b.url} target="_blank">
            {b.url}
          </a>

          <p>{b.description}</p>

          <div>
            {b.tags.map((tag) => (
              <span
                key={tag}
                style={{
                  marginRight: 8,
                  cursor: "pointer",
                  color: "blue",
                }}
                onClick={() => {
                  setActiveTag(tag);
                  fetchBookmarks(tag);
                }}
              >
                #{tag}
              </span>
            ))}
          </div>

          <button onClick={() => editBookmark(b)}>Edit</button>
          <button onClick={() => deleteBookmark(b.id)}>
            Delete
          </button>
        </div>
      ))}
    </div>
  );
}

export default App;
