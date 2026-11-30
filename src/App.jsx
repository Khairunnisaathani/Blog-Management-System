import { useEffect, useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useParams,
  useNavigate,
} from "react-router-dom";
import "./index.css";

const API_URL = "http://localhost:5001/api/posts";
const AUTH_URL = "http://localhost:5001/api/auth";

function useBlogs() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadBlogs = async () => {
    try {
      setLoading(true);

      const response = await fetch(API_URL);
      if (!response.ok) throw new Error("Unable to load blogs");

      const data = await response.json();
      setBlogs(data);
      setError("");
    } catch {
      setError("Unable to load articles. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBlogs();
  }, []);

  return { blogs, loading, error, loadBlogs };
}

function Navbar({ user, onLogout }) {
  return (
    <header className="navbar">
      <Link to="/" className="logo">
        BlogSpace<span>.</span>
      </Link>

      <nav>
        <Link to="/">Home</Link>
        <a href="#about">About</a>

        {user ? (
          <>
            <span>Hi, {user.name}</span>
            <button onClick={onLogout}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/signup">Signup</Link>
          </>
        )}
      </nav>
    </header>
  );
}

function Footer() {
  return (
    <footer id="about">
      <h3>BlogSpace.</h3>
      <p>Ideas, stories and knowledge in one place.</p>
      <p>© 2026 BlogSpace. All rights reserved.</p>
    </footer>
  );
}

