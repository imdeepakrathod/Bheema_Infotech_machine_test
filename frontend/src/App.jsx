import React, { useEffect, useState } from "react";

// Change this to your deployed backend URL when you deploy (e.g. https://your-backend.onrender.com)
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "https://bheema-infotech-machine-test.onrender.com/";

function App() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    title: "",
    description: "",
    price: "",
  });

  const fetchCourses = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API_BASE_URL}/api/courses`);
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to fetch courses");
      }
      setCourses(data);
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddCourse = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.title || !form.description || !form.price) {
      setError("All fields are required");
      return;
    }
    try {
      const res = await fetch(`${API_BASE_URL}/api/courses`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: form.title,
          description: form.description,
          price: Number(form.price),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to add course");
      }
      // Prepend new course
      setCourses((prev) => [data, ...prev]);
      setForm({ title: "", description: "", price: "" });
    } catch (err) {
      setError(err.message || "Something went wrong");
    }
  };

  const handleDeleteCourse = async (id) => {
    const confirmDelete = window.confirm("Are you sure you want to delete this course?");
    if (!confirmDelete) return;

    setError("");
    try {
      const res = await fetch(`${API_BASE_URL}/api/courses/${id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to delete course");
      }
      setCourses((prev) => prev.filter((c) => c._id !== id));
    } catch (err) {
      setError(err.message || "Something went wrong");
    }
  };

  return (
    <div className="app-container">
      <header className="header">
        <h1>Mini Upboost Skill – Course Listing</h1>
        <p>Simple admin page to manage courses (no auth, no payments).</p>
      </header>

      <main className="main">
        <section className="card">
          <h2>Add New Course</h2>
          <form className="form" onSubmit={handleAddCourse}>
            <div className="form-group">
              <label htmlFor="title">Title</label>
              <input
                id="title"
                name="title"
                type="text"
                value={form.title}
                onChange={handleChange}
                placeholder="e.g. React Basics"
              />
            </div>
            <div className="form-group">
              <label htmlFor="description">Description</label>
              <textarea
                id="description"
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Short description of the course"
                rows={3}
              />
            </div>
            <div className="form-group">
              <label htmlFor="price">Price (₹)</label>
              <input
                id="price"
                name="price"
                type="number"
                min="0"
                step="0.01"
                value={form.price}
                onChange={handleChange}
                placeholder="e.g. 999"
              />
            </div>
            <button type="submit" className="btn-primary">
              Add Course
            </button>
          </form>
          {error && <p className="error-text">{error}</p>}
        </section>

        <section className="card">
          <div className="courses-header">
            <h2>All Courses</h2>
            <button className="btn-secondary" onClick={fetchCourses} disabled={loading}>
              {loading ? "Refreshing..." : "Refresh"}
            </button>
          </div>
          {loading && courses.length === 0 && <p>Loading courses...</p>}
          {!loading && courses.length === 0 && <p>No courses found. Add one above.</p>}
          <ul className="course-list">
            {courses.map((course) => (
              <li key={course._id} className="course-item">
                <div className="course-main">
                  <h3>{course.title}</h3>
                  <p className="course-description">{course.description}</p>
                  <p className="course-meta">
                    <span className="price">₹{course.price}</span>
                    {course.createdAt && (
                      <span className="created-at">
                        Created: {new Date(course.createdAt).toLocaleString()}
                      </span>
                    )}
                  </p>
                </div>
                <button
                  className="btn-danger"
                  onClick={() => handleDeleteCourse(course._id)}
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}

export default App;