function AuthForm({ type, onLogin }) {
  const isSignup = type === "signup";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch(
        `${AUTH_URL}/${isSignup ? "signup" : "login"}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(
            isSignup
              ? { name, email, password }
              : { email, password }
          ),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Authentication failed");
      }

      if (isSignup) {
        alert("Account created successfully! Please login.");
        navigate("/login");
      } else {
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
        onLogin(data.user);
        navigate("/");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="container">
      <form className="blog-form" onSubmit={handleSubmit}>
        <h2>{isSignup ? "Create Account" : "Login to BlogSpace"}</h2>

        {isSignup && (
          <input
            type="text"
            placeholder="Your Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        )}

        <input
          type="email"
          placeholder="Email Address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          minLength={6}
          required
        />

        {error && <p className="error">{error}</p>}

        <button type="submit" disabled={loading}>
          {loading
            ? "Please wait..."
            : isSignup
            ? "Signup"
            : "Login"}
        </button>

        <p>
          {isSignup ? "Already have an account? " : "New user? "}
          <Link to={isSignup ? "/login" : "/signup"}>
            {isSignup ? "Login" : "Create an account"}
          </Link>
        </p>
      </form>
    </main>
  );
}

function BlogForm({ existingBlog, onSave, onCancel, token }) {
  const [form, setForm] = useState({
    title: existingBlog?.title || "",
    category: existingBlog?.category || "",
    author: existingBlog?.author || "",
    date: existingBlog?.date || new Date().toISOString().slice(0, 10),
    image: existingBlog?.image || "",
    description: existingBlog?.description || "",
    content: existingBlog?.content || "",
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");

    try {
      const url = existingBlog
        ? `${API_URL}/${existingBlog._id}`
        : API_URL;

      const response = await fetch(url, {
        method: existingBlog ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save article");
      }

      await onSave();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="blog-form">
      <h2>{existingBlog ? "Edit Article" : "Create New Article"}</h2>

      <input name="title" placeholder="Title" value={form.title}
        onChange={handleChange} required />

      <input name="category" placeholder="Category" value={form.category}
        onChange={handleChange} required />

      <input name="author" placeholder="Author" value={form.author}
        onChange={handleChange} required />

      <input name="date" type="date" value={form.date}
        onChange={handleChange} />

      <input name="image" placeholder="Image URL" value={form.image}
        onChange={handleChange} />

      <textarea name="description" placeholder="Short description"
        value={form.description} onChange={handleChange} required />

      <textarea name="content" placeholder="Full article content"
        value={form.content} onChange={handleChange} required />

      {error && <p className="error">{error}</p>}

      <button type="submit" disabled={saving}>
        {saving ? "Saving..." : "Save Article"}
      </button>

      <button type="button" onClick={onCancel}>Cancel</button>
    </form>
  );
}

function Home({ user, token }) {
  const { blogs, loading, error, loadBlogs } = useBlogs();

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [editingBlog, setEditingBlog] = useState(null);

  const navigate = useNavigate();

  const categories = [
    "All",
    ...new Set(blogs.map((blog) => blog.category).filter(Boolean)),
  ];

  const filteredBlogs = blogs.filter((blog) => {
    const matchesSearch =
      (blog.title || "").toLowerCase().includes(search.toLowerCase()) ||
      (blog.description || "").toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      category === "All" || blog.category === category;

    return matchesSearch && matchesCategory;
  });

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this article?")) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete article");
      }

      await loadBlogs();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleSave = async () => {
    setShowForm(false);
    setEditingBlog(null);
    await loadBlogs();
  };

  const openForm = () => {
    if (!user) {
      navigate("/login");
      return;
    }

    setEditingBlog(null);
    setShowForm(true);
  };

  return (
    <>
      <section className="hero">
        <p className="eyebrow">WELCOME TO BLOGSPACE</p>
        <h1>Ideas worth <span>sharing.</span></h1>
        <p>Discover stories, learn something new and explore technology.</p>
        <a href="#blogs" className="hero-button">Explore Articles</a>
      </section>

      <main className="container" id="blogs">
        <div className="section-heading">
          <div>
            <p className="eyebrow">OUR LATEST STORIES</p>
            <h2>Explore Articles</h2>
          </div>
          <span>{blogs.length} Articles</span>
        </div>

        <button onClick={openForm}>+ Create New Article</button>

        {(showForm || editingBlog) && (
          <BlogForm
            existingBlog={editingBlog}
            token={token}
            onSave={handleSave}
            onCancel={() => {
              setShowForm(false);
              setEditingBlog(null);
            }}
          />
        )}

        <input
          className="search-input"
          type="search"
          placeholder="Search articles..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <div className="categories">
          {categories.map((item) => (
            <button
              key={item}
              className={category === item ? "category active" : "category"}
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>

        {loading && <p className="message">Loading articles...</p>}
        {error && <p className="error">{error}</p>}

        {!loading && !error && (
          <div className="blog-grid">
            {filteredBlogs.map((blog) => (
              <article className="blog-card" key={blog._id}>
                <Link to={`/blog/${blog._id}`}>
                  {blog.image && (
                    <img src={blog.image} alt={blog.title} />
                  )}
                </Link>

                <div className="card-content">
                  <span className="tag">{blog.category}</span>

                  <h3>
                    <Link to={`/blog/${blog._id}`}>{blog.title}</Link>
                  </h3>

                  <p>{blog.description}</p>

                  <div className="card-bottom">
                    <span>{blog.author}</span>
                    <Link to={`/blog/${blog._id}`} className="read-more">
                      Read More →
                    </Link>
                  </div>

                  {user && (
                    <>
                      <button onClick={() => {
                        setShowForm(false);
                        setEditingBlog(blog);
                      }}>
                        Edit
                      </button>

                      <button onClick={() => handleDelete(blog._id)}>
                        Delete
                      </button>
                    </>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}

        {!loading && !error && filteredBlogs.length === 0 && (
          <p className="message">No articles found.</p>
        )}
      </main>
    </>
  );
}

function BlogDetails() {
  const { id } = useParams();
  const { blogs, loading, error } = useBlogs();

  if (loading) return <p className="message">Loading article...</p>;
  if (error) return <p className="error">{error}</p>;

  const blog = blogs.find((item) => item._id === id);

  if (!blog) {
    return (
      <main className="container not-found">
        <h2>Article Not Found</h2>
        <Link to="/" className="back-button">Back to Home</Link>
      </main>
    );
  }

  return (
    <main className="article-container">
      <Link to="/" className="back-link">← Back to Articles</Link>
      <span className="tag">{blog.category}</span>
      <h1>{blog.title}</h1>
      <p className="article-meta">By {blog.author} · {blog.date}</p>

      {blog.image && (
        <img className="article-image" src={blog.image} alt={blog.title} />
      )}

      <p className="article-description">{blog.description}</p>
      <div className="article-content">{blog.content}</div>
    </main>
  );
}

function App() {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user")) || null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(
    () => localStorage.getItem("token") || ""
  );

  const handleLogin = (userData) => {
    setUser(userData);
    setToken(localStorage.getItem("token") || "");
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    setToken("");
  };

  return (
    <BrowserRouter>
      <Navbar user={user} onLogout={handleLogout} />

      <Routes>
        <Route
          path="/"
          element={<Home user={user} token={token} />}
        />

        <Route
          path="/login"
          element={<AuthForm type="login" onLogin={handleLogin} />}
        />

        <Route
          path="/signup"
          element={<AuthForm type="signup" onLogin={handleLogin} />}
        />

        <Route path="/blog/:id" element={<BlogDetails />} />

        <Route
          path="*"
          element={
            <main className="container not-found">
              <h2>Page Not Found</h2>
              <Link to="/">Go Home</Link>
            </main>
          }
        />
      </Routes>

      <Footer />
    </BrowserRouter>
  );
}

export default App;